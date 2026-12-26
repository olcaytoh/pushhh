import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ArrowLeft, RotateCcw, HelpCircle, Trophy, User,
  Home, ChevronLeft, ChevronRight, Lightbulb, Check, X, Zap,
  Clock, AlertCircle, ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import {
  FARKLI_CATEGORIES,
  FarkliCategoryId,
  CategoryEmblem,
  TileArtwork,
  getLevelSpec,
  LevelSpec,
} from './farkliOlaniBulArt';
import { useAppLanguage } from '../utils/appLanguage';

interface FarkliOlaniBulGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  students?: Student[];
  selectedStudentIds?: (string | null)[];
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

type GameMode = 'solo' | 'duel';
type ViewState = 'lobby' | 'play';
type RoundStatus = 'playing' | 'found' | 'timeout' | 'category_complete' | 'duel_over';

const STORAGE_KEY = 'farkli_olani_bul_progress_v2';
const DUEL_WIN_TARGET = 4; // İlk 4 puanı toplayan kazanır (en fazla 7 tur)

const DEFAULT_PROGRESS: Record<FarkliCategoryId, number> = {
  faces: 1,
  animals: 1,
  fruits: 1,
  vehicles: 1,
  numbers: 1,
  letters: 1,
};

const loadProgress = (): Record<FarkliCategoryId, number> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      faces: Math.max(1, Math.min(20, Number(parsed.faces) || 1)),
      animals: Math.max(1, Math.min(20, Number(parsed.animals) || 1)),
      fruits: Math.max(1, Math.min(20, Number(parsed.fruits) || 1)),
      vehicles: Math.max(1, Math.min(20, Number(parsed.vehicles) || 1)),
      numbers: Math.max(1, Math.min(20, Number(parsed.numbers) || 1)),
      letters: Math.max(1, Math.min(20, Number(parsed.letters) || 1)),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
};

const saveProgress = (prog: Record<FarkliCategoryId, number>) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
  } catch {
    // Ignore storage quota errors
  }
};

const formatClock = (seconds: number): string => {
  const s = Math.max(0, Math.ceil(seconds));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

const getDuelGridForRound = (round: number): { cols: number; rows: number } => {
  if (round <= 2) return { cols: 3, rows: 2 }; // 6 kart
  if (round <= 4) return { cols: 4, rows: 2 }; // 8 kart
  if (round <= 6) return { cols: 5, rows: 2 }; // 10 kart
  return { cols: 4, rows: 3 }; // 12 kart
};

export const FarkliOlaniBulGame: React.FC<FarkliOlaniBulGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students,
  selectedStudentIds = [],
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onGameCompleted,
}) => {
  const { effectiveLang } = useAppLanguage();
  const isEn = effectiveLang === 'en';
  const [view, setView] = useState<ViewState>('lobby');
  const [mode, setMode] = useState<GameMode>('solo');
  const [progress, setProgress] = useState<Record<FarkliCategoryId, number>>(loadProgress);
  const [activeCategory, setActiveCategory] = useState<FarkliCategoryId>('faces');
  const [currentLevel, setCurrentLevel] = useState<number>(1);

  // Oyun içi durumlar
  const [oddIndex, setOddIndex] = useState<number>(0);
  const [roundSeed, setRoundSeed] = useState<number>(1);
  const [roundStatus, setRoundStatus] = useState<RoundStatus>('playing');
  const [timeLeft, setTimeLeft] = useState<number>(32);
  const [mistakes, setMistakes] = useState<number>(0);
  const [wrongTileIdx, setWrongTileIdx] = useState<number | null>(null);
  const [penaltyFlash, setPenaltyFlash] = useState<boolean>(false);
  const [hintRow, setHintRow] = useState<number | null>(null);
  const [hintUsed, setHintUsed] = useState<boolean>(false);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);

  // 2 Kişilik Düello durumları
  const [duelRound, setDuelRound] = useState<number>(1);
  const [duelScores, setDuelScores] = useState<{ p1: number; p2: number }>({ p1: 0, p2: 0 });
  const [duelRoundWinner, setDuelRoundWinner] = useState<1 | 2 | null>(null);
  const [duelMatchWinner, setDuelMatchWinner] = useState<1 | 2 | null>(null);
  const [duelFreeze, setDuelFreeze] = useState<{ p1: boolean; p2: boolean }>({ p1: false, p2: false });
  const [duelWrongTile, setDuelWrongTile] = useState<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });

  const advanceTimerRef = useRef<number | null>(null);
  const wrongFlashRef = useRef<number | null>(null);
  const p1FreezeRef = useRef<number | null>(null);
  const p2FreezeRef = useRef<number | null>(null);

  const clearAllTimers = useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (wrongFlashRef.current) {
      window.clearTimeout(wrongFlashRef.current);
      wrongFlashRef.current = null;
    }
    if (p1FreezeRef.current) {
      window.clearTimeout(p1FreezeRef.current);
      p1FreezeRef.current = null;
    }
    if (p2FreezeRef.current) {
      window.clearTimeout(p2FreezeRef.current);
      p2FreezeRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const triggerSound = useCallback((src: string) => {
    if (playMp3) playMp3(src);
  }, [playMp3]);

  const fireConfetti = useCallback((colors?: string[]) => {
    try {
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.6 },
        colors: colors || ['#38bdf8', '#f59e0b', '#a855f7', '#10b981', '#ffffff'],
      });
    } catch {
      // Ignore confetti errors
    }
  }, []);

  const p1Student = selectedStudentIds[0] ? students?.find(s => s.id === selectedStudentIds[0]) : null;
  const p2Student = selectedStudentIds[1] ? students?.find(s => s.id === selectedStudentIds[1]) : null;
  const p1Label = p1Student ? p1Student.name : (isEn ? 'Player 1' : '1. Oyuncu');
  const p2Label = p2Student ? p2Student.name : (isEn ? 'Player 2' : '2. Oyuncu');

  const categoryMeta = useMemo(
    () => FARKLI_CATEGORIES.find(c => c.id === activeCategory) || FARKLI_CATEGORIES[0],
    [activeCategory]
  );
  const categoryTitle = isEn ? categoryMeta.titleEn : categoryMeta.title;

  // Aktif seviye / düello turu spesifikasyonu
  const activeSpec: LevelSpec = useMemo(() => {
    if (mode === 'duel') {
      const duelLevelIdx = ((duelRound - 1) * 3) % 20 + 1;
      const base = getLevelSpec(activeCategory, duelLevelIdx);
      const dGrid = getDuelGridForRound(duelRound);
      return {
        ...base,
        cols: dGrid.cols,
        rows: dGrid.rows,
      };
    }
    return getLevelSpec(activeCategory, currentLevel);
  }, [activeCategory, currentLevel, mode, duelRound]);

  const totalTiles = activeSpec.cols * activeSpec.rows;

  const setupSoloLevel = useCallback((cat: FarkliCategoryId, lvl: number) => {
    clearAllTimers();
    const spec = getLevelSpec(cat, lvl);
    const total = spec.cols * spec.rows;
    const nextOdd = Math.floor(Math.random() * total);

    setActiveCategory(cat);
    setCurrentLevel(lvl);
    setOddIndex(nextOdd);
    setRoundSeed(s => s + 1);
    setTimeLeft(spec.timeLimit);
    setMistakes(0);
    setWrongTileIdx(null);
    setPenaltyFlash(false);
    setHintRow(null);
    setHintUsed(false);
    setRoundStatus('playing');
    setView('play');
  }, [clearAllTimers]);

  const setupDuelRound = useCallback((cat: FarkliCategoryId, roundNo: number, resetMatch: boolean) => {
    clearAllTimers();
    const grid = getDuelGridForRound(roundNo);
    const total = grid.cols * grid.rows;
    const nextOdd = Math.floor(Math.random() * total);

    setActiveCategory(cat);
    setDuelRound(roundNo);
    setOddIndex(nextOdd);
    setRoundSeed(s => s + 1);
    setDuelRoundWinner(null);
    setDuelFreeze({ p1: false, p2: false });
    setDuelWrongTile({ p1: null, p2: null });
    if (resetMatch) {
      setDuelScores({ p1: 0, p2: 0 });
      setDuelMatchWinner(null);
    }
    setRoundStatus('playing');
    setView('play');
  }, [clearAllTimers]);

  const handleSelectCategory = (catId: FarkliCategoryId) => {
    triggerSound('/coin.mp3');
    if (mode === 'duel') {
      setupDuelRound(catId, 1, true);
    } else {
      const startLevel = progress[catId] || 1;
      setupSoloLevel(catId, startLevel);
    }
  };

  // Tek kişilik geri sayım zamanlayıcısı (100ms hassasiyet — pürüzsüz çubuk)
  useEffect(() => {
    if (view !== 'play' || mode !== 'solo' || roundStatus !== 'playing' || showRulesModal) return;
    const interval = window.setInterval(() => {
      setTimeLeft(prev => {
        const next = prev - 0.1;
        if (next <= 0) {
          window.clearInterval(interval);
          setRoundStatus('timeout');
          triggerSound('/click.mp3');
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [view, mode, roundStatus, showRulesModal, triggerSound]);

  // Tek Kişilik kart tıklaması
  const handleSoloTileClick = (index: number) => {
    if (roundStatus !== 'playing') return;

    if (index === oddIndex) {
      setRoundStatus('found');
      triggerSound('/coin.mp3');

      const nextUnlocked = Math.min(20, Math.max(progress[activeCategory] || 1, currentLevel + 1));
      if (nextUnlocked !== progress[activeCategory]) {
        const updated = { ...progress, [activeCategory]: nextUnlocked };
        setProgress(updated);
        saveProgress(updated);
      }

      if (currentLevel >= 20) {
        triggerSound('/alkis.mp3');
        fireConfetti();
        onGameCompleted?.(0, 1);
        advanceTimerRef.current = window.setTimeout(() => {
          setRoundStatus('category_complete');
        }, 1250);
      } else {
        advanceTimerRef.current = window.setTimeout(() => {
          setupSoloLevel(activeCategory, currentLevel + 1);
        }, 1250);
      }
      return;
    }

    // Yanlış kart: -2 saniye ceza
    triggerSound('/click.mp3');
    setMistakes(m => m + 1);
    setWrongTileIdx(index);
    setPenaltyFlash(true);
    setTimeLeft(prev => {
      const next = Math.max(0, prev - 2);
      if (next <= 0) {
        setRoundStatus('timeout');
      }
      return next;
    });

    if (wrongFlashRef.current) window.clearTimeout(wrongFlashRef.current);
    wrongFlashRef.current = window.setTimeout(() => {
      setWrongTileIdx(null);
      setPenaltyFlash(false);
    }, 520);
  };

  // 2 Kişilik Düello kart tıklaması
  const handleDuelTileClick = (player: 1 | 2, index: number) => {
    if (roundStatus !== 'playing') return;
    if (player === 1 && duelFreeze.p1) return;
    if (player === 2 && duelFreeze.p2) return;

    if (index === oddIndex) {
      setRoundStatus('found');
      setDuelRoundWinner(player);
      triggerSound('/coin.mp3');

      const nextScores = {
        p1: duelScores.p1 + (player === 1 ? 1 : 0),
        p2: duelScores.p2 + (player === 2 ? 1 : 0),
      };
      setDuelScores(nextScores);

      if (nextScores.p1 >= DUEL_WIN_TARGET || nextScores.p2 >= DUEL_WIN_TARGET) {
        const matchWin: 1 | 2 = nextScores.p1 >= DUEL_WIN_TARGET ? 1 : 2;
        triggerSound('/alkis.mp3');
        fireConfetti(
          matchWin === 1
            ? ['#9333ea', '#c084fc', '#38bdf8', '#ffffff']
            : ['#ea580c', '#fb923c', '#facc15', '#ffffff']
        );
        onGameCompleted?.(matchWin === 1 ? 0 : 1, 2);
        advanceTimerRef.current = window.setTimeout(() => {
          setDuelMatchWinner(matchWin);
          setRoundStatus('duel_over');
        }, 1250);
      } else {
        advanceTimerRef.current = window.setTimeout(() => {
          setupDuelRound(activeCategory, duelRound + 1, false);
        }, 1300);
      }
      return;
    }

    // Yanlış seçim: sadece o oyuncuyu 1.5 sn dondur
    triggerSound('/click.mp3');
    if (player === 1) {
      setDuelFreeze(prev => ({ ...prev, p1: true }));
      setDuelWrongTile(prev => ({ ...prev, p1: index }));
      if (p1FreezeRef.current) window.clearTimeout(p1FreezeRef.current);
      p1FreezeRef.current = window.setTimeout(() => {
        setDuelFreeze(prev => ({ ...prev, p1: false }));
        setDuelWrongTile(prev => ({ ...prev, p1: null }));
      }, 1500);
    } else {
      setDuelFreeze(prev => ({ ...prev, p2: true }));
      setDuelWrongTile(prev => ({ ...prev, p2: index }));
      if (p2FreezeRef.current) window.clearTimeout(p2FreezeRef.current);
      p2FreezeRef.current = window.setTimeout(() => {
        setDuelFreeze(prev => ({ ...prev, p2: false }));
        setDuelWrongTile(prev => ({ ...prev, p2: null }));
      }, 1500);
    }
  };

  const handleUseHint = () => {
    if (view !== 'play' || mode !== 'solo' || roundStatus !== 'playing' || hintUsed) return;
    const targetRow = Math.floor(oddIndex / activeSpec.cols);
    setHintRow(targetRow);
    setHintUsed(true);
    triggerSound('/ding.mp3');
  };

  const handleRestartCurrent = () => {
    triggerSound('/tekrar.mp3');
    if (view !== 'play') return;
    if (mode === 'duel') {
      setupDuelRound(activeCategory, 1, true);
    } else {
      setupSoloLevel(activeCategory, currentLevel);
    }
  };

  const handleBackToLobby = () => {
    clearAllTimers();
    setView('lobby');
    triggerSound('/click.mp3');
  };

  const timePct = Math.max(0, Math.min(100, (timeLeft / activeSpec.timeLimit) * 100));
  const timerBarColor =
    timePct > 45
      ? 'from-cyan-400 via-indigo-500 to-amber-400'
      : timePct > 22
        ? 'from-amber-400 via-orange-500 to-rose-500'
        : 'from-rose-500 to-red-600';

  const maxUnlocked = progress[activeCategory] || 1;

  return (
    <div
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] xs:top-[60px] sm:top-[74px] md:top-[80px] z-40 flex flex-col font-sans select-none overflow-hidden bg-sky-100 text-[#14213D]"
    >
      <ActivityBackground theme="doga" />

      {/* ÜST KONTROL ÇUBUĞU */}
      <header className="relative z-20 px-2 sm:px-5 py-1.5 sm:py-2 bg-white/95 border-b-2 border-[#93C5FD] flex items-center justify-between gap-2 shrink-0 shadow-sm">
        {/* SOL: GEZİNTİ BUTONLARI & BAŞLIK */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {onPrevActivity && (
            <button
              type="button"
              onClick={onPrevActivity}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#93C5FD] transition cursor-pointer shrink-0"
              title="Önceki Etkinlik"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          <button
            type="button"
            onClick={view === 'play' ? handleBackToLobby : onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#93C5FD] transition cursor-pointer shrink-0"
            title={view === 'play' ? 'Oyun Seçimine Dön' : 'Geri Dön'}
          >
            <ArrowLeft size={18} />
          </button>
          {onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#00B84B] hover:bg-[#16A34A] active:scale-95 text-white flex items-center justify-center transition cursor-pointer shrink-0"
              title="Ana Sayfaya Dön"
            >
              <Home size={16} />
            </button>
          )}
          {onNextActivity && (
            <button
              type="button"
              onClick={onNextActivity}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#93C5FD] transition cursor-pointer shrink-0"
              title="Sonraki Etkinlik"
            >
              <ChevronRight size={18} />
            </button>
          )}

          <div className="flex flex-col min-w-0 ml-0.5">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black tracking-wide text-[#1D4ED8] uppercase whitespace-nowrap">
                {isEn ? 'Spot the Odd One' : 'Farklı Olanı Bul'}
              </h1>
              <span className="hidden md:inline text-xs font-semibold text-slate-500 whitespace-nowrap">
                {isEn ? '· Visual Attention Games' : '· Görsel Dikkat Oyunları'}
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium hidden lg:inline truncate">
              {isEn ? '6 categories · 120 levels · Solo or 2-player duel' : '6 kategori · 120 seviye · Tek kişi veya 2 kişilik düello'}
            </span>
          </div>
        </div>

        {/* ORTA: MOD SEÇİMİ (Lobi) veya CANLI DURUM BİLGİSİ (Oyun içi) */}
        <div className="flex items-center gap-2 shrink-0">
          {view === 'lobby' ? (
            <div className="flex items-center bg-[#F3F8FF] p-0.5 rounded-xl border border-[#BFDBFE]">
              <button
                type="button"
                onClick={() => {
                  setMode('solo');
                  triggerSound('/click.mp3');
                }}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  mode === 'solo'
                    ? 'bg-[#1A73F8] text-white font-black shadow-xs'
                    : 'text-slate-600 hover:text-[#14213D]'
                }`}
              >
                <User size={14} />
                <span>{isEn ? 'Solo' : 'Tek Kişi'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('duel');
                  triggerSound('/click.mp3');
                }}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  mode === 'duel'
                    ? 'bg-[#FF6B00] text-white font-black shadow-xs'
                    : 'text-slate-600 hover:text-[#14213D]'
                }`}
              >
                <Zap size={14} />
                <span>{isEn ? 'Duel (2P)' : 'Düello (2K)'}</span>
              </button>
            </div>
          ) : mode === 'solo' ? (
            <div className="hidden sm:flex items-center gap-3 text-xs font-mono tabular-nums text-[#14213D] px-3 py-1.5 rounded-xl bg-[#F3F8FF] border border-[#BFDBFE]">
              <span className="font-sans font-black text-[#1D4ED8]">
                {categoryTitle}
              </span>
              <span className="text-slate-400">·</span>
              <span>
                {isEn ? 'Level' : 'Seviye'} <strong className="text-[#14213D]">{currentLevel}/20</strong>
              </span>
              <span className="text-slate-400">·</span>
              <span className={mistakes > 0 ? 'text-rose-600 font-bold' : 'text-slate-600'}>
                {isEn ? 'Mistakes' : 'Hata'} <strong>{mistakes}</strong>
              </span>
              <span className="text-slate-400">·</span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-black ${timeLeft <= 8 ? 'bg-rose-600 text-white' : 'bg-[#1E293B] text-white'}`}>
                <Clock size={12} />
                {formatClock(timeLeft)}
                {penaltyFlash && <span className="text-rose-300 font-black ml-0.5">{isEn ? '-2s' : '-2sn'}</span>}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 sm:gap-4 text-xs font-mono tabular-nums px-3 py-1.5 rounded-xl bg-[#F3F8FF] border border-[#BFDBFE]">
              <span className="text-[#1D4ED8] font-black">
                {p1Label}: {duelScores.p1}/{DUEL_WIN_TARGET}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-[#14213D] font-bold font-sans">
                {categoryTitle} · {isEn ? 'Round' : 'Tur'} {duelRound}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-[#EA580C] font-black">
                {p2Label}: {duelScores.p2}/{DUEL_WIN_TARGET}
              </span>
            </div>
          )}
        </div>

        {/* SAĞ: İPUCU, KURALLAR, YENİDEN */}
        <div className="flex items-center gap-1.5 shrink-0">
          {view === 'play' && mode === 'solo' && (
            <button
              type="button"
              onClick={handleUseHint}
              disabled={hintUsed || roundStatus !== 'playing'}
              className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-[#FFF8EE] hover:bg-[#FFEDD5] disabled:opacity-35 disabled:cursor-not-allowed text-[#C2410C] border border-[#FDBA74] flex items-center gap-1.5 text-xs font-black transition cursor-pointer whitespace-nowrap"
              title={isEn ? 'Highlight the correct row (once per level)' : 'Doğru satırı göster (seviye başına 1 kez)'}
            >
              <Lightbulb size={15} />
              <span className="hidden lg:inline">{isEn ? 'Hint' : 'İpucu'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowRulesModal(true)}
            className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] flex items-center gap-1.5 text-xs font-black transition cursor-pointer whitespace-nowrap"
            title={isEn ? 'Game Rules' : 'Oyun Kuralları'}
          >
            <HelpCircle size={16} />
            <span className="hidden lg:inline">{isEn ? 'Rules' : 'Kurallar'}</span>
          </button>

          {view === 'play' && (
            <button
              type="button"
              onClick={handleRestartCurrent}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] active:scale-95 text-white font-black flex items-center justify-center transition cursor-pointer shadow-xs"
              title={mode === 'duel' ? 'Düelloyu Yeniden Başlat' : 'Bu Seviyeyi Yeniden Başlat'}
            >
              <RotateCcw size={16} />
            </button>
          )}
        </div>
      </header>

      {/* ANA İÇERİK */}
      {view === 'lobby' ? (
        <main className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-3 sm:px-6 py-4 sm:py-5 flex flex-col items-center justify-between max-w-6xl w-full mx-auto gap-4">
          {/* ÜST BAŞLIK BLOĞU */}
          <div className="w-full flex flex-col gap-1 text-left bg-white/95 border-[2.5px] border-[#3B82F6] rounded-2xl px-4 sm:px-6 py-3.5 shadow-[0_10px_28px_rgba(15,23,42,0.14)]">
            <div className="text-xs font-black text-[#1D4ED8] tracking-wide">
              {isEn
                ? `6 Categories · 120 Levels · ${mode === 'solo' ? 'Solo Progression' : '2-Player Speed Duel'}`
                : `6 Kategori · 120 Seviye · ${mode === 'solo' ? 'Tek Kişilik İlerleme' : '2 Kişilik Hız Düellosu'}`}
            </div>
            <h2 className="text-xl sm:text-3xl md:text-4xl font-black tracking-tight text-[#14213D] leading-tight [text-wrap:balance]">
              {isEn ? (
                <>Pick a set, <span className="text-[#1A73F8]">spot the odd one.</span></>
              ) : (
                <>Bir oyun seç, <span className="text-[#1A73F8]">farkı yakala.</span></>
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed font-medium">
              {isEn
                ? 'One tile hides a subtle difference among colorful 3D icons: a different expression, angle, color, or symbol. Grids grow larger as levels rise!'
                : 'Canlı 3D görsellerden yalnızca bir tanesi diğerlerinden farklı! Seviye yükseldikçe kartlar çoğalır, fark daha dikkat gerektirir.'}
            </p>
          </div>

          {/* 6 KATEGORİ KARTI IZGARASI */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 my-auto">
            {FARKLI_CATEGORIES.map(cat => {
              const unlocked = progress[cat.id] || 1;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className="group relative overflow-hidden flex flex-col justify-between text-left p-4 pt-5 rounded-2xl bg-white/95 border-[2.5px] border-[#3B82F6] shadow-[0_10px_24px_rgba(15,23,42,0.14)] hover:-translate-y-1 hover:border-[#1A73F8] active:translate-y-0 transition-all duration-150 cursor-pointer min-h-[168px] sm:min-h-[182px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73F8]"
                >
                  {/* Üst Canlı Renk Şeridi */}
                  <div className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${cat.topBarGradient}`} />

                  <div>
                    {/* 3D Canlı İkon Kutusu */}
                    <div
                      className={`w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl ${cat.iconBg} border-2 border-white shadow-md flex items-center justify-center p-1.5 mb-3 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-150`}
                    >
                      <CategoryEmblem category={cat.id} />
                    </div>

                    <h3 className="text-base sm:text-lg font-black text-[#14213D] tracking-tight leading-snug">
                      {isEn ? cat.titleEn : cat.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed font-medium">
                      {isEn ? cat.descriptionEn : cat.description}
                    </p>
                  </div>

                  {/* Alt İlerleme & Başlat Oku */}
                  <div className="mt-4 pt-2.5 border-t border-[#BFDBFE] flex items-center justify-between gap-2">
                    <span className="text-xs font-mono tabular-nums font-black text-[#1D4ED8]">
                      {mode === 'duel'
                        ? (isEn ? '7-Round Duel' : '7 Turlu Yarış')
                        : (isEn ? `Level ${unlocked}/20` : `${unlocked}/20. seviye`)}
                    </span>
                    <span className="w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-150 group-hover:translate-x-0.5 shadow-xs bg-[#1A73F8] text-white">
                      <ArrowRight size={14} strokeWidth={3} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* ALT İPUCU SATIRI */}
          <div className="w-full px-4 py-2.5 rounded-2xl bg-white/95 border-2 border-[#93C5FD] shadow-sm flex items-center gap-2.5 text-xs sm:text-sm text-[#14213D] shrink-0">
            <Lightbulb size={16} className="text-[#FF6B00] shrink-0" />
            <span>
              {isEn ? (
                <><strong className="text-[#C2410C]">Tip:</strong> Scan row by row and watch expressions, directions, shapes, and colors carefully.</>
              ) : (
                <><strong className="text-[#C2410C]">İpucu:</strong> Satır satır tara; yüz ifadelerine, yönlere, renklere ve küçük detaylara dikkat et.</>
              )}
            </span>
          </div>
        </main>
      ) : mode === 'solo' ? (
        /* ==================== 1 KİŞİLİK AKTİF OYUN ALANI ==================== */
        <main className="relative z-10 flex-1 flex flex-col items-center justify-between px-2.5 sm:px-5 py-2 sm:py-2.5 overflow-hidden min-h-0 max-w-6xl w-full mx-auto gap-2">
          {/* OYUN ÜST ALT-ÇUBUĞU: ← Oyunlar | Başlık | Seviye Seçici */}
          <div className="w-full flex items-center justify-between gap-2 shrink-0 px-3 py-1.5 rounded-2xl bg-white/95 border-2 border-[#3B82F6] shadow-xs">
            <button
              type="button"
              onClick={handleBackToLobby}
              className="px-3 py-1.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] text-xs font-black text-[#1D4ED8] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={14} />
              <span>{isEn ? 'Games' : 'Oyunlar'}</span>
            </button>

            <div className="flex-1 flex flex-col items-center text-center min-w-0 px-1">
              {roundStatus === 'found' ? (
                <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-base font-black text-[#00B84B] truncate">
                  <Check size={16} className="shrink-0" />
                  <span className="truncate">
                    {isEn ? `Awesome! ${activeSpec.diffLabelEn}` : `Harika! ${activeSpec.diffLabel}`}
                  </span>
                </div>
              ) : (
                <>
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#1D4ED8]">
                    {isEn ? `${categoryTitle} · Level ${currentLevel}` : `${categoryTitle} · ${currentLevel}. Seviye`}
                  </span>
                  <h2 className="text-sm sm:text-lg md:text-xl font-black text-[#14213D] tracking-tight leading-tight truncate max-w-full">
                    {isEn ? 'Find the odd one out' : 'Diğerlerinden farklı olanı bul'}
                  </h2>
                </>
              )}
            </div>

            {/* Seviye Geçiş Kontrolü + Mobil Süre */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="sm:hidden text-xs font-mono tabular-nums font-black text-[#1D4ED8] mr-1">
                {formatClock(timeLeft)}
              </span>
              <div className="flex items-center bg-[#F3F8FF] border border-[#BFDBFE] rounded-xl p-0.5">
                <button
                  type="button"
                  disabled={currentLevel <= 1}
                  onClick={() => setupSoloLevel(activeCategory, currentLevel - 1)}
                  className="w-7 h-7 rounded-lg hover:bg-[#DBEAFE] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-[#1D4ED8] cursor-pointer"
                  title={isEn ? 'Previous Level' : 'Önceki Seviye'}
                >
                  <ChevronLeft size={15} />
                </button>
                <span className="px-2 text-xs font-mono tabular-nums font-black text-[#14213D] whitespace-nowrap">
                  {isEn ? `Level ${currentLevel}` : `Seviye ${currentLevel}`}
                </span>
                <button
                  type="button"
                  disabled={currentLevel >= maxUnlocked || currentLevel >= 20}
                  onClick={() => setupSoloLevel(activeCategory, currentLevel + 1)}
                  className="w-7 h-7 rounded-lg hover:bg-[#DBEAFE] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-[#1D4ED8] cursor-pointer"
                  title={isEn ? 'Next Unlocked Level' : 'Sonraki Açık Seviye'}
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* ANA KART TAHTASI */}
          <div className="relative flex-1 w-full min-h-0 flex items-center justify-center">
            <div
              className="relative w-full h-full max-w-[1120px] rounded-2xl sm:rounded-3xl bg-[#F3F8FF]/95 border-[2.5px] border-[#3B82F6] shadow-[0_10px_28px_rgba(15,23,42,0.16)] p-2.5 sm:p-4 flex items-center justify-center overflow-hidden"
            >
              <div
                className="w-full h-full grid gap-1.5 sm:gap-2.5 md:gap-3"
                style={{
                  gridTemplateColumns: `repeat(${activeSpec.cols}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${activeSpec.rows}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: totalTiles }).map((_, idx) => {
                  const isOdd = idx === oddIndex;
                  const isRevealed = (roundStatus === 'found' || roundStatus === 'timeout') && isOdd;
                  const isWrong = wrongTileIdx === idx;
                  const rowIdx = Math.floor(idx / activeSpec.cols);
                  const isHintedRow = hintRow === rowIdx && roundStatus === 'playing';

                  return (
                    <button
                      key={`${activeCategory}-${currentLevel}-${roundSeed}-${idx}`}
                      type="button"
                      onClick={() => handleSoloTileClick(idx)}
                      style={{
                        transform: isRevealed ? 'scale(1.04)' : undefined,
                      }}
                      className={`relative w-full h-full min-h-0 min-w-0 rounded-xl sm:rounded-2xl bg-white border-2 flex items-center justify-center p-1.5 sm:p-2.5 transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#1A73F8] ${
                        isRevealed
                          ? 'border-[#00B84B] ring-4 ring-emerald-300 shadow-md z-20'
                          : isWrong
                            ? 'border-rose-500 bg-rose-50 ring-3 ring-rose-300 scale-95'
                            : isHintedRow
                              ? 'border-[#FF6B00] ring-2 ring-orange-300 bg-[#FFF8EE] hover:scale-[1.03]'
                              : 'border-[#93C5FD] shadow-xs hover:border-[#3B82F6] hover:scale-[1.03] hover:z-10 active:scale-95'
                      }`}
                    >
                      <div className="w-full h-full max-w-[144px] max-h-[144px] flex items-center justify-center">
                        <TileArtwork category={activeCategory} spec={activeSpec} isOdd={isOdd} />
                      </div>

                      {isRevealed && (
                        <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#00B84B] text-white border-2 border-white shadow flex items-center justify-center">
                          <Check size={14} strokeWidth={3.5} />
                        </span>
                      )}

                      {isWrong && (
                        <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black shadow">
                          {isEn ? '-2s' : '-2sn'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ALT SÜRE ÇUBUĞU */}
          <div className="w-full max-w-[1120px] flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/95 border border-[#93C5FD] shadow-xs shrink-0">
            <span className="text-[11px] sm:text-xs text-[#14213D] font-bold whitespace-nowrap flex items-center gap-1.5 shrink-0">
              <AlertCircle size={13} className="text-[#FF6B00] shrink-0" />
              <span className="hidden xs:inline">
                {isEn ? 'Each wrong tap deducts 2 seconds.' : 'Yanlış dokunuş süreden 2 saniye götürür.'}
              </span>
              <span className="xs:hidden">{isEn ? 'Wrong: -2s' : 'Yanlış: -2 sn'}</span>
            </span>
            <div className="flex-1 h-2.5 sm:h-3 rounded-full bg-[#E2E8F0] border border-[#CBD5E1] overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${timerBarColor} transition-all duration-100`}
                style={{ width: `${timePct}%` }}
              />
            </div>
            <span
              className={`text-xs font-mono tabular-nums font-black shrink-0 px-2 py-0.5 rounded-full ${
                timeLeft <= 8 ? 'bg-rose-600 text-white' : 'bg-[#1E293B] text-white'
              }`}
            >
              {formatClock(timeLeft)}
            </span>
          </div>
        </main>
      ) : (
        /* ==================== 2 KİŞİLİK DÜELLO ARENASI ==================== */
        <main className="relative z-10 flex-1 flex flex-col items-center justify-between px-2 sm:px-4 py-2 overflow-hidden min-h-0 w-full max-w-7xl mx-auto gap-2">
          {/* DÜELLO ÜST BİLGİ SATIRI */}
          <div className="w-full flex items-center justify-between gap-2 shrink-0 px-3 py-1.5 rounded-2xl bg-white/95 border-2 border-[#3B82F6] shadow-xs">
            <button
              type="button"
              onClick={handleBackToLobby}
              className="px-3 py-1.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] text-xs font-black text-[#1D4ED8] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft size={14} />
              <span>Oyunlar</span>
            </button>

            <div className="text-center flex-1 min-w-0">
              {duelRoundWinner !== null ? (
                <span className="text-xs sm:text-sm font-black text-[#00B84B]">
                  {duelRoundWinner === 1 ? p1Label : p2Label} {isEn ? 'spotted it!' : 'farkı yakaladı!'} ({isEn ? activeSpec.diffLabelEn : activeSpec.diffLabel})
                </span>
              ) : (
                <span className="text-xs sm:text-sm font-black text-[#14213D]">
                  {isEn
                    ? `First to spot the odd one scores · First to ${DUEL_WIN_TARGET} points wins`
                    : `Farklı olanı ilk bulan puanı kapar · İlk ${DUEL_WIN_TARGET} puana ulaşan kazanır`}
                </span>
              )}
            </div>

            <span className="px-2.5 py-1 rounded-xl bg-[#1E293B] text-white text-xs font-mono tabular-nums font-black whitespace-nowrap">
              {isEn ? `Round ${duelRound}` : `Tur ${duelRound}`}
            </span>
          </div>

          {/* YAN YANA 2 OYUNCU TAHTASI */}
          <div className="flex-1 w-full min-h-0 grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5">
            {([1, 2] as const).map(player => {
              const isP1 = player === 1;
              const isFrozen = isP1 ? duelFreeze.p1 : duelFreeze.p2;
              const wrongIdx = isP1 ? duelWrongTile.p1 : duelWrongTile.p2;
              const score = isP1 ? duelScores.p1 : duelScores.p2;
              const name = isP1 ? p1Label : p2Label;
              const studentAvatar = isP1 ? p1Student?.avatar : p2Student?.avatar;

              return (
                <div
                  key={player}
                  className={`relative flex flex-col min-h-0 rounded-2xl sm:rounded-3xl p-2 sm:p-3 border-[2.5px] shadow-[0_10px_28px_rgba(15,23,42,0.16)] ${
                    isP1
                      ? 'bg-[#F3F8FF]/95 border-[#3B82F6]'
                      : 'bg-[#FFF8EE]/95 border-[#F97316]'
                  }`}
                >
                  {/* Oyuncu Başlığı */}
                  <div className="flex items-center justify-between gap-2 pb-2 px-1 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                          isP1 ? 'bg-[#1A73F8] text-white' : 'bg-[#FF6B00] text-white'
                        }`}
                      >
                        {studentAvatar || (isP1 ? '1' : '2')}
                      </span>
                      <span className={`font-black text-xs sm:text-sm truncate ${isP1 ? 'text-[#1D4ED8]' : 'text-[#C2410C]'}`}>
                        {name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2, 3].map(dot => (
                        <span
                          key={dot}
                          className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                            dot < score
                              ? isP1
                                ? 'bg-[#1A73F8] border-[#1D4ED8] scale-110'
                                : 'bg-[#FF6B00] border-[#C2410C] scale-110'
                              : 'bg-white border-slate-300'
                          }`}
                        />
                      ))}
                      <span className="text-xs font-mono tabular-nums font-black text-[#14213D] ml-1">
                        {score}/{DUEL_WIN_TARGET}
                      </span>
                    </div>
                  </div>

                  {/* Oyuncunun Kart Izgarası */}
                  <div
                    className={`relative flex-1 min-h-0 rounded-2xl bg-white border-2 p-2 overflow-hidden ${
                      isP1 ? 'border-[#BFDBFE]' : 'border-[#FDBA74]'
                    }`}
                  >
                    <div
                      className="w-full h-full grid gap-1.5 sm:gap-2"
                      style={{
                        gridTemplateColumns: `repeat(${activeSpec.cols}, minmax(0, 1fr))`,
                        gridTemplateRows: `repeat(${activeSpec.rows}, minmax(0, 1fr))`,
                      }}
                    >
                      {Array.from({ length: totalTiles }).map((_, idx) => {
                        const isOdd = idx === oddIndex;
                        const isRevealed = roundStatus === 'found' && isOdd;
                        const isWrong = wrongIdx === idx;

                        return (
                          <button
                            key={`duel-${player}-${duelRound}-${roundSeed}-${idx}`}
                            type="button"
                            disabled={isFrozen || roundStatus !== 'playing'}
                            onClick={() => handleDuelTileClick(player, idx)}
                            style={{
                              transform: isRevealed ? 'scale(1.04)' : undefined,
                            }}
                            className={`relative w-full h-full min-h-0 min-w-0 rounded-xl bg-white border-2 flex items-center justify-center p-1.5 transition-transform duration-150 cursor-pointer disabled:cursor-not-allowed ${
                              isRevealed
                                ? 'border-[#00B84B] ring-4 ring-emerald-300 z-20'
                                : isWrong
                                  ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300'
                                  : isP1
                                    ? 'border-[#93C5FD] hover:border-[#3B82F6] hover:scale-[1.03] active:scale-95'
                                    : 'border-[#FDBA74] hover:border-[#F97316] hover:scale-[1.03] active:scale-95'
                            }`}
                          >
                            <div className="w-full h-full max-w-[110px] max-h-[110px] flex items-center justify-center">
                              <TileArtwork category={activeCategory} spec={activeSpec} isOdd={isOdd} />
                            </div>
                            {isRevealed && (
                              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#00B84B] text-white border border-white flex items-center justify-center">
                                <Check size={12} strokeWidth={3.5} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Yanlış Dokunuş Donma Perdesi */}
                    {isFrozen && roundStatus === 'playing' && (
                      <div className="absolute inset-0 bg-rose-100/80 backdrop-blur-[1px] flex items-center justify-center z-30">
                        <div className="px-4 py-2 rounded-xl bg-rose-600 text-white font-black text-xs sm:text-sm shadow-lg flex items-center gap-1.5">
                          <X size={16} strokeWidth={3} />
                          <span>{isEn ? 'Wrong! Short pause...' : 'Yanlış! Kısa mola...'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ÖĞRENCİ SEÇİM ÇUBUĞU (Uygulamamızın standart sınıf entegrasyonu) */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
          <StudentAvatarDock
            students={students}
            currentGrade={2}
            playerCount={mode === 'duel' ? 2 : 1}
            selectedStudentIds={mode === 'duel' ? selectedStudentIds : [selectedStudentIds?.[0] || null]}
            onSelectStudentForPlayer={(pIdx, sId) => {
              if (onSelectStudentForPlayer) onSelectStudentForPlayer(pIdx, sId);
            }}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={playMp3}
          />
        </div>
      )}

      {/* KURALLAR MODALI */}
      {showRulesModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="max-w-lg w-full bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 shadow-[0_16px_44px_rgba(15,23,42,0.25)] flex flex-col text-[#14213D] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3 border-b-2 border-[#BFDBFE] pb-3">
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#1D4ED8]">
                  {isEn ? 'Spot the Odd One · How to Play?' : 'Farklı Olanı Bul · Nasıl Oynanır?'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isEn ? '6 Categories · 120 Levels · Solo & 2-Player Duel' : '6 Kategori · 120 Seviye · Tek Kişi & 2 Kişilik Düello'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="w-8 h-8 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-700">
              <div className="p-3 rounded-2xl bg-[#F3F8FF] border border-[#BFDBFE]">
                <strong className="text-[#1D4ED8] block mb-0.5">
                  {isEn ? '1. Spot the Subtle Detail' : '1. Küçük Ayrıntıyı Yakala'}
                </strong>
                {isEn
                  ? 'All tiles on the board match except ONE tile that shows a different icon, orientation, or subtle twist.'
                  : 'Tahtadaki tüm kartlar birbirinin aynısıdır — yalnızca 1 tanesinde farklı bir simge, yön veya küçük bir ayrıntı bulunur.'}
              </div>
              <div className="p-3 rounded-2xl bg-[#FFF8EE] border border-[#FDBA74]">
                <strong className="text-[#C2410C] block mb-0.5">
                  {isEn ? '2. Timer & Mistake Penalty (Solo)' : '2. Süre ve Hata Cezası (Tek Kişi)'}
                </strong>
                {isEn
                  ? 'As levels go up, the board grows from 6 up to 15 tiles. Each wrong tap deducts 2 seconds. You can use the Hint button once per level.'
                  : 'Seviye yükseldikçe kart sayısı 6\'dan 15\'e kadar artar. Her yanlış dokunuş sürenden 2 saniye götürür. Zorlandığında her seviyede 1 kez İpucu butonunu kullanabilirsin.'}
              </div>
              <div className="p-3 rounded-2xl bg-[#F2FDF6] border border-[#86EFAC]">
                <strong className="text-[#15803D] block mb-0.5">
                  {isEn ? '3. 2-Player Duel Mode' : '3. 2 Kişilik Düello Modu'}
                </strong>
                {isEn
                  ? `Two players race side by side on the same board! First to tap the odd tile scores. A wrong tap freezes that player for 1.5s. First to ${DUEL_WIN_TARGET} points wins.`
                  : `İki oyuncu aynı bulmacada yan yana yarışır! Farklı kartı ilk dokunan puanı kapar. Yanlış dokunan oyuncu 1.5 saniye bekler. İlk ${DUEL_WIN_TARGET} puana ulaşan düelloyu kazanır.`}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowRulesModal(false)}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm uppercase tracking-wide cursor-pointer transition-colors"
            >
              {isEn ? 'Got It, Let\'s Play' : 'Anladım, Oyuna Başla'}
            </button>
          </div>
        </div>
      )}

      {/* SÜRE DOLDU MODALI (Tek Kişi) */}
      {view === 'play' && mode === 'solo' && roundStatus === 'timeout' && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="max-w-sm w-full bg-white border-[2.5px] border-rose-500 rounded-3xl p-5 shadow-[0_16px_44px_rgba(15,23,42,0.25)] flex flex-col items-center text-center text-[#14213D]">
            <div className="w-14 h-14 rounded-full bg-rose-50 border-2 border-rose-400 flex items-center justify-center mb-3 text-rose-600">
              <Clock size={28} />
            </div>
            <h3 className="text-xl font-black text-[#14213D] mb-1">{isEn ? 'Time\'s Up!' : 'Süre Doldu!'}</h3>
            <p className="text-xs sm:text-sm text-slate-600 mb-3 font-medium">
              {isEn ? 'The difference was:' : 'Fark şuydu:'}{' '}
              <strong className="text-[#C2410C]">{isEn ? activeSpec.diffLabelEn : activeSpec.diffLabel}</strong>
            </p>
            <div className="w-full flex items-center gap-2">
              <button
                type="button"
                onClick={() => setupSoloLevel(activeCategory, currentLevel)}
                className="flex-1 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm cursor-pointer transition-colors"
              >
                {isEn ? 'Try Again' : 'Tekrar Dene'}
              </button>
              <button
                type="button"
                onClick={handleBackToLobby}
                className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-[#14213D] font-bold text-sm border-2 border-slate-300 cursor-pointer transition-colors"
              >
                {isEn ? 'Games' : 'Oyunlar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 20/20 KATEGORİ TAMAMLANDI MODALI */}
      {view === 'play' && mode === 'solo' && roundStatus === 'category_complete' && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="max-w-sm w-full bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 shadow-[0_16px_44px_rgba(15,23,42,0.25)] flex flex-col items-center text-center text-[#14213D]">
            <div className="w-16 h-16 rounded-2xl bg-[#FFF8EE] border-2 border-[#FDBA74] shadow-xs flex items-center justify-center mb-3">
              <Trophy size={32} className="text-[#FF6B00]" />
            </div>
            <span className="text-xs font-black text-[#1D4ED8] uppercase tracking-widest mb-1">
              {isEn ? '20 / 20 Levels Complete' : '20 / 20 Seviye Tamamlandı'}
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#14213D] mb-1.5">
              {isEn ? `${categoryTitle} Master!` : `${categoryTitle} Ustası!`}
            </h3>
            <p className="text-slate-600 text-xs sm:text-sm mb-4 font-medium">
              {isEn
                ? 'You spotted every hidden difference across all levels!'
                : 'Bütün seviyelerdeki gizli farkları başarıyla yakaladın!'}
            </p>
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => setupSoloLevel(activeCategory, 1)}
                className="flex-1 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm cursor-pointer transition-colors"
              >
                {isEn ? 'Play Again' : 'Baştan Oyna'}
              </button>
              <button
                type="button"
                onClick={handleBackToLobby}
                className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-[#14213D] font-bold text-sm border-2 border-slate-300 cursor-pointer transition-colors"
              >
                {isEn ? 'Other Games' : 'Diğer Oyunlar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2 KİŞİLİK DÜELLO KAZANANI MODALI */}
      {view === 'play' && mode === 'duel' && roundStatus === 'duel_over' && duelMatchWinner !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="max-w-sm w-full bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 shadow-[0_16px_44px_rgba(15,23,42,0.25)] flex flex-col items-center text-center text-[#14213D]">
            <div
              className={`w-16 h-16 rounded-2xl border-2 shadow-xs flex items-center justify-center mb-3 ${
                duelMatchWinner === 1
                  ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1A73F8]'
                  : 'bg-[#FFF8EE] border-[#FDBA74] text-[#FF6B00]'
              }`}
            >
              <Trophy size={32} />
            </div>
            <span className="text-xs font-black text-[#1D4ED8] uppercase tracking-widest mb-1">
              {isEn ? 'Duel Over' : 'Düello Bitti'}
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#14213D] mb-1.5">
              {duelMatchWinner === 1 ? p1Label : p2Label} {isEn ? 'Won!' : 'Kazandı!'}
            </h3>
            <div className="w-full flex items-center justify-center gap-4 text-xs font-mono tabular-nums mb-4 py-2 px-3 rounded-xl bg-[#F3F8FF] border border-[#BFDBFE]">
              <span className="text-[#1D4ED8] font-black">
                {p1Label}: {duelScores.p1}
              </span>
              <span className="text-slate-400">|</span>
              <span className="text-[#EA580C] font-black">
                {p2Label}: {duelScores.p2}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => setupDuelRound(activeCategory, 1, true)}
                className="flex-1 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm cursor-pointer transition-colors"
              >
                {isEn ? 'Rematch' : 'Tekrar Düello'}
              </button>
              <button
                type="button"
                onClick={handleBackToLobby}
                className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-[#14213D] font-bold text-sm border-2 border-slate-300 cursor-pointer transition-colors"
              >
                {isEn ? 'Games' : 'Oyunlar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

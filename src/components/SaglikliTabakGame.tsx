import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, RotateCcw, Volume2, Home, ChevronLeft, ChevronRight,
  Utensils, Heart, CheckCircle2, XCircle
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';
import { SMARTBOARD_1P_CARD_WRAPPER, SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  isHealthy: boolean;
  category: 'Protein' | 'Sebze/Meyve' | 'Tahıl' | 'Süt Ürünü' | 'Abur Cubur';
  explanation: string;
}

export const FOOD_ITEMS: FoodItem[] = [
  { id: 'f-1', name: 'Haşlanmış Yumurta', emoji: '🥚', isHealthy: true, category: 'Protein', explanation: 'Yumurta kaslarımızın gelişimi için harika bir protein kaynağıdır.' },
  { id: 'f-2', name: 'Gazlı İçecek / Kola', emoji: '🥤', isHealthy: false, category: 'Abur Cubur', explanation: 'Aşırı şeker ve asit içerir, dişlere ve mideye zararlıdır.' },
  { id: 'f-3', name: 'Taze Brokoli', emoji: '🥦', isHealthy: true, category: 'Sebze/Meyve', explanation: 'Bol vitamin ve lif içerir, bağışıklık sistemimizi güçlendirir.' },
  { id: 'f-4', name: 'Patates Cipsi', emoji: '🍟', isHealthy: false, category: 'Abur Cubur', explanation: 'Aşırı yağlı ve tuzludur, sağlığımıza faydası yoktur.' },
  { id: 'f-5', name: 'Taze Süt', emoji: '🥛', isHealthy: true, category: 'Süt Ürünü', explanation: 'Kalsiyum deposudur, kemiklerimizi ve dişlerimizi güçlendirir.' },
  { id: 'f-6', name: 'Kırmızı Elma', emoji: '🍎', isHealthy: true, category: 'Sebze/Meyve', explanation: 'C vitamini kaynağıdır, hastalıklara karşı korur.' },
  { id: 'f-7', name: 'Renkli Şekerleme & Lolipop', emoji: '🍭', isHealthy: false, category: 'Abur Cubur', explanation: 'Dişleri çürütür ve sağlığımıza yararlı besin değeri taşımaz.' },
  { id: 'f-8', name: 'Izgara Balık', emoji: '🐟', isHealthy: true, category: 'Protein', explanation: 'Omega-3 ve protein bakımından çok zengindir, zekayı geliştirir.' },
  { id: 'f-9', name: 'Tam Buğday Ekmeği', emoji: '🍞', isHealthy: true, category: 'Tahıl', explanation: 'Bize gün boyu koşup oynayabilmemiz için sağlıklı enerji verir.' },
  { id: 'f-10', name: 'Çıtır Havuç', emoji: '🥕', isHealthy: true, category: 'Sebze/Meyve', explanation: 'A vitamini içerir, gözlerimizin sağlıklı görmesini destekler.' }
];

export const getRandomFoods = (count: number = 8): FoodItem[] => {
  const shuffled = [...FOOD_ITEMS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

interface SaglikliTabakGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  playerCountMode?: 1 | 2 | 3;
  onSwitchPlayerCountMode?: (mode: 1 | 2 | 3) => void;
  students?: Student[];
  selectedStudentId?: string | null;
  selectedStudentIds?: (string | null)[];
  onSelectStudent?: (id: string | null) => void;
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

type PlayerMode = 1 | 2 | 3;

interface PlayerState {
  id: number;
  name: string;
  colorName: 'rose' | 'blue' | 'emerald';
  score: number;
  foodIndex: number;
  chosenHealthy: boolean | null;
  isCorrect: boolean | null;
  showFeedback: boolean;
  plate: string[];
}

export const SaglikliTabakGame: React.FC<SaglikliTabakGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  playerCountMode = 1,
  onSwitchPlayerCountMode,
  students,
  selectedStudentId,
  selectedStudentIds,
  onSelectStudent,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted
}) => {
  const [playerMode, setPlayerMode] = useState<PlayerMode>(playerCountMode || 1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [roundWinner, setRoundWinner] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState<boolean>(false);

  const [foods, setFoods] = useState<FoodItem[]>(() => getRandomFoods(8));

  useEffect(() => {
    if (playerCountMode) {
      setPlayerMode(playerCountMode);
    }
  }, [playerCountMode]);

  const triggerSound = useCallback((src: string) => {
    if (soundEnabled && playMp3) {
      try {
        playMp3(src);
      } catch (err) {
        console.error(err);
      }
    }
  }, [soundEnabled, playMp3]);

  // Student selection state
  const [internalSelectedIds, setInternalSelectedIds] = useState<(string | null)[]>([
    selectedStudentIds?.[0] || selectedStudentId || null,
    selectedStudentIds?.[1] || null,
    selectedStudentIds?.[2] || null
  ]);

  useEffect(() => {
    if (selectedStudentIds && selectedStudentIds.length > 0) {
      setInternalSelectedIds([
        selectedStudentIds[0] || null,
        selectedStudentIds[1] || null,
        selectedStudentIds[2] || null
      ]);
    } else if (selectedStudentId !== undefined) {
      setInternalSelectedIds(prev => [selectedStudentId, prev[1] || null, prev[2] || null]);
    }
  }, [selectedStudentIds, selectedStudentId]);

  const effectiveSelectedStudentIds = useMemo(() => {
    if (selectedStudentIds && selectedStudentIds.length > 0) {
      return selectedStudentIds;
    }
    return internalSelectedIds;
  }, [selectedStudentIds, internalSelectedIds]);

  const handleSelectStudentForPlayer = (pIdx: number, studentId: string | null) => {
    setInternalSelectedIds(prev => {
      const updated = [...prev];
      updated[pIdx] = studentId;
      return updated;
    });
    if (onSelectStudentForPlayer) {
      onSelectStudentForPlayer(pIdx, studentId);
    } else if (pIdx === 0 && onSelectStudent) {
      onSelectStudent(studentId);
    }
    triggerSound('/op.mp3');
  };

  const createInitialPlayers = useCallback((count: number): PlayerState[] => {
    const list: PlayerState[] = [];
    const colors: ('rose' | 'blue' | 'emerald')[] = ['rose', 'blue', 'emerald'];
    const names = ['1. Şef', '2. Şef', '3. Şef'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? 'Tabak Şefi' : names[i],
        colorName: colors[i],
        score: 0,
        foodIndex: 0,
        chosenHealthy: null,
        isCorrect: null,
        showFeedback: false,
        plate: []
      });
    }
    return list;
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() => createInitialPlayers(playerMode));

  useEffect(() => {
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
  }, [playerMode, createInitialPlayers]);

  const handleSwitchMode = (mode: PlayerMode) => {
    setPlayerMode(mode);
    if (onSwitchPlayerCountMode) {
      onSwitchPlayerCountMode(mode);
    }
    triggerSound('/op.mp3');
  };

  const handleChoice = (playerIndex: number, isHealthyChoice: boolean) => {
    const p = players[playerIndex];
    if (p.showFeedback || gameOver) return;

    const currentFood = foods[p.foodIndex % foods.length];
    const isCorrect = isHealthyChoice === currentFood.isHealthy;

    if (isCorrect) {
      triggerSound('/coin.mp3');
      if (onQuestionAnswered) onQuestionAnswered(true, playerIndex);
    } else {
      triggerSound('/hata.mp3');
      if (onQuestionAnswered) onQuestionAnswered(false, playerIndex);
    }

    setPlayers(prev => {
      const next = [...prev];
      const target = { ...next[playerIndex] };
      target.chosenHealthy = isHealthyChoice;
      target.isCorrect = isCorrect;
      target.showFeedback = true;
      if (isCorrect) {
        target.score += 10;
        if (currentFood.isHealthy) {
          target.plate = [...target.plate, currentFood.emoji];
        }
      }
      next[playerIndex] = target;
      return next;
    });

    setTimeout(() => {
      setPlayers(prev => {
        const next = [...prev];
        const target = { ...next[playerIndex] };
        const nextIdx = target.foodIndex + 1;

        if (nextIdx >= 5) {
          setGameOver(true);
          setRoundWinner(playerIndex);
          triggerSound('/para.mp3');
          onGameCompleted?.(playerIndex, playerMode);
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } else {
          target.foodIndex = nextIdx;
          target.chosenHealthy = null;
          target.isCorrect = null;
          target.showFeedback = false;
        }
        next[playerIndex] = target;
        return next;
      });
    }, 1300);
  };

  const handleResetGame = () => {
    setFoods(getRandomFoods(8));
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
    triggerSound('/op.mp3');
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-sky-100 text-[#14213D]"
    >
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ DOĞA VE SAĞLIKLI YAŞAM ARKA PLANI */}
      <ActivityBackground theme="doga" />

      {/* Main Game Area */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-1.5 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0">
        {playerMode === 1 && players[0] ? (() => {
          const sPlayer = players[0];
          const currentFood = foods[sPlayer.foodIndex % foods.length];
          const sStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;
          const cleanTheme = getCleanArithmeticTheme(0);

          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              <div className={SMARTBOARD_1P_CARD_WRAPPER}>
                <div className={`flex flex-col ${cleanTheme.cardBg} border-[2.5px] ${cleanTheme.cardBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl justify-between overflow-hidden min-h-0 relative ${SMARTBOARD_1P_CARD_HEIGHT}`}>

                  {/* TOP WHITE HEADER BAR */}
                  <div className={`flex items-center justify-between gap-2 px-3 sm:px-5 py-2 sm:py-2.5 bg-white border-b-2 ${cleanTheme.headerBorder} shrink-0 w-full`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {sStudent ? (
                        <div
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br ${sStudent.avatarBg || 'from-amber-400 to-yellow-500'} border-2 border-[#3B82F6] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0`}
                          title={`Aktif Öğrenci: ${sStudent.name}`}
                        >
                          {sStudent.avatar}
                        </div>
                      ) : (
                        <img src="/MENUIKON/grid_icon_28.webp" alt="Etkinlik" className="h-6 w-6 sm:h-7 sm:w-7 object-contain shrink-0" />
                      )}
                      <div className="flex items-center min-w-0 gap-1.5">
                        <span className={`font-black text-sm sm:text-base ${cleanTheme.headerAccent} tracking-tight truncate`}>
                          {sStudent ? sStudent.name : '1. Öğrenci'}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-500 truncate">
                          • {sPlayer.foodIndex + 1}/5 • Sağlıklı Tabak
                        </span>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-[#1E293B] rounded-xl px-3 py-0.5 flex flex-col items-center leading-none shadow-xs shrink-0">
                      <span className="text-[9px] font-black tracking-wider text-slate-500 uppercase">PUAN</span>
                      <span className="text-sm sm:text-base font-black text-[#1D4ED8] tabular-nums">{sPlayer.score}</span>
                    </div>
                  </div>

                  {/* CENTER: BRIGHT QUESTION CANVAS */}
                  <div className="flex-1 flex flex-col items-center justify-between p-3 sm:p-5 text-center overflow-hidden min-h-0 w-full">
                    <div className="flex items-center gap-2 px-4 py-1 rounded-full bg-white border border-[#BFDBFE] text-[#1D4ED8] font-black text-xs sm:text-sm md:text-base shadow-xs shrink-0">
                      🥗 Bu yiyecek sağlıklı bir besin mi, yoksa zararlı abur cubur mu?
                    </div>

                    <div className="flex flex-col items-center justify-center my-auto gap-2.5 py-1">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-3xl bg-white border-2 border-[#BFDBFE] flex items-center justify-center shadow-sm">
                        <span className="text-6xl sm:text-7xl md:text-8xl animate-bounce">
                          {currentFood.emoji}
                        </span>
                      </div>
                      <div className="text-xl sm:text-2xl md:text-3xl font-black text-[#14213D] text-center tracking-tight mt-1">
                        {currentFood.name}
                      </div>
                    </div>

                    {sPlayer.showFeedback && (
                      <div className="p-2.5 rounded-xl bg-white border-2 border-[#3B82F6] text-xs sm:text-sm text-[#14213D] text-center animate-fade-in shrink-0 w-full shadow-sm">
                        <span className={`font-black mr-1.5 ${currentFood.isHealthy ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {currentFood.isHealthy ? '✓ Sağlıklı Besin' : '✗ Abur Cubur'}:
                        </span>
                        <span className="font-semibold">{currentFood.explanation}</span>
                      </div>
                    )}
                  </div>

                  {/* BOTTOM: FLUSH WHITE ANSWER DOCK */}
                  <div className={`grid grid-cols-2 gap-2.5 sm:gap-3.5 w-full shrink-0 p-3 sm:p-4 bg-white border-t ${cleanTheme.footerBorder}`}>
                    {([
                      { isHealthyVal: true, label: 'Sağlıklı Besin', icon: '🥗', desc: 'Vücudumuza faydalı ve besleyici' },
                      { isHealthyVal: false, label: 'Abur Cubur', icon: '🚫', desc: 'Aşırı yağlı, şekerli veya zararlı' }
                    ] as const).map(({ isHealthyVal, label, icon, desc }) => {
                      const isChosen = sPlayer.chosenHealthy === isHealthyVal;
                      const isRight = isHealthyVal === currentFood.isHealthy;

                      let btnStyle = isHealthyVal
                        ? 'border-emerald-700 bg-[#00B84B] hover:bg-emerald-600 text-white'
                        : 'border-rose-700 bg-rose-600 hover:bg-rose-500 text-white';

                      if (sPlayer.showFeedback) {
                        if (isRight) {
                          btnStyle = 'bg-emerald-600 text-white border-emerald-700 ring-4 ring-emerald-300 scale-[1.02]';
                        } else if (isChosen && !isRight) {
                          btnStyle = 'bg-rose-600 text-white border-rose-700 ring-4 ring-rose-300';
                        } else {
                          btnStyle = 'opacity-40 border-slate-300 bg-slate-200 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={label}
                          disabled={sPlayer.showFeedback}
                          onClick={() => handleChoice(0, isHealthyVal)}
                          className={`fast-quiz-btn relative flex items-center justify-center gap-3 p-3 sm:p-4 min-h-[60px] sm:min-h-[72px] rounded-2xl border-2 transition-all cursor-pointer active:scale-95 shadow-sm ${btnStyle}`}
                        >
                          <span className="text-3xl sm:text-4xl md:text-5xl shrink-0">{icon}</span>
                          <div className="text-left">
                            <span className="text-base sm:text-lg md:text-xl font-black uppercase tracking-wider block">
                              {label}
                            </span>
                            <span className="text-xs sm:text-sm opacity-90 font-bold block">
                              {desc}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                </div>
              </div>
            </div>
          );
        })() : (
        <div className={`w-full flex-1 grid gap-2 sm:gap-2.5 ${
          playerMode === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : playerMode === 2 ? 'grid-cols-2' : 'grid-cols-3'
        } min-h-0 items-stretch`}>
          {players.map((player, pIdx) => {
            const currentFood = foods[player.foodIndex % foods.length];
            const pStudent = effectiveSelectedStudentIds[pIdx]
              ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
              : null;
            const displayName = pStudent ? pStudent.name : player.name;
            const cleanTheme = getCleanArithmeticTheme(pIdx);

            return (
              <div
                key={player.id}
                className={`rounded-2xl border-[2.5px] ${cleanTheme.cardBg} ${cleanTheme.cardBorder} flex flex-col justify-between shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden`}
              >
                {/* 1. BÖLÜM: Flush White Header */}
                <div className={`flex items-center justify-between bg-white border-b-2 ${cleanTheme.headerBorder} px-3 py-1.5 shrink-0`}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`font-black text-xs sm:text-sm ${cleanTheme.headerAccent} truncate`}>
                      {displayName}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-slate-500">
                      • {player.foodIndex + 1}/5
                    </span>
                  </div>
                  <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2 py-0.5 leading-none shrink-0">
                    <span className={`font-black text-xs ${cleanTheme.headerAccent}`}>{player.score} P</span>
                  </div>
                </div>

                {/* Tabak Görünümü (Toplanan Sağlıklı Besinler) */}
                <div className="flex items-center justify-between px-3 py-1 bg-white/80 border-b border-[#E2E8F0] shrink-0">
                  <span className="text-[10px] sm:text-xs font-bold text-[#14213D]">
                    🥗 Sağlıklı Tabağım:
                  </span>
                  <div className="flex items-center gap-1">
                    {player.plate.length === 0 ? (
                      <span className="text-[10px] text-slate-400 italic">Tabak boş</span>
                    ) : (
                      player.plate.map((em, idx) => (
                        <span key={idx} className="text-sm sm:text-base animate-bounce">{em}</span>
                      ))
                    )}
                  </div>
                </div>

                {/* 2. BÖLÜM: Yiyecek Kartı */}
                <div className="flex-1 min-h-0 p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1.5 sm:gap-2 text-center">
                  <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-white border-2 border-[#BFDBFE] flex items-center justify-center shadow-xs shrink-0">
                    <span className="text-5xl sm:text-6xl animate-bounce">
                      {currentFood.emoji}
                    </span>
                  </div>
                  <div className="text-lg sm:text-xl md:text-2xl font-black text-[#14213D] text-center tracking-tight">
                    {currentFood.name}
                  </div>
                  <span className={`px-3 py-0.5 rounded-full bg-white text-[11px] sm:text-xs font-black ${cleanTheme.headerAccent} border ${cleanTheme.headerBorder}`}>
                    {currentFood.category}
                  </span>

                  {player.showFeedback && (
                    <div className="p-1.5 rounded-lg bg-white border border-[#BFDBFE] text-[10px] sm:text-xs text-[#14213D] text-center animate-fade-in shrink-0 w-full">
                      <span className={`font-black block ${currentFood.isHealthy ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {currentFood.isHealthy ? '✓ Sağlıklı ve Faydalı Besin!' : '✗ Zararlı Abur Cubur!'}
                      </span>
                      <span className="line-clamp-2 font-semibold">{currentFood.explanation}</span>
                    </div>
                  )}
                </div>

                {/* 3. BÖLÜM: Flush White Karar Butonları */}
                <div className={`grid grid-cols-2 gap-2 p-2 sm:p-2.5 bg-white border-t ${cleanTheme.footerBorder} shrink-0`}>
                  <button
                    disabled={player.showFeedback}
                    onClick={() => handleChoice(pIdx, true)}
                    className={`py-2 sm:py-2.5 px-2 rounded-xl font-black text-xs sm:text-sm border-2 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 active:scale-95 shadow-xs ${
                      player.showFeedback
                        ? currentFood.isHealthy
                          ? 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-300 scale-[1.02]'
                          : 'opacity-40 bg-slate-200 border-slate-300 text-slate-500'
                        : 'bg-[#00B84B] hover:bg-emerald-600 text-white border-emerald-700'
                    }`}
                  >
                    <span className="text-xl sm:text-2xl leading-none">🥗</span>
                    <span>SAĞLIKLI BESİN</span>
                  </button>

                  <button
                    disabled={player.showFeedback}
                    onClick={() => handleChoice(pIdx, false)}
                    className={`py-2 sm:py-2.5 px-2 rounded-xl font-black text-xs sm:text-sm border-2 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 active:scale-95 shadow-xs ${
                      player.showFeedback
                        ? !currentFood.isHealthy
                          ? 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-300 scale-[1.02]'
                          : 'opacity-40 bg-slate-200 border-slate-300 text-slate-500'
                        : 'bg-rose-600 hover:bg-rose-500 text-white border-rose-700'
                    }`}
                  >
                    <span className="text-xl sm:text-2xl leading-none">🚫</span>
                    <span>ABUR CUBUR</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </main>

      {/* Student Avatar Dock (Single Row) */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
          <StudentAvatarDock
            students={students}
            currentGrade={2}
            playerCount={playerMode}
            selectedStudentIds={effectiveSelectedStudentIds}
            onSelectStudentForPlayer={handleSelectStudentForPlayer}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={triggerSound}
          />
        </div>
      )}

      {/* Victory Modal */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/55 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 sm:p-7 max-w-md w-full shadow-[0_14px_40px_rgba(15,23,42,0.28)] text-center flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-[#F3F8FF] border-2 border-[#3B82F6] flex items-center justify-center text-3xl shadow-sm">
              👨‍🍳
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#14213D] uppercase">
              Tebrikler Usta Şef!
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              Vücudumuz için en faydalı besinleri seçerek harika ve dengeli bir tabak hazırladın!
            </p>

            <div className="w-full flex items-center justify-center gap-2 py-2">
              {players.map((p, idx) => {
                const st = effectiveSelectedStudentIds[idx]
                  ? students?.find(s => s.id === effectiveSelectedStudentIds[idx])
                  : null;
                const pt = getCleanArithmeticTheme(idx);
                return (
                  <div key={p.id} className={`flex-1 ${pt.cardBg} border-2 ${pt.cardBorder} rounded-xl p-2`}>
                    <span className={`text-[11px] block font-bold ${pt.headerAccent} truncate`}>
                      {st ? st.name : p.name}
                    </span>
                    <span className="text-base font-black text-[#14213D]">{p.score} P</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <button
                onClick={handleResetGame}
                className="flex-1 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs sm:text-sm shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={15} /> Tekrar Oyna
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14213D] border border-slate-300 font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                Menüye Dön
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

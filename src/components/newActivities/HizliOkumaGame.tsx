import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Play, Pause, Eye, Zap, Triangle, ArrowRight, CheckCircle2, AlertCircle, Shuffle } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';
import {
  PYRAMIDS,
  buildFreshDeck,
  buildFreshPyramidOrder,
  recordRecentPyramid,
  recordRecentTarget,
  type FlashCardItem,
  type WordTier,
} from '../../data/hizliOkumaData';

type ReadTab = 'takistoskop' | 'piramit' | 'goz';
type StageMode = 'auto' | WordTier;

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTierForProgress(stageMode: StageMode, completedCount: number): WordTier {
  if (stageMode !== 'auto') return stageMode;
  if (completedCount < 4) return 1;
  if (completedCount < 9) return 2;
  return 3;
}

export const HizliOkumaGame: React.FC<NewActivityCommonProps> = ({
  grade,
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students,
  selectedStudentIds,
  onSelectStudentForPlayer,
  onOpenRoster,
  onAnswerRecorded,
}) => {
  const [tab, setTab] = useState<ReadTab>('takistoskop');
  const [score, setScore] = useState(0);

  // Takistoskop - Kademeli 1 / 2 / 3 kelime + sürekli değişen, geçmişi hatırlayan tekrarsız deste
  const [flashMs, setFlashMs] = useState<number>(grade <= 2 ? 900 : 500);
  const [stageMode, setStageMode] = useState<StageMode>('auto');
  const [completedRounds, setCompletedRounds] = useState<number>(0);

  const decksRef = useRef<Record<WordTier, FlashCardItem[]>>({
    1: buildFreshDeck(1),
    2: buildFreshDeck(2),
    3: buildFreshDeck(3),
  });
  const lastTargetRef = useRef<Record<WordTier, string | null>>({
    1: null,
    2: null,
    3: null,
  });

  const drawNextCard = useCallback((tier: WordTier): { card: FlashCardItem; options: string[] } => {
    let deck = decksRef.current[tier];
    if (deck.length === 0) {
      const exclude = lastTargetRef.current[tier] ? new Set([lastTargetRef.current[tier]!]) : new Set<string>();
      deck = buildFreshDeck(tier, exclude);
      if (deck.length > 1 && deck[0].target === lastTargetRef.current[tier]) {
        [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
      }
    }
    const [card, ...rest] = deck;
    decksRef.current[tier] = rest;
    lastTargetRef.current[tier] = card.target;
    recordRecentTarget(card.target);
    return {
      card,
      options: shuffleArray([card.target, ...card.distractors]),
    };
  }, []);

  const [activeRound, setActiveRound] = useState<{ card: FlashCardItem; options: string[] }>(() =>
    drawNextCard(1)
  );
  const [flashPhase, setFlashPhase] = useState<'ready' | 'showing' | 'choose'>('ready');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [flashFeedback, setFlashFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const flashTimer = useRef<number | null>(null);

  // Piramit — açılışta rastgele ve yakın geçmişten kaçınan tekrarsız sıra
  const pyramidOrderRef = useRef<number[]>(buildFreshPyramidOrder());
  const [pyramidPos, setPyramidPos] = useState<number>(0);
  const [activeRow, setActiveRow] = useState(0);

  const pyramidIdx = pyramidOrderRef.current[pyramidPos] ?? 0;

  const advancePyramid = useCallback(() => {
    const nextPos = pyramidPos + 1;
    if (nextPos >= pyramidOrderRef.current.length) {
      const currentIdx = pyramidOrderRef.current[pyramidPos];
      const nextOrder = buildFreshPyramidOrder();
      if (nextOrder.length > 1 && nextOrder[0] === currentIdx) {
        [nextOrder[0], nextOrder[nextOrder.length - 1]] = [nextOrder[nextOrder.length - 1], nextOrder[0]];
      }
      pyramidOrderRef.current = nextOrder;
      setPyramidPos(0);
      recordRecentPyramid(PYRAMIDS[nextOrder[0]][0]);
    } else {
      setPyramidPos(nextPos);
      recordRecentPyramid(PYRAMIDS[pyramidOrderRef.current[nextPos]][0]);
    }
    setActiveRow(0);
  }, [pyramidPos]);

  useEffect(() => {
    recordRecentPyramid(PYRAMIDS[pyramidIdx][0]);
  }, [pyramidIdx]);

  // Göz takip (Sıfır React re-render - doğrudan DOM güncellemesi)
  const [eyeRunning, setEyeRunning] = useState(false);
  const [eyePattern, setEyePattern] = useState<'horizontal' | 'infinity' | 'zigzag'>('horizontal');
  const [eyeSpeed, setEyeSpeed] = useState<number>(1.2);
  const eyeDotRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const currentFlash = activeRound.card;
  const flashOptions = activeRound.options;

  useEffect(() => {
    return () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!eyeRunning || tab !== 'goz') {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      return;
    }
    const start = performance.now();
    let lastPaint = 0;
    const tick = (now: number) => {
      if (!document.hidden && (!lastPaint || now - lastPaint >= 33)) {
        lastPaint = now;
        const t = ((now - start) / 1000) * eyeSpeed;
        let x = 50;
        let y = 50;
        if (eyePattern === 'horizontal') {
          x = 50 + Math.sin(t * 2.2) * 42;
          y = 25 + ((Math.floor(t * 0.7) % 3) * 25);
        } else if (eyePattern === 'infinity') {
          x = 50 + Math.sin(t * 1.8) * 40;
          y = 50 + Math.sin(t * 3.6) * 26;
        } else {
          const cycle = (t * 0.8) % 1;
          x = 12 + ((t * 38) % 76);
          y = 18 + cycle * 64;
        }
        if (eyeDotRef.current) {
          eyeDotRef.current.style.left = `${x.toFixed(2)}%`;
          eyeDotRef.current.style.top = `${y.toFixed(2)}%`;
        }
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [eyeRunning, eyePattern, eyeSpeed, tab]);

  const handleStageModeChange = (nextMode: StageMode) => {
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    setStageMode(nextMode);
    const nextTier = getTierForProgress(nextMode, completedRounds);
    setActiveRound(drawNextCard(nextTier));
    setFlashPhase('ready');
    setSelectedChoice(null);
    setFlashFeedback(null);
    playMp3?.('/op.mp3');
  };

  const handleSwapUpcomingCard = () => {
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    const currentTier = getTierForProgress(stageMode, completedRounds);
    setActiveRound(drawNextCard(currentTier));
    setFlashPhase('ready');
    setSelectedChoice(null);
    setFlashFeedback(null);
    playMp3?.('/op.mp3');
  };

  const startFlash = () => {
    playMp3?.('/op.mp3');
    setFlashFeedback(null);
    setSelectedChoice(null);
    setFlashPhase('showing');
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      setFlashPhase('choose');
    }, flashMs);
  };

  const handleFlashPick = (choice: string) => {
    if (flashFeedback) return;
    setSelectedChoice(choice);
    const nextCompleted = completedRounds + 1;
    setCompletedRounds(nextCompleted);

    if (choice === currentFlash.target) {
      playMp3?.('/alkis.mp3');
      const bonus = currentFlash.tier === 3 ? 25 : currentFlash.tier === 2 ? 20 : 15;
      setScore((s) => s + bonus);
      onAnswerRecorded?.(true, 0);
      const levelUpMsg =
        stageMode === 'auto' && nextCompleted === 4
          ? ' Harika! Şimdi 2 kelimelik aşamaya geçiyorsun!'
          : stageMode === 'auto' && nextCompleted === 9
          ? ' Muhteşem! Şimdi cümle aşamasına geçiyorsun!'
          : '';
      setFlashFeedback({
        ok: true,
        text: `Süper gözler! Doğru yanıt: ${currentFlash.target}.${levelUpMsg}`,
      });
      if (nextCompleted % 4 === 0) {
        confetti({ particleCount: 45, spread: 55, origin: { y: 0.65 } });
      }
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setFlashFeedback({
        ok: false,
        text: `Ekranda "${currentFlash.target}" görünmüştü. Sonraki kartta dikkatle bak!`,
      });
    }
  };

  const handleNextFlash = () => {
    const nextTier = getTierForProgress(stageMode, completedRounds);
    setActiveRound(drawNextCard(nextTier));
    setFlashPhase('ready');
    setSelectedChoice(null);
    setFlashFeedback(null);
    playMp3?.('/op.mp3');
  };

  const tierLabel =
    currentFlash.tier === 1
      ? 'Aşama 1 • Tek Kelime'
      : currentFlash.tier === 2
      ? 'Aşama 2 • İki Kelime'
      : 'Aşama 3 • Cümle';

  const flashTextSizeClass =
    currentFlash.tier === 1
      ? 'text-4xl sm:text-6xl md:text-7xl'
      : currentFlash.tier === 2
      ? 'text-3xl sm:text-5xl md:text-6xl'
      : currentFlash.target.length > 26
      ? 'text-xl sm:text-3xl md:text-4xl'
      : 'text-2xl sm:text-4xl md:text-5xl';

  const optionTextSizeClass =
    currentFlash.tier === 3
      ? 'text-base sm:text-xl leading-snug'
      : 'text-lg sm:text-2xl';

  return (
    <NewActivityShell
      title="Hızlı Okuma ve Göz Egzersizi"
      subject="Türkçe"
      grade={grade}
      score={score}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        if (flashTimer.current) window.clearTimeout(flashTimer.current);
        decksRef.current = {
          1: buildFreshDeck(1),
          2: buildFreshDeck(2),
          3: buildFreshDeck(3),
        };
        setCompletedRounds(0);
        const startTier = getTierForProgress(stageMode, 0);
        setActiveRound(drawNextCard(startTier));
        setFlashPhase('ready');
        setSelectedChoice(null);
        setFlashFeedback(null);
        pyramidOrderRef.current = buildFreshPyramidOrder();
        setPyramidPos(0);
        setActiveRow(0);
        setEyeRunning(false);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      headerCenter={
        <div className="inline-flex rounded-xl bg-[#EFF6FF] p-1 border border-[#BFDBFE] flex-wrap">
          <button
            type="button"
            onClick={() => setTab('takistoskop')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer transition ${
              tab === 'takistoskop' ? 'bg-[#1A73F8] text-white shadow-sm' : 'text-[#1D4ED8] hover:bg-[#DBEAFE]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Takistoskop
          </button>
          <button
            type="button"
            onClick={() => setTab('piramit')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer transition ${
              tab === 'piramit' ? 'bg-[#1A73F8] text-white shadow-sm' : 'text-[#1D4ED8] hover:bg-[#DBEAFE]'
            }`}
          >
            <Triangle className="w-3.5 h-3.5" /> Kelime Piramidi
          </button>
          <button
            type="button"
            onClick={() => setTab('goz')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer transition ${
              tab === 'goz' ? 'bg-[#1A73F8] text-white shadow-sm' : 'text-[#1D4ED8] hover:bg-[#DBEAFE]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Göz Takip
          </button>
        </div>
      }
    >
      {tab === 'takistoskop' && (
        <div className="h-full flex flex-col items-center justify-center gap-3 sm:gap-4 py-1 max-w-4xl mx-auto">
          {/* Üst Kontrol Barı: Süre + Kelime Sayısı Aşaması */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-[#BFDBFE] rounded-2xl px-3 py-2 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-600 uppercase mr-1">Süre:</span>
              {[1200, 800, 500, 300].map((ms) => (
                <button
                  key={ms}
                  type="button"
                  onClick={() => setFlashMs(ms)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black tabular-nums border cursor-pointer transition ${
                    flashMs === ms
                      ? 'bg-[#1A73F8] text-white border-[#1D4ED8] shadow-xs'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {ms} ms
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-600 uppercase mr-1">Zorluk:</span>
              {(
                [
                  { id: 'auto', label: 'Otomatik (1→2→3)' },
                  { id: 1, label: '1 Kelime' },
                  { id: 2, label: '2 Kelime' },
                  { id: 3, label: 'Cümle' },
                ] as const
              ).map((st) => (
                <button
                  key={String(st.id)}
                  type="button"
                  onClick={() => handleStageModeChange(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black border cursor-pointer transition ${
                    stageMode === st.id
                      ? 'bg-[#1A73F8] text-white border-[#1D4ED8] shadow-xs'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Odak Kutusu */}
          <div className="w-full min-h-[190px] sm:min-h-[225px] md:min-h-[250px] bg-white border-2 border-[#3B82F6] rounded-3xl shadow-[0_6px_20px_rgba(59,130,246,0.12)] flex flex-col items-center justify-center relative px-5 py-6">
            <div className="absolute top-3 left-4 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] font-black text-xs sm:text-sm tracking-wide">
              {tierLabel}
            </div>
            <div className="absolute top-3.5 w-3.5 h-3.5 rounded-full bg-[#FF6B00] ring-4 ring-[#FFEDD5]" />
            <div className="absolute top-3 right-4 px-2.5 py-1 rounded-full bg-[#1E293B] text-white font-black text-xs tabular-nums">
              Tur #{completedRounds + 1}
            </div>

            {flashPhase === 'ready' && (
              <div className="flex flex-col items-center gap-3">
                <p className="text-slate-600 font-bold text-sm sm:text-lg text-center">
                  Üstteki turuncu noktaya odaklan ve hazır olunca başlat!
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={startFlash}
                    className="px-8 py-4 rounded-2xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xl sm:text-2xl shadow-[0_4px_0_rgba(29,78,216,0.55)] inline-flex items-center gap-2.5 cursor-pointer active:scale-95 transition"
                  >
                    <Play className="w-6 h-6" />
                    {currentFlash.tier === 1
                      ? 'Kelimeyi Göster'
                      : currentFlash.tier === 2
                      ? '2 Kelimeyi Göster'
                      : 'Cümleyi Göster'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSwapUpcomingCard}
                    title="Farklı bir kart seç"
                    className="px-4 py-4 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border-2 border-[#93C5FD] text-[#1D4ED8] font-black text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
                  >
                    <Shuffle className="w-4 h-4" />
                    Değiştir
                  </button>
                </div>
              </div>
            )}
            {flashPhase === 'showing' && (
              <span
                className={`${flashTextSizeClass} font-reading font-black text-[#14213D] tracking-wide text-center leading-tight`}
              >
                {currentFlash.target}
              </span>
            )}
            {flashPhase === 'choose' && (
              <span className="text-xl sm:text-3xl font-reading font-black text-[#1D4ED8] text-center">
                {currentFlash.tier === 1
                  ? 'Ekranda hangi kelime belirdi?'
                  : currentFlash.tier === 2
                  ? 'Ekranda hangi kelime grubu belirdi?'
                  : 'Ekranda hangi cümle belirdi?'}
              </span>
            )}
          </div>

          {flashPhase === 'choose' && (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white border-2 border-[#BFDBFE] rounded-2xl p-3">
              {flashOptions.map((opt) => {
                const isTarget = opt === currentFlash.target;
                const isSelected = selectedChoice === opt;
                let optClass =
                  'bg-[#1A73F8] hover:bg-[#155FE0] active:bg-[#104CC2] border-transparent text-white shadow-[0_3px_0_rgba(29,78,216,0.55)]';

                if (flashFeedback) {
                  if (isTarget) {
                    optClass = 'bg-emerald-500 border-emerald-600 text-white shadow-[0_3px_0_rgba(5,150,105,0.55)] scale-[1.01]';
                  } else if (isSelected && !isTarget) {
                    optClass = 'bg-rose-500 border-rose-600 text-white shadow-[0_3px_0_rgba(225,29,72,0.55)]';
                  } else {
                    optClass = 'bg-slate-200 border-slate-300 text-slate-500 opacity-70';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(flashFeedback)}
                    onClick={() => handleFlashPick(opt)}
                    className={`py-4 sm:py-5 px-5 rounded-xl border-2 font-reading font-black cursor-pointer transition active:scale-[0.98] ${optionTextSizeClass} ${optClass}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {flashFeedback && (
            <div
              className={`w-full rounded-2xl p-3.5 sm:p-4 border-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                flashFeedback.ok
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-rose-50 border-rose-400 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm sm:text-lg font-reading">
                {flashFeedback.ok ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
                )}
                <span>{flashFeedback.text}</span>
              </div>
              <button
                type="button"
                onClick={handleNextFlash}
                className="shrink-0 px-5 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer shadow-[0_3px_0_rgba(29,78,216,0.55)]"
              >
                Sonraki Kart <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'piramit' && (
        <div className="max-w-4xl mx-auto py-1 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 className="text-lg sm:text-2xl font-black text-[#14213D]">
              Ortadaki çizgiye bakarak her satırı tek bakışta oku!
            </h2>
            <span className="px-3 py-1 rounded-xl bg-white border-2 border-[#93C5FD] text-[#1D4ED8] font-black text-xs sm:text-sm">
              Piramit {pyramidPos + 1} / {PYRAMIDS.length}
            </span>
          </div>

          <div className="relative bg-white border-2 border-[#3B82F6] rounded-3xl p-4 sm:p-6 shadow-[0_6px_20px_rgba(59,130,246,0.12)] space-y-2 overflow-hidden">
            {/* Dikey Odak Çizgisi */}
            <div className="pointer-events-none absolute top-4 bottom-4 left-1/2 -translate-x-1/2 w-0.5 bg-rose-400/70" />

            {PYRAMIDS[pyramidIdx].map((line, idx) => {
              const isCurrent = idx === activeRow;
              return (
                <button
                  key={line}
                  type="button"
                  onClick={() => setActiveRow(idx)}
                  className={`relative z-10 w-full py-2.5 sm:py-3 px-4 rounded-xl text-center font-reading transition cursor-pointer ${
                    isCurrent
                      ? 'bg-[#EFF6FF] border-2 border-[#3B82F6] text-[#14213D] font-black text-xl sm:text-2xl md:text-3xl shadow-xs'
                      : 'text-slate-600 font-bold text-base sm:text-xl hover:bg-[#F3F8FF]'
                  }`}
                >
                  {line}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                advancePyramid();
              }}
              className="px-5 py-3 rounded-2xl bg-white hover:bg-[#EFF6FF] border-2 border-[#93C5FD] text-[#1D4ED8] font-black text-sm sm:text-base shadow-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" /> Farklı Piramit
            </button>
            <button
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                if (activeRow + 1 < PYRAMIDS[pyramidIdx].length) {
                  setActiveRow((r) => r + 1);
                } else {
                  advancePyramid();
                  setScore((s) => s + 15);
                }
              }}
              className="px-7 py-3.5 rounded-2xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-base sm:text-lg shadow-[0_4px_0_rgba(29,78,216,0.55)] cursor-pointer"
            >
              {activeRow + 1 < PYRAMIDS[pyramidIdx].length ? 'Sonraki Satıra İn ↓' : 'Yeni Piramide Geç →'}
            </button>
          </div>
        </div>
      )}

      {tab === 'goz' && (
        <div className="max-w-5xl mx-auto py-1 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-[#BFDBFE] rounded-2xl px-3 py-2 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'horizontal', label: 'Satır Takibi' },
                  { id: 'infinity', label: 'Sonsuzluk (∞)' },
                  { id: 'zigzag', label: 'Zikzak' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setEyePattern(p.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black border cursor-pointer transition ${
                    eyePattern === p.id
                      ? 'bg-[#1A73F8] text-white border-[#1D4ED8]'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { val: 0.75, label: 'Yavaş' },
                { val: 1.25, label: 'Orta' },
                { val: 1.9, label: 'Hızlı' },
              ].map((sp) => (
                <button
                  key={sp.label}
                  type="button"
                  onClick={() => setEyeSpeed(sp.val)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black border cursor-pointer transition ${
                    eyeSpeed === sp.val
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setEyeRunning((r) => !r)}
                className="px-4 py-1.5 rounded-xl bg-[#00B84B] hover:bg-[#00A140] text-white font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer shadow-[0_2px_0_rgba(5,150,105,0.55)]"
              >
                {eyeRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {eyeRunning ? 'Durdur' : 'Başlat'}
              </button>
            </div>
          </div>

          <div className="relative w-full h-80 sm:h-96 bg-white rounded-3xl border-2 border-[#3B82F6] shadow-[0_6px_20px_rgba(59,130,246,0.12)] overflow-hidden">
            <div className="absolute top-3 inset-x-0 text-center text-sm sm:text-base font-extrabold text-[#1D4ED8]">
              Başını sabit tut, yalnızca gözlerinle parlak noktayı takip et!
            </div>
            <div
              ref={eyeDotRef}
              style={{ left: '50%', top: '50%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-[#1A73F8] to-[#FF6B00] border-4 border-white shadow-[0_0_24px_rgba(26,115,248,0.55)]"
            />
          </div>
        </div>
      )}
    </NewActivityShell>
  );
};

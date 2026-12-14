import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Volume2,
  VolumeX,
  Lightbulb,
  Trophy,
  Sparkles,
  CheckCircle2,
  XCircle,
  Users,
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import { YerliSavunmaVehicleArt } from './YerliSavunmaVehicleArt';
import {
  YerliGameId,
  YerliVehicle,
  VehicleDomain,
  DOMAIN_META,
  YERLI_VEHICLES,
  SavunmaMathQuestion,
  generateSavunmaMathProblem,
  Activity5Round,
  buildActivity5Deck,
  shuffleArray,
} from '../data/yerliSavunmaData';

export interface YerliSavunmaGamesProps {
  activeGame: YerliGameId;
  initialGrade?: number | null;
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
type MathGrade = 1 | 2 | 3 | 4;

const TOTAL_ROUNDS = 6;

const GAME_META: Record<
  YerliGameId,
  {
    title: string;
    subtitle: string;
    badge: string;
    accentBorder: string;
    accentGlow: string;
  }
> = {
  yerli_teknoloji_filosu: {
    title: 'Yerli Teknoloji Filosu',
    subtitle: 'Kara • Hava • Deniz Sınıflandırma',
    badge: 'Yerli Malı Haftası',
    accentBorder: 'border-sky-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(56,189,248,0.22)]',
  },
  yerli_muhendislik_atolyesi: {
    title: 'Yerli Mühendislik Atölyesi',
    subtitle: 'Görevi Oku • Doğru Aracı Seç',
    badge: 'Savunma Teknolojileri',
    accentBorder: 'border-amber-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(251,191,36,0.22)]',
  },
  yerli_kimim_ben: {
    title: 'Kimim Ben? Yerli Araç Tahmini',
    subtitle: 'İpuçlarını Aç • Aracı Keşfet',
    badge: '3 İpucu • 30 Puan',
    accentBorder: 'border-emerald-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(52,211,153,0.22)]',
  },
  yerli_savunma_matematik: {
    title: 'Savunma Sanayii Matematik Görevi',
    subtitle: '1–4. Sınıf Seviyeli Problemler',
    badge: 'Matematik Görevi',
    accentBorder: 'border-indigo-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(129,140,248,0.22)]',
  },
  yerli_uretim_dedektifi: {
    title: 'Yerli Üretim Dedektifi',
    subtitle: 'Yerli Ürünü Bul & Doğru / Yanlış',
    badge: 'Yerli Bilinç',
    accentBorder: 'border-rose-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(251,113,133,0.22)]',
  },
};

interface MissionQuizRound {
  target: YerliVehicle;
  choices: YerliVehicle[];
}

interface PlayerRoundDeck {
  classifyVehicles: YerliVehicle[];
  missionRounds: MissionQuizRound[];
  clueRounds: MissionQuizRound[];
  mathRounds: SavunmaMathQuestion[];
  detectiveRounds: Activity5Round[];
}

interface PlayerState {
  id: number;
  name: string;
  colorName: 'rose' | 'blue' | 'emerald';
  score: number;
  correctCount: number;
  roundIndex: number;
  clueLevel: 1 | 2 | 3; // For Kimim Ben (1 -> 30P, 2 -> 20P, 3 -> 10P)
  chosenKey: string | null;
  isCorrect: boolean | null;
  showFeedback: boolean;
  feedbackText: string;
  deck: PlayerRoundDeck;
}

function buildChoiceOptions(target: YerliVehicle, pool: YerliVehicle[], count: number = 4): YerliVehicle[] {
  const distractors = shuffleArray(pool.filter((v) => v.id !== target.id)).slice(0, count - 1);
  return shuffleArray([target, ...distractors]);
}

function buildPlayerDeck(mathGrade: MathGrade): PlayerRoundDeck {
  const classifyVehicles = shuffleArray(YERLI_VEHICLES).slice(0, TOTAL_ROUNDS);
  const missionTargets = shuffleArray(YERLI_VEHICLES).slice(0, TOTAL_ROUNDS);
  const clueTargets = shuffleArray(YERLI_VEHICLES).slice(0, TOTAL_ROUNDS);

  const missionRounds: MissionQuizRound[] = missionTargets.map((target) => ({
    target,
    choices: buildChoiceOptions(target, YERLI_VEHICLES, 4),
  }));

  const clueRounds: MissionQuizRound[] = clueTargets.map((target) => ({
    target,
    choices: buildChoiceOptions(target, YERLI_VEHICLES, 4),
  }));

  const mathRounds: SavunmaMathQuestion[] = Array.from({ length: TOTAL_ROUNDS }, () =>
    generateSavunmaMathProblem(mathGrade)
  );

  const detectiveRounds = buildActivity5Deck(TOTAL_ROUNDS);

  return {
    classifyVehicles,
    missionRounds,
    clueRounds,
    mathRounds,
    detectiveRounds,
  };
}

export const YerliSavunmaGames: React.FC<YerliSavunmaGamesProps> = ({
  activeGame,
  initialGrade,
  onClose,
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
  onGameCompleted,
}) => {
  const normalizedInitialGrade: MathGrade =
    initialGrade && initialGrade >= 1 && initialGrade <= 4 ? (initialGrade as MathGrade) : 2;

  const [playerMode, setPlayerMode] = useState<PlayerMode>(playerCountMode || 1);
  const [mathGrade, setMathGrade] = useState<MathGrade>(normalizedInitialGrade);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);

  const timeoutsRef = useRef<number[]>([]);
  const gameOverRef = useRef<boolean>(false);

  const clearPendingTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearPendingTimeouts();
  }, [clearPendingTimeouts]);

  useEffect(() => {
    if (playerCountMode && playerCountMode !== playerMode) {
      setPlayerMode(playerCountMode);
    }
  }, [playerCountMode, playerMode]);

  const triggerSound = useCallback(
    (src: string) => {
      if (soundEnabled && playMp3) {
        try {
          playMp3(src);
        } catch (err) {
          console.error(err);
        }
      }
    },
    [soundEnabled, playMp3]
  );

  // Student selection syncing
  const [internalSelectedIds, setInternalSelectedIds] = useState<(string | null)[]>([
    selectedStudentIds?.[0] || selectedStudentId || null,
    selectedStudentIds?.[1] || null,
    selectedStudentIds?.[2] || null,
  ]);

  useEffect(() => {
    if (selectedStudentIds && selectedStudentIds.length > 0) {
      setInternalSelectedIds([
        selectedStudentIds[0] || null,
        selectedStudentIds[1] || null,
        selectedStudentIds[2] || null,
      ]);
    } else if (selectedStudentId !== undefined) {
      setInternalSelectedIds((prev) => [selectedStudentId, prev[1] || null, prev[2] || null]);
    }
  }, [selectedStudentIds, selectedStudentId]);

  const effectiveSelectedStudentIds = useMemo(() => {
    if (selectedStudentIds && selectedStudentIds.length > 0) {
      return selectedStudentIds;
    }
    return internalSelectedIds;
  }, [selectedStudentIds, internalSelectedIds]);

  const handleSelectStudent = (pIdx: number, studentId: string | null) => {
    setInternalSelectedIds((prev) => {
      const next = [...prev];
      next[pIdx] = studentId;
      return next;
    });
    if (onSelectStudentForPlayer) {
      onSelectStudentForPlayer(pIdx, studentId);
    } else if (pIdx === 0 && onSelectStudent) {
      onSelectStudent(studentId);
    }
    triggerSound('/op.mp3');
  };

  const createPlayers = useCallback((count: PlayerMode, gradeForMath: MathGrade): PlayerState[] => {
    const colors: ('rose' | 'blue' | 'emerald')[] = ['rose', 'blue', 'emerald'];
    const labels = ['1. Oyuncu', '2. Oyuncu', '3. Oyuncu'];
    return Array.from({ length: count }, (_, idx) => ({
      id: idx + 1,
      name: count === 1 ? 'Yerli Kaşif' : labels[idx],
      colorName: colors[idx],
      score: 0,
      correctCount: 0,
      roundIndex: 0,
      clueLevel: 1,
      chosenKey: null,
      isCorrect: null,
      showFeedback: false,
      feedbackText: '',
      deck: buildPlayerDeck(gradeForMath),
    }));
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() =>
    createPlayers(playerMode, mathGrade)
  );

  const resetSession = useCallback(
    (nextMode: PlayerMode = playerMode, nextGrade: MathGrade = mathGrade) => {
      clearPendingTimeouts();
      gameOverRef.current = false;
      setGameOver(false);
      setWinnerIndex(null);
      setPlayers(createPlayers(nextMode, nextGrade));
    },
    [clearPendingTimeouts, createPlayers, mathGrade, playerMode]
  );

  // Reset cleanly whenever activeGame, playerMode, or mathGrade changes
  useEffect(() => {
    resetSession(playerMode, mathGrade);
  }, [activeGame, playerMode, mathGrade, resetSession]);

  const handleSwitchMode = (mode: PlayerMode) => {
    if (mode === playerMode) return;
    setPlayerMode(mode);
    onSwitchPlayerCountMode?.(mode);
    triggerSound('/op.mp3');
  };

  const handleSwitchMathGrade = (grade: MathGrade) => {
    if (grade === mathGrade) return;
    setMathGrade(grade);
    triggerSound('/op.mp3');
  };

  const handleRevealNextClue = (playerIdx: number) => {
    setPlayers((prev) =>
      prev.map((p, i) => {
        if (i !== playerIdx || p.showFeedback || p.clueLevel >= 3) return p;
        return { ...p, clueLevel: (p.clueLevel + 1) as 1 | 2 | 3 };
      })
    );
    triggerSound('/op.mp3');
  };

  const submitAnswer = (
    playerIdx: number,
    chosenKey: string,
    isCorrect: boolean,
    pointsEarned: number,
    feedbackText: string
  ) => {
    if (gameOverRef.current) return;
    const currentPlayer = players[playerIdx];
    if (!currentPlayer || currentPlayer.showFeedback) return;

    if (isCorrect) {
      triggerSound('/coin.mp3');
      onQuestionAnswered?.(true, playerIdx);
    } else {
      triggerSound('/hata.mp3');
      onQuestionAnswered?.(false, playerIdx);
    }

    setPlayers((prev) =>
      prev.map((p, idx) => {
        if (idx !== playerIdx) return p;
        return {
          ...p,
          chosenKey,
          isCorrect,
          showFeedback: true,
          feedbackText,
          score: isCorrect ? p.score + pointsEarned : p.score,
          correctCount: isCorrect ? p.correctCount + 1 : p.correctCount,
        };
      })
    );

    const timerId = window.setTimeout(() => {
      if (gameOverRef.current) return;

      setPlayers((prev) => {
        const target = prev[playerIdx];
        if (!target) return prev;
        const nextRound = target.roundIndex + 1;

        if (nextRound >= TOTAL_ROUNDS) {
          gameOverRef.current = true;
          // Determine winner by highest score (tie-break by finisher)
          let bestIdx = playerIdx;
          let bestScore = -1;
          prev.forEach((pl, i) => {
            if (pl.score > bestScore) {
              bestScore = pl.score;
              bestIdx = i;
            }
          });
          setWinnerIndex(bestIdx);
          setGameOver(true);
          triggerSound('/para.mp3');
          onGameCompleted?.(bestIdx, playerMode);
          confetti({
            particleCount: 85,
            spread: 72,
            origin: { y: 0.6 },
          });
          return prev;
        }

        return prev.map((p, idx) =>
          idx === playerIdx
            ? {
                ...p,
                roundIndex: nextRound,
                clueLevel: 1,
                chosenKey: null,
                isCorrect: null,
                showFeedback: false,
                feedbackText: '',
              }
            : p
        );
      });
    }, 1350);

    timeoutsRef.current.push(timerId);
  };

  const meta = GAME_META[activeGame];

  const renderPlayerContent = (player: PlayerState, pIdx: number) => {
    const isSolo = playerMode === 1;
    const isTriple = playerMode === 3;

    /* ---------------- 1. TEKNOLOJİ FİLOSU (KARA / HAVA / DENİZ) ---------------- */
    if (activeGame === 'yerli_teknoloji_filosu') {
      const vehicle = player.deck.classifyVehicles[player.roundIndex % TOTAL_ROUNDS];
      return (
        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          <div
            className={`relative flex-1 min-h-0 flex flex-col items-center justify-center rounded-2xl bg-[#070f21]/90 border border-white/15 overflow-hidden ${
              isSolo ? 'p-3 sm:p-4' : 'p-2'
            }`}
          >
            <div
              className={`w-full overflow-hidden rounded-xl border border-white/15 shadow-lg bg-slate-950 ${
                isSolo
                  ? 'max-w-lg aspect-[16/9]'
                  : isTriple
                  ? 'aspect-[16/9] max-h-[155px]'
                  : 'aspect-[16/9] max-h-[210px]'
              }`}
            >
              <YerliSavunmaVehicleArt artKey={vehicle.artKey} alt={vehicle.name} />
            </div>

            <div className="mt-2 text-center px-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-200 text-[10px] sm:text-xs font-black uppercase tracking-wider mb-1">
                <span>🇹🇷 {vehicle.producer}</span>
              </div>
              <h3
                className={`font-black text-white tracking-wide leading-tight ${
                  isSolo ? 'text-xl sm:text-2xl' : isTriple ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
                }`}
              >
                {vehicle.name}
              </h3>
              <p
                className={`text-slate-300 font-semibold mt-0.5 line-clamp-2 ${
                  isSolo ? 'text-xs sm:text-sm' : 'text-[11px] sm:text-xs'
                }`}
              >
                {vehicle.tagline}
              </p>
            </div>
          </div>

          {player.showFeedback && (
            <div
              className={`px-2.5 py-1.5 rounded-xl border text-center animate-fade-in shrink-0 ${
                player.isCorrect
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                  : 'bg-rose-950/90 border-rose-400 text-rose-100'
              }`}
            >
              <span className="font-black text-xs sm:text-sm mr-1">
                {player.isCorrect ? 'Harika!' : 'Dikkat!'}
              </span>
              <span className="text-[11px] sm:text-xs font-medium">{player.feedbackText}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 shrink-0">
            {(['kara', 'hava', 'deniz'] as VehicleDomain[]).map((domain) => {
              const dm = DOMAIN_META[domain];
              const isChosen = player.chosenKey === domain;
              const isRight = vehicle.category === domain;
              let btnClass = dm.buttonBg;
              if (player.showFeedback) {
                if (isRight) {
                  btnClass = 'bg-emerald-600 border-emerald-300 text-white ring-2 ring-emerald-300';
                } else if (isChosen) {
                  btnClass = 'bg-rose-600 border-rose-300 text-white ring-2 ring-rose-300';
                } else {
                  btnClass = 'bg-slate-800/70 border-slate-700 text-slate-500 opacity-45';
                }
              }

              return (
                <button
                  key={domain}
                  type="button"
                  disabled={player.showFeedback}
                  onClick={() =>
                    submitAnswer(
                      pIdx,
                      domain,
                      domain === vehicle.category,
                      15,
                      `${vehicle.name} bir ${vehicle.categoryLabel}dır. ${vehicle.funFact}`
                    )
                  }
                  className={`min-h-[54px] sm:min-h-[64px] rounded-xl sm:rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 font-black transition-all cursor-pointer active:scale-95 shadow-md ${btnClass}`}
                >
                  <span className={isTriple ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'}>{dm.emoji}</span>
                  <span className={isTriple ? 'text-xs' : 'text-xs sm:text-sm'}>{dm.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    /* ---------------- 2. MÜHENDİSLİK ATÖLYESİ (GÖREV & ARAÇ) ---------------- */
    if (activeGame === 'yerli_muhendislik_atolyesi') {
      const round = player.deck.missionRounds[player.roundIndex % TOTAL_ROUNDS];
      const { target, choices } = round;
      return (
        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          <div className="rounded-2xl bg-[#071126]/95 border border-amber-400/35 p-2.5 sm:p-3.5 flex flex-col justify-center shrink-0 shadow-inner">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/50 text-amber-200 text-[10px] sm:text-xs font-black uppercase">
                🛠️ Mühendislik Görevi
              </span>
            </div>
            <p
              className={`font-bold text-slate-100 leading-snug ${
                isSolo ? 'text-base sm:text-lg' : isTriple ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
              }`}
            >
              “{target.missionClue}”
            </p>
          </div>

          {player.showFeedback && (
            <div
              className={`px-2.5 py-1.5 rounded-xl border text-center animate-fade-in shrink-0 ${
                player.isCorrect
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                  : 'bg-rose-950/90 border-rose-400 text-rose-100'
              }`}
            >
              <span className="font-black text-xs sm:text-sm mr-1">
                {player.isCorrect ? 'Doğru Eşleştirme!' : `Doğru Cevap: ${target.name}.`}
              </span>
              <span className="text-[11px] sm:text-xs">{target.funFact}</span>
            </div>
          )}

          <div className="flex-1 min-h-0 grid grid-cols-2 gap-1.5 sm:gap-2">
            {choices.map((choice) => {
              const isChosen = player.chosenKey === choice.id;
              const isRight = choice.id === target.id;
              let cardStyle =
                'bg-[#0c1a36] hover:bg-[#13264d] border-slate-600/80 hover:border-amber-400/80 text-white';
              if (player.showFeedback) {
                if (isRight) {
                  cardStyle = 'bg-emerald-700/80 border-emerald-300 text-white ring-2 ring-emerald-300';
                } else if (isChosen) {
                  cardStyle = 'bg-rose-700/80 border-rose-300 text-white ring-2 ring-rose-300';
                } else {
                  cardStyle = 'bg-slate-900/60 border-slate-800 text-slate-500 opacity-45';
                }
              }

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={player.showFeedback}
                  onClick={() =>
                    submitAnswer(
                      pIdx,
                      choice.id,
                      choice.id === target.id,
                      15,
                      `${target.name} (${target.shortTitle})`
                    )
                  }
                  className={`min-h-[72px] rounded-xl sm:rounded-2xl border-2 p-1.5 sm:p-2 flex flex-col items-center justify-between gap-1 transition-all cursor-pointer active:scale-95 shadow-md overflow-hidden ${cardStyle}`}
                >
                  <div className="w-full flex-1 min-h-[44px] rounded-lg overflow-hidden border border-white/15 bg-slate-950">
                    <YerliSavunmaVehicleArt artKey={choice.artKey} alt={choice.name} />
                  </div>
                  <div className="w-full text-center shrink-0">
                    <div
                      className={`font-black truncate leading-tight ${
                        isTriple ? 'text-[11px]' : 'text-xs sm:text-sm'
                      }`}
                    >
                      {choice.name}
                    </div>
                    {!isTriple && (
                      <div className="text-[10px] text-slate-300 truncate">{choice.shortTitle}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    /* ---------------- 3. KİMİM BEN? (3 İPUÇLU TAHMİN) ---------------- */
    if (activeGame === 'yerli_kimim_ben') {
      const round = player.deck.clueRounds[player.roundIndex % TOTAL_ROUNDS];
      const { target, choices } = round;
      const pointValue = player.clueLevel === 1 ? 30 : player.clueLevel === 2 ? 20 : 10;

      return (
        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          <div className="rounded-2xl bg-[#071426]/95 border border-emerald-400/40 p-2 sm:p-3 flex flex-col gap-1.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-400/20 border border-emerald-400/50 text-emerald-200 text-[10px] sm:text-xs font-black">
                <Lightbulb size={12} /> İpucu {player.clueLevel}/3
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-[10px] sm:text-xs font-black">
                +{pointValue} Puan
              </span>
            </div>

            <div className="space-y-1">
              {target.clues3.slice(0, player.clueLevel).map((clue, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg px-2 py-1 border text-left ${
                    idx === player.clueLevel - 1
                      ? 'bg-slate-800/90 border-emerald-400/50 text-white font-bold'
                      : 'bg-slate-900/70 border-white/10 text-slate-300 font-medium'
                  } ${isSolo ? 'text-xs sm:text-sm' : isTriple ? 'text-[10.5px] leading-snug' : 'text-xs'}`}
                >
                  <span className="text-emerald-300 font-black mr-1">{idx + 1}.</span>
                  {clue}
                </div>
              ))}
            </div>

            {player.clueLevel < 3 && !player.showFeedback && (
              <button
                type="button"
                onClick={() => handleRevealNextClue(pIdx)}
                className="self-start mt-0.5 min-h-[34px] px-3 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/70 text-amber-200 font-black text-[11px] sm:text-xs transition cursor-pointer active:scale-95"
              >
                🔍 {player.clueLevel + 1}. İpucunu Aç ({player.clueLevel === 1 ? '20P' : '10P'})
              </button>
            )}
          </div>

          {player.showFeedback && (
            <div
              className={`px-2.5 py-1.5 rounded-xl border text-center animate-fade-in shrink-0 ${
                player.isCorrect
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                  : 'bg-rose-950/90 border-rose-400 text-rose-100'
              }`}
            >
              <span className="font-black text-xs sm:text-sm mr-1">
                {player.isCorrect ? `Tebrikler! +${pointValue} Puan!` : `Cevap: ${target.name}.`}
              </span>
              <span className="text-[11px] sm:text-xs">{target.funFact}</span>
            </div>
          )}

          <div className="flex-1 min-h-0 grid grid-cols-2 gap-1.5 sm:gap-2">
            {choices.map((choice) => {
              const isChosen = player.chosenKey === choice.id;
              const isRight = choice.id === target.id;
              let cardStyle =
                'bg-[#0c1a36] hover:bg-[#13264d] border-slate-600/80 hover:border-emerald-400/80 text-white';
              if (player.showFeedback) {
                if (isRight) {
                  cardStyle = 'bg-emerald-700/85 border-emerald-300 text-white ring-2 ring-emerald-300';
                } else if (isChosen) {
                  cardStyle = 'bg-rose-700/85 border-rose-300 text-white ring-2 ring-rose-300';
                } else {
                  cardStyle = 'bg-slate-900/60 border-slate-800 text-slate-500 opacity-45';
                }
              }

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={player.showFeedback}
                  onClick={() =>
                    submitAnswer(
                      pIdx,
                      choice.id,
                      choice.id === target.id,
                      pointValue,
                      target.funFact
                    )
                  }
                  className={`min-h-[58px] rounded-xl sm:rounded-2xl border-2 p-1.5 flex flex-col items-center justify-between gap-1 transition-all cursor-pointer active:scale-95 shadow-md overflow-hidden ${cardStyle}`}
                >
                  <div className="w-full flex-1 min-h-[36px] rounded-lg overflow-hidden border border-white/15 bg-slate-950">
                    <YerliSavunmaVehicleArt artKey={choice.artKey} alt={choice.name} />
                  </div>
                  <span
                    className={`font-black truncate w-full text-center ${
                      isTriple ? 'text-[11px]' : 'text-xs sm:text-sm'
                    }`}
                  >
                    {choice.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    /* ---------------- 4. SAVUNMA SANAYİİ MATEMATİK GÖREVİ ---------------- */
    if (activeGame === 'yerli_savunma_matematik') {
      const q = player.deck.mathRounds[player.roundIndex % TOTAL_ROUNDS];
      return (
        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          <div className="flex-1 min-h-0 rounded-2xl bg-[#071126]/95 border border-indigo-400/40 p-2.5 sm:p-4 flex flex-col items-center justify-center text-center gap-2 overflow-y-auto no-scrollbar">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-400/60 text-indigo-200 text-[10px] sm:text-xs font-black uppercase">
              📐 {q.badge}
            </span>

            <div
              className={`w-full rounded-xl overflow-hidden border border-white/15 bg-slate-950 shrink-0 ${
                isSolo
                  ? 'max-w-[240px] aspect-[16/9]'
                  : isTriple
                  ? 'max-w-[140px] aspect-[16/9]'
                  : 'max-w-[190px] aspect-[16/9]'
              }`}
            >
              <YerliSavunmaVehicleArt artKey={q.vehicle.artKey} alt={q.vehicle.name} />
            </div>

            <p
              className={`font-bold text-white leading-snug max-w-xl ${
                isSolo ? 'text-base sm:text-lg' : isTriple ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
              }`}
            >
              {q.questionText}
            </p>
          </div>

          {player.showFeedback && (
            <div
              className={`px-2.5 py-1.5 rounded-xl border text-center animate-fade-in shrink-0 ${
                player.isCorrect
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                  : 'bg-rose-950/90 border-rose-400 text-rose-100'
              }`}
            >
              <span className="font-black text-xs sm:text-sm mr-1">
                {player.isCorrect ? 'Süper Çözüm!' : 'Çözüm:'}
              </span>
              <span className="text-[11px] sm:text-xs">{player.feedbackText}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 shrink-0">
            {q.options.map((opt) => {
              const key = String(opt);
              const isChosen = player.chosenKey === key;
              const isRight = opt === q.correctAnswer;
              let btnStyle =
                'bg-[#101f42] hover:bg-[#193064] border-indigo-400/60 hover:border-indigo-300 text-white';
              if (player.showFeedback) {
                if (isRight) {
                  btnStyle = 'bg-emerald-600 border-emerald-300 text-white ring-2 ring-emerald-300';
                } else if (isChosen) {
                  btnStyle = 'bg-rose-600 border-rose-300 text-white ring-2 ring-rose-300';
                } else {
                  btnStyle = 'bg-slate-800/60 border-slate-700 text-slate-500 opacity-45';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={player.showFeedback}
                  onClick={() =>
                    submitAnswer(pIdx, key, opt === q.correctAnswer, 15, q.explanation)
                  }
                  className={`min-h-[54px] sm:min-h-[64px] rounded-xl sm:rounded-2xl border-2 font-black tracking-wide transition-all cursor-pointer active:scale-95 shadow-md flex items-center justify-center ${
                    isSolo ? 'text-xl sm:text-2xl' : isTriple ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                  } ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    /* ---------------- 5. YERLİ ÜRETİM DEDEKTİFİ & DOĞRU / YANLIŞ ---------------- */
    const round5 = player.deck.detectiveRounds[player.roundIndex % player.deck.detectiveRounds.length];

    if (round5.kind === 'spot_domestic') {
      return (
        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          <div className="rounded-2xl bg-[#071126]/95 border border-rose-400/40 p-2.5 sm:p-3 text-center shrink-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-[10px] sm:text-xs font-black uppercase mb-1">
              🔎 Yerli Üretim Dedektifi
            </span>
            <p
              className={`font-black text-white leading-snug ${
                isSolo ? 'text-base sm:text-lg' : isTriple ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
              }`}
            >
              {round5.prompt}
            </p>
          </div>

          {player.showFeedback && (
            <div
              className={`px-2.5 py-1.5 rounded-xl border text-center animate-fade-in shrink-0 ${
                player.isCorrect
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                  : 'bg-rose-950/90 border-rose-400 text-rose-100'
              }`}
            >
              <span className="font-black text-xs sm:text-sm mr-1">
                {player.isCorrect ? 'Dedektif Başardı!' : 'Bilgi:'}
              </span>
              <span className="text-[11px] sm:text-xs">{round5.explanation}</span>
            </div>
          )}

          <div className="flex-1 min-h-0 grid grid-cols-2 gap-1.5 sm:gap-2">
            {round5.items.map((item) => {
              const isChosen = player.chosenKey === item.id;
              const isRight = item.isDomestic;
              let cardStyle =
                'bg-[#0c1a36] hover:bg-[#13264d] border-slate-600/80 hover:border-rose-400/80 text-white';
              if (player.showFeedback) {
                if (isRight) {
                  cardStyle = 'bg-emerald-700/85 border-emerald-300 text-white ring-2 ring-emerald-300';
                } else if (isChosen) {
                  cardStyle = 'bg-rose-700/85 border-rose-300 text-white ring-2 ring-rose-300';
                } else {
                  cardStyle = 'bg-slate-900/60 border-slate-800 text-slate-500 opacity-45';
                }
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={player.showFeedback}
                  onClick={() =>
                    submitAnswer(pIdx, item.id, item.isDomestic, 15, round5.explanation)
                  }
                  className={`min-h-[68px] rounded-xl sm:rounded-2xl border-2 p-1.5 sm:p-2 flex flex-col items-center justify-between gap-1 transition-all cursor-pointer active:scale-95 shadow-md overflow-hidden ${cardStyle}`}
                >
                  {item.artKey ? (
                    <div className="w-full flex-1 min-h-[38px] rounded-lg overflow-hidden border border-white/15 bg-slate-950">
                      <YerliSavunmaVehicleArt artKey={item.artKey} alt={item.label} />
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center">
                      <span className={isTriple ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'}>
                        {item.emoji}
                      </span>
                    </div>
                  )}
                  <div className="w-full text-center shrink-0">
                    <div
                      className={`font-black truncate leading-tight ${
                        isTriple ? 'text-[11px]' : 'text-xs sm:text-sm'
                      }`}
                    >
                      {item.label}
                    </div>
                    {!isTriple && (
                      <div className="text-[10px] text-slate-300 truncate">{item.subtitle}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // True / False round
    return (
      <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
        <div className="flex-1 min-h-0 rounded-2xl bg-[#071126]/95 border border-rose-400/40 p-3 sm:p-5 flex flex-col items-center justify-center text-center gap-2.5 overflow-y-auto no-scrollbar">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-200 text-[10px] sm:text-xs font-black uppercase">
            📋 {round5.badge} • Doğru mu, Yanlış mı?
          </span>

          {round5.artKey && (
            <div
              className={`w-full rounded-xl overflow-hidden border border-white/15 bg-slate-950 shrink-0 ${
                isSolo ? 'max-w-[250px] aspect-[16/9]' : 'max-w-[165px] aspect-[16/9]'
              }`}
            >
              <YerliSavunmaVehicleArt artKey={round5.artKey} alt={round5.badge} />
            </div>
          )}

          <p
            className={`font-bold text-white leading-snug max-w-xl ${
              isSolo ? 'text-base sm:text-xl' : isTriple ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            }`}
          >
            “{round5.statement}”
          </p>
        </div>

        {player.showFeedback && (
          <div
            className={`px-2.5 py-1.5 rounded-xl border text-center animate-fade-in shrink-0 ${
              player.isCorrect
                ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                : 'bg-rose-950/90 border-rose-400 text-rose-100'
            }`}
          >
            <span className="text-[11px] sm:text-xs font-semibold">{round5.explanation}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 sm:gap-3 shrink-0">
          {[
            { key: 'true', label: 'DOĞRU', val: true, icon: <CheckCircle2 size={22} />, base: 'bg-emerald-600/35 hover:bg-emerald-600/55 border-emerald-400 text-emerald-200' },
            { key: 'false', label: 'YANLIŞ', val: false, icon: <XCircle size={22} />, base: 'bg-rose-600/35 hover:bg-rose-600/55 border-rose-400 text-rose-200' },
          ].map((btn) => {
            const isChosen = player.chosenKey === btn.key;
            const isRight = round5.isTrue === btn.val;
            let cls = btn.base;
            if (player.showFeedback) {
              if (isRight) {
                cls = 'bg-emerald-600 border-emerald-300 text-white ring-2 ring-emerald-300';
              } else if (isChosen) {
                cls = 'bg-rose-600 border-rose-300 text-white ring-2 ring-rose-300';
              } else {
                cls = 'bg-slate-800/60 border-slate-700 text-slate-500 opacity-45';
              }
            }

            return (
              <button
                key={btn.key}
                type="button"
                disabled={player.showFeedback}
                onClick={() =>
                  submitAnswer(pIdx, btn.key, btn.val === round5.isTrue, 15, round5.explanation)
                }
                className={`min-h-[58px] sm:min-h-[68px] rounded-2xl border-2 font-black text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 shadow-md ${cls}`}
              >
                {btn.icon}
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-slate-900 text-white"
    >
      <ActivityBackground theme="doga" />

      <main className="relative z-10 flex-1 w-full max-w-[1850px] mx-auto p-1.5 sm:p-2.5 flex flex-col gap-1.5 sm:gap-2 overflow-hidden min-h-0">
        {/* TOP ACTIVITY & PLAYER MODE BAR */}
        <div
          className={`w-full shrink-0 rounded-2xl bg-[#0b1328]/95 border-2 ${meta.accentBorder} ${meta.accentGlow} px-2.5 sm:px-3.5 py-1.5 flex flex-wrap items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-lg bg-red-600/90 border border-red-300/60 text-white text-[10px] sm:text-xs font-black uppercase tracking-wider shrink-0">
              🇹🇷 {meta.badge}
            </span>
            <h2 className="font-black text-xs sm:text-sm md:text-base text-white tracking-wide uppercase truncate">
              {meta.title}
            </h2>
            <span className="hidden lg:inline text-xs font-semibold text-amber-300/90 truncate">
              • {meta.subtitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
            {/* Grade Selector for Savunma Math */}
            {activeGame === 'yerli_savunma_matematik' && (
              <div className="inline-flex items-center bg-slate-950/90 p-0.5 rounded-xl border border-indigo-400/60">
                {([1, 2, 3, 4] as MathGrade[]).map((gr) => (
                  <button
                    key={gr}
                    type="button"
                    onClick={() => handleSwitchMathGrade(gr)}
                    className={`px-2 py-1 rounded-lg text-[10px] sm:text-xs font-black transition cursor-pointer whitespace-nowrap ${
                      mathGrade === gr
                        ? 'bg-indigo-400 text-slate-950 shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {gr}. Sınıf
                  </button>
                ))}
              </div>
            )}

            {/* 1 / 2 / 3 Player Switcher */}
            <div className="inline-flex items-center bg-slate-950/90 p-0.5 rounded-xl border border-amber-400/50">
              <span className="hidden sm:inline-flex items-center gap-1 pl-2 pr-1 text-[10px] font-black text-amber-300">
                <Users size={12} />
              </span>
              {([1, 2, 3] as PlayerMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleSwitchMode(mode)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-black transition cursor-pointer whitespace-nowrap ${
                    playerMode === mode
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {mode} Kişilik
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-200 flex items-center justify-center transition cursor-pointer active:scale-95"
              title={soundEnabled ? 'Sesi Kapat' : 'Sesi Aç'}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} className="text-rose-400" />}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerSound('/op.mp3');
                resetSession(playerMode, mathGrade);
              }}
              className="px-2.5 h-8 rounded-xl bg-slate-900 border border-slate-700 hover:border-emerald-400 text-slate-100 font-bold text-xs flex items-center gap-1 transition cursor-pointer active:scale-95"
              title="Oyunu Yenile"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">Yenile</span>
            </button>
          </div>
        </div>

        {/* GAME PANELS */}
        <div
          className={`flex-1 min-h-0 w-full grid gap-2 sm:gap-2.5 items-stretch ${
            playerMode === 1
              ? 'grid-cols-1 max-w-3xl mx-auto'
              : playerMode === 2
              ? 'grid-cols-2'
              : 'grid-cols-3'
          }`}
        >
          {players.map((player, pIdx) => {
            const pStudent = effectiveSelectedStudentIds[pIdx]
              ? students?.find((s) => s.id === effectiveSelectedStudentIds[pIdx])
              : null;
            const displayName = pStudent ? pStudent.name : player.name;

            const panelTheme =
              playerMode === 1
                ? 'border-amber-400/70 bg-[#0b1328]/95'
                : player.colorName === 'rose'
                ? 'border-rose-500/80 bg-[#230c18]/92'
                : player.colorName === 'blue'
                ? 'border-sky-500/80 bg-[#0c1c33]/92'
                : 'border-emerald-500/80 bg-[#0a2319]/92';

            return (
              <div
                key={player.id}
                className={`rounded-2xl sm:rounded-3xl border-2 ${panelTheme} p-2 sm:p-3 flex flex-col justify-between shadow-2xl min-h-0 overflow-hidden`}
              >
                {/* Player Header */}
                <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-1.5 mb-1.5 shrink-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {pStudent ? (
                      <div
                        className={`w-7 h-7 rounded-full bg-gradient-to-br ${
                          pStudent.avatarBg || 'from-amber-400 to-orange-500'
                        } border border-amber-300 text-xs flex items-center justify-center shrink-0`}
                      >
                        {pStudent.avatar}
                      </div>
                    ) : (
                      <span className="text-sm sm:text-base shrink-0">
                        {playerMode === 1
                          ? '🇹🇷'
                          : player.colorName === 'rose'
                          ? '🔴'
                          : player.colorName === 'blue'
                          ? '🔵'
                          : '🟢'}
                      </span>
                    )}
                    <span className="font-black text-xs sm:text-sm text-white truncate">
                      {displayName}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-lg bg-black/40 border border-white/15 text-[10px] sm:text-xs font-bold text-slate-200">
                      {player.roundIndex + 1}/{TOTAL_ROUNDS}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-xs shadow-xs">
                      {player.score} P
                    </span>
                  </div>
                </div>

                {renderPlayerContent(player, pIdx)}
              </div>
            );
          })}
        </div>
      </main>

      {/* Student Avatar Dock */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
          <StudentAvatarDock
            students={students}
            currentGrade={activeGame === 'yerli_savunma_matematik' ? mathGrade : normalizedInitialGrade}
            playerCount={playerMode}
            selectedStudentIds={effectiveSelectedStudentIds}
            onSelectStudentForPlayer={handleSelectStudent}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={triggerSound}
          />
        </div>
      )}

      {/* Victory Modal */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 animate-fade-in">
          <div className="bg-gradient-to-b from-[#132444] to-[#081020] border-2 border-amber-400 rounded-3xl p-4 sm:p-6 max-w-md w-full shadow-2xl text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg">
              <Trophy size={30} />
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-600/90 text-white text-xs font-black uppercase">
              <Sparkles size={12} /> Yerli Malı Haftası Kahramanları
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-amber-300 uppercase">
              {playerMode === 1
                ? 'Görev Başarıyla Tamamlandı!'
                : winnerIndex !== null
                ? `${
                    effectiveSelectedStudentIds[winnerIndex]
                      ? students?.find((s) => s.id === effectiveSelectedStudentIds[winnerIndex])?.name
                      : players[winnerIndex]?.name
                  } Kazandı!`
                : 'Tebrikler!'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-200">
              Yerli üretimimiz ve milli teknoloji araçlarımız hakkındaki tüm görevleri tamamladınız!
            </p>

            <div className="w-full flex items-center justify-center gap-2 py-2">
              {players.map((p, idx) => {
                const st = effectiveSelectedStudentIds[idx]
                  ? students?.find((s) => s.id === effectiveSelectedStudentIds[idx])
                  : null;
                const isWinner = winnerIndex === idx && playerMode > 1;
                return (
                  <div
                    key={p.id}
                    className={`flex-1 rounded-xl p-2 border ${
                      isWinner
                        ? 'bg-amber-500/20 border-amber-400'
                        : 'bg-black/40 border-white/15'
                    }`}
                  >
                    <span className="text-[11px] block font-bold text-slate-200 truncate">
                      {st ? st.name : p.name}
                    </span>
                    <span className="text-base font-black text-amber-300">{p.score} P</span>
                    <span className="text-[10px] block text-emerald-300 font-semibold">
                      {p.correctCount}/{TOTAL_ROUNDS} Doğru
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <button
                type="button"
                onClick={() => {
                  triggerSound('/op.mp3');
                  resetSession(playerMode, mathGrade);
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={15} /> Tekrar Oyna
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerSound('/op.mp3');
                  onClose();
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                Diğer Oyunlar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

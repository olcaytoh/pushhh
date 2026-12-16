import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Volume2,
  VolumeX,
  Lightbulb,
  Trophy,
  Sparkles,
  Users,
  BookOpen,
  X,
  Hash,
  Puzzle,
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import {
  YerliSavunmaVehicleArt,
  YERLI_POSTER_SRC,
  getVehicleCardEntry,
} from './YerliSavunmaVehicleArt';
import {
  YerliGameId,
  YerliVehicle,
  VehicleArtKey,
  VehicleDomain,
  DOMAIN_META,
  YERLI_VEHICLES,
  shuffleArray,
} from '../data/yerliSavunmaData';
import { useAppLanguage } from '../utils/appLanguage';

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

const QUIZ_ROUNDS = 6;
const PUZZLE_ROUNDS = 4;

const GAME_META: Record<
  YerliGameId,
  {
    titleTr: string;
    titleEn: string;
    subtitleTr: string;
    subtitleEn: string;
    badgeTr: string;
    badgeEn: string;
    accentBorder: string;
    accentGlow: string;
  }
> = {
  yerli_teknoloji_filosu: {
    titleTr: 'Yerli Teknoloji Filosu',
    titleEn: 'Turkish Tech Fleet',
    subtitleTr: 'Kara • Hava • Deniz Sınıflandırma',
    subtitleEn: 'Land • Air • Sea Classification',
    badgeTr: 'Yerli Malı Haftası',
    badgeEn: 'Domestic Goods Week',
    accentBorder: 'border-sky-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(56,189,248,0.22)]',
  },
  yerli_muhendislik_atolyesi: {
    titleTr: 'Yerli Mühendislik Atölyesi',
    titleEn: 'Turkish Engineering Workshop',
    subtitleTr: 'Görevi Oku • Doğru Aracı Seç',
    subtitleEn: 'Read the Mission • Pick the Vehicle',
    badgeTr: 'Savunma Teknolojileri',
    badgeEn: 'Defense Technologies',
    accentBorder: 'border-amber-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(251,191,36,0.22)]',
  },
  yerli_kimim_ben: {
    titleTr: 'Kimim Ben? Yerli Araç Tahmini',
    titleEn: 'Who Am I? Vehicle Guess',
    subtitleTr: 'İpuçlarını Aç • Aracı Keşfet',
    subtitleEn: 'Reveal Clues • Discover the Vehicle',
    badgeTr: '3 İpucu • 30 Puan',
    badgeEn: '3 Clues • 30 Pts',
    accentBorder: 'border-emerald-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(52,211,153,0.22)]',
  },
  yerli_savunma_puzzle: {
    titleTr: 'Yerli Araçlar 3×3 Puzzle',
    titleEn: 'Turkish Vehicles 3×3 Puzzle',
    subtitleTr: 'Parçalara Dokun • Yerli Aracı Tamamla',
    subtitleEn: 'Tap Tiles to Swap • Complete the Vehicle',
    badgeTr: '3×3 Görsel Puzzle',
    badgeEn: '3×3 Image Puzzle',
    accentBorder: 'border-violet-400/70',
    accentGlow: 'shadow-[0_0_18px_rgba(167,139,250,0.24)]',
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
  puzzleRounds: YerliVehicle[];
}

interface PlayerState {
  id: number;
  colorName: 'rose' | 'blue' | 'emerald';
  score: number;
  correctCount: number;
  roundIndex: number;
  clueLevel: 1 | 2 | 3; // For Kimim Ben (1 -> 30P, 2 -> 20P, 3 -> 10P)
  chosenKey: string | null;
  isCorrect: boolean | null;
  showFeedback: boolean;
  feedbackText: string;
  puzzleTiles: number[]; // indices 0..8 representing original piece index
  selectedTileSlot: number | null;
  puzzleMoves: number;
  deck: PlayerRoundDeck;
}

const DEFAULT_BLANK_TILES: ReadonlySet<number> = new Set([0, 1, 2]);
const PIRI_REIS_BLANK_TILES: ReadonlySet<number> = new Set([0, 1, 2, 3, 5]);
const EMPTY_BLANK_TILES: ReadonlySet<number> = new Set();

function getBlankTileSet(artKey: VehicleArtKey): ReadonlySet<number> {
  if (artKey === 'piri_reis') return PIRI_REIS_BLANK_TILES;
  if (artKey === 'togg') return EMPTY_BLANK_TILES;
  return DEFAULT_BLANK_TILES;
}

function isTileCorrectlyPlaced(
  artKey: VehicleArtKey,
  pieceIdx: number,
  slotIdx: number
): boolean {
  if (pieceIdx === slotIdx) return true;
  const blankSet = getBlankTileSet(artKey);
  return blankSet.has(pieceIdx) && blankSet.has(slotIdx);
}

function getPuzzleDisplayNumbers(artKey: VehicleArtKey, tiles: number[]): number[] {
  const blankSet = getBlankTileSet(artKey);
  const unfilledBlankSlots: number[] = [];
  for (let s = 0; s < tiles.length; s++) {
    if (blankSet.has(s) && !isTileCorrectlyPlaced(artKey, tiles[s], s)) {
      unfilledBlankSlots.push(s);
    }
  }
  let blankCursor = 0;
  return tiles.map((pieceIdx, slotIdx) => {
    if (isTileCorrectlyPlaced(artKey, pieceIdx, slotIdx)) {
      return slotIdx + 1;
    }
    if (blankSet.has(pieceIdx)) {
      const assignedSlot = unfilledBlankSlots[blankCursor++];
      return (assignedSlot !== undefined ? assignedSlot : pieceIdx) + 1;
    }
    return pieceIdx + 1;
  });
}

function buildChoiceOptions(target: YerliVehicle, pool: YerliVehicle[], count: number = 4): YerliVehicle[] {
  const distractors = shuffleArray(pool.filter((v) => v.id !== target.id)).slice(0, count - 1);
  return shuffleArray([target, ...distractors]);
}

function createShuffledPuzzleTiles(artKey: VehicleArtKey = 'altay'): number[] {
  const base = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let attempt = 0; attempt < 30; attempt++) {
    const candidate = shuffleArray(base);
    const misplaced = candidate.filter(
      (pieceIdx, slotIdx) => !isTileCorrectlyPlaced(artKey, pieceIdx, slotIdx)
    ).length;
    if (misplaced >= 5) return candidate;
  }
  return [4, 7, 1, 8, 0, 5, 2, 6, 3];
}

function buildPlayerDeck(): PlayerRoundDeck {
  const classifyVehicles = shuffleArray(YERLI_VEHICLES).slice(0, QUIZ_ROUNDS);
  const missionTargets = shuffleArray(YERLI_VEHICLES).slice(0, QUIZ_ROUNDS);
  const clueTargets = shuffleArray(YERLI_VEHICLES).slice(0, QUIZ_ROUNDS);
  const puzzleRounds = shuffleArray(YERLI_VEHICLES).slice(0, PUZZLE_ROUNDS);

  const missionRounds: MissionQuizRound[] = missionTargets.map((target) => ({
    target,
    choices: buildChoiceOptions(target, YERLI_VEHICLES, 4),
  }));

  const clueRounds: MissionQuizRound[] = clueTargets.map((target) => ({
    target,
    choices: buildChoiceOptions(target, YERLI_VEHICLES, 4),
  }));

  return {
    classifyVehicles,
    missionRounds,
    clueRounds,
    puzzleRounds,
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
  const { effectiveLang } = useAppLanguage();
  const isEn = effectiveLang === 'en';

  const normalizedInitialGrade =
    initialGrade && initialGrade >= 1 && initialGrade <= 4 ? initialGrade : 2;

  const totalRounds = activeGame === 'yerli_savunma_puzzle' ? PUZZLE_ROUNDS : QUIZ_ROUNDS;

  const [playerMode, setPlayerMode] = useState<PlayerMode>(playerCountMode || 1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showPosterModal, setShowPosterModal] = useState<boolean>(false);
  const [showTileNumbers, setShowTileNumbers] = useState<boolean>(false);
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

  const createPlayers = useCallback((count: PlayerMode): PlayerState[] => {
    const colors: ('rose' | 'blue' | 'emerald')[] = ['rose', 'blue', 'emerald'];
    return Array.from({ length: count }, (_, idx) => {
      const deck = buildPlayerDeck();
      const firstPuzzleArt = deck.puzzleRounds[0]?.artKey ?? 'altay';
      return {
        id: idx + 1,
        colorName: colors[idx],
        score: 0,
        correctCount: 0,
        roundIndex: 0,
        clueLevel: 1,
        chosenKey: null,
        isCorrect: null,
        showFeedback: false,
        feedbackText: '',
        puzzleTiles: createShuffledPuzzleTiles(firstPuzzleArt),
        selectedTileSlot: null,
        puzzleMoves: 0,
        deck,
      };
    });
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() => createPlayers(playerMode));
  const playersRef = useRef<PlayerState[]>(players);
  playersRef.current = players;

  const resetSession = useCallback(
    (nextMode: PlayerMode = playerMode) => {
      clearPendingTimeouts();
      gameOverRef.current = false;
      setGameOver(false);
      setWinnerIndex(null);
      setPlayers(createPlayers(nextMode));
    },
    [clearPendingTimeouts, createPlayers, playerMode]
  );

  useEffect(() => {
    resetSession(playerMode);
  }, [activeGame, playerMode, resetSession]);

  const handleSwitchMode = (mode: PlayerMode) => {
    if (mode === playerMode) return;
    setPlayerMode(mode);
    onSwitchPlayerCountMode?.(mode);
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

  const advancePlayerAfterDelay = useCallback(
    (playerIdx: number, delayMs: number, roundCap: number) => {
      const timerId = window.setTimeout(() => {
        if (gameOverRef.current) return;

        const currentPlayers = playersRef.current;
        const target = currentPlayers[playerIdx];
        if (!target) return;
        const nextRound = target.roundIndex + 1;

        if (nextRound >= roundCap) {
          gameOverRef.current = true;
          let bestIdx = playerIdx;
          let bestScore = -1;
          currentPlayers.forEach((pl, i) => {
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
          return;
        }

        setPlayers((prev) =>
          prev.map((p, idx) => {
            if (idx !== playerIdx) return p;
            const nextPuzzleArt = p.deck.puzzleRounds[nextRound % PUZZLE_ROUNDS]?.artKey ?? 'altay';
            return {
              ...p,
              roundIndex: nextRound,
              clueLevel: 1,
              chosenKey: null,
              isCorrect: null,
              showFeedback: false,
              feedbackText: '',
              puzzleTiles: createShuffledPuzzleTiles(nextPuzzleArt),
              selectedTileSlot: null,
              puzzleMoves: 0,
            };
          })
        );
      }, delayMs);

      timeoutsRef.current.push(timerId);
    },
    [onGameCompleted, playerMode, triggerSound]
  );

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

    advancePlayerAfterDelay(playerIdx, 1350, totalRounds);
  };

  const handlePuzzleTileClick = (playerIdx: number, slotIdx: number) => {
    if (gameOverRef.current) return;
    const player = players[playerIdx];
    if (!player || player.showFeedback) return;

    const vehicle = player.deck.puzzleRounds[player.roundIndex % PUZZLE_ROUNDS];
    const tappedPiece = player.puzzleTiles[slotIdx];
    // Already in its right place (including visually identical blank squares): locked
    if (isTileCorrectlyPlaced(vehicle.artKey, tappedPiece, slotIdx)) {
      return;
    }

    // Select first tile
    if (player.selectedTileSlot === null) {
      triggerSound('/op.mp3');
      setPlayers((prev) =>
        prev.map((p, i) => (i === playerIdx ? { ...p, selectedTileSlot: slotIdx } : p))
      );
      return;
    }

    // Deselect if same tile tapped
    if (player.selectedTileSlot === slotIdx) {
      setPlayers((prev) =>
        prev.map((p, i) => (i === playerIdx ? { ...p, selectedTileSlot: null } : p))
      );
      return;
    }

    // Swap first tile and second tile
    const firstSlot = player.selectedTileSlot;
    const nextTiles = [...player.puzzleTiles];
    [nextTiles[firstSlot], nextTiles[slotIdx]] = [nextTiles[slotIdx], nextTiles[firstSlot]];
    const nextMoves = player.puzzleMoves + 1;
    const solved = nextTiles.every((pieceIdx, idx) =>
      isTileCorrectlyPlaced(vehicle.artKey, pieceIdx, idx)
    );

    if (solved) {
      triggerSound('/coin.mp3');
      onQuestionAnswered?.(true, playerIdx);
      const completionMsg = isEn
        ? `${vehicle.name} completed in ${nextMoves} moves! ${vehicle.funFactEn}`
        : `${vehicle.name} ${nextMoves} hamlede tamamlandı! ${vehicle.funFact}`;

      setPlayers((prev) =>
        prev.map((p, i) =>
          i === playerIdx
            ? {
                ...p,
                puzzleTiles: nextTiles,
                selectedTileSlot: null,
                puzzleMoves: nextMoves,
                isCorrect: true,
                showFeedback: true,
                feedbackText: completionMsg,
                score: p.score + 25,
                correctCount: p.correctCount + 1,
              }
            : p
        )
      );

      advancePlayerAfterDelay(playerIdx, 1450, PUZZLE_ROUNDS);
    } else {
      triggerSound('/op.mp3');
      setPlayers((prev) =>
        prev.map((p, i) =>
          i === playerIdx
            ? {
                ...p,
                puzzleTiles: nextTiles,
                selectedTileSlot: null,
                puzzleMoves: nextMoves,
              }
            : p
        )
      );
    }
  };

  const getPlayerDefaultLabel = (idx: number) => {
    if (playerMode === 1) return isEn ? 'Turkish Explorer' : 'Yerli Kaşif';
    return isEn ? `Player ${idx + 1}` : `${idx + 1}. Oyuncu`;
  };

  const meta = GAME_META[activeGame];

  const renderPlayerContent = (player: PlayerState, pIdx: number) => {
    const isSolo = playerMode === 1;
    const isTriple = playerMode === 3;

    /* ---------------- 1. TEKNOLOJİ FİLOSU (KARA / HAVA / DENİZ) ---------------- */
    if (activeGame === 'yerli_teknoloji_filosu') {
      const vehicle = player.deck.classifyVehicles[player.roundIndex % QUIZ_ROUNDS];
      const catLabel = isEn ? vehicle.categoryLabelEn : vehicle.categoryLabel;
      const fact = isEn ? vehicle.funFactEn : vehicle.funFact;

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
                <span>🇹🇷 #{vehicle.posterNumber} • {vehicle.producer}</span>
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
                {isEn ? vehicle.taglineEn : vehicle.tagline}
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
                {player.isCorrect ? (isEn ? 'Awesome!' : 'Harika!') : isEn ? 'Watch out!' : 'Dikkat!'}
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

              const feedbackMsg = isEn
                ? `${vehicle.name} is a ${catLabel}. ${fact}`
                : `${vehicle.name} bir ${catLabel}dır. ${fact}`;

              return (
                <button
                  key={domain}
                  type="button"
                  disabled={player.showFeedback}
                  onClick={() =>
                    submitAnswer(pIdx, domain, domain === vehicle.category, 15, feedbackMsg)
                  }
                  className={`min-h-[54px] sm:min-h-[64px] rounded-xl sm:rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 font-black transition-all cursor-pointer active:scale-95 shadow-md ${btnClass}`}
                >
                  <span className={isTriple ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'}>{dm.emoji}</span>
                  <span className={isTriple ? 'text-xs' : 'text-xs sm:text-sm'}>
                    {isEn ? dm.labelEn : dm.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    /* ---------------- 2. MÜHENDİSLİK ATÖLYESİ (GÖREV & ARAÇ) ---------------- */
    if (activeGame === 'yerli_muhendislik_atolyesi') {
      const round = player.deck.missionRounds[player.roundIndex % QUIZ_ROUNDS];
      const { target, choices } = round;
      return (
        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          <div className="rounded-2xl bg-[#071126]/95 border border-amber-400/35 p-2.5 sm:p-3.5 flex flex-col justify-center shrink-0 shadow-inner">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/50 text-amber-200 text-[10px] sm:text-xs font-black uppercase">
                🛠️ {isEn ? 'Engineering Mission' : 'Mühendislik Görevi'}
              </span>
            </div>
            <p
              className={`font-bold text-slate-100 leading-snug ${
                isSolo ? 'text-base sm:text-lg' : isTriple ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
              }`}
            >
              “{isEn ? target.missionClueEn : target.missionClue}”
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
                {player.isCorrect
                  ? isEn
                    ? 'Great Match!'
                    : 'Doğru Eşleştirme!'
                  : isEn
                  ? `Correct Answer: ${target.name}.`
                  : `Doğru Cevap: ${target.name}.`}
              </span>
              <span className="text-[11px] sm:text-xs">
                {isEn ? target.funFactEn : target.funFact}
              </span>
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
                      `${target.name} (${isEn ? target.shortTitleEn : target.shortTitle})`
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
                      <div className="text-[10px] text-slate-300 truncate">
                        {isEn ? choice.shortTitleEn : choice.shortTitle}
                      </div>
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
      const round = player.deck.clueRounds[player.roundIndex % QUIZ_ROUNDS];
      const { target, choices } = round;
      const pointValue = player.clueLevel === 1 ? 30 : player.clueLevel === 2 ? 20 : 10;
      const cluesList = isEn ? target.clues3En : target.clues3;

      return (
        <div className="flex-1 flex flex-col justify-between gap-2 min-h-0">
          <div className="rounded-2xl bg-[#071426]/95 border border-emerald-400/40 p-2 sm:p-3 flex flex-col gap-1.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-400/20 border border-emerald-400/50 text-emerald-200 text-[10px] sm:text-xs font-black">
                <Lightbulb size={12} /> {isEn ? 'Clue' : 'İpucu'} {player.clueLevel}/3
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-[10px] sm:text-xs font-black">
                +{pointValue} {isEn ? 'Pts' : 'Puan'}
              </span>
            </div>

            <div className="space-y-1">
              {cluesList.slice(0, player.clueLevel).map((clue, idx) => (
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
                🔍{' '}
                {isEn
                  ? `Show Clue #${player.clueLevel + 1} (${player.clueLevel === 1 ? '20P' : '10P'})`
                  : `${player.clueLevel + 1}. İpucunu Aç (${player.clueLevel === 1 ? '20P' : '10P'})`}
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
                {player.isCorrect
                  ? isEn
                    ? `Well Done! +${pointValue} Pts!`
                    : `Tebrikler! +${pointValue} Puan!`
                  : isEn
                  ? `Answer: ${target.name}.`
                  : `Cevap: ${target.name}.`}
              </span>
              <span className="text-[11px] sm:text-xs">
                {isEn ? target.funFactEn : target.funFact}
              </span>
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
                      isEn ? target.funFactEn : target.funFact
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

    /* ---------------- 4. YERLİ ARAÇLAR 3×3 GÖRSEL PUZZLE ---------------- */
    const vehicle = player.deck.puzzleRounds[player.roundIndex % PUZZLE_ROUNDS];
    const cardEntry = getVehicleCardEntry(vehicle.artKey);
    const blankSet = getBlankTileSet(vehicle.artKey);
    const placedCount = player.puzzleTiles.filter((pieceIdx, idx) =>
      isTileCorrectlyPlaced(vehicle.artKey, pieceIdx, idx)
    ).length;
    const displayNumbers = showTileNumbers
      ? getPuzzleDisplayNumbers(vehicle.artKey, player.puzzleTiles)
      : null;

    return (
      <div className="flex-1 flex flex-col justify-between gap-1.5 sm:gap-2 min-h-0">
        {isSolo ? (
          /* 1 Kişilik: Sol hedef bilgi + önizleme, Sağ büyük 3x3 Puzzle Tahtası */
          <div className="flex-1 min-h-0 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 px-1">
            <div className="w-full sm:w-52 shrink-0 rounded-2xl bg-[#071126]/95 border border-violet-400/40 p-2.5 sm:p-3 flex sm:flex-col items-center gap-2.5 sm:gap-2 text-left sm:text-center shadow-lg">
              <div className="w-16 h-16 sm:w-32 sm:h-32 rounded-xl overflow-hidden border-2 border-white/25 shrink-0 shadow-md">
                <YerliSavunmaVehicleArt artKey={vehicle.artKey} alt={vehicle.name} />
              </div>
              <div className="min-w-0 flex-1 sm:w-full">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/50 text-violet-200 text-[10px] font-black uppercase">
                  <Puzzle size={11} /> #{vehicle.posterNumber} {isEn ? 'Target' : 'Hedef'}
                </span>
                <h3 className="font-black text-sm sm:text-base text-white mt-0.5 truncate">
                  {vehicle.name}
                </h3>
                <p className="text-[11px] text-slate-300 truncate">
                  {isEn ? vehicle.shortTitleEn : vehicle.shortTitle}
                </p>
                <div className="mt-1.5 flex sm:justify-center items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[11px] font-black">
                    {placedCount}/9 {isEn ? 'Placed' : 'Doğru'}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-slate-800 border border-white/15 text-slate-200 text-[11px] font-bold">
                    {isEn ? 'Moves' : 'Hamle'}: {player.puzzleMoves}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center min-h-0">
              <div
                className="grid grid-cols-3 gap-1 sm:gap-1.5 p-1.5 sm:p-2 rounded-2xl bg-slate-950/90 border-2 border-violet-400/60 shadow-2xl aspect-square w-[min(45vh,335px)] max-w-full"
                style={{ touchAction: 'manipulation' }}
              >
                {player.puzzleTiles.map((pieceIdx, slotIdx) => {
                  const isPlaced = isTileCorrectlyPlaced(vehicle.artKey, pieceIdx, slotIdx);
                  const visualIdx = isPlaced && blankSet.has(slotIdx) ? slotIdx : pieceIdx;
                  const origRow = Math.floor(visualIdx / 3);
                  const origCol = visualIdx % 3;
                  const isSelected = player.selectedTileSlot === slotIdx;

                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      disabled={player.showFeedback || isPlaced}
                      onClick={() => handlePuzzleTileClick(pIdx, slotIdx)}
                      aria-label={`${vehicle.name} puzzle ${slotIdx + 1}`}
                      className={`relative w-full h-full aspect-square rounded-lg sm:rounded-xl overflow-hidden border-2 transition-all ${
                        player.showFeedback || isPlaced
                          ? 'cursor-default'
                          : 'cursor-pointer active:scale-95'
                      } ${
                        player.showFeedback
                          ? 'border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)]'
                          : isSelected
                          ? 'border-amber-300 ring-3 ring-amber-400/80 scale-[1.03] z-10 shadow-xl'
                          : isPlaced
                          ? 'border-emerald-400/85'
                          : 'border-white/25 hover:border-violet-300'
                      }`}
                      style={{
                        backgroundColor: cardEntry.bg,
                        backgroundImage: `url("${cardEntry.src}")`,
                        backgroundSize: '300% 300%',
                        backgroundPosition: `${(origCol / 2) * 100}% ${(origRow / 2) * 100}%`,
                        backgroundRepeat: 'no-repeat',
                      }}
                    >
                      {displayNumbers && (
                        <span className="absolute top-0.5 left-0.5 px-1.5 py-0.2 rounded bg-slate-950/80 text-white text-[10px] font-black border border-white/25 leading-tight">
                          {displayNumbers[slotIdx]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* 2 veya 3 Kişilik: Üstte kompakt hedef önizleme, ortada tam kare 3x3 Puzzle */
          <div className="flex-1 min-h-0 flex flex-col items-center justify-between gap-1.5">
            <div className="w-full rounded-xl bg-[#071126]/95 border border-violet-400/35 px-2 py-1 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`rounded-lg overflow-hidden border border-white/25 shrink-0 ${
                    isTriple ? 'w-9 h-9' : 'w-11 h-11'
                  }`}
                >
                  <YerliSavunmaVehicleArt artKey={vehicle.artKey} alt={vehicle.name} />
                </div>
                <div className="min-w-0">
                  <div
                    className={`font-black text-white truncate leading-tight ${
                      isTriple ? 'text-xs' : 'text-sm'
                    }`}
                  >
                    {vehicle.name}
                  </div>
                  <div className="text-[10px] text-slate-300 truncate">
                    {isEn ? vehicle.shortTitleEn : vehicle.shortTitle}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 gap-0.5">
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-black tabular-nums">
                  {placedCount}/9
                </span>
                <span className="text-[10px] font-bold text-slate-300 tabular-nums">
                  {isEn ? 'Moves' : 'Hamle'}: {player.puzzleMoves}
                </span>
              </div>
            </div>

            <div
              className="flex-1 min-h-0 w-full flex items-center justify-center"
              style={{ containerType: 'size' }}
            >
              <div
                className="grid grid-cols-3 gap-1 p-1 sm:p-1.5 rounded-2xl bg-slate-950/90 border-2 border-violet-400/60 shadow-xl aspect-square"
                style={{
                  touchAction: 'manipulation',
                  width: isTriple ? 'min(100cqw, 100cqh, 360px)' : 'min(100cqw, 100cqh, 460px)',
                  height: isTriple ? 'min(100cqw, 100cqh, 360px)' : 'min(100cqw, 100cqh, 460px)',
                }}
              >
                {player.puzzleTiles.map((pieceIdx, slotIdx) => {
                  const isPlaced = isTileCorrectlyPlaced(vehicle.artKey, pieceIdx, slotIdx);
                  const visualIdx = isPlaced && blankSet.has(slotIdx) ? slotIdx : pieceIdx;
                  const origRow = Math.floor(visualIdx / 3);
                  const origCol = visualIdx % 3;
                  const isSelected = player.selectedTileSlot === slotIdx;

                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      disabled={player.showFeedback || isPlaced}
                      onClick={() => handlePuzzleTileClick(pIdx, slotIdx)}
                      aria-label={`${vehicle.name} puzzle ${slotIdx + 1}`}
                      className={`relative w-full h-full aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        player.showFeedback || isPlaced
                          ? 'cursor-default'
                          : 'cursor-pointer active:scale-95'
                      } ${
                        player.showFeedback
                          ? 'border-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.45)]'
                          : isSelected
                          ? 'border-amber-300 ring-2 ring-amber-400 scale-[1.03] z-10 shadow-lg'
                          : isPlaced
                          ? 'border-emerald-400/85'
                          : 'border-white/25 hover:border-violet-300'
                      }`}
                      style={{
                        backgroundColor: cardEntry.bg,
                        backgroundImage: `url("${cardEntry.src}")`,
                        backgroundSize: '300% 300%',
                        backgroundPosition: `${(origCol / 2) * 100}% ${(origRow / 2) * 100}%`,
                        backgroundRepeat: 'no-repeat',
                      }}
                    >
                      {displayNumbers && (
                        <span className="absolute top-0.5 left-0.5 px-1 rounded bg-slate-950/80 text-white text-[9px] font-black border border-white/25 leading-tight">
                          {displayNumbers[slotIdx]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {player.showFeedback ? (
          <div className="px-2.5 py-1.5 rounded-xl border bg-emerald-950/90 border-emerald-400 text-emerald-100 text-center animate-fade-in shrink-0">
            <span className="font-black text-xs sm:text-sm mr-1">
              🧩 {isEn ? '+25 Pts!' : '+25 Puan!'}
            </span>
            <span className="text-[11px] sm:text-xs font-medium">{player.feedbackText}</span>
          </div>
        ) : (
          <div className="text-center text-[10px] sm:text-xs font-semibold text-violet-200/85 shrink-0">
            {player.selectedTileSlot !== null
              ? isEn
                ? 'Now tap a second piece to swap places!'
                : 'Şimdi yer değiştirmek için ikinci parçaya dokun!'
              : isEn
              ? 'Tap any two pieces to swap until the picture matches.'
              : 'Görseli tamamlamak için yer değiştirecek iki parçaya dokun.'}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      data-no-translate="true"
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
              🇹🇷 {isEn ? meta.badgeEn : meta.badgeTr}
            </span>
            <h2 className="font-black text-xs sm:text-sm md:text-base text-white tracking-wide uppercase truncate">
              {isEn ? meta.titleEn : meta.titleTr}
            </h2>
            <span className="hidden lg:inline text-xs font-semibold text-amber-300/90 truncate">
              • {isEn ? meta.subtitleEn : meta.subtitleTr}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
            {/* Tile Number Helper toggle for 3x3 Puzzle */}
            {activeGame === 'yerli_savunma_puzzle' && (
              <button
                type="button"
                onClick={() => {
                  triggerSound('/op.mp3');
                  setShowTileNumbers((v) => !v);
                }}
                className={`px-2.5 h-8 rounded-xl border font-black text-xs flex items-center gap-1 transition cursor-pointer active:scale-95 ${
                  showTileNumbers
                    ? 'bg-violet-500 border-violet-300 text-white shadow-sm'
                    : 'bg-slate-900 border-violet-400/50 text-violet-200 hover:border-violet-300'
                }`}
                title={isEn ? 'Show Piece Numbers (1–9)' : 'Parça Numaralarını Göster (1–9)'}
              >
                <Hash size={13} />
                <span className="hidden sm:inline">{isEn ? 'Numbers' : 'Numara'}</span>
              </button>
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
                  {isEn ? `${mode}P` : `${mode} Kişilik`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                triggerSound('/op.mp3');
                setShowPosterModal(true);
              }}
              className="px-2.5 h-8 rounded-xl bg-sky-500/20 border border-sky-400/70 hover:bg-sky-500/35 text-sky-200 font-black text-xs flex items-center gap-1.5 transition cursor-pointer active:scale-95"
              title={isEn ? "Open Türkiye's Firsts Poster" : "Türkiye'nin İlkleri Bilgi Posterini Aç"}
            >
              <BookOpen size={14} />
              <span className="hidden md:inline">{isEn ? 'Firsts Poster' : 'İlkler Posteri'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-200 flex items-center justify-center transition cursor-pointer active:scale-95"
              title={soundEnabled ? (isEn ? 'Mute' : 'Sesi Kapat') : isEn ? 'Unmute' : 'Sesi Aç'}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} className="text-rose-400" />}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerSound('/op.mp3');
                resetSession(playerMode);
              }}
              className="px-2.5 h-8 rounded-xl bg-slate-900 border border-slate-700 hover:border-emerald-400 text-slate-100 font-bold text-xs flex items-center gap-1 transition cursor-pointer active:scale-95"
              title={isEn ? 'Restart Game' : 'Oyunu Yenile'}
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">{isEn ? 'Restart' : 'Yenile'}</span>
            </button>
          </div>
        </div>

        {/* GAME PANELS */}
        <div
          className={`flex-1 min-h-0 w-full grid grid-rows-1 gap-2 sm:gap-2.5 items-stretch ${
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
            const displayName = pStudent ? pStudent.name : getPlayerDefaultLabel(pIdx);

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
                      {player.roundIndex + 1}/{totalRounds}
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
            currentGrade={normalizedInitialGrade}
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
              <Sparkles size={12} />{' '}
              {isEn ? 'Domestic Tech Champions' : 'Yerli Malı Haftası Kahramanları'}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-amber-300 uppercase">
              {playerMode === 1
                ? isEn
                  ? 'Mission Completed!'
                  : 'Görev Başarıyla Tamamlandı!'
                : winnerIndex !== null
                ? `${
                    effectiveSelectedStudentIds[winnerIndex]
                      ? students?.find((s) => s.id === effectiveSelectedStudentIds[winnerIndex])?.name
                      : getPlayerDefaultLabel(winnerIndex)
                  } ${isEn ? 'Wins!' : 'Kazandı!'}`
                : isEn
                ? 'Congratulations!'
                : 'Tebrikler!'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-200">
              {isEn
                ? 'You completed all missions featuring domestic production and national technology vehicles!'
                : 'Yerli üretimimiz ve milli teknoloji araçlarımız hakkındaki tüm görevleri tamamladınız!'}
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
                      {st ? st.name : getPlayerDefaultLabel(idx)}
                    </span>
                    <span className="text-base font-black text-amber-300">{p.score} P</span>
                    <span className="text-[10px] block text-emerald-300 font-semibold">
                      {p.correctCount}/{totalRounds} {isEn ? 'Correct' : 'Doğru'}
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
                  resetSession(playerMode);
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={15} /> {isEn ? 'Play Again' : 'Tekrar Oyna'}
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerSound('/op.mp3');
                  onClose();
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                {isEn ? 'Other Games' : 'Diğer Oyunlar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Türkiye'nin İlkleri Poster Modal (ym1) */}
      {showPosterModal && (
        <div
          className="fixed inset-0 z-[260] flex items-center justify-center p-2 sm:p-4 bg-black/85 animate-fade-in"
          onClick={() => setShowPosterModal(false)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] bg-slate-950 border-2 border-amber-400 rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 shadow-2xl flex flex-col gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 px-1 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2 py-0.5 rounded-lg bg-red-600 text-white text-xs font-black uppercase">
                  🇹🇷 {isEn ? '16 National Firsts' : '16 Milli İlk'}
                </span>
                <h3 className="font-black text-sm sm:text-base text-amber-300 truncate">
                  {isEn
                    ? "TÜRKİYE'S FIRSTS – DOMESTIC DEFENSE & TECH"
                    : 'TÜRKİYE’NİN İLKLERİ – YERLİ VE MİLLİ SAVUNMA SANAYİİ'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerSound('/op.mp3');
                  setShowPosterModal(false);
                }}
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-rose-600 text-white flex items-center justify-center transition cursor-pointer shrink-0"
                title={isEn ? 'Close' : 'Kapat'}
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-auto rounded-xl bg-white flex items-center justify-center p-1">
              <img
                src={YERLI_POSTER_SRC}
                alt="Türkiye'nin İlkleri - Yerli ve Milli Savunma Sanayii Posteri"
                className="max-h-[76vh] w-auto object-contain rounded-lg select-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

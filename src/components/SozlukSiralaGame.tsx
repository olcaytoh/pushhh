import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  ArrowLeft, Maximize2, Minimize2, RotateCcw, Trophy, 
  HelpCircle, Volume2, VolumeX, Sparkles, CheckCircle2, XCircle,
  ChevronLeft, ChevronRight, Home
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  TURKISH_ALPHABET, 
  generateRoundLetters, 
  isAlphabeticalOrder, 
  sortLettersAlphabetically 
} from '../data/sozlukSiralaData';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';
import { SMARTBOARD_1P_CARD_WRAPPER, SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';
import { ActivityBackground } from './ActivityBackground';

interface SozlukSiralaGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  initialGradeGroup?: '1-2' | '3-4';
  playerCountMode?: 1 | 2 | 3;
  onSwitchPlayerCountMode?: (mode: 1 | 2 | 3) => void;
  students?: Student[];
  selectedStudentId?: string | null;
  selectedStudentIds?: (string | null)[];
  onSelectStudent?: (id: string | null) => void;
  onSelectStudentForPlayer?: (pIdx: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

type GradeGroup = '1-2' | '3-4';
type PlayerMode = 1 | 2 | 3;

interface PlayerState {
  id: number;
  name: string;
  colorName: 'blue' | 'pink' | 'orange';
  score: number;
  upperSlots: (string | null)[];
  availableLetters: string[];
  status: 'idle' | 'checking' | 'correct' | 'wrong';
  shake: boolean;
}

export const SozlukSiralaGame: React.FC<SozlukSiralaGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  initialGradeGroup = '1-2',
  playerCountMode = 2,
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
  // Config state
  const [gradeGroup, setGradeGroup] = useState<GradeGroup>(initialGradeGroup);

  useEffect(() => {
    if (initialGradeGroup) {
      setGradeGroup(initialGradeGroup);
      setCurrentRound(1);
      setGameOver(false);
      setRoundWinner(null);
    }
  }, [initialGradeGroup]);

  const [playerMode, setPlayerMode] = useState<PlayerMode>(playerCountMode || 2);

  // Local student selection state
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
  const [currentRound, setCurrentRound] = useState<number>(1);
  const totalRounds = 5;
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showAlphabetGuide, setShowAlphabetGuide] = useState<boolean>(false);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [roundWinner, setRoundWinner] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Round data
  const letterCount: 3 | 4 = gradeGroup === '1-2' ? 3 : 4;
  const [roundLetters, setRoundLetters] = useState<string[]>([]);
  const [sortedRoundLetters, setSortedRoundLetters] = useState<string[]>([]);

  // Drag-and-drop transfer state tracking
  const dragItemRef = useRef<{ playerIdx: number; letter: string; from: 'source' | 'target'; index: number } | null>(null);

  const triggerSound = useCallback((src: string) => {
    if (soundEnabled && playMp3) {
      playMp3(src);
    }
  }, [soundEnabled, playMp3]);

  // Players initial configuration
  const createInitialPlayers = useCallback((mode: PlayerMode, letters: string[], count: number): PlayerState[] => {
    if (mode === 1) {
      return [
        {
          id: 1,
          name: '1. Oyuncu',
          colorName: 'blue',
          score: 0,
          upperSlots: Array(count).fill(null),
          availableLetters: [...letters],
          status: 'idle',
          shake: false
        }
      ];
    }

    const list: PlayerState[] = [
      {
        id: 1,
        name: '1. Oyuncu',
        colorName: 'blue',
        score: 0,
        upperSlots: Array(count).fill(null),
        availableLetters: [...letters],
        status: 'idle',
        shake: false
      },
      {
        id: 2,
        name: '2. Oyuncu',
        colorName: mode === 2 ? 'pink' : 'orange',
        score: 0,
        upperSlots: Array(count).fill(null),
        availableLetters: [...letters],
        status: 'idle',
        shake: false
      }
    ];

    if (mode === 3) {
      list.push({
        id: 3,
        name: '3. Oyuncu',
        colorName: 'pink',
        score: 0,
        upperSlots: Array(count).fill(null),
        availableLetters: [...letters],
        status: 'idle',
        shake: false
      });
    }

    return list;
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>([]);

  // Start new round
  const startNewRound = useCallback((roundNum: number, grade: GradeGroup, mode: PlayerMode, resetScores = false) => {
    const count: 3 | 4 = grade === '1-2' ? 3 : 4;
    const { originalSorted, scrambled } = generateRoundLetters(count);
    setRoundLetters(scrambled);
    setSortedRoundLetters(originalSorted);
    setCurrentRound(roundNum);
    setRoundWinner(null);

    setPlayers(prev => {
      const existingScores = resetScores ? [0, 0, 0] : prev.map(p => p.score);
      const newPlayers = createInitialPlayers(mode, scrambled, count);
      return newPlayers.map((p, idx) => ({
        ...p,
        score: existingScores[idx] || 0
      }));
    });
  }, [createInitialPlayers]);

  // Initial load
  useEffect(() => {
    startNewRound(1, gradeGroup, playerMode, true);
  }, []);

  // Synchronize playerMode when playerCountMode prop changes
  useEffect(() => {
    if (playerCountMode && (playerCountMode === 1 || playerCountMode === 2 || playerCountMode === 3)) {
      if (playerCountMode !== playerMode) {
        setPlayerMode(playerCountMode);
        setGameOver(false);
        startNewRound(1, gradeGroup, playerCountMode, true);
      }
    }
  }, [playerCountMode, playerMode, gradeGroup, startNewRound]);

  // Handle Grade Change
  const handleGradeChange = (newGrade: GradeGroup) => {
    triggerSound('/op.mp3');
    setGradeGroup(newGrade);
    setGameOver(false);
    startNewRound(1, newGrade, playerMode, true);
  };

  // Handle Player Mode Change
  const handlePlayerModeChange = (newMode: PlayerMode) => {
    triggerSound('/op.mp3');
    setPlayerMode(newMode);
    if (onSwitchPlayerCountMode) {
      onSwitchPlayerCountMode(newMode);
    }
    setGameOver(false);
    startNewRound(1, gradeGroup, newMode, true);
  };

  // Reset entire game
  const handleResetGame = () => {
    triggerSound('/op.mp3');
    setGameOver(false);
    startNewRound(1, gradeGroup, playerMode, true);
  };

  // Move letter from available to first empty slot (TAP to PLACE)
  const handleTapSourceLetter = (playerIdx: number, letter: string, letterIndex: number) => {
    if (roundWinner !== null) return;
    triggerSound('/tek.mp3');

    setPlayers(prev => {
      const p = prev[playerIdx];
      if (!p) return prev;

      const emptySlotIdx = p.upperSlots.indexOf(null);
      if (emptySlotIdx === -1) return prev; // Upper slots already full

      const newUpper = [...p.upperSlots];
      newUpper[emptySlotIdx] = letter;

      const newAvailable = [...p.availableLetters];
      newAvailable.splice(letterIndex, 1);

      const nextPlayers = [...prev];
      nextPlayers[playerIdx] = {
        ...p,
        upperSlots: newUpper,
        availableLetters: newAvailable,
        status: 'idle'
      };
      return nextPlayers;
    });
  };

  // Move letter from upper slot back to available (TAP to RETURN)
  const handleTapUpperSlot = (playerIdx: number, slotIndex: number) => {
    if (roundWinner !== null) return;
    triggerSound('/dtt.mp3');

    setPlayers(prev => {
      const p = prev[playerIdx];
      if (!p) return prev;

      const letter = p.upperSlots[slotIndex];
      if (!letter) return prev;

      const newUpper = [...p.upperSlots];
      newUpper[slotIndex] = null;

      const nextPlayers = [...prev];
      nextPlayers[playerIdx] = {
        ...p,
        upperSlots: newUpper,
        availableLetters: [...p.availableLetters, letter],
        status: 'idle'
      };
      return nextPlayers;
    });
  };

  // Reset a specific player's slots back to lower tray
  const handleResetPlayerSlots = (playerIdx: number) => {
    if (roundWinner !== null) return;
    triggerSound('/dtt.mp3');

    setPlayers(prev => {
      const p = prev[playerIdx];
      if (!p) return prev;

      const nextPlayers = [...prev];
      nextPlayers[playerIdx] = {
        ...p,
        upperSlots: Array(letterCount).fill(null),
        availableLetters: [...roundLetters],
        status: 'idle',
        shake: false
      };
      return nextPlayers;
    });
  };

  // HTML5 Drag & Drop handlers
  const handleDragStartSource = (e: React.DragEvent, playerIdx: number, letter: string, index: number) => {
    dragItemRef.current = { playerIdx, letter, from: 'source', index };
    e.dataTransfer.setData('text/plain', letter);
  };

  const handleDragStartTarget = (e: React.DragEvent, playerIdx: number, letter: string, index: number) => {
    dragItemRef.current = { playerIdx, letter, from: 'target', index };
    e.dataTransfer.setData('text/plain', letter);
  };

  const handleDropOnTarget = (e: React.DragEvent, playerIdx: number, targetSlotIndex: number) => {
    e.preventDefault();
    const item = dragItemRef.current;
    if (!item || item.playerIdx !== playerIdx || roundWinner !== null) return;

    triggerSound('/tek.mp3');

    setPlayers(prev => {
      const p = prev[playerIdx];
      if (!p) return prev;

      const newUpper = [...p.upperSlots];
      const newAvailable = [...p.availableLetters];

      if (item.from === 'source') {
        const existingInTarget = newUpper[targetSlotIndex];
        newUpper[targetSlotIndex] = item.letter;
        newAvailable.splice(item.index, 1);
        if (existingInTarget) {
          newAvailable.push(existingInTarget);
        }
      } else if (item.from === 'target') {
        // Swap slots inside upper row
        const existingInTarget = newUpper[targetSlotIndex];
        newUpper[targetSlotIndex] = item.letter;
        newUpper[item.index] = existingInTarget;
      }

      const nextPlayers = [...prev];
      nextPlayers[playerIdx] = {
        ...p,
        upperSlots: newUpper,
        availableLetters: newAvailable,
        status: 'idle'
      };
      return nextPlayers;
    });

    dragItemRef.current = null;
  };

  // "ÇALIŞTIR" BUTTON CHECK
  const handleExecuteCheck = (playerIdx: number) => {
    if (roundWinner !== null) return;

    const p = players[playerIdx];
    if (!p) return;

    // Must fill all slots first
    if (p.upperSlots.some(s => s === null)) {
      triggerSound('/hata.mp3');
      setPlayers(prev => {
        const next = [...prev];
        next[playerIdx] = { ...next[playerIdx], shake: true };
        return next;
      });
      setTimeout(() => {
        setPlayers(prev => {
          const next = [...prev];
          if (next[playerIdx]) next[playerIdx] = { ...next[playerIdx], shake: false };
          return next;
        });
      }, 500);
      return;
    }

    const isCorrect = isAlphabeticalOrder(p.upperSlots);

    if (isCorrect) {
      // WINNER OF THIS ROUND!
      setRoundWinner(playerIdx);
      triggerSound('/coin.mp3');

      if (onQuestionAnswered) {
        onQuestionAnswered(true, playerIdx);
      }

      // Confetti burst
      const isLeft = playerIdx === 0;
      const isRight = playerIdx === (players.length - 1);
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { x: isLeft ? 0.25 : isRight ? 0.75 : 0.5, y: 0.6 }
      });

      const nextPlayers = [...players];
      nextPlayers[playerIdx] = {
        ...nextPlayers[playerIdx],
        score: nextPlayers[playerIdx].score + 1,
        status: 'correct'
      };
      setPlayers(nextPlayers);

      // Advance round or end game after 2.5s
      setTimeout(() => {
        if (currentRound >= totalRounds) {
          setGameOver(true);
          triggerSound('/para.mp3');
          confetti({ particleCount: 150, spread: 100, origin: { x: 0.5, y: 0.5 } });
          const bestPlayer = [...nextPlayers].sort((a, b) => b.score - a.score)[0];
          const bestIdx = bestPlayer ? (bestPlayer.id - 1) : null;
          onGameCompleted?.(bestIdx, playerMode);
        } else {
          startNewRound(currentRound + 1, gradeGroup, playerMode, false);
        }
      }, 2400);
    } else {
      // INCORRECT ORDER
      triggerSound('/hata.mp3');
      if (onQuestionAnswered) {
        onQuestionAnswered(false, playerIdx);
      }
      setPlayers(prev => {
        const next = [...prev];
        next[playerIdx] = {
          ...next[playerIdx],
          status: 'wrong',
          shake: true
        };
        return next;
      });

      setTimeout(() => {
        setPlayers(prev => {
          const next = [...prev];
          if (next[playerIdx]) {
            next[playerIdx] = {
              ...next[playerIdx],
              status: 'idle',
              shake: false
            };
          }
          return next;
        });
      }, 900);
    }
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  // Color schemes matching the photo
  const getPlayerTheme = (color: 'blue' | 'pink' | 'orange') => {
    switch (color) {
      case 'blue':
        return {
          bgGrad: 'from-[#0096ea] via-[#0081cf] to-[#005fa3]',
          portalRing1: 'border-cyan-300',
          portalGlow: 'shadow-[0_0_50px_rgba(0,180,255,0.7)]',
          portalInner: 'bg-gradient-to-br from-cyan-400 to-blue-700',
          coreRing: 'border-cyan-200 shadow-[0_0_20px_#38bdf8]',
          pillHeader: 'bg-[#0b386b] text-cyan-200 border-cyan-400/60',
          cardBg: 'bg-[#072549]/70 border-cyan-400/40',
          slotEmpty: 'bg-[#051c38]/80 border-cyan-400/50 text-cyan-400',
          slotFilled: 'bg-white text-[#072b53] border-white shadow-[0_4px_12px_rgba(0,0,0,0.3)]',
          runBtn: 'bg-gradient-to-b from-[#00b0ff] to-[#0077c2] hover:from-[#38c2ff] hover:to-[#008de6] text-white border-cyan-200 shadow-[0_6px_0_#004f85] active:translate-y-1 active:shadow-[0_2px_0_#004f85]',
          accentText: 'text-cyan-300'
        };
      case 'pink':
        return {
          bgGrad: 'from-[#e60067] via-[#c70055] to-[#99003f]',
          portalRing1: 'border-pink-300',
          portalGlow: 'shadow-[0_0_50px_rgba(255,0,128,0.7)]',
          portalInner: 'bg-gradient-to-br from-pink-400 to-fuchsia-800',
          coreRing: 'border-pink-200 shadow-[0_0_20px_#f472b6]',
          pillHeader: 'bg-[#6b0b38] text-pink-200 border-pink-400/60',
          cardBg: 'bg-[#490725]/70 border-pink-400/40',
          slotEmpty: 'bg-[#38051c]/80 border-pink-400/50 text-pink-400',
          slotFilled: 'bg-white text-[#53072b] border-white shadow-[0_4px_12px_rgba(0,0,0,0.3)]',
          runBtn: 'bg-gradient-to-b from-[#ff2e8c] to-[#c2005a] hover:from-[#ff529f] hover:to-[#e6006a] text-white border-pink-200 shadow-[0_6px_0_#85003d] active:translate-y-1 active:shadow-[0_2px_0_#85003d]',
          accentText: 'text-pink-300'
        };
      case 'orange':
        return {
          bgGrad: 'from-[#f97316] via-[#ea580c] to-[#b43a04]',
          portalRing1: 'border-amber-300',
          portalGlow: 'shadow-[0_0_50px_rgba(249,115,22,0.7)]',
          portalInner: 'bg-gradient-to-br from-amber-400 to-orange-800',
          coreRing: 'border-amber-200 shadow-[0_0_20px_#fbbf24]',
          pillHeader: 'bg-[#6b300b] text-amber-200 border-amber-400/60',
          cardBg: 'bg-[#491c07]/70 border-amber-400/40',
          slotEmpty: 'bg-[#381405]/80 border-amber-400/50 text-amber-400',
          slotFilled: 'bg-white text-[#532007] border-white shadow-[0_4px_12px_rgba(0,0,0,0.3)]',
          runBtn: 'bg-gradient-to-b from-[#fb923c] to-[#c2410c] hover:from-[#fdba74] hover:to-[#ea580c] text-white border-amber-200 shadow-[0_6px_0_#7c2d12] active:translate-y-1 active:shadow-[0_2px_0_#7c2d12]',
          accentText: 'text-amber-300'
        };
    }
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] xs:top-[60px] sm:top-[74px] md:top-[80px] z-[200] flex flex-col bg-sky-100 font-sans select-none overflow-hidden text-[#14213D]"
    >
      <ActivityBackground theme="doga" />

      {/* 2. ALPHABET QUICK GUIDE POPUP STRIP (A-Z) */}
      {showAlphabetGuide && (
        <div className="relative z-20 bg-white border-b-2 border-[#93C5FD] px-2 py-1.5 flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap text-center shadow-sm">
          <span className="text-[#1D4ED8] font-black text-xs sm:text-sm mr-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> TÜRK ALFABESİ (29 HARF):
          </span>
          {TURKISH_ALPHABET.map((l) => (
            <span 
              key={l} 
              className="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#EFF6FF] text-[#14213D] font-black text-xs sm:text-sm border border-[#BFDBFE]"
            >
              {l}
            </span>
          ))}
        </div>
      )}

      {/* 3. MAIN WORKSPACE */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-1.5 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0">
        {playerMode === 1 && players[0] ? (() => {
          const player = players[0];
          const isWinnerThisRound = roundWinner === 0;
          const assignedPlayerStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;
          const theme = getCleanArithmeticTheme(0);

          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              <div className={SMARTBOARD_1P_CARD_WRAPPER}>
                <div className={`flex flex-col ${theme.cardBg} border-[2.5px] ${theme.cardBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl justify-between overflow-hidden min-h-0 relative ${SMARTBOARD_1P_CARD_HEIGHT}`}>

                  {/* FLUSH WHITE HEADER */}
                  <div className={`bg-white border-b-2 ${theme.headerBorder} px-3 sm:px-4 py-2 flex items-center justify-between gap-2 shrink-0`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {assignedPlayerStudent ? (
                        <div
                          className={`w-8 h-8 rounded-full bg-gradient-to-br ${assignedPlayerStudent.avatarBg || 'from-amber-400 to-yellow-500'} border-2 border-[#3B82F6] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shrink-0`}
                          title={`Aktif Öğrenci: ${assignedPlayerStudent.name}`}
                        >
                          {assignedPlayerStudent.avatar}
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#EFF6FF] border-2 border-[#3B82F6] text-[#1D4ED8] font-black text-xs sm:text-sm flex items-center justify-center shrink-0">
                          1
                        </div>
                      )}
                      <div className="flex items-center min-w-0 gap-1.5">
                        <span className={`font-black text-sm sm:text-base ${theme.headerAccent} truncate`}>
                          {assignedPlayerStudent ? assignedPlayerStudent.name : '1. Öğrenci'}
                        </span>
                        <span className="text-slate-400 font-bold">•</span>
                        <span className="text-xs sm:text-sm font-extrabold text-[#14213D] truncate">
                          {currentRound}/{totalRounds} • Sözlük Sıralama
                        </span>
                      </div>
                    </div>
                    <div className="bg-white border-2 border-[#1E293B] rounded-xl px-2.5 py-0.5 flex flex-col items-center justify-center leading-none min-w-[54px] shrink-0">
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">PUAN</span>
                      <span className={`text-sm font-black ${theme.headerAccent}`}>{player.score}</span>
                    </div>
                  </div>

                  {/* CENTER CANVAS */}
                  <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-5 gap-4 min-h-0 overflow-hidden">
                    <div className="h-7 flex items-center justify-center shrink-0">
                      {isWinnerThisRound ? (
                        <div className="px-3.5 py-1 rounded-full bg-[#00B84B] text-white font-black text-xs uppercase tracking-wider shadow-sm flex items-center gap-1.5 animate-bounce">
                          <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          <span>HARİKA! DOĞRU SIRALAMA</span>
                        </div>
                      ) : player.status === 'wrong' ? (
                        <div className="px-3.5 py-1 rounded-full bg-[#E11D48] text-white font-black text-xs uppercase tracking-wider shadow-sm flex items-center gap-1.5 animate-shake">
                          <XCircle className="w-3.5 h-3.5 text-white" />
                          <span>SIRALAMA YANLIŞ, TEKRAR DENE!</span>
                        </div>
                      ) : (
                        <div className="px-3.5 py-1 rounded-full bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] font-black text-xs sm:text-sm uppercase tracking-wider">
                          🔤 HARFLERİ ALFABETİK SIRAYA DİZ
                        </div>
                      )}
                    </div>

                    <div className="w-full max-w-xl bg-white border border-[#BFDBFE] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col items-center gap-4">
                      {/* UPPER TARGET ROW */}
                      <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 w-full">
                        {player.upperSlots.map((letter, slotIdx) => (
                          <div
                            key={`single_upper_${slotIdx}`}
                            onClick={() => handleTapUpperSlot(0, slotIdx)}
                            className={`flex-1 max-w-[82px] sm:max-w-[96px] min-h-[76px] sm:min-h-[92px] rounded-2xl border-2 sm:border-3 aspect-square flex items-center justify-center transition-all cursor-pointer font-black text-3xl sm:text-5xl select-none ${
                              letter
                                ? 'bg-[#00B84B] text-white border-emerald-400 shadow-md scale-105'
                                : 'bg-[#F3F8FF] border-dashed border-[#93C5FD] text-slate-400 hover:border-[#3B82F6]'
                            }`}
                          >
                            {letter ? (
                              <span>{letter}</span>
                            ) : (
                              <span className="text-slate-400 text-base font-black">{slotIdx + 1}</span>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="w-full flex items-center justify-between px-1 text-xs font-bold text-slate-500">
                        <span>Harflere dokunarak boş kutulara yerleştir:</span>
                        {player.upperSlots.some(s => s !== null) && (
                          <button
                            onClick={() => handleResetPlayerSlots(0)}
                            className="text-[#1D4ED8] hover:underline font-black cursor-pointer"
                          >
                            Sıfırla
                          </button>
                        )}
                      </div>

                      {/* LOWER SOURCE ROW */}
                      <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 w-full">
                        {Array.from({ length: letterCount }).map((_, letterIdx) => {
                          const letter = player.availableLetters[letterIdx];
                          return (
                            <div
                              key={`single_source_${letterIdx}`}
                              className="flex-1 max-w-[82px] sm:max-w-[96px] aspect-square flex items-center justify-center"
                            >
                              {letter ? (
                                <div
                                  onClick={() => handleTapSourceLetter(0, letter, letterIdx)}
                                  className="w-full h-full rounded-2xl bg-[#1A73F8] hover:bg-[#155FE0] text-white border-2 border-[#155FE0] shadow-sm hover:scale-105 active:scale-95 transition-all flex items-center justify-center font-black text-3xl sm:text-5xl cursor-pointer select-none"
                                >
                                  {letter}
                                </div>
                              ) : (
                                <div className="w-full h-full rounded-2xl bg-slate-100 border border-slate-200" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* FLUSH WHITE BOTTOM DOCK */}
                  <div className={`bg-white border-t ${theme.footerBorder} p-2.5 sm:p-3.5 flex items-center justify-center gap-3 shrink-0`}>
                    <button
                      onClick={() => handleExecuteCheck(0)}
                      disabled={roundWinner !== null}
                      className="px-8 py-2.5 sm:py-3 rounded-2xl font-black text-sm sm:text-base tracking-wider uppercase transition-all cursor-pointer bg-[#00B84B] hover:bg-[#009E3F] text-white shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-5 h-5 text-white" />
                      <span>KONTROL ET</span>
                    </button>
                    <button
                      onClick={() => handleResetPlayerSlots(0)}
                      className="px-4 py-2.5 sm:py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#14213D] text-xs sm:text-sm font-bold transition border border-slate-300 cursor-pointer active:scale-95 flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Temizle</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
          <div className={`flex-1 grid gap-2 sm:gap-2.5 min-h-0 h-full w-full ${playerMode === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {players.map((player, pIdx) => {
            const theme = getCleanArithmeticTheme(pIdx);
            const isWinnerThisRound = roundWinner === pIdx;
            const assignedPlayerStudent = effectiveSelectedStudentIds[pIdx]
              ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
              : null;

            return (
              <div
                key={player.id}
                className={`flex flex-col ${theme.cardBg} border-[2.5px] ${theme.cardBorder} rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden transition-transform ${
                  player.shake ? 'animate-shake' : ''
                }`}
              >
                {/* FLUSH WHITE HEADER */}
                <div className={`bg-white border-b-2 ${theme.headerBorder} px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2 shrink-0`}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    {assignedPlayerStudent && <span className="text-sm shrink-0">{assignedPlayerStudent.avatar}</span>}
                    <span className={`font-black text-xs sm:text-sm ${theme.headerAccent} truncate`}>
                      {assignedPlayerStudent ? assignedPlayerStudent.name : player.name}
                    </span>
                  </div>
                  <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2 py-0.5 flex flex-col items-center leading-none min-w-[44px] shrink-0">
                    <span className="text-[8px] font-black text-slate-500 uppercase">PUAN</span>
                    <span className={`text-xs font-black ${theme.headerAccent}`}>{player.score}</span>
                  </div>
                </div>

                {/* CENTER */}
                <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-3 gap-2 min-h-0 overflow-y-auto">
                  <div className="h-6 flex items-center justify-center shrink-0">
                    {isWinnerThisRound ? (
                      <div className="px-3 py-0.5 rounded-full bg-[#00B84B] text-white font-black text-xs uppercase flex items-center gap-1 animate-bounce">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>HARİKA! DOĞRU</span>
                      </div>
                    ) : player.status === 'wrong' ? (
                      <div className="px-3 py-0.5 rounded-full bg-[#E11D48] text-white font-black text-xs uppercase flex items-center gap-1 animate-shake">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>TEKRAR DENE!</span>
                      </div>
                    ) : (
                      <span className="px-3 py-0.5 rounded-full bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] font-black text-[10px] sm:text-xs uppercase">
                        HARFLERİ SIRALA
                      </span>
                    )}
                  </div>

                  <div className="w-full rounded-2xl bg-white border border-[#BFDBFE] p-2 sm:p-3 shadow-xs flex flex-col gap-2">
                    <div className={`flex items-center justify-center w-full ${playerMode === 3 ? 'gap-1' : 'gap-1.5 sm:gap-2'}`}>
                      {player.upperSlots.map((letter, slotIdx) => (
                        <div
                          key={`upper_${slotIdx}`}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handleDropOnTarget(e, pIdx, slotIdx)}
                          onClick={() => handleTapUpperSlot(pIdx, slotIdx)}
                          draggable={letter !== null}
                          onDragStart={(e) => letter && handleDragStartTarget(e, pIdx, letter, slotIdx)}
                          className={`flex-1 ${
                            playerMode === 3
                              ? 'max-w-[60px] min-h-[56px] rounded-xl text-xl sm:text-2xl'
                              : 'max-w-[84px] min-h-[72px] rounded-xl text-3xl sm:text-4xl'
                          } aspect-square border-2 flex items-center justify-center transition-all cursor-pointer font-black select-none ${
                            letter
                              ? 'bg-[#00B84B] text-white border-emerald-400 shadow-sm'
                              : 'bg-[#F3F8FF] border-dashed border-[#93C5FD] text-slate-400'
                          }`}
                        >
                          {letter || <span className="text-slate-400 text-xs sm:text-sm font-black">{slotIdx + 1}</span>}
                        </div>
                      ))}
                    </div>

                    <div className="w-full flex items-center justify-between px-1 font-bold text-slate-500 text-[9.5px] sm:text-xs">
                      <span>Harflere dokunarak sıraya koy:</span>
                      {player.upperSlots.some(s => s !== null) && (
                        <button
                          onClick={() => handleResetPlayerSlots(pIdx)}
                          className="text-[#1D4ED8] hover:underline font-black cursor-pointer"
                        >
                          Sıfırla
                        </button>
                      )}
                    </div>

                    <div className={`flex items-center justify-center w-full ${playerMode === 3 ? 'gap-1 min-h-[48px]' : 'gap-1.5 sm:gap-2 min-h-[68px]'}`}>
                      {Array.from({ length: letterCount }).map((_, letterIdx) => {
                        const letter = player.availableLetters[letterIdx];
                        return (
                          <div
                            key={`source_slot_${letterIdx}`}
                            className={`flex-1 ${playerMode === 3 ? 'max-w-[60px]' : 'max-w-[84px]'} aspect-square flex items-center justify-center`}
                          >
                            {letter ? (
                              <div
                                draggable
                                onDragStart={(e) => handleDragStartSource(e, pIdx, letter, letterIdx)}
                                onClick={() => handleTapSourceLetter(pIdx, letter, letterIdx)}
                                className={`w-full h-full ${playerMode === 3 ? 'rounded-xl text-xl sm:text-2xl' : 'rounded-xl text-3xl sm:text-4xl'} ${theme.btnBg} ${theme.btnBorder} text-white border-2 shadow-sm hover:scale-105 active:scale-95 transition-all flex items-center justify-center font-black cursor-pointer select-none`}
                              >
                                {letter}
                              </div>
                            ) : (
                              <div className="w-full h-full rounded-xl bg-slate-100 border border-slate-200" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* FLUSH WHITE BOTTOM DOCK */}
                <div className={`bg-white border-t ${theme.footerBorder} p-2 shrink-0 flex justify-center`}>
                  <button
                    onClick={() => handleExecuteCheck(pIdx)}
                    disabled={roundWinner !== null}
                    className={`w-full max-w-xs py-2 px-4 rounded-xl font-black text-xs sm:text-sm tracking-wider uppercase transition-all cursor-pointer bg-[#00B84B] hover:bg-[#009E3F] text-white shadow-sm flex items-center justify-center gap-1.5 active:scale-95 ${
                      roundWinner !== null ? 'opacity-60 cursor-not-allowed' : ''
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>KONTROL ET</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </main>

      {/* ÖĞRENCİ LİSTESİ DOCK'U */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
          <StudentAvatarDock
            students={students}
            currentGrade={gradeGroup === '3-4' ? 3 : 2}
            playerCount={playerMode}
            selectedStudentIds={effectiveSelectedStudentIds}
            onSelectStudentForPlayer={handleSelectStudentForPlayer}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={triggerSound}
          />
        </div>
      )}

      {/* 4. ROUND VICTORY OVERLAY BANNER */}
      {roundWinner !== null && !gameOver && (
        <div className="absolute inset-x-0 bottom-16 sm:bottom-20 z-40 flex items-center justify-center pointer-events-none animate-in slide-in-from-bottom-6 duration-300">
          <div className="px-6 py-2.5 rounded-2xl bg-white border-2 border-[#00B84B] text-[#14213D] font-black text-sm sm:text-lg shadow-xl flex items-center gap-3">
            <span className="text-xl sm:text-2xl">🎉</span>
            <span>{players[roundWinner]?.name} Bildi! Sıradaki Eşleşmeye Geçiliyor...</span>
            <span className="text-[#1D4ED8]">({sortedRoundLetters.join(' - ')})</span>
          </div>
        </div>
      )}

      {/* 5. MATCH COMPLETE GAME-OVER MODAL */}
      {gameOver && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4 animate-in fade-in duration-300">
          <div className="bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-[0_20px_50px_rgba(15,23,42,0.28)] flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#EFF6FF] border-2 border-[#3B82F6] flex items-center justify-center shadow-sm">
              <Trophy className="w-9 h-9 text-[#1D4ED8]" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#1D4ED8] uppercase tracking-wider">
              YARIŞMA TAMAMLANDI!
            </h2>

            {(() => {
              const maxScore = Math.max(...players.map(p => p.score));
              const winners = players.filter(p => p.score === maxScore);

              if (winners.length === 1) {
                return (
                  <div className="px-5 py-2.5 rounded-2xl bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] font-bold text-base sm:text-lg">
                    🏆 Şampiyon: <span className="font-black text-[#14213D]">{winners[0].name}</span>
                  </div>
                );
              } else {
                return (
                  <div className="px-5 py-2.5 rounded-2xl bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] font-bold text-base sm:text-lg">
                    🤝 Berabere Bitti! Tebrikler!
                  </div>
                );
              }
            })()}

            <div className="w-full flex items-center justify-center gap-3 my-1">
              {players.map(p => (
                <div
                  key={p.id}
                  className="flex-1 p-3 rounded-2xl border flex flex-col items-center gap-1 bg-[#F3F8FF] border-[#BFDBFE] text-[#14213D]"
                >
                  <span className="font-bold text-xs text-slate-600">{p.name}</span>
                  <span className="font-black text-2xl text-[#1D4ED8]">{p.score}</span>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Doğru</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 w-full mt-1">
              <button
                onClick={handleResetGame}
                className="flex-1 py-3 px-4 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm uppercase tracking-wider shadow-sm transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Tekrar Oyna
              </button>

              <button
                onClick={onClose}
                className="py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14213D] font-bold text-sm transition-all cursor-pointer"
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

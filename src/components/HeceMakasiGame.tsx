import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Scissors, RotateCcw, Volume2, VolumeX, Maximize2, Minimize2, 
  Sparkles, CheckCircle2, Trophy, ArrowRight, ArrowLeft, Home,
  ChevronLeft, ChevronRight, HelpCircle
} from 'lucide-react';
import { 
  HeceWord, 
  HECE_MAKASI_WORDS, 
  getRandomHeceWords,
  getMultiplayerUniqueHeceWordSets,
  getFreshReplacementHeceWord
} from '../data/heceMakasiData';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { playScissorCutSound } from '../utils/scissorSound';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';
import { SMARTBOARD_1P_CARD_WRAPPER, SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';

export const TARGET_QUESTIONS = 30;

// Diğer etkinliklerle tam uyumlu zafer videoları:
// 1. Oyuncu (Kaplumbağa) -> /kap.mp4
// 2. Oyuncu (Ejderha) -> /ejd.mp4
// 3. Oyuncu (Savaşçı / Balta) -> /sog.mp4
export const getWinnerVideoConfig = (winnerIdx: number | null) => {
  if (winnerIdx === 0) {
    return {
      videoSrc: '/kap.mp4',
      title: '1. OYUNCU (KAPLUMBAĞA) KAZANDI! 🏆',
      mascotName: '1. Oyuncu (Kaplumbağa)',
      img: '/kap1.webp',
      badgeBg: 'from-blue-600 via-cyan-500 to-indigo-600',
      borderColor: 'border-cyan-400',
      glowColor: 'shadow-[0_0_35px_rgba(6,182,212,0.95)]'
    };
  }
  if (winnerIdx === 1) {
    return {
      videoSrc: '/ejd.mp4',
      title: '2. OYUNCU (EJDERHA) KAZANDI! 🏆',
      mascotName: '2. Oyuncu (Ejderha)',
      img: '/ejd1.webp',
      badgeBg: 'from-rose-600 via-pink-500 to-red-600',
      borderColor: 'border-rose-400',
      glowColor: 'shadow-[0_0_35px_rgba(244,63,94,0.95)]'
    };
  }
  if (winnerIdx === 2) {
    return {
      videoSrc: '/sog.mp4',
      title: '3. OYUNCU (SAVAŞÇI) KAZANDI! 🏆',
      mascotName: '3. Oyuncu (Savaşçı)',
      img: '/balta1.webp',
      badgeBg: 'from-emerald-600 via-teal-500 to-green-600',
      borderColor: 'border-emerald-400',
      glowColor: 'shadow-[0_0_35px_rgba(16,185,129,0.95)]'
    };
  }
  return {
    videoSrc: '/kap.mp4',
    title: 'ŞAMPİYON! 🏆',
    mascotName: 'Şampiyon',
    img: '/kap1.webp',
    badgeBg: 'from-amber-500 via-yellow-400 to-amber-600',
    borderColor: 'border-amber-400',
    glowColor: 'shadow-[0_0_35px_rgba(245,158,11,0.95)]'
  };
};

interface HeceMakasiGameProps {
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
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

type PlayerMode = 1 | 2 | 3;

interface PlayerState {
  id: number;
  name: string;
  colorName: 'blue' | 'rose' | 'emerald';
  score: number;
  currentWordIndex: number;
  completedCount: number; // 30 hece sorusundan kaçı tamamlandı
  selectedCuts: number[]; // Slot indices cut by this player
  isCompleted: boolean;
  shakeSlot: number | null; // Slot index that just failed
  wrongAttempts: number;
}

export const HeceMakasiGame: React.FC<HeceMakasiGameProps> = ({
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
  onGameCompleted
}) => {
  const [playerMode, setPlayerMode] = useState<PlayerMode>(playerCountMode || 2);
  const [filterSyllables, setFilterSyllables] = useState<number | null>(null); // null = all, 2, 3, 4
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [roundWinner, setRoundWinner] = useState<number | null>(null);
  const [finalWinner, setFinalWinner] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState<boolean>(false);

  // Sync mode from props
  useEffect(() => {
    if (playerCountMode) {
      setPlayerMode(playerCountMode);
    }
  }, [playerCountMode]);

  // Oturum boyunca daha önce çözülen kelime ID'lerini takip ederek tekrarsız sürekli değişim sağlar
  const usedIdsRef = React.useRef<Set<string>>(new Set());

  // Her oyuncuya özel bağımsız soru listesi (2 ve 3 kişilik modda oyuncular farklı kelimeler görür)
  const [playerWordSets, setPlayerWordSets] = useState<HeceWord[][]>(() => {
    return getMultiplayerUniqueHeceWordSets(playerCountMode || 2, TARGET_QUESTIONS, filterSyllables || undefined, usedIdsRef.current);
  });

  const getPlayerCurrentWord = useCallback((playerIndex: number, wordIndex: number): HeceWord => {
    const list = playerWordSets[playerIndex] || playerWordSets[0] || [];
    if (list.length === 0) return HECE_MAKASI_WORDS[0];
    return list[wordIndex % list.length] || HECE_MAKASI_WORDS[0];
  }, [playerWordSets]);

  // Audio helper
  const triggerSound = useCallback((src: string) => {
    if (soundEnabled && playMp3) {
      try {
        playMp3(src);
      } catch (err) {
        console.error(err);
      }
    }
  }, [soundEnabled, playMp3]);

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

  // Setup players
  const createInitialPlayers = useCallback((count: number): PlayerState[] => {
    const list: PlayerState[] = [];
    const colors: ('blue' | 'rose' | 'emerald')[] = ['blue', 'rose', 'emerald'];
    const names = ['1. Oyuncu', '2. Oyuncu', '3. Oyuncu'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? 'Oyuncu' : names[i],
        colorName: colors[i],
        score: 0,
        currentWordIndex: 0,
        completedCount: 0,
        selectedCuts: [],
        isCompleted: false,
        shakeSlot: null,
        wrongAttempts: 0
      });
    }
    return list;
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() => createInitialPlayers(playerMode));

  // Reset when player count or filter changes
  useEffect(() => {
    setPlayers(createInitialPlayers(playerMode));
    setPlayerWordSets(getMultiplayerUniqueHeceWordSets(playerMode, TARGET_QUESTIONS, filterSyllables || undefined, usedIdsRef.current));
    setGameOver(false);
    setFinalWinner(null);
    setRoundWinner(null);
  }, [playerMode, filterSyllables, createInitialPlayers]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Perform scissor cut at a letter gap
  const handleCutSlot = (playerIdx: number, slotIndex: number) => {
    const player = players[playerIdx];
    if (!player || player.isCompleted || gameOver) return;

    const currentWord = getPlayerCurrentWord(playerIdx, player.currentWordIndex);
    if (!currentWord) return;

    // Check if slotIndex is already cut
    if (player.selectedCuts.includes(slotIndex)) {
      return;
    }

    // Check if slotIndex is a valid cut point for this word
    const isValidCut = currentWord.cutIndices.includes(slotIndex);

    if (isValidCut) {
      // Scissors cut sound! (Makas kesme sesi)
      playScissorCutSound(triggerSound);

      const nextCuts = [...player.selectedCuts, slotIndex].sort((a, b) => a - b);
      const isWordFullyCut = nextCuts.length === currentWord.cutIndices.length;

      setPlayers(prev => prev.map((p, idx) => {
        if (idx !== playerIdx) return p;
        return {
          ...p,
          selectedCuts: nextCuts,
          isCompleted: isWordFullyCut,
          score: isWordFullyCut ? p.score + 10 : p.score,
          shakeSlot: null
        };
      }));

      if (isWordFullyCut) {
        triggerSound('/ding.mp3');
        usedIdsRef.current.add(currentWord.id);
        onQuestionAnswered?.(true, playerIdx);

        const nextCompleted = player.completedCount + 1;
        const nextIdx = player.currentWordIndex + 1;
        const isMatchWon = nextCompleted >= TARGET_QUESTIONS || nextIdx >= TARGET_QUESTIONS;

        setPlayers(prev => prev.map((p, idx) => {
          if (idx !== playerIdx) return p;
          return {
            ...p,
            selectedCuts: nextCuts,
            isCompleted: true,
            score: p.score + 10,
            completedCount: nextCompleted,
            shakeSlot: null
          };
        }));

        // İLK BİTİREN KAZANIR!
        if (isMatchWon) {
          setFinalWinner(playerIdx);
          setGameOver(true);
          triggerSound('/coin.mp3');
          onGameCompleted?.(playerIdx, playerMode);
          confetti({
            particleCount: 130,
            spread: 90,
            origin: { y: 0.5 }
          });
          return;
        }

        // Check victory in duel
        if (playerMode > 1) {
          setRoundWinner(playerIdx);
        }

        // Auto advance this player's word after 1.2s
        setTimeout(() => {
          setPlayers(prev => prev.map((p, idx) => {
            if (idx !== playerIdx) return p;
            return {
              ...p,
              currentWordIndex: nextIdx,
              selectedCuts: [],
              isCompleted: false,
              shakeSlot: null,
              wrongAttempts: 0
            };
          }));
          setRoundWinner(null);
        }, 1200);
      }
    } else {
      // Wrong cut attempt!
      triggerSound('/buzzer.mp3');
      onQuestionAnswered?.(false, playerIdx);

      setPlayers(prev => prev.map((p, idx) => {
        if (idx !== playerIdx) return p;
        return {
          ...p,
          shakeSlot: slotIndex,
          wrongAttempts: p.wrongAttempts + 1
        };
      }));

      // Clear shake after 600ms
      setTimeout(() => {
        setPlayers(prev => prev.map((p, idx) => {
          if (idx !== playerIdx) return p;
          return {
            ...p,
            shakeSlot: null
          };
        }));
      }, 600);
    }
  };

  const handleNextWordManually = (playerIdx: number) => {
    triggerSound('/op.mp3');
    const player = players[playerIdx];
    if (!player || gameOver) return;

    const nextIdx = player.currentWordIndex + 1;
    if (nextIdx >= TARGET_QUESTIONS) {
      setPlayers(prev => {
        const updated = prev.map((p, idx) => {
          if (idx !== playerIdx) return p;
          return {
            ...p,
            currentWordIndex: nextIdx,
            selectedCuts: [],
            isCompleted: false,
            shakeSlot: null,
            wrongAttempts: 0
          };
        });
        const highestScore = Math.max(...updated.map(p => p.score));
        const winner = updated.findIndex(p => p.score === highestScore);
        setFinalWinner(winner >= 0 ? winner : playerIdx);
        setGameOver(true);
        return updated;
      });
      return;
    }

    setPlayers(prev => prev.map((p, idx) => {
      if (idx !== playerIdx) return p;
      return {
        ...p,
        currentWordIndex: nextIdx,
        selectedCuts: [],
        isCompleted: false,
        shakeSlot: null,
        wrongAttempts: 0
      };
    }));
  };

  // Tekil bir oyuncunun aktif kelimesini anında başka bir kelimeyle değiştirir
  const handleReplaceCurrentWord = (playerIdx: number) => {
    const activeIds = playerWordSets.flatMap(list => list.map(w => w.id));
    const newWord = getFreshReplacementHeceWord(activeIds, filterSyllables || undefined);

    setPlayerWordSets(prev => {
      const next = [...prev];
      if (next[playerIdx]) {
        const curList = [...next[playerIdx]];
        const currentIdx = players[playerIdx]?.currentWordIndex || 0;
        curList[currentIdx % curList.length] = newWord;
        next[playerIdx] = curList;
      }
      return next;
    });

    setPlayers(prev => prev.map((p, idx) => {
      if (idx !== playerIdx) return p;
      return {
        ...p,
        selectedCuts: [],
        isCompleted: false,
        shakeSlot: null,
        wrongAttempts: 0
      };
    }));

    triggerSound('/op.mp3');
  };

  // Tüm desteleri yeni kelimelerle karıştırıp tazeler
  const handleShuffleAllDecks = () => {
    triggerSound('/op.mp3');
    const newSets = getMultiplayerUniqueHeceWordSets(playerMode, TARGET_QUESTIONS, filterSyllables || undefined, usedIdsRef.current);
    setPlayerWordSets(newSets);
    setPlayers(prev => prev.map(p => ({
      ...p,
      selectedCuts: [],
      isCompleted: false,
      shakeSlot: null,
      wrongAttempts: 0
    })));
  };

  const handleResetGame = () => {
    triggerSound('/op.mp3');
    setPlayerWordSets(getMultiplayerUniqueHeceWordSets(playerMode, TARGET_QUESTIONS, filterSyllables || undefined, usedIdsRef.current));
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setFinalWinner(null);
    setRoundWinner(null);
  };

  // Helper theme — Zihinden Toplama renk paleti (Mavi / Turuncu / Yeşil)
  const getPlayerTheme = (color: 'blue' | 'rose' | 'emerald') => {
    switch (color) {
      case 'rose':
        return {
          border: 'border-[#F97316]',
          badgeBg: 'bg-[#FF6B00]',
          textColor: 'text-[#EA580C]',
          glow: 'shadow-[0_10px_28px_rgba(15,23,42,0.16)]',
          bgGrad: 'from-[#FFF8EE] via-[#FFF8EE] to-[#FFF3E2]',
          ribbonBg: 'bg-white',
          letterBox: 'bg-[#FF6B00] border-[#FDBA74] text-white shadow-[0_4px_0_rgba(234,88,12,0.55)]',
          cutPointHover: 'hover:bg-orange-100 hover:border-[#F97316]',
          cutPointActive: 'bg-[#FF6B00] text-white border-white shadow-md'
        };
      case 'emerald':
        return {
          border: 'border-[#16A34A]',
          badgeBg: 'bg-[#00B84B]',
          textColor: 'text-[#059669]',
          glow: 'shadow-[0_10px_28px_rgba(15,23,42,0.16)]',
          bgGrad: 'from-[#F2FDF6] via-[#F2FDF6] to-[#E6FAEE]',
          ribbonBg: 'bg-white',
          letterBox: 'bg-[#00B84B] border-[#86EFAC] text-white shadow-[0_4px_0_rgba(5,150,105,0.55)]',
          cutPointHover: 'hover:bg-emerald-100 hover:border-[#16A34A]',
          cutPointActive: 'bg-[#00B84B] text-white border-white shadow-md'
        };
      case 'blue':
      default:
        return {
          border: 'border-[#3B82F6]',
          badgeBg: 'bg-[#1A73F8]',
          textColor: 'text-[#1D4ED8]',
          glow: 'shadow-[0_10px_28px_rgba(15,23,42,0.16)]',
          bgGrad: 'from-[#F3F8FF] via-[#F3F8FF] to-[#EBF3FF]',
          ribbonBg: 'bg-white',
          letterBox: 'bg-[#1A73F8] border-[#93C5FD] text-white shadow-[0_4px_0_rgba(29,78,216,0.55)]',
          cutPointHover: 'hover:bg-[#DBEAFE] hover:border-[#3B82F6]',
          cutPointActive: 'bg-[#1A73F8] text-white border-white shadow-md'
        };
    }
  };

  // Harf kutuları aradaki makaslara göre en az %60-%80 daha yüksek ve belirgin olacak şekilde orantılandı
  const getAdaptiveSizing = (mode: PlayerMode, wordLength: number) => {
    if (mode === 1) {
      if (wordLength >= 10) {
        return {
          ribbonPadding: 'px-3 py-3 sm:px-5 sm:py-4',
          letterTile: 'w-11 h-16 xs:w-13 xs:h-20 sm:w-16 sm:h-24 md:w-18 md:h-28 rounded-2xl border-2 sm:border-3 text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-black font-reading',
          cutSlot: 'w-5 sm:w-6 h-10 sm:h-13 md:h-15',
          cutLineHeight: 'h-9 sm:h-12 md:h-14',
          doneCircle: 'w-5.5 h-5.5 sm:w-6 sm:h-6 text-[11px]',
          triggerCircle: 'w-5.5 h-5.5 sm:w-6 sm:h-6',
          scissorIconSize: 12,
        };
      }
      return {
        ribbonPadding: 'px-4 py-3.5 sm:px-6 sm:py-5',
        letterTile: 'w-13 h-20 xs:w-15 xs:h-22 sm:w-20 sm:h-28 md:w-22 md:h-32 rounded-2xl sm:rounded-3xl border-3 text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-black font-reading',
        cutSlot: 'w-5.5 sm:w-7 h-11 sm:h-14 md:h-16',
        cutLineHeight: 'h-10 sm:h-13 md:h-15',
        doneCircle: 'w-6 h-6 sm:w-6.5 sm:h-6.5 text-xs',
        triggerCircle: 'w-6 h-6 sm:w-6.5 sm:h-6.5',
        scissorIconSize: 13,
      };
    }

    if (mode === 2) {
      if (wordLength >= 10) {
        return {
          ribbonPadding: 'px-2 py-2 sm:px-3 sm:py-3',
          letterTile: 'w-8.5 h-14 xs:w-9.5 xs:h-16 sm:w-11 sm:h-18 md:w-13 md:h-22 rounded-xl sm:rounded-2xl border-2 text-lg sm:text-2xl md:text-3xl font-black font-reading',
          cutSlot: 'w-3.5 sm:w-4 h-8 sm:h-10 md:h-12',
          cutLineHeight: 'h-7 sm:h-9 md:h-11',
          doneCircle: 'w-4 h-4 sm:w-4.5 sm:h-4.5 text-[9px]',
          triggerCircle: 'w-4 h-4 sm:w-4.5 sm:h-4.5',
          scissorIconSize: 10,
        };
      }
      if (wordLength >= 7) {
        return {
          ribbonPadding: 'px-2.5 py-2.5 sm:px-3.5 sm:py-3.5',
          letterTile: 'w-10 h-16 xs:w-11 xs:h-18 sm:w-13 sm:h-22 md:w-16 md:h-26 rounded-xl sm:rounded-2xl border-2 sm:border-3 text-2xl sm:text-3xl md:text-4xl font-black font-reading',
          cutSlot: 'w-4 sm:w-5 h-9 sm:h-12 md:h-14',
          cutLineHeight: 'h-8 sm:h-11 md:h-13',
          doneCircle: 'w-4.5 h-4.5 sm:w-5 sm:h-5 text-[10px]',
          triggerCircle: 'w-4.5 h-4.5 sm:w-5 sm:h-5',
          scissorIconSize: 11,
        };
      }
      return {
        ribbonPadding: 'px-3 py-3 sm:px-4 sm:py-4',
        letterTile: 'w-12 h-18 xs:w-14 xs:h-22 sm:w-16 sm:h-26 md:w-20 md:h-30 rounded-2xl sm:rounded-3xl border-2 sm:border-3 text-3xl sm:text-4xl md:text-5xl font-black font-reading',
        cutSlot: 'w-4.5 sm:w-5.5 h-10 sm:h-13 md:h-16',
        cutLineHeight: 'h-9 sm:h-12 md:h-14',
        doneCircle: 'w-5 h-5 sm:w-5.5 sm:h-5.5 text-[11px]',
        triggerCircle: 'w-5 h-5 sm:w-5.5 sm:h-5.5',
        scissorIconSize: 12,
      };
    }

    // 3 Players Mode - Harfler makaslardan en az %60 daha yüksek
    if (wordLength >= 10) {
      return {
        ribbonPadding: 'px-1 py-1.5 sm:px-1.5 sm:py-2',
        letterTile: 'w-6 h-11 xs:w-7 xs:h-13 sm:w-8 sm:h-15 md:w-9.5 md:h-18 rounded-lg sm:rounded-xl border-[1.5px] text-sm sm:text-lg md:text-xl font-black font-reading',
        cutSlot: 'w-2.5 sm:w-3 h-6 sm:h-8 md:h-9.5',
        cutLineHeight: 'h-5.5 sm:h-7 md:h-8.5',
        doneCircle: 'w-3 h-3 sm:w-3.5 sm:h-3.5 text-[7px]',
        triggerCircle: 'w-3 h-3 sm:w-3.5 sm:h-3.5',
        scissorIconSize: 8,
      };
    }
    if (wordLength >= 7) {
      return {
        ribbonPadding: 'px-1.5 py-2 sm:px-2 sm:py-2.5',
        letterTile: 'w-7.5 h-13 xs:w-8.5 xs:h-15 sm:w-10 sm:h-18 md:w-12 md:h-22 rounded-xl border-2 text-base sm:text-xl md:text-2xl font-black font-reading',
        cutSlot: 'w-3 sm:w-3.5 h-7 sm:h-9.5 md:h-11',
        cutLineHeight: 'h-6.5 sm:h-8.5 md:h-10',
        doneCircle: 'w-3.5 h-3.5 sm:w-4 sm:h-4 text-[8px]',
        triggerCircle: 'w-3.5 h-3.5 sm:w-4 sm:h-4',
        scissorIconSize: 9,
      };
    }
    return {
      ribbonPadding: 'px-2 py-2.5 sm:px-2.5 sm:py-3',
      letterTile: 'w-9 h-15 xs:w-10 xs:h-17 sm:w-12 sm:h-20 md:w-14 md:h-24 rounded-xl sm:rounded-2xl border-2 text-xl sm:text-2xl md:text-3xl font-black font-reading',
      cutSlot: 'w-3.5 sm:w-4 h-8 sm:h-10.5 md:h-12.5',
      cutLineHeight: 'h-7.5 sm:h-9.5 md:h-11.5',
      doneCircle: 'w-4 h-4 sm:w-4.5 sm:h-4.5 text-[9px]',
      triggerCircle: 'w-4 h-4 sm:w-4.5 sm:h-4.5',
      scissorIconSize: 10,
    };
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] xs:top-[60px] sm:top-[74px] md:top-[80px] z-[200] flex flex-col bg-slate-950 text-white select-none overflow-hidden font-sans"
    >
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ HECE MAKASI ARKA PLANI (DOĞA GÖRSELİMİZ) */}
      <ActivityBackground theme="doga" />

      {/* 2. MAIN BATTLE ARENA / WORKSPACE */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-1.5 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0">
        {playerMode === 1 && players[0] ? (() => {
          const player = players[0];
          const currentWord = getPlayerCurrentWord(0, player.currentWordIndex);
          const sStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;

          if (!currentWord) return null;
          const letters = currentWord.word.split('');
          const neededCutsCount = currentWord.cutIndices.length;
          const madeCutsCount = player.selectedCuts.length;

          // Compute separated parts
          const cuts = [...player.selectedCuts].sort((a, b) => a - b);
          const parts: string[] = [];
          let lastIdx = 0;
          for (const cut of cuts) {
            parts.push(currentWord.word.substring(lastIdx, cut + 1));
            lastIdx = cut + 1;
          }
          parts.push(currentWord.word.substring(lastIdx));

          const singleSizing = getAdaptiveSizing(1, letters.length);

          const cleanTheme = getCleanArithmeticTheme(0);

          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              {/* MERKEZ: ZİHİNDEN TOPLAMA STANDART KART ÇERÇEVESİ */}
              <div className={SMARTBOARD_1P_CARD_WRAPPER}>
                <div className={`flex flex-col ${cleanTheme.panelBg} border-[2.5px] ${cleanTheme.panelBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl justify-between overflow-hidden min-h-0 relative ${SMARTBOARD_1P_CARD_HEIGHT}`}>

                  {/* BEYAZ ÜST ŞERİT */}
                  <div className={`flex items-center justify-between gap-2 px-3 sm:px-5 py-2 bg-white border-b-2 ${cleanTheme.headerBorder} shrink-0 w-full`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {sStudent ? (
                        <span className="text-lg sm:text-xl leading-none shrink-0" title={`Aktif Öğrenci: ${sStudent.name}`}>
                          {sStudent.avatar}
                        </span>
                      ) : (
                        <Scissors size={18} className={`${cleanTheme.headerText} shrink-0`} />
                      )}
                      <span className={`font-black text-sm sm:text-base ${cleanTheme.headerText} truncate`}>
                        {sStudent ? sStudent.name : '1. Öğrenci'} · {Math.min(TARGET_QUESTIONS, player.currentWordIndex + 1)}/{TARGET_QUESTIONS}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <button
                        onClick={() => handleReplaceCurrentWord(0)}
                        className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] flex items-center gap-1 text-xs font-black transition-all cursor-pointer active:scale-95"
                        title="Farklı Kelime Getir"
                      >
                        <RotateCcw size={13} />
                        <span className="hidden sm:inline">Değiştir</span>
                      </button>
                      <button
                        onClick={() => handleNextWordManually(0)}
                        className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 flex items-center gap-1 text-xs font-black transition-all cursor-pointer active:scale-95"
                        title="Kelimeyi Geç"
                      >
                        <span className="hidden sm:inline">Geç</span>
                        <ArrowRight size={14} />
                      </button>
                      <div className={`bg-white border-2 ${cleanTheme.scoreBorder} rounded-lg px-2.5 py-0.5 flex flex-col items-center justify-center min-w-[46px] shadow-xs`}>
                        <span className="text-[8px] font-black uppercase tracking-wider text-slate-500 leading-none">PUAN</span>
                        <span className={`text-sm sm:text-base font-black leading-tight ${cleanTheme.scoreText} tabular-nums`}>
                          {player.score}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* CENTER: FERAH AÇIK ÇALIŞMA ALANI */}
                  <div className="flex-1 flex flex-col items-center justify-between text-center p-3 sm:p-5 overflow-hidden min-h-0 w-full">
                    {/* Word Hint & Category Badge */}
                    <div className="relative z-10 flex items-center justify-between gap-2 w-full shrink-0">
                      <span className="rounded-lg bg-white border border-[#BFDBFE] font-black text-[#1D4ED8] px-3 py-1 text-xs sm:text-sm shrink-0">
                        🏷️ {currentWord.category}
                      </span>
                      <span className="font-extrabold text-[#14213D] italic truncate text-center px-1 text-sm sm:text-base md:text-lg">
                        {currentWord.hint}
                      </span>
                      <span className="rounded-lg bg-[#1A73F8] text-white font-black px-3 py-1 text-xs sm:text-sm shrink-0">
                        {currentWord.syllableCount} Hece
                      </span>
                    </div>

                    {/* Instructions */}
                    <div className="relative z-10 flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#BFDBFE] text-[#1D4ED8] my-1 shrink-0">
                      <Scissors size={15} className="text-[#1A73F8] animate-pulse" />
                      <span className="text-xs sm:text-sm md:text-base font-black">
                        Hecelerin ayrıldığı harf aralarına makasla tıkla!
                      </span>
                    </div>

                    {/* Word Ribbon - Harfler makaslara göre en az %60-%80 daha büyük ve yüksek */}
                    <div className={`relative z-10 my-auto flex items-center justify-center ${singleSizing.ribbonPadding} rounded-2xl bg-white border-2 border-[#3B82F6] shadow-[0_6px_20px_rgba(59,130,246,0.12)] max-w-full overflow-x-auto shrink-0`}>
                      {letters.map((letter, letterIdx) => {
                        const isCutSlot = letterIdx < letters.length - 1;
                        const isCutDone = isCutSlot && player.selectedCuts.includes(letterIdx);
                        const isCutShaking = isCutSlot && player.shakeSlot === letterIdx;

                        return (
                          <React.Fragment key={letterIdx}>
                            <div className={`${singleSizing.letterTile} flex items-center justify-center shadow-[0_4px_0_rgba(29,78,216,0.55)] bg-[#1A73F8] text-white border-[#93C5FD] shrink-0`}>
                              {letter}
                            </div>

                            {isCutSlot && (
                              <div
                                onClick={() => handleCutSlot(0, letterIdx)}
                                className={`relative group mx-0.5 sm:mx-1 py-2 flex flex-col items-center justify-center cursor-pointer transition-all shrink-0 ${
                                  isCutShaking ? 'animate-shake' : ''
                                }`}
                                title={isCutDone ? 'Hece buradan kesildi ✂️' : 'Makasla kes'}
                              >
                                {isCutDone ? (
                                  <div className={`${singleSizing.cutSlot} flex flex-col items-center justify-center`}>
                                    <div className={`w-0.5 ${singleSizing.cutLineHeight} bg-emerald-500`} />
                                    <div className={`absolute ${singleSizing.doneCircle} rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center shadow-md text-white`}>
                                      ✂️
                                    </div>
                                  </div>
                                ) : (
                                  <div className={`${singleSizing.cutSlot} flex flex-col items-center justify-center rounded-md border border-dashed border-[#93C5FD] hover:border-[#1A73F8] bg-[#EFF6FF] hover:bg-[#DBEAFE] transition-all`}>
                                    <div className={`w-px ${singleSizing.cutLineHeight} border-r border-dashed border-[#93C5FD] group-hover:border-[#1A73F8]`} />
                                    <div className={`absolute ${singleSizing.triggerCircle} rounded-full bg-white group-hover:bg-[#1A73F8] border-2 border-[#3B82F6] group-hover:border-white flex items-center justify-center shadow-sm transition-transform group-hover:scale-120`}>
                                      <Scissors size={singleSizing.scissorIconSize} className="text-[#1D4ED8] group-hover:text-white transform -rotate-45" />
                                    </div>
                                  </div>
                                )}

                                {isCutShaking && (
                                  <div className="absolute -top-6 px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black whitespace-nowrap shadow-lg border border-white/50 animate-bounce z-40">
                                    Buradan kesilmez! 🚫
                                  </div>
                                )}
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Oluşan Heceler & Kesim Barı */}
                    <div className={`relative z-10 w-full shrink-0 flex flex-col items-center gap-1.5 bg-white border-t ${cleanTheme.divider} -mx-3 sm:-mx-5 -mb-3 sm:-mb-5 px-3 sm:px-5 py-2.5 sm:py-3`}>
                      <div className="flex items-center justify-between w-full max-w-xl">
                        <span className="uppercase tracking-wider text-slate-600 font-black text-xs">
                          Oluşan Heceler
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#14213D] font-black text-xs">
                            Kesim: {madeCutsCount} / {neededCutsCount}
                          </span>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: neededCutsCount }).map((_, cIdx) => (
                              <div
                                key={cIdx}
                                className={`rounded-full border-2 flex items-center justify-center transition-all w-4 h-4 text-[9px] font-black ${
                                  cIdx < madeCutsCount
                                    ? 'bg-emerald-500 border-emerald-600 text-white'
                                    : 'bg-white border-slate-300 text-transparent'
                                }`}
                              >
                                ✓
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      {player.isCompleted ? (
                        <div className="w-full max-w-xl flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-emerald-950 p-2 shadow-xs animate-in zoom-in duration-300">
                          <Sparkles size={18} className="text-amber-500 animate-spin" />
                          <div className="flex items-center gap-1.5">
                            {currentWord.syllables.map((syl, sIdx) => (
                              <React.Fragment key={sIdx}>
                                <span className="rounded-lg bg-emerald-600 text-white font-black font-reading px-3 py-0.5 text-base sm:text-lg">
                                  {syl}
                                </span>
                                {sIdx < currentWord.syllables.length - 1 && (
                                  <span className="font-black text-emerald-700 text-base">-</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                          <span className="rounded-md bg-emerald-600 text-white font-black px-2 py-0.5 text-xs">
                            TEBRİKLER! 🎉
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1.5 flex-wrap min-h-[38px]">
                          {parts.map((part, pPartIdx) => (
                            <React.Fragment key={pPartIdx}>
                              <div className="rounded-xl bg-[#EFF6FF] border-2 border-[#3B82F6] text-[#14213D] font-black font-reading tracking-wider px-4 py-1 text-base sm:text-lg md:text-xl">
                                {part}
                              </div>
                              {pPartIdx < parts.length - 1 && (
                                <span className="text-[#1A73F8] font-black text-lg">-</span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
        <div className="flex-1 flex flex-col justify-between w-full h-full min-h-0 overflow-hidden">
          {/* ÜST ORTAK BİLGİ VE YENİLEME ÇUBUĞU */}
          <div className="w-full flex items-center justify-between bg-white/95 border-2 border-sky-200 rounded-xl px-3 py-1.5 mb-1.5 shrink-0 shadow-sm">
            <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-sky-900 uppercase tracking-wider">
              <span>✂️ {playerMode} KİŞİLİK HECE DÜELLOSU</span>
              <span className="text-xs font-bold text-slate-500 hidden sm:inline">• Her oyuncuya özel farklı kelimeler</span>
            </div>
            <button
              onClick={handleShuffleAllDecks}
              className="px-3 py-1 rounded-lg bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-900 flex items-center gap-1 text-xs font-black transition cursor-pointer active:scale-95"
              title="Tüm Oyuncuların Kelimelerini Yenile"
            >
              <RotateCcw size={12} className="text-sky-700" />
              <span>Tüm Kelimeleri Yenile</span>
            </button>
          </div>

          <div className="flex-1 flex flex-row relative min-h-0 min-w-0 h-full w-full overflow-hidden rounded-2xl border-2 border-sky-300/90 shadow-xl bg-[#eef4fb]">
          {players.map((player, pIdx) => {
            const theme = getPlayerTheme(player.colorName);
            const currentWord = getPlayerCurrentWord(pIdx, player.currentWordIndex);
            const isWinnerThisRound = roundWinner === pIdx;
            const assignedStudent = effectiveSelectedStudentIds[pIdx]
              ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
              : null;

            if (!currentWord) return null;

            // Letters array
            const letters = currentWord.word.split('');
            const neededCutsCount = currentWord.cutIndices.length;
            const madeCutsCount = player.selectedCuts.length;
            const sizing = getAdaptiveSizing(playerMode, letters.length);

            return (
              <React.Fragment key={player.id}>
                {/* Individual Player Panel */}
                <div
                  className={`flex-1 min-w-0 flex flex-col justify-between relative bg-gradient-to-b ${theme.bgGrad} min-h-0 ${
                    playerMode === 3
                      ? 'px-1 sm:px-1.5 py-1 sm:py-1.5'
                      : playerMode === 2
                      ? 'px-1.5 sm:px-2.5 py-1.5 sm:py-2'
                      : 'px-3 sm:px-5 py-2 sm:py-3'
                  } transition-all`}
                >
                  {/* Top Bar for Player: Name, Avatar, Score */}
                  <div className="relative z-10 flex items-center justify-between gap-1 pb-1.5 border-b border-slate-300/70 shrink-0">
                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                      {assignedStudent && (
                        <div className={`rounded-full bg-white border-2 border-amber-400 flex items-center justify-center shadow-xs shrink-0 ${
                          playerMode === 3 ? 'w-6 h-6 text-xs' : 'w-8 h-8 text-sm sm:text-base'
                        }`}>
                          <span>{assignedStudent.avatar}</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className={`rounded-full shrink-0 ${
                            playerMode === 3 ? 'w-2 h-2' : 'w-2.5 h-2.5'
                          } ${theme.badgeBg}`} />
                          <h4 className={`font-black text-slate-900 tracking-wide truncate ${
                            playerMode === 3
                              ? 'text-xs sm:text-sm max-w-[85px] sm:max-w-[135px]'
                              : 'text-sm sm:text-base max-w-[140px] sm:max-w-[200px]'
                          }`}>
                            {assignedStudent ? assignedStudent.name : player.name}
                          </h4>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`text-sky-800 font-extrabold block leading-tight ${
                            playerMode === 3 ? 'text-[10px]' : 'text-xs'
                          }`}>
                            Soru {Math.min(TARGET_QUESTIONS, player.currentWordIndex + 1)} / {TARGET_QUESTIONS}
                          </span>
                          <div className="flex items-center gap-1 w-14 sm:w-20 md:w-24 h-2 rounded-full bg-slate-200 border border-slate-300 overflow-hidden shadow-inner">
                            <div
                              className="h-full bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(100, (player.completedCount / TARGET_QUESTIONS) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Controls: Değiştir & Score Badge */}
                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                      <button
                        onClick={() => handleReplaceCurrentWord(pIdx)}
                        className="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 flex items-center gap-1 text-[11px] font-black cursor-pointer active:scale-95 transition"
                        title="Farklı Kelime Getir"
                      >
                        <RotateCcw size={11} className="text-amber-700" />
                        <span className="hidden sm:inline">Değiştir</span>
                      </button>
                      <div className={`flex items-center gap-1 rounded-xl bg-amber-100 border border-amber-300 shadow-xs shrink-0 ${
                        playerMode === 3 ? 'px-2 py-0.5' : 'px-2.5 sm:px-3 py-1'
                      }`}>
                        <Trophy size={playerMode === 3 ? 13 : 15} className="text-amber-600" />
                        <span className={`font-black text-amber-950 ${
                          playerMode === 3 ? 'text-xs' : 'text-xs sm:text-sm'
                        }`}>
                          {player.score} P
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Word Hint & Category Badge */}
                  <div className={`flex items-center justify-between gap-1 px-1 shrink-0 ${
                    playerMode === 3 ? 'mt-1' : 'mt-1.5 sm:mt-2'
                  }`}>
                    <span className={`rounded-lg bg-slate-800 font-bold text-amber-300 shrink-0 ${
                      playerMode === 3 ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-xs'
                    }`}>
                      🏷️ {currentWord.category}
                    </span>
                    <span className={`font-extrabold text-slate-800 italic truncate text-center px-1 ${
                      playerMode === 3 ? 'text-xs' : 'text-xs sm:text-sm md:text-base'
                    }`}>
                      {currentWord.hint}
                    </span>
                    <span className={`rounded-lg bg-sky-600 text-white font-black shrink-0 ${
                      playerMode === 3 ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-xs'
                    }`}>
                      {currentWord.syllableCount} Hece
                    </span>
                  </div>

                  {/* Interactive Cutting Ribbon Workspace */}
                  <div className="flex-1 flex flex-col items-center justify-center pb-1.5 sm:pb-3 my-0.5 min-h-0 min-w-0 overflow-y-auto">
                    {/* Instructions Banner */}
                    <div className="flex items-center gap-1 px-3 py-0.5 rounded-full bg-white/95 border border-sky-300 mb-1.5 sm:mb-2 shadow-xs shrink-0">
                      <Scissors size={playerMode === 3 ? 11 : 13} className="text-sky-600" />
                      <span className={`font-black text-sky-900 ${playerMode === 3 ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm'}`}>
                        Hecelerin ayrıldığı aralardan makasla kes!
                      </span>
                    </div>

                    {/* Word Ribbon - Çizgili Defter Sayfası Modeli (Harfler makaslardan en az %60 daha büyük) */}
                    <div 
                      className={`relative flex items-center justify-center ${sizing.ribbonPadding} rounded-2xl sm:rounded-3xl border-2 border-amber-300 shadow-md max-w-full overflow-x-auto shrink-0`}
                      style={{
                        backgroundColor: '#ffffff',
                        backgroundImage: `
                          linear-gradient(to right, transparent 36px, rgba(239, 68, 68, 0.5) 36px, rgba(239, 68, 68, 0.5) 38px, transparent 38px),
                          repeating-linear-gradient(to bottom, transparent 0px, transparent 23px, rgba(147, 197, 253, 0.45) 23px, rgba(147, 197, 253, 0.45) 24px),
                          linear-gradient(135deg, #ffffff 0%, #fafcff 100%)
                        `
                      }}
                    >
                      {letters.map((letter, letterIdx) => {
                        const isCutSlot = letterIdx < letters.length - 1;
                        const isCutDone = isCutSlot && player.selectedCuts.includes(letterIdx);
                        const isCutShaking = isCutSlot && player.shakeSlot === letterIdx;

                        return (
                          <React.Fragment key={letterIdx}>
                            {/* Letter Tile */}
                            <div className={`${sizing.letterTile} flex items-center justify-center font-black transition-transform shrink-0 ${theme.letterBox}`}>
                              {letter}
                            </div>

                            {/* Cut Slot between this letter and next */}
                            {isCutSlot && (
                              <div
                                onClick={() => handleCutSlot(pIdx, letterIdx)}
                                className={`relative group mx-0.5 py-1.5 flex flex-col items-center justify-center cursor-pointer transition-all shrink-0 ${
                                  isCutShaking ? 'animate-shake' : ''
                                }`}
                                title={isCutDone ? 'Hece buradan kesildi ✂️' : 'Makasla kes'}
                              >
                                {isCutDone ? (
                                  /* Already Cut Separator */
                                  <div className={`flex flex-col items-center justify-center ${sizing.cutSlot}`}>
                                    <div className={`w-0.5 ${sizing.cutLineHeight} bg-emerald-500`} />
                                    <div className={`absolute ${sizing.doneCircle} rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center shadow-md text-white animate-in zoom-in duration-200`}>
                                      ✂️
                                    </div>
                                  </div>
                                ) : (
                                  /* Clickable Scissors Cut Trigger */
                                  <div className={`flex flex-col items-center justify-center ${sizing.cutSlot} rounded-md border border-dashed border-sky-300 hover:border-sky-600 bg-sky-50/70 hover:bg-sky-100 transition-all`}>
                                    <div className={`w-px ${sizing.cutLineHeight} border-r border-dashed border-sky-300 group-hover:border-sky-600`} />
                                    <div className={`absolute ${sizing.triggerCircle} rounded-full bg-white group-hover:bg-sky-600 border border-sky-400 group-hover:border-white flex items-center justify-center shadow-xs transition-transform group-hover:scale-120`}>
                                      <Scissors size={sizing.scissorIconSize} className="text-sky-700 group-hover:text-white transform -rotate-45" />
                                    </div>
                                  </div>
                                )}

                                {/* Error tooltip when clicked wrong */}
                                {isCutShaking && (
                                  <div className="absolute -top-6 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-black whitespace-nowrap shadow-lg border border-white/50 animate-bounce z-40">
                                    Buradan kesilmez! 🚫
                                  </div>
                                )}
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Progress: cuts made */}
                    <div className={`flex items-center gap-1.5 shrink-0 ${
                      playerMode === 3 ? 'mt-1 sm:mt-1.5' : 'mt-2'
                    }`}>
                      <span className={`text-slate-700 font-black ${
                        playerMode === 3 ? 'text-[11px]' : 'text-xs sm:text-sm'
                      }`}>
                        Kesim: {madeCutsCount} / {neededCutsCount}
                      </span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: neededCutsCount }).map((_, cIdx) => (
                          <div
                            key={cIdx}
                            className={`rounded-full border-2 flex items-center justify-center transition-all ${
                              playerMode === 3 ? 'w-3.5 h-3.5 text-[8px]' : 'w-4 h-4 text-[9px]'
                            } ${
                              cIdx < madeCutsCount
                                ? 'bg-emerald-500 border-emerald-600 text-white shadow-xs'
                                : 'bg-white border-slate-400 text-transparent'
                            }`}
                          >
                            ✓
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Syllable Boxes Result Area */}
                    <div className={`w-full max-w-xl flex flex-col items-center shrink-0 ${
                      playerMode === 3 ? 'mt-1.5' : 'mt-2'
                    }`}>
                      <span className={`uppercase tracking-wider text-slate-600 font-black mb-0.5 ${
                        playerMode === 3 ? 'text-[9px]' : 'text-[11px]'
                      }`}>
                        Oluşan Heceler
                      </span>

                      {player.isCompleted ? (
                        /* Complete Celebration Banner */
                        <div className={`w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-emerald-950 shadow-sm animate-in zoom-in duration-300 ${
                          playerMode === 3 ? 'p-1 sm:p-1.5' : 'p-2'
                        }`}>
                          <Sparkles size={playerMode === 3 ? 13 : 16} className="text-amber-500 animate-spin" />
                          <div className="flex items-center gap-1 sm:gap-1.5">
                            {currentWord.syllables.map((syl, sIdx) => (
                              <React.Fragment key={sIdx}>
                                <span className={`rounded-lg bg-emerald-600 text-white font-black font-reading shadow-xs ${
                                  playerMode === 3
                                    ? 'px-2 py-0.5 text-xs sm:text-sm'
                                    : 'px-2.5 py-0.5 text-sm sm:text-base'
                                }`}>
                                  {syl}
                                </span>
                                {sIdx < currentWord.syllables.length - 1 && (
                                  <span className={`font-black text-emerald-700 ${playerMode === 3 ? 'text-xs' : 'text-sm sm:text-base'}`}>-</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                          <span className={`rounded-md bg-emerald-600 text-white font-black ${
                            playerMode === 3 ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'
                          }`}>
                            TEBRİKLER! 🎉
                          </span>
                        </div>
                      ) : (
                        /* In-progress syllable segments */
                        <div className={`flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap ${
                          playerMode === 3 ? 'min-h-[30px]' : 'min-h-[36px]'
                        }`}>
                          {(() => {
                            const cuts = [...player.selectedCuts].sort((a, b) => a - b);
                            const parts: string[] = [];
                            let lastIdx = 0;
                            for (const cut of cuts) {
                              parts.push(currentWord.word.substring(lastIdx, cut + 1));
                              lastIdx = cut + 1;
                            }
                            parts.push(currentWord.word.substring(lastIdx));

                            return parts.map((part, pPartIdx) => (
                              <React.Fragment key={pPartIdx}>
                                <div className={`rounded-lg bg-slate-800 border border-sky-400 text-white font-black font-reading shadow-xs tracking-wider ${
                                  playerMode === 3
                                    ? 'px-2 py-0.5 text-xs sm:text-sm'
                                    : 'px-3 py-1 text-sm sm:text-base'
                                }`}>
                                  {part}
                                </div>
                                {pPartIdx < parts.length - 1 && (
                                  <span className={`text-sky-600 font-black ${playerMode === 3 ? 'text-xs' : 'text-base'}`}>-</span>
                                )}
                              </React.Fragment>
                            ));
                          })()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Player Footer Actions */}
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-300/70 shrink-0">
                    <button
                      onClick={() => handleNextWordManually(pIdx)}
                      className={`rounded-xl bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-900 border border-slate-300 font-black transition cursor-pointer flex items-center gap-1 active:scale-95 shadow-xs ${
                        playerMode === 3 ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
                      }`}
                    >
                      <span>{playerMode === 3 ? 'Geç' : 'Kelimeyi Geç'}</span>
                      <ArrowRight size={playerMode === 3 ? 12 : 13} />
                    </button>
                  </div>
                </div>

                {/* VS Divider in Multiplayer */}
                {pIdx < players.length - 1 && (
                  <div className="relative z-20 flex flex-col items-center justify-center shrink-0 w-0 pointer-events-none">
                    <div className="w-[2px] h-full bg-sky-300/80" />
                    <div className="absolute top-2 sm:top-2.5 -translate-x-1/2 px-2 py-0.5 rounded-lg bg-slate-800 text-white font-black text-[9px] sm:text-[10px] tracking-widest border border-white shadow-md z-30">
                      VS
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
      )}
      </main>

      {/* 3. STUDENT AVATAR DOCK - EN ALTTA TEK SIRA (TÜM MODLARDA) */}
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

      {/* 4. ROUND WINNER POPUP BANNER */}
      {roundWinner !== null && !gameOver && (
        <div className="absolute inset-x-0 bottom-16 sm:bottom-20 z-40 flex items-center justify-center pointer-events-none animate-in slide-in-from-bottom-6 duration-300">
          <div className="px-6 py-2.5 rounded-2xl bg-black/90 border-2 border-amber-400 text-white font-black text-sm sm:text-lg md:text-xl shadow-[0_0_30px_rgba(245,158,11,0.6)] flex items-center gap-3">
            <span className="text-xl sm:text-2xl">🎉</span>
            <span>
              {players[roundWinner]?.name} Heceleri Doğru Kesti! (+10 Puan)
            </span>
          </div>
        </div>
      )}

      {/* 5. MATCH COMPLETE VICTORY & VIDEO MODAL (5 Soruyu İlk Bitiren Kazanır) */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-300 select-none">
          {(() => {
            const winnerIdx = finalWinner !== null ? finalWinner : (() => {
              const maxCompleted = Math.max(...players.map(p => p.completedCount));
              const topCompleted = players.findIndex(p => p.completedCount === maxCompleted);
              if (topCompleted >= 0) return topCompleted;
              const maxScore = Math.max(...players.map(p => p.score));
              return players.findIndex(p => p.score === maxScore);
            })();

            const safeWinnerIdx = winnerIdx >= 0 ? winnerIdx : 0;
            const winCfg = getWinnerVideoConfig(safeWinnerIdx);
            const winnerPlayer = players[safeWinnerIdx];
            const assignedStudent = effectiveSelectedStudentIds[safeWinnerIdx]
              ? students?.find(s => s.id === effectiveSelectedStudentIds[safeWinnerIdx])
              : null;
            const championDisplayName = assignedStudent
              ? assignedStudent.name
              : (winnerPlayer ? winnerPlayer.name : winCfg.mascotName);

            return (
              <div className="relative w-full max-w-2xl bg-gradient-to-b from-[#0d1b33] via-[#091326] to-[#040814] border-2 sm:border-3 border-yellow-400 rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-[0_0_60px_rgba(250,204,21,0.7)] flex flex-col items-center gap-2.5 sm:gap-3 max-h-[96vh] overflow-y-auto">
                {/* Header Badge */}
                <div className="flex items-center justify-between w-full border-b border-yellow-400/30 pb-2">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600 flex items-center justify-center text-lg sm:text-2xl shadow-lg border border-white animate-bounce shrink-0">
                      🏆
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-lg md:text-xl font-black text-yellow-300 uppercase tracking-wide flex items-center gap-1.5 drop-shadow">
                        <img src={winCfg.img} alt="" className="w-5 h-5 sm:w-6 sm:h-6 object-contain inline-block" />
                        <span>{championDisplayName} KAZANDI!</span>
                      </h2>
                      <p className="text-[10.5px] sm:text-xs text-amber-200/90 font-bold">
                        🎉 5 Soruyu İlk Bitirerek Şampiyon Oldu! 🥇
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer text-xs font-bold"
                    title="Kapat"
                  >
                    ✕ Kapat
                  </button>
                </div>

                {/* THE CELEBRATION VICTORY VIDEO (kap.mp4, ejd.mp4, or sog.mp4) */}
                <div className={`relative w-full aspect-video rounded-xl sm:rounded-2xl overflow-hidden border-2 ${winCfg.borderColor} ${winCfg.glowColor} bg-black shadow-2xl flex items-center justify-center`}>
                  <video
                    key={winCfg.videoSrc}
                    src={winCfg.videoSrc}
                    autoPlay
                    loop
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {/* Floating mascot watermark badge */}
                  <div className={`absolute top-2.5 left-2.5 bg-gradient-to-r ${winCfg.badgeBg} text-white px-3 py-1 rounded-full text-[10px] sm:text-xs font-black shadow-lg flex items-center gap-1.5 pointer-events-none border border-white/60`}>
                    <img src={winCfg.img} alt="" className="w-4 h-4 object-contain" />
                    <span>{championDisplayName}</span>
                  </div>
                </div>

                {/* Final Scores Breakdown for All Players */}
                <div className="w-full flex items-center justify-center gap-2 sm:gap-3 py-1">
                  {players.map((p, pIdx) => {
                    const isWin = pIdx === safeWinnerIdx;
                    const st = effectiveSelectedStudentIds[pIdx]
                      ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
                      : null;
                    const displayName = st ? st.name : p.name;
                    return (
                      <div
                        key={p.id}
                        className={`flex-1 p-2 sm:p-2.5 rounded-xl border flex flex-col items-center gap-0.5 transition-all ${
                          isWin
                            ? 'bg-amber-500/25 border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)] text-yellow-200 scale-102 ring-2 ring-yellow-400/40'
                            : 'bg-slate-900/80 border-slate-700 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          {isWin && <span>👑</span>}
                          <span className="font-bold text-[11px] sm:text-xs truncate max-w-[85px] sm:max-w-[120px]">
                            {displayName}
                          </span>
                        </div>
                        <span className="font-black text-sm sm:text-lg text-white">
                          {p.completedCount} / {TARGET_QUESTIONS} Soru
                        </span>
                        <span className="text-[9.5px] sm:text-[10.5px] text-amber-300 font-bold">
                          {p.score} Puan
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Footer Controls */}
                <div className="flex items-center gap-2 sm:gap-3 w-full mt-1">
                  <button
                    onClick={handleResetGame}
                    className="flex-1 py-2.5 sm:py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg transition-all transform hover:scale-102 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" /> Yeni {TARGET_QUESTIONS} Soru (Tekrar Oyna)
                  </button>

                  <button
                    onClick={onClose}
                    className="py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm transition-all cursor-pointer"
                  >
                    Menüye Dön
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Search, RotateCcw, Volume2, VolumeX, Maximize2, Minimize2, 
  Sparkles, CheckCircle2, XCircle, Trophy, ArrowRight, ArrowLeft, Home,
  ChevronLeft, AlertCircle, ShieldCheck
} from 'lucide-react';
import { YazimDedektifiQuestion, getRandomYazimQuestions } from '../data/yazimDedektifiData';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { AutoFitOptionContent } from './AutoFitOptionContent';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';
import { SMARTBOARD_1P_CARD_WRAPPER, SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';

// Helper function for automatic max font size matching single player standard design
const getWordOptionFontSize = (options: string[], mode: 1 | 2 | 3 = 1) => {
  const maxOptLen = Math.max(...options.map(o => String(o || '').trim().length), 0);
  if (mode === 3) {
    if (maxOptLen <= 4) return 'text-xs xs:text-sm sm:text-base font-black';
    if (maxOptLen <= 7) return 'text-[11px] xs:text-xs sm:text-sm font-black';
    if (maxOptLen <= 11) return 'text-[10px] xs:text-[11px] sm:text-xs font-bold';
    return 'text-[9px] xs:text-[10px] sm:text-[11px] font-bold';
  }
  if (mode === 2) {
    if (maxOptLen <= 4) return 'text-sm xs:text-base sm:text-lg md:text-xl font-black';
    if (maxOptLen <= 7) return 'text-xs xs:text-sm sm:text-base md:text-lg font-black';
    if (maxOptLen <= 11) return 'text-[11px] xs:text-xs sm:text-sm md:text-base font-bold';
    if (maxOptLen <= 15) return 'text-[10px] xs:text-[11px] sm:text-xs md:text-sm font-bold';
    return 'text-[9px] xs:text-[10px] sm:text-[11px] font-bold';
  }
  // 1-Player Quiz
  if (maxOptLen <= 4) return 'text-base xs:text-lg sm:text-xl md:text-2xl font-black';
  if (maxOptLen <= 7) return 'text-sm xs:text-base sm:text-lg md:text-xl font-black';
  if (maxOptLen <= 11) return 'text-xs xs:text-sm sm:text-base md:text-lg font-bold';
  if (maxOptLen <= 15) return 'text-[11px] xs:text-xs sm:text-sm md:text-base font-bold';
  return 'text-[10px] xs:text-[11px] sm:text-xs font-bold';
};

interface YazimDedektifiGameProps {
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
  colorName: 'blue' | 'rose' | 'emerald';
  score: number;
  questionIndex: number;
  step: 'find_wrong' | 'choose_correct' | 'solved';
  clickedWordIndex: number | null;
  wrongClickedWordIndex: number | null;
  chosenOption: string | null;
  isCorrectOption: boolean | null;
}

export const YazimDedektifiGame: React.FC<YazimDedektifiGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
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
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [roundWinner, setRoundWinner] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState<boolean>(false);

  // 10 questions per match
  const [questions, setQuestions] = useState<YazimDedektifiQuestion[]>(() => getRandomYazimQuestions(10));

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
    const colors: ('blue' | 'rose' | 'emerald')[] = ['blue', 'rose', 'emerald'];
    const names = ['1. Dedektif', '2. Dedektif', '3. Dedektif'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? 'Dedektif' : names[i],
        colorName: colors[i],
        score: 0,
        questionIndex: 0,
        step: 'find_wrong',
        clickedWordIndex: null,
        wrongClickedWordIndex: null,
        chosenOption: null,
        isCorrectOption: null
      });
    }
    return list;
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() => createInitialPlayers(playerMode));
  const [singleTimeLeft, setSingleTimeLeft] = useState<number>(100);

  useEffect(() => {
    setPlayers(createInitialPlayers(playerMode));
    setQuestions(getRandomYazimQuestions(10));
    setGameOver(false);
    setRoundWinner(null);
    setSingleTimeLeft(100);
  }, [playerMode, createInitialPlayers]);

  // 100-Saniye Tek Kişilik Geri Sayım Sayacı
  useEffect(() => {
    if (playerMode !== 1 || gameOver) return;
    const p = players[0];
    if (!p || p.step === 'solved') return;

    if (singleTimeLeft <= 0) {
      triggerSound('/buzzer.mp3');
      setGameOver(true);
      setRoundWinner(0);
      triggerSound('/para.mp3');
      return;
    }

    if (singleTimeLeft <= 3 && singleTimeLeft >= 1 && playMp3) {
      playMp3('/tek.mp3');
    }

    const timer = setInterval(() => {
      setSingleTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [playerMode, gameOver, players, singleTimeLeft, playMp3, triggerSound]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Step 1: Click a word in the sentence
  const handleWordClick = (playerIdx: number, wordIdx: number) => {
    const player = players[playerIdx];
    if (!player || player.step !== 'find_wrong' || gameOver) return;

    const currentQ = questions[player.questionIndex % questions.length];
    if (!currentQ) return;

    if (wordIdx === currentQ.wrongWordIndex) {
      // Correct! Identified the misspelled word
      triggerSound('/op.mp3');
      setPlayers(prev => prev.map((p, idx) => {
        if (idx !== playerIdx) return p;
        return {
          ...p,
          step: 'choose_correct',
          clickedWordIndex: wordIdx,
          wrongClickedWordIndex: null
        };
      }));
    } else {
      // Wrong word clicked
      triggerSound('/buzzer.mp3');
      setPlayers(prev => prev.map((p, idx) => {
        if (idx !== playerIdx) return p;
        return {
          ...p,
          wrongClickedWordIndex: wordIdx
        };
      }));

      setTimeout(() => {
        setPlayers(prev => prev.map((p, idx) => {
          if (idx !== playerIdx) return p;
          return {
            ...p,
            wrongClickedWordIndex: null
          };
        }));
      }, 700);
    }
  };

  // Step 2: Choose the correct spelling
  const handleChooseOption = (playerIdx: number, optionWord: string) => {
    const player = players[playerIdx];
    if (!player || player.step !== 'choose_correct' || gameOver) return;

    const currentQ = questions[player.questionIndex % questions.length];
    if (!currentQ) return;

    const isCorrect = optionWord === currentQ.correctWord;

    if (isCorrect) {
      triggerSound('/ding.mp3');
      onQuestionAnswered?.(true, playerIdx);

      setPlayers(prev => prev.map((p, idx) => {
        if (idx !== playerIdx) return p;
        return {
          ...p,
          step: 'solved',
          chosenOption: optionWord,
          isCorrectOption: true,
          score: p.score + 10
        };
      }));

      if (playerMode > 1) {
        setRoundWinner(playerIdx);
      }

      // Advance after delay
      setTimeout(() => {
        setPlayers(prev => {
          const nextPlayers = prev.map((p, idx) => {
            if (idx !== playerIdx) return p;
            const nextQ = p.questionIndex + 1;
            if (nextQ >= 10) {
              setGameOver(true);
            }
            return {
              ...p,
              questionIndex: nextQ,
              step: 'find_wrong' as const,
              clickedWordIndex: null,
              wrongClickedWordIndex: null,
              chosenOption: null,
              isCorrectOption: null
            };
          });

          const isEnd = nextPlayers.some(p => p.questionIndex >= 10);
          if (isEnd) {
            const bestP = [...nextPlayers].sort((a, b) => b.score - a.score)[0];
            const bestIdx = bestP ? (bestP.id - 1) : null;
            onGameCompleted?.(bestIdx, playerMode);
          }

          return nextPlayers;
        });
        setRoundWinner(null);
      }, 1600);
    } else {
      triggerSound('/buzzer.mp3');
      onQuestionAnswered?.(false, playerIdx);
      setPlayers(prev => prev.map((p, idx) => {
        if (idx !== playerIdx) return p;
        return {
          ...p,
          chosenOption: optionWord,
          isCorrectOption: false
        };
      }));

      setTimeout(() => {
        setPlayers(prev => prev.map((p, idx) => {
          if (idx !== playerIdx) return p;
          if (p.step === 'choose_correct' && p.isCorrectOption === false) {
            return {
              ...p,
              chosenOption: null,
              isCorrectOption: null
            };
          }
          return p;
        }));
      }, 800);
    }
  };

  const handleSkipQuestion = (playerIdx: number) => {
    triggerSound('/op.mp3');
    setPlayers(prev => prev.map((p, idx) => {
      if (idx !== playerIdx) return p;
      return {
        ...p,
        questionIndex: p.questionIndex + 1,
        step: 'find_wrong',
        clickedWordIndex: null,
        wrongClickedWordIndex: null,
        chosenOption: null,
        isCorrectOption: null
      };
    }));
  };

  const handleResetGame = () => {
    triggerSound('/op.mp3');
    setQuestions(getRandomYazimQuestions(10));
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
    setSingleTimeLeft(100);
  };

  const getPlayerTheme = (color: 'blue' | 'rose' | 'emerald') => {
    switch (color) {
      case 'rose':
        return {
          badgeBg: 'bg-rose-500',
          textColor: 'text-rose-400',
          border: 'border-rose-500/80',
          bgGrad: 'from-[#2b0d19] via-[#1a080f] to-[#0c0407]',
          boardBg: 'bg-gradient-to-b from-[#3a1222] to-[#1e0a12] border-rose-500/40',
          optionHover: 'hover:bg-rose-500/30 hover:border-rose-400'
        };
      case 'emerald':
        return {
          badgeBg: 'bg-emerald-500',
          textColor: 'text-emerald-400',
          border: 'border-emerald-500/80',
          bgGrad: 'from-[#0b281f] via-[#071913] to-[#030d0a]',
          boardBg: 'bg-gradient-to-b from-[#0e3b2e] to-[#071d17] border-emerald-500/40',
          optionHover: 'hover:bg-emerald-500/30 hover:border-emerald-400'
        };
      case 'blue':
      default:
        return {
          badgeBg: 'bg-cyan-500',
          textColor: 'text-cyan-400',
          border: 'border-cyan-500/80',
          bgGrad: 'from-[#0d2238] via-[#071524] to-[#040a12]',
          boardBg: 'bg-gradient-to-b from-[#103152] to-[#081a2e] border-cyan-500/40',
          optionHover: 'hover:bg-cyan-500/30 hover:border-cyan-400'
        };
    }
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] xs:top-[60px] sm:top-[74px] md:top-[80px] z-[200] flex flex-col bg-sky-100 text-[#14213D] select-none overflow-hidden font-sans"
    >
      <ActivityBackground theme="doga" />

      {/* 2. MAIN BATTLE ARENA */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-1.5 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0">
        {playerMode === 1 && players[0] ? (() => {
          const sPlayer = players[0];
          const currentQ = questions[sPlayer.questionIndex % questions.length];
          const sStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;
          const options = [currentQ.correctWord, currentQ.distractorWord].sort();
          const theme = getCleanArithmeticTheme(0);

          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              <div className={SMARTBOARD_1P_CARD_WRAPPER}>
                <div className={`flex flex-col ${theme.cardBg} border-[2.5px] ${theme.cardBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl justify-between overflow-hidden min-h-0 relative ${SMARTBOARD_1P_CARD_HEIGHT}`}>

                  {/* FLUSH WHITE HEADER */}
                  <div className={`bg-white border-b-2 ${theme.headerBorder} px-3 sm:px-4 py-2 flex items-center justify-between gap-2 shrink-0`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {sStudent ? (
                        <div
                          className={`w-8 h-8 rounded-full bg-gradient-to-br ${sStudent.avatarBg || 'from-amber-400 to-yellow-500'} border-2 border-[#3B82F6] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shrink-0`}
                          title={`Aktif Öğrenci: ${sStudent.name}`}
                        >
                          {sStudent.avatar}
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#EFF6FF] border-2 border-[#3B82F6] text-[#1D4ED8] font-black text-xs sm:text-sm flex items-center justify-center shrink-0">
                          1
                        </div>
                      )}
                      <div className="flex items-center min-w-0 gap-1.5">
                        <span className={`font-black text-sm sm:text-base ${theme.headerAccent} truncate`}>
                          {sStudent ? sStudent.name : '1. Öğrenci'}
                        </span>
                        <span className="text-slate-400 font-bold">•</span>
                        <span className="text-xs sm:text-sm font-extrabold text-[#14213D] truncate">
                          {sPlayer.questionIndex + 1}/10 • Yazım Dedektifi
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`rounded-full px-2.5 py-1 flex items-center gap-1 font-mono font-black text-xs shrink-0 ${
                        singleTimeLeft <= 3
                          ? 'bg-[#E11D48] text-white ring-2 ring-rose-300 animate-pulse'
                          : 'bg-[#1E293B] text-white'
                      }`}>
                        <span>⏱️</span>
                        <span>{singleTimeLeft}s</span>
                      </div>

                      <div className="bg-white border-2 border-[#1E293B] rounded-xl px-2.5 py-0.5 flex flex-col items-center justify-center leading-none min-w-[52px]">
                        <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">PUAN</span>
                        <span className={`text-sm font-black ${theme.headerAccent}`}>{sPlayer.score}</span>
                      </div>

                      <button
                        onClick={() => handleSkipQuestion(0)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#14213D] flex items-center gap-1 text-xs font-bold transition-all cursor-pointer active:scale-95"
                        title="Soruyu Geç"
                      >
                        <span className="hidden sm:inline">Geç</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>

                  {/* CENTER: BRIGHT CANVAS */}
                  <div className="flex-1 flex items-stretch justify-center p-2.5 sm:p-4 min-h-0 w-full overflow-hidden">
                    <div className="relative flex-1 rounded-2xl bg-white border border-[#BFDBFE] shadow-xs p-3 sm:p-5 flex flex-col items-center justify-center text-center overflow-hidden min-h-0 w-full gap-3">
                      <span className="text-xs sm:text-sm font-black text-[#1D4ED8] uppercase tracking-wider px-3.5 py-1 rounded-full bg-[#DBEAFE] border border-[#93C5FD]">
                        {sPlayer.step === 'find_wrong'
                          ? `🔍 ${currentQ.category} • YANLIŞ YAZILAN KELİMEYE TIKLA:`
                          : sPlayer.step === 'choose_correct'
                          ? `🔍 ${currentQ.category} • DOĞRU YAZILIŞI HANGİSİDİR?`
                          : '🎉 TEBRİKLER! İPUCU ÇÖZÜLDÜ!'}
                      </span>

                      <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-center my-1 max-w-full">
                        {currentQ.words.map((word, wIdx) => {
                          const isWrongTarget = wIdx === currentQ.wrongWordIndex;
                          const isFound = sPlayer.step !== 'find_wrong' && isWrongTarget;
                          const isShaking = sPlayer.wrongClickedWordIndex === wIdx;

                          return (
                            <button
                              key={wIdx}
                              onClick={() => handleWordClick(0, wIdx)}
                              disabled={sPlayer.step !== 'find_wrong'}
                              className={`px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl font-black text-base sm:text-xl md:text-2xl transition-all cursor-pointer border-2 shadow-xs ${
                                isShaking
                                  ? 'bg-[#E11D48] border-rose-300 text-white animate-shake'
                                  : isFound
                                  ? sPlayer.step === 'solved'
                                    ? 'bg-[#00B84B] border-emerald-300 text-white scale-105'
                                    : 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309] animate-pulse scale-105'
                                  : sPlayer.step === 'find_wrong'
                                  ? 'bg-[#F3F8FF] hover:bg-[#DBEAFE] border-[#93C5FD] hover:border-[#3B82F6] text-[#14213D] hover:scale-105 active:scale-95'
                                  : 'bg-slate-100 border-slate-200 text-slate-400'
                              }`}
                            >
                              {sPlayer.step === 'solved' && isWrongTarget ? currentQ.correctWord : word}
                            </button>
                          );
                        })}
                      </div>

                      {sPlayer.step === 'choose_correct' && (
                        <div className="px-4 py-2 rounded-2xl bg-[#FEF3C7] text-[#92400E] font-black border-2 border-[#F59E0B] flex items-center justify-center gap-2 max-w-full animate-fadeIn">
                          <span className="text-xs sm:text-sm">Hatalı Yazım:</span>
                          <span className="line-through decoration-rose-600 decoration-2 text-rose-700 text-base sm:text-lg font-black uppercase">
                            "{currentQ.wrongWord}"
                          </span>
                        </div>
                      )}

                      {sPlayer.step === 'solved' && (
                        <div className="p-2.5 sm:p-3 rounded-2xl bg-[#F2FDF6] border-2 border-[#16A34A] text-[#14213D] flex items-center justify-center gap-2 max-w-full text-center animate-in zoom-in duration-200">
                          <CheckCircle2 size={20} className="text-[#059669] shrink-0" />
                          <div className="text-left">
                            <span className="font-black text-xs sm:text-sm text-[#059669] block">
                              Doğrusu: "{currentQ.correctWord}" (+10 Puan)
                            </span>
                            <span className="text-xs text-slate-700 font-semibold">
                              💡 Kural: {currentQ.explanation}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* FLUSH WHITE BOTTOM DOCK */}
                  <div className={`bg-white border-t ${theme.footerBorder} p-2.5 sm:p-3.5 shrink-0`}>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 w-full">
                      {sPlayer.step === 'find_wrong' ? (
                        <div className="col-span-2 py-2.5 px-3 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center gap-2 text-center text-xs sm:text-sm font-black text-[#1D4ED8]">
                          <span>🔍</span>
                          <span>1. Adım: Cümlede hatalı yazılmış kelimeye dokunun!</span>
                        </div>
                      ) : (
                        options.map((opt, oIdx) => {
                          const isSelected = sPlayer.chosenOption === opt;
                          const isCorrect = opt === currentQ.correctWord;
                          const optFontClass = getWordOptionFontSize(options, 1);

                          let btnClass = `${theme.btnBg} ${theme.btnBorder} text-white shadow-sm`;
                          if (sPlayer.chosenOption) {
                            if (isCorrect) {
                              btnClass = "bg-[#00B84B] border-emerald-400 text-white ring-4 ring-emerald-300/60";
                            } else if (isSelected) {
                              btnClass = "bg-[#E11D48] border-rose-400 text-white ring-4 ring-rose-300/60";
                            } else {
                              btnClass = "opacity-35 border-slate-200 bg-slate-200 text-slate-500";
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              disabled={sPlayer.step === 'solved'}
                              onClick={() => handleChooseOption(0, opt)}
                              className={`fast-quiz-btn relative w-full py-2 sm:py-2.5 px-3 min-h-[48px] sm:min-h-[56px] rounded-2xl border-2 transition-all duration-75 flex items-center justify-center text-center cursor-pointer uppercase tracking-wider overflow-hidden active:scale-98 ${btnClass}`}
                            >
                              <AutoFitOptionContent
                                opt={opt}
                                displayOpt={opt}
                                mode={1}
                                fallbackFontClass={optFontClass}
                                tone="dark"
                              />
                              {sPlayer.chosenOption && isCorrect && (
                                <CheckCircle2 size={20} className="absolute right-3 text-white shrink-0 z-20" />
                              )}
                              {sPlayer.chosenOption && isSelected && !isCorrect && (
                                <XCircle size={20} className="absolute right-3 text-white shrink-0 z-20" />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
          <div className={`flex-1 grid gap-2 sm:gap-2.5 min-h-0 h-full w-full ${playerMode === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
            {players.map((player, pIdx) => {
              const theme = getCleanArithmeticTheme(pIdx);
              const currentQ = questions[player.questionIndex % questions.length];
              const assignedStudent = effectiveSelectedStudentIds[pIdx]
                ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
                : null;

              if (!currentQ) return null;
              const options = [currentQ.correctWord, currentQ.distractorWord].sort();

              return (
                <div
                  key={player.id}
                  className={`flex flex-col ${theme.cardBg} border-[2.5px] ${theme.cardBorder} rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden`}
                >
                  {/* FLUSH WHITE HEADER */}
                  <div className={`bg-white border-b-2 ${theme.headerBorder} px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2 shrink-0`}>
                    <div className="flex items-center gap-1.5 min-w-0">
                      {assignedStudent && (
                        <div className="w-6 h-6 rounded-full bg-[#EFF6FF] border border-[#3B82F6] flex items-center justify-center text-xs shrink-0">
                          <span>{assignedStudent.avatar}</span>
                        </div>
                      )}
                      <span className={`font-black text-xs sm:text-sm ${theme.headerAccent} truncate`}>
                        {assignedStudent ? assignedStudent.name : player.name}
                      </span>
                      <span className="text-[10px] sm:text-xs font-extrabold text-slate-500 shrink-0">
                        • {player.questionIndex + 1}/10
                      </span>
                    </div>
                    <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2 py-0.5 flex flex-col items-center leading-none min-w-[44px] shrink-0">
                      <span className="text-[8px] font-black text-slate-500 uppercase">PUAN</span>
                      <span className={`text-xs font-black ${theme.headerAccent}`}>{player.score}</span>
                    </div>
                  </div>

                  {/* Category Pill */}
                  <div className="flex items-center justify-between gap-2 px-2.5 pt-2 shrink-0">
                    <span className="px-2 py-0.5 rounded-lg bg-[#DBEAFE] border border-[#93C5FD] text-[10px] sm:text-xs font-black text-[#1D4ED8]">
                      🔍 {currentQ.category}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-slate-600 truncate">
                      {player.step === 'find_wrong'
                        ? 'Yanlış kelimeye tıkla!'
                        : player.step === 'choose_correct'
                        ? 'Doğrusunu seç!'
                        : 'Çözüldü! 🎉'}
                    </span>
                  </div>

                  {/* Detective Workspace */}
                  <div className="flex-1 flex flex-col items-center justify-center p-2 min-h-0 overflow-y-auto">
                    <div className="w-full p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#BFDBFE] shadow-xs flex flex-col items-center gap-2.5">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
                        {currentQ.words.map((word, wIdx) => {
                          const isWrongTarget = wIdx === currentQ.wrongWordIndex;
                          const isFound = player.step !== 'find_wrong' && isWrongTarget;
                          const isShaking = player.wrongClickedWordIndex === wIdx;

                          return (
                            <button
                              key={wIdx}
                              onClick={() => handleWordClick(pIdx, wIdx)}
                              disabled={player.step !== 'find_wrong'}
                              className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl font-black text-sm sm:text-base md:text-lg transition-all cursor-pointer border-2 ${
                                isShaking
                                  ? 'bg-[#E11D48] border-rose-300 text-white animate-shake'
                                  : isFound
                                  ? player.step === 'solved'
                                    ? 'bg-[#00B84B] border-emerald-300 text-white scale-105'
                                    : 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309] animate-pulse scale-105'
                                  : 'bg-[#F3F8FF] hover:bg-[#DBEAFE] border-[#93C5FD] text-[#14213D] hover:scale-105'
                              }`}
                            >
                              {player.step === 'solved' && isWrongTarget ? currentQ.correctWord : word}
                            </button>
                          );
                        })}
                      </div>

                      {player.step === 'choose_correct' && (
                        <div className="w-full pt-2 border-t border-slate-200 flex flex-col items-center animate-in zoom-in duration-300">
                          <span className="text-[11px] sm:text-xs font-black text-[#14213D] mb-1.5 text-center">
                            "{currentQ.wrongWord}" sözcüğünün doğrusu hangisidir?
                          </span>
                          <div className="flex items-center gap-2 w-full justify-center">
                            {options.map((opt, oIdx) => (
                              <button
                                key={oIdx}
                                onClick={() => handleChooseOption(pIdx, opt)}
                                className={`flex-1 max-w-[190px] py-2 px-3 rounded-xl border-2 font-black text-xs sm:text-sm transition-all cursor-pointer active:scale-95 ${
                                  player.chosenOption === opt
                                    ? player.isCorrectOption
                                      ? 'bg-[#00B84B] border-emerald-400 text-white'
                                      : 'bg-[#E11D48] border-rose-400 text-white animate-shake'
                                    : `${theme.btnBg} ${theme.btnBorder} text-white`
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {player.step === 'solved' && (
                        <div className="w-full p-2 rounded-xl bg-[#F2FDF6] border border-[#16A34A] text-[#14213D] flex items-center gap-2 animate-in zoom-in duration-200">
                          <ShieldCheck size={18} className="text-[#059669] shrink-0" />
                          <div className="text-left">
                            <span className="font-black text-xs text-[#059669] block">
                              Doğrusu: "{currentQ.correctWord}" (+10 Puan)
                            </span>
                            <span className="text-[10px] sm:text-xs text-slate-700 font-semibold">
                              💡 {currentQ.explanation}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* FLUSH WHITE FOOTER */}
                  <div className={`bg-white border-t ${theme.footerBorder} px-2.5 py-1.5 flex items-center justify-end shrink-0`}>
                    <button
                      onClick={() => handleSkipQuestion(pIdx)}
                      className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14213D] border border-slate-300 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                    >
                      <span>Soruyu Geç</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* 3. STUDENT AVATAR DOCK */}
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

      {/* 4. GAME OVER MODAL */}
      {gameOver && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4 animate-in fade-in duration-300">
          <div className="bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-[0_20px_50px_rgba(15,23,42,0.28)] flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#EFF6FF] border-2 border-[#3B82F6] flex items-center justify-center shadow-sm">
              <Trophy size={32} className="text-[#1D4ED8]" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#1D4ED8] uppercase tracking-wider">
              DEDEKTİF SINAVI BİTTİ!
            </h2>

            {(() => {
              const maxScore = Math.max(...players.map(p => p.score));
              const winners = players.filter(p => p.score === maxScore);

              if (winners.length === 1) {
                return (
                  <div className="px-5 py-2.5 rounded-2xl bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] font-bold text-base sm:text-lg">
                    🏆 Baş Dedektif: <span className="font-black text-[#14213D]">{winners[0].name}</span>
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
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Puan</span>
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
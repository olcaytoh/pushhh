import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RotateCcw, X, SkipBack, SkipForward, Sparkles, Star, Heart, HeartCrack, Clock, Lightbulb, Users, User, Zap, Home } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import { SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';

export interface RoundingGameConfig {
  topicKey: string;
  unit: 10 | 100;
  grade: 2 | 3 | 4;
  min: number;
  max: number;
  title: string;
  statsTopic: string;
  categoryKey: 'grade2' | 'grade3' | 'grade4';
}

const ROUNDING_CONFIGS: Record<string, RoundingGameConfig> = {
  en_yakin_onluk_oyunu: {
    topicKey: 'en_yakin_onluk_oyunu', unit: 10, grade: 2, min: 11, max: 99,
    title: 'En Yakın Onluğa Yuvarlama Oyunu', statsTopic: 'en_yakin_onluk', categoryKey: 'grade2',
  },
  g3_onluk_yuvarlama_oyunu: {
    topicKey: 'g3_onluk_yuvarlama_oyunu', unit: 10, grade: 3, min: 101, max: 999,
    title: "En Yakın Onluğa Yuvarlama Oyunu (1000'e Kadar)", statsTopic: 'g3_en_yakin_onluga_yuvarlama', categoryKey: 'grade3',
  },
  g3_yuzluk_yuvarlama_oyunu: {
    topicKey: 'g3_yuzluk_yuvarlama_oyunu', unit: 100, grade: 3, min: 101, max: 999,
    title: "En Yakın Yüzlüğe Yuvarlama Oyunu (1000'e Kadar)", statsTopic: 'g3_en_yakin_yuzluge_yuvarlama', categoryKey: 'grade3',
  },
  g4_onluk_yuvarlama_oyunu: {
    topicKey: 'g4_onluk_yuvarlama_oyunu', unit: 10, grade: 4, min: 1001, max: 9999,
    title: 'En Yakın Onluğa Yuvarlama Oyunu (4 Basamaklı)', statsTopic: 'g4_en_yakin_onluk_yuzluk', categoryKey: 'grade4',
  },
  g4_yuzluk_yuvarlama_oyunu: {
    topicKey: 'g4_yuzluk_yuvarlama_oyunu', unit: 100, grade: 4, min: 1001, max: 9999,
    title: 'En Yakın Yüzlüğe Yuvarlama Oyunu (4 Basamaklı)', statsTopic: 'g4_en_yakin_onluk_yuzluk', categoryKey: 'grade4',
  },
};

export function isRoundingGameKey(key?: string | null): boolean {
  return !!key && Object.prototype.hasOwnProperty.call(ROUNDING_CONFIGS, key);
}

export function getRoundingGameConfig(key?: string | null): RoundingGameConfig {
  return (key && ROUNDING_CONFIGS[key]) || ROUNDING_CONFIGS.en_yakin_onluk_oyunu;
}

const fmt = (n: number) => (n >= 1000 ? n.toLocaleString('tr-TR') : String(n));

interface Question {
  target: number;
  leftTen: number;
  rightTen: number;
  correctSide: 'left' | 'right';
}

function generateQuestion(cfg: RoundingGameConfig, usedTargets: number[] = []): Question {
  const { unit, min, max } = cfg;
  const allEligibleTargets: number[] = [];
  const unseenTargets: number[] = [];
  for (let value = min; value <= max; value++) {
    if (value % unit === 0) continue;
    allEligibleTargets.push(value);
    if (!usedTargets.includes(value)) unseenTargets.push(value);
  }
  const targetPool = unseenTargets.length > 0 ? unseenTargets : allEligibleTargets;
  const target = targetPool[Math.floor(Math.random() * targetPool.length)];

  const leftTen = Math.floor(target / unit) * unit;
  const rightTen = leftTen + unit;
  return {
    target,
    leftTen,
    rightTen,
    correctSide: target - leftTen < rightTen - target ? 'left' : 'right',
  };
}

interface EnYakinOnlugaYuvarlamaGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  soundEnabled?: boolean;
  grade?: number;
  topicKey?: string;
  students?: Student[];
  selectedStudentIds?: (string | null)[];
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  playerCountMode?: 1 | 2 | 3;
}

const TARGET_CORRECT = 7;
const TOTAL_QUESTIONS = 7;
const MAX_MISTAKES = 3;
const TIME_LIMIT = 100;
const SITE_FONT = "'Nunito', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";

interface PlayerState {
  question: Question;
  questionNo: number;
  usedTargets: number[];
  correctCount: number;
  score: number;
  mistakes: number;
  feedback: null | { correct: boolean; picked: 'left' | 'right' };
  shakeSide: 'left' | 'right' | null;
  isFinished: boolean;
  isEliminated: boolean;
  isLocked: boolean;
}

export const EnYakinOnlugaYuvarlamaGame: React.FC<EnYakinOnlugaYuvarlamaGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  grade = 2,
  topicKey,
  students,
  selectedStudentIds,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  playerCountMode = 1,
}) => {
  const cfg = getRoundingGameConfig(topicKey);
  const unitWord = cfg.unit === 10 ? 'Onluk' : 'Yüzlük';
  const unitDat = cfg.unit === 10 ? 'onluğuna' : 'yüzlüğüne';
  const unitDatQ = cfg.unit === 10 ? 'onluğa' : 'yüzlüğe';

  // 1 Kişilik / 2 Kişilik Mod
  const [playerMode, setPlayerMode] = useState<1 | 2>(playerCountMode === 2 ? 2 : 1);

  // Ortak Süre
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [gameOver, setGameOver] = useState(false);
  const [endReason, setEndReason] = useState<'done' | 'lives' | 'time'>('done');
  const [duelWinner, setDuelWinner] = useState<'p1' | 'p2' | 'tie' | null>(null);

  // 1. Oyuncu Durumu
  const [p1, setP1] = useState<PlayerState>(() => ({
    question: generateQuestion(cfg),
    questionNo: 1,
    usedTargets: [],
    correctCount: 0,
    score: 0,
    mistakes: 0,
    feedback: null,
    shakeSide: null,
    isFinished: false,
    isEliminated: false,
    isLocked: false,
  }));

  // 2. Oyuncu Durumu (2 Kişilik Kapışma için)
  const [p2, setP2] = useState<PlayerState>(() => ({
    question: generateQuestion(cfg),
    questionNo: 1,
    usedTargets: [],
    correctCount: 0,
    score: 0,
    mistakes: 0,
    feedback: null,
    shakeSide: null,
    isFinished: false,
    isEliminated: false,
    isLocked: false,
  }));

  const p1TimerRef = useRef<number | null>(null);
  const p2TimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (p1TimerRef.current !== null) {
      window.clearTimeout(p1TimerRef.current);
      p1TimerRef.current = null;
    }
    if (p2TimerRef.current !== null) {
      window.clearTimeout(p2TimerRef.current);
      p2TimerRef.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  // Öğrenci Adları
  const p1Student = selectedStudentIds?.[0] ? students?.find(s => s.id === selectedStudentIds[0]) : null;
  const p2Student = selectedStudentIds?.[1] ? students?.find(s => s.id === selectedStudentIds[1]) : null;

  const p1Name = p1Student ? p1Student.name.split(' ')[0] : '1. Oyuncu';
  const p2Name = p2Student ? p2Student.name.split(' ')[0] : '2. Oyuncu';

  // 100 Saniyelik Hafif Zamanlayıcı
  useEffect(() => {
    if (gameOver) return;
    const interval = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [gameOver]);

  // Süre Dolduğunda Oyunu Bitir
  useEffect(() => {
    if (!gameOver && timeLeft === 0) {
      playMp3?.('/hata.mp3');
      finishGame('time');
    }
  }, [timeLeft, gameOver, playMp3]);

  // Oyun Sonu Hesaplama
  const finishGame = useCallback((reason: 'done' | 'lives' | 'time', winnerOverride?: 'p1' | 'p2' | 'tie') => {
    clearTimers();
    setEndReason(reason);
    setGameOver(true);

    if (playerMode === 2) {
      if (winnerOverride) {
        setDuelWinner(winnerOverride);
      } else {
        // 2 Kişilik Düelloda Kazananı Belirle
        setP1(currP1 => {
          setP2(currP2 => {
            let win: 'p1' | 'p2' | 'tie' = 'tie';
            if (currP1.isEliminated && !currP2.isEliminated) {
              win = 'p2';
            } else if (currP2.isEliminated && !currP1.isEliminated) {
              win = 'p1';
            } else if (currP1.isFinished && !currP2.isFinished) {
              win = 'p1';
            } else if (currP2.isFinished && !currP1.isFinished) {
              win = 'p2';
            } else if (currP1.score > currP2.score) {
              win = 'p1';
            } else if (currP2.score > currP1.score) {
              win = 'p2';
            } else {
              win = 'tie';
            }
            setDuelWinner(win);
            return currP2;
          });
          return currP1;
        });
      }
      try {
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
      } catch {}
    } else {
      try {
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
      } catch {}
    }
  }, [playerMode]);

  // 1. Oyuncunun Cevap Vermesi
  const handleAnswerP1 = (side: 'left' | 'right') => {
    if (p1.isLocked || p1.isFinished || p1.isEliminated || gameOver) return;

    const isCorrect = side === p1.question.correctSide;
    const newMistakes = isCorrect ? p1.mistakes : p1.mistakes + 1;
    const newCorrectCount = isCorrect ? p1.correctCount + 1 : p1.correctCount;
    const isEliminated = newMistakes >= MAX_MISTAKES;
    const isFinished = newCorrectCount >= TARGET_CORRECT;

    setP1(prev => ({
      ...prev,
      isLocked: true,
      feedback: { correct: isCorrect, picked: side },
      shakeSide: isCorrect ? null : side,
      mistakes: newMistakes,
      isEliminated,
      isFinished,
      score: isCorrect ? prev.score + 10 : prev.score,
      correctCount: newCorrectCount,
    }));

    onQuestionAnswered?.(isCorrect, 0);

    if (isCorrect) {
      playMp3?.('/ding.mp3');
      if (isFinished) {
        p1TimerRef.current = window.setTimeout(() => {
          finishGame('done', playerMode === 2 ? 'p1' : undefined);
        }, 600);
      } else {
        p1TimerRef.current = window.setTimeout(() => {
          setP1(prev => {
            const usedTargets = [...prev.usedTargets, prev.question.target];
            return {
              ...prev,
              questionNo: prev.questionNo + 1,
              question: generateQuestion(cfg, usedTargets),
              usedTargets,
              feedback: null,
              shakeSide: null,
              isLocked: false,
            };
          });
        }, 700);
      }
    } else {
      playMp3?.('/hata.mp3');
      if (isEliminated) {
        p1TimerRef.current = window.setTimeout(() => {
          finishGame('lives', playerMode === 2 ? 'p2' : undefined);
        }, 800);
      } else {
        p1TimerRef.current = window.setTimeout(() => {
          setP1(prev => {
            const usedTargets = [...prev.usedTargets, prev.question.target];
            return {
              ...prev,
              usedTargets,
              shakeSide: null,
              isLocked: false,
              feedback: null,
              questionNo: prev.questionNo + 1,
              question: generateQuestion(cfg, usedTargets),
            };
          });
        }, 900);
      }
    }
  };

  // 2. Oyuncunun Cevap Vermesi (2 Kişilik Mod)
  const handleAnswerP2 = (side: 'left' | 'right') => {
    if (p2.isLocked || p2.isFinished || p2.isEliminated || gameOver) return;

    const isCorrect = side === p2.question.correctSide;
    const newMistakes = isCorrect ? p2.mistakes : p2.mistakes + 1;
    const newCorrectCount = isCorrect ? p2.correctCount + 1 : p2.correctCount;
    const isEliminated = newMistakes >= MAX_MISTAKES;
    const isFinished = newCorrectCount >= TARGET_CORRECT;

    setP2(prev => ({
      ...prev,
      isLocked: true,
      feedback: { correct: isCorrect, picked: side },
      shakeSide: isCorrect ? null : side,
      mistakes: newMistakes,
      isEliminated,
      isFinished,
      score: isCorrect ? prev.score + 10 : prev.score,
      correctCount: newCorrectCount,
    }));

    onQuestionAnswered?.(isCorrect, 1);

    if (isCorrect) {
      playMp3?.('/ding.mp3');
      if (isFinished) {
        p2TimerRef.current = window.setTimeout(() => {
          finishGame('done', 'p2');
        }, 600);
      } else {
        p2TimerRef.current = window.setTimeout(() => {
          setP2(prev => {
            const usedTargets = [...prev.usedTargets, prev.question.target];
            return {
              ...prev,
              questionNo: prev.questionNo + 1,
              question: generateQuestion(cfg, usedTargets),
              usedTargets,
              feedback: null,
              shakeSide: null,
              isLocked: false,
            };
          });
        }, 700);
      }
    } else {
      playMp3?.('/hata.mp3');
      if (isEliminated) {
        p2TimerRef.current = window.setTimeout(() => {
          finishGame('lives', 'p1');
        }, 800);
      } else {
        p2TimerRef.current = window.setTimeout(() => {
          setP2(prev => {
            const usedTargets = [...prev.usedTargets, prev.question.target];
            return {
              ...prev,
              usedTargets,
              shakeSide: null,
              isLocked: false,
              feedback: null,
              questionNo: prev.questionNo + 1,
              question: generateQuestion(cfg, usedTargets),
            };
          });
        }, 900);
      }
    }
  };

  // Yeniden Başlat
  const handleRestart = () => {
    clearTimers();
    setTimeLeft(TIME_LIMIT);
    setGameOver(false);
    setEndReason('done');
    setDuelWinner(null);

    setP1({
      question: generateQuestion(cfg),
      questionNo: 1,
      usedTargets: [],
      correctCount: 0,
      score: 0,
      mistakes: 0,
      feedback: null,
      shakeSide: null,
      isFinished: false,
      isEliminated: false,
      isLocked: false,
    });

    setP2({
      question: generateQuestion(cfg),
      questionNo: 1,
      usedTargets: [],
      correctCount: 0,
      score: 0,
      mistakes: 0,
      feedback: null,
      shakeSide: null,
      isFinished: false,
      isEliminated: false,
      isLocked: false,
    });

    playMp3?.('/op.mp3');
  };

  // Mod Değiştir
  const handleSwitchMode = (mode: 1 | 2) => {
    if (mode === playerMode) return;
    setPlayerMode(mode);
    handleRestart();
  };

  // Sayı Doğrusu Hesaplayıcı (Hafif ve Sıfır Kasan SVG/DOM)
  const renderNumberLine = (q: Question, isCompact = false) => {
    const step = cfg.unit / 10;
    const ticks: number[] = [];
    for (let k = 0; k <= 10; k++) ticks.push(q.leftTen + k * step);
    const targetPct = Math.max(0, Math.min(100, ((q.target - q.leftTen) / (q.rightTen - q.leftTen)) * 100));

    return (
      <div className={`w-full bg-white border-2 border-[#BFDBFE] rounded-xl sm:rounded-2xl px-2.5 sm:px-4 ${isCompact ? 'py-1.5' : 'py-2 sm:py-3'} shadow-xs`}>
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[10px] sm:text-xs font-black text-[#1D4ED8] flex items-center gap-1">
            📏 Sayı Doğrusu
          </span>
          <span className="text-[9px] sm:text-[11px] text-slate-600 font-bold">
            {fmt(q.target)} kime daha yakın?
          </span>
        </div>
        <div className={`relative mx-4 sm:mx-6 ${isCompact ? 'mt-5 mb-4 h-4' : 'mt-7 mb-5 h-5'}`}>
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 bg-[#93C5FD] rounded-full" />
          {ticks.map((v, k) => {
            const isExtreme = k === 0 || k === 10;
            return (
              <div
                key={v}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                style={{ left: `${k * 10}%` }}
              >
                <div
                  className={`rounded-full border ${
                    isExtreme
                      ? 'w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#1A73F8] border-white shadow-xs'
                      : 'w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#3B82F6] border-transparent'
                  }`}
                />
                <span
                  className={`mt-1 font-bold tabular-nums whitespace-nowrap ${
                    isExtreme ? 'text-[9px] sm:text-xs text-[#1D4ED8] font-black' : 'hidden md:inline text-[8px] text-slate-500'
                  }`}
                >
                  {fmt(v)}
                </span>
              </div>
            );
          })}
          <div
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
            style={{ left: `${targetPct}%` }}
          >
            <div className="absolute -top-6 bg-rose-600 text-white font-black text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded shadow whitespace-nowrap">
              {fmt(q.target)} 📍
            </div>
            <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-rose-500 border-2 border-white shadow" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{ top: 'var(--app-header-height, 74px)', fontFamily: SITE_FONT }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col select-none overflow-hidden bg-sky-100 text-[#14213D]"
    >
      <ActivityBackground theme="doga" />

      {/* ÜST KONTROL & BİLGİ ŞERİDİ */}
      <div className="relative z-30 px-3 sm:px-6 py-2 bg-white/95 border-b-2 border-[#93C5FD] flex items-center justify-between shrink-0 flex-wrap gap-2 shadow-sm">
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-xl">🎯</span>
            <span className="font-black text-sm sm:text-base text-[#1D4ED8] hidden md:inline">
              {cfg.title}
            </span>
          </div>

          <div className="flex items-center bg-[#F3F8FF] p-0.5 rounded-xl border border-[#BFDBFE]">
            <button
              onClick={() => handleSwitchMode(1)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                playerMode === 1
                  ? 'bg-[#1A73F8] text-white shadow-xs'
                  : 'text-[#14213D] hover:bg-[#DBEAFE]'
              }`}
            >
              <User size={13} />
              <span>1 Kişilik</span>
            </button>
            <button
              onClick={() => handleSwitchMode(2)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                playerMode === 2
                  ? 'bg-[#FF6B00] text-white shadow-xs'
                  : 'text-[#14213D] hover:bg-[#DBEAFE]'
              }`}
            >
              <Users size={13} />
              <span>2 Kişilik Kapışma</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#F3F8FF] border border-[#BFDBFE] text-xs font-black text-[#1D4ED8]">
            <span>🎯 7 Doğru Yapan Bitirir • 3 Hata Yapan Yanar</span>
          </div>
          <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#1E293B] text-white shadow-xs">
            <Clock size={15} className={timeLeft <= 15 ? 'text-rose-400 animate-pulse' : 'text-sky-300'} />
            <span className={`font-black text-xs sm:text-sm tabular-nums ${timeLeft <= 15 ? 'text-rose-300' : 'text-white'}`}>
              {timeLeft}s
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {onGoHome && (
            <button
              onClick={() => {
                playMp3?.('/op.mp3');
                onGoHome();
              }}
              className="px-2.5 py-1.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs flex items-center gap-1 shadow-xs transition-all cursor-pointer active:scale-95"
              title="Ana Sayfaya Dön"
            >
              <Home size={15} />
              <span className="hidden sm:inline">Ana Sayfa</span>
            </button>
          )}
          <button
            onClick={handleRestart}
            className="p-1.5 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] transition-all cursor-pointer"
            title="Yeniden Başlat"
          >
            <RotateCcw size={16} />
          </button>
          {onPrevActivity && (
            <button
              onClick={onPrevActivity}
              className="p-1.5 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] transition-all cursor-pointer"
              title="Önceki Etkinlik"
            >
              <SkipBack size={16} />
            </button>
          )}
          {onNextActivity && (
            <button
              onClick={onNextActivity}
              className="p-1.5 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] transition-all cursor-pointer font-bold text-xs flex items-center gap-1"
              title="Sonraki Etkinlik"
            >
              <SkipForward size={16} />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black transition-all cursor-pointer shadow-xs ml-1"
            title="Kapat"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* 1 KİŞİLİK OYUN ALANI */}
      {playerMode === 1 && (
        <div className="relative z-20 flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 max-w-5xl mx-auto w-full overflow-hidden">
          <div className={`${SMARTBOARD_1P_CARD_HEIGHT} flex flex-col justify-between bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_rgba(15,23,42,0.16)] overflow-hidden`}>
            <div className="w-full bg-white border-b-2 border-[#93C5FD] px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                {Array.from({ length: MAX_MISTAKES }).map((_, i) =>
                  i < MAX_MISTAKES - p1.mistakes ? (
                    <Heart key={i} size={20} className="text-rose-500 fill-rose-500" />
                  ) : (
                    <HeartCrack key={i} size={20} className="text-slate-300" />
                  )
                )}
              </div>
              <div className="flex items-center gap-1.5 font-black text-xs sm:text-sm text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 rounded-xl">
                <span>🎯 Hedef:</span>
                <span className="text-base sm:text-lg text-[#14213D] tabular-nums">{p1.correctCount} / {TARGET_CORRECT} Doğru</span>
              </div>
              <div className="px-3 py-0.5 rounded-xl bg-white border-2 border-[#1E293B] flex flex-col items-center leading-none">
                <span className="text-[9px] font-black text-slate-500 uppercase">PUAN</span>
                <span className="text-base sm:text-lg font-black text-[#1D4ED8] tabular-nums">{p1.score}</span>
              </div>
            </div>

            <div className="flex-1 w-full flex flex-col items-center justify-center p-4 sm:p-6 gap-4">
              <span className="text-xs sm:text-sm font-black text-slate-600">
                Bu sayı hangi {unitDatQ} daha yakın? Seçimini yap!
              </span>

              <div className="w-full flex items-center justify-center gap-3 sm:gap-8">
                <button
                  onClick={() => handleAnswerP1('left')}
                  disabled={p1.isLocked || gameOver}
                  className={`flex-1 max-w-[220px] h-28 sm:h-36 rounded-3xl border-b-4 flex flex-col items-center justify-center text-white font-black shadow-md transition-all cursor-pointer select-none active:scale-95 ${
                    p1.feedback?.picked === 'left'
                      ? p1.feedback.correct
                        ? 'bg-emerald-500 border-emerald-700 ring-4 ring-emerald-300'
                        : 'bg-rose-500 border-rose-700 ring-4 ring-rose-300'
                      : 'bg-[#1A73F8] hover:bg-[#155FE0] border-[#155FE0]'
                  }`}
                >
                  <span className="text-[10px] sm:text-xs uppercase font-bold opacity-90 mb-0.5">Sol {unitWord}</span>
                  <span className="text-3xl sm:text-5xl md:text-6xl tabular-nums">{fmt(p1.question.leftTen)}</span>
                </button>

                <div className="shrink-0 w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-white border-4 border-[#3B82F6] shadow-lg flex flex-col items-center justify-center z-10">
                  <span className="text-[9px] sm:text-[10px] font-black uppercase text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded-full mb-0.5">
                    Sayı
                  </span>
                  <span className="text-4xl sm:text-5xl md:text-6xl font-black text-[#14213D] tabular-nums leading-none">
                    {fmt(p1.question.target)}
                  </span>
                </div>

                <button
                  onClick={() => handleAnswerP1('right')}
                  disabled={p1.isLocked || gameOver}
                  className={`flex-1 max-w-[220px] h-28 sm:h-36 rounded-3xl border-b-4 flex flex-col items-center justify-center text-white font-black shadow-md transition-all cursor-pointer select-none active:scale-95 ${
                    p1.feedback?.picked === 'right'
                      ? p1.feedback.correct
                        ? 'bg-emerald-500 border-emerald-700 ring-4 ring-emerald-300'
                        : 'bg-rose-500 border-rose-700 ring-4 ring-rose-300'
                      : 'bg-[#1A73F8] hover:bg-[#155FE0] border-[#155FE0]'
                  }`}
                >
                  <span className="text-[10px] sm:text-xs uppercase font-bold opacity-90 mb-0.5">Sağ {unitWord}</span>
                  <span className="text-3xl sm:text-5xl md:text-6xl tabular-nums">{fmt(p1.question.rightTen)}</span>
                </button>
              </div>

              <div className="w-full mt-1">
                {renderNumberLine(p1.question, false)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2 KİŞİLİK KAPIŞMA (DÜELLO) ALANI */}
      {playerMode === 2 && (
        <div className="relative z-20 flex-1 min-h-0 flex items-stretch gap-2.5 sm:gap-3.5 p-2 sm:p-3 overflow-y-auto">
          {/* 1. OYUNCU */}
          <div className="flex-1 flex flex-col justify-between bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_rgba(15,23,42,0.16)] overflow-hidden">
            <div className="bg-white border-b-2 border-[#93C5FD] px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-[#1A73F8] text-white font-black text-xs flex items-center justify-center">1</span>
                <span className="font-black text-xs sm:text-sm text-[#1D4ED8] truncate max-w-[100px]">{p1Name}</span>
              </div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: MAX_MISTAKES }).map((_, i) =>
                  i < MAX_MISTAKES - p1.mistakes ? (
                    <Heart key={i} size={16} className="text-rose-500 fill-rose-500" />
                  ) : (
                    <HeartCrack key={i} size={16} className="text-slate-300" />
                  )
                )}
              </div>
              <div className="px-2 py-0.5 rounded-lg bg-white border-2 border-[#1E293B] font-black text-xs text-[#1D4ED8]">
                {p1.score} P <span className="text-emerald-600 font-bold">({p1.correctCount}/{TARGET_CORRECT})</span>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-2.5 sm:p-4 gap-2 sm:gap-3">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-4 border-[#3B82F6] shadow-md flex flex-col items-center justify-center">
                <span className="text-[8px] font-black uppercase text-[#1D4ED8] bg-[#EFF6FF] px-1.5 rounded-full">Sayı</span>
                <span className="text-2xl sm:text-4xl font-black text-[#14213D] tabular-nums">{fmt(p1.question.target)}</span>
              </div>

              <div className="w-full flex items-center justify-center gap-2 sm:gap-3">
                <button
                  onClick={() => handleAnswerP1('left')}
                  disabled={p1.isLocked || p1.isEliminated || gameOver}
                  className={`flex-1 h-20 sm:h-24 rounded-2xl border-b-4 flex flex-col items-center justify-center text-white font-black shadow transition-all cursor-pointer active:scale-95 ${
                    p1.feedback?.picked === 'left'
                      ? p1.feedback.correct
                        ? 'bg-emerald-500 border-emerald-700'
                        : 'bg-rose-500 border-rose-700'
                      : 'bg-[#1A73F8] hover:bg-[#155FE0] border-[#155FE0]'
                  }`}
                >
                  <span className="text-[9px] uppercase opacity-90">Sol</span>
                  <span className="text-xl sm:text-3xl tabular-nums">{fmt(p1.question.leftTen)}</span>
                </button>

                <button
                  onClick={() => handleAnswerP1('right')}
                  disabled={p1.isLocked || p1.isEliminated || gameOver}
                  className={`flex-1 h-20 sm:h-24 rounded-2xl border-b-4 flex flex-col items-center justify-center text-white font-black shadow transition-all cursor-pointer active:scale-95 ${
                    p1.feedback?.picked === 'right'
                      ? p1.feedback.correct
                        ? 'bg-emerald-500 border-emerald-700'
                        : 'bg-rose-500 border-rose-700'
                      : 'bg-[#1A73F8] hover:bg-[#155FE0] border-[#155FE0]'
                  }`}
                >
                  <span className="text-[9px] uppercase opacity-90">Sağ</span>
                  <span className="text-xl sm:text-3xl tabular-nums">{fmt(p1.question.rightTen)}</span>
                </button>
              </div>

              <div className="w-full">
                {renderNumberLine(p1.question, true)}
              </div>
            </div>

            {p1.isEliminated && (
              <div className="mx-3 mb-2 py-1 px-2 rounded-lg bg-rose-50 border border-rose-300 text-center text-rose-700 text-xs font-bold">
                💔 3 Hata Yaptın! (Elendin)
              </div>
            )}
            {p1.isFinished && !p1.isEliminated && (
              <div className="mx-3 mb-2 py-1 px-2 rounded-lg bg-emerald-50 border border-emerald-300 text-center text-emerald-700 text-xs font-bold">
                ⭐ 7 Doğru Tamamlandı! Tebrikler!
              </div>
            )}
          </div>

          {/* 2. OYUNCU */}
          <div className="flex-1 flex flex-col justify-between bg-[#FFF8EE] border-[2.5px] border-[#F97316] rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_rgba(15,23,42,0.16)] overflow-hidden">
            <div className="bg-white border-b-2 border-[#FDBA74] px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-[#FF6B00] text-white font-black text-xs flex items-center justify-center">2</span>
                <span className="font-black text-xs sm:text-sm text-[#C2410C] truncate max-w-[100px]">{p2Name}</span>
              </div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: MAX_MISTAKES }).map((_, i) =>
                  i < MAX_MISTAKES - p2.mistakes ? (
                    <Heart key={i} size={16} className="text-rose-500 fill-rose-500" />
                  ) : (
                    <HeartCrack key={i} size={16} className="text-slate-300" />
                  )
                )}
              </div>
              <div className="px-2 py-0.5 rounded-lg bg-white border-2 border-[#1E293B] font-black text-xs text-[#C2410C]">
                {p2.score} P <span className="text-emerald-600 font-bold">({p2.correctCount}/{TARGET_CORRECT})</span>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-2.5 sm:p-4 gap-2 sm:gap-3">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-4 border-[#F97316] shadow-md flex flex-col items-center justify-center">
                <span className="text-[8px] font-black uppercase text-[#C2410C] bg-orange-50 px-1.5 rounded-full">Sayı</span>
                <span className="text-2xl sm:text-4xl font-black text-[#14213D] tabular-nums">{fmt(p2.question.target)}</span>
              </div>

              <div className="w-full flex items-center justify-center gap-2 sm:gap-3">
                <button
                  onClick={() => handleAnswerP2('left')}
                  disabled={p2.isLocked || p2.isEliminated || gameOver}
                  className={`flex-1 h-20 sm:h-24 rounded-2xl border-b-4 flex flex-col items-center justify-center text-white font-black shadow transition-all cursor-pointer active:scale-95 ${
                    p2.feedback?.picked === 'left'
                      ? p2.feedback.correct
                        ? 'bg-emerald-500 border-emerald-700'
                        : 'bg-rose-500 border-rose-700'
                      : 'bg-[#FF6B00] hover:bg-[#EA580C] border-[#C2410C]'
                  }`}
                >
                  <span className="text-[9px] uppercase opacity-90">Sol</span>
                  <span className="text-xl sm:text-3xl tabular-nums">{fmt(p2.question.leftTen)}</span>
                </button>

                <button
                  onClick={() => handleAnswerP2('right')}
                  disabled={p2.isLocked || p2.isEliminated || gameOver}
                  className={`flex-1 h-20 sm:h-24 rounded-2xl border-b-4 flex flex-col items-center justify-center text-white font-black shadow transition-all cursor-pointer active:scale-95 ${
                    p2.feedback?.picked === 'right'
                      ? p2.feedback.correct
                        ? 'bg-emerald-500 border-emerald-700'
                        : 'bg-rose-500 border-rose-700'
                      : 'bg-[#FF6B00] hover:bg-[#EA580C] border-[#C2410C]'
                  }`}
                >
                  <span className="text-[9px] uppercase opacity-90">Sağ</span>
                  <span className="text-xl sm:text-3xl tabular-nums">{fmt(p2.question.rightTen)}</span>
                </button>
              </div>

              <div className="w-full">
                {renderNumberLine(p2.question, true)}
              </div>
            </div>

            {p2.isEliminated && (
              <div className="mx-3 mb-2 py-1 px-2 rounded-lg bg-rose-50 border border-rose-300 text-center text-rose-700 text-xs font-bold">
                💔 3 Hata Yaptın! (Elendin)
              </div>
            )}
            {p2.isFinished && !p2.isEliminated && (
              <div className="mx-3 mb-2 py-1 px-2 rounded-lg bg-emerald-50 border border-emerald-300 text-center text-emerald-700 text-xs font-bold">
                ⭐ 7 Doğru Tamamlandı! Tebrikler!
              </div>
            )}
          </div>
        </div>
      )}

      {/* ALT: ÖĞRENCİ SEÇİM ÇUBUĞU */}
      {students && onOpenRosterModal && (
        <div className="relative w-full shrink-0 z-40 px-1 sm:px-2 pb-0.5 mt-auto">
          <StudentAvatarDock
            students={students}
            currentGrade={grade}
            playerCount={playerMode}
            selectedStudentIds={selectedStudentIds || []}
            onSelectStudentForPlayer={onSelectStudentForPlayer || (() => {})}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={playMp3}
          />
        </div>
      )}

      {/* SONUÇ PENCERESİ */}
      {gameOver && (
        <div className="absolute inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="relative w-full max-w-md bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 text-center text-[#14213D] shadow-2xl">
            <div className="w-14 h-14 mx-auto mb-2 rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-center shadow-sm">
              <Trophy size={30} className="text-amber-600" />
            </div>

            {playerMode === 2 ? (
              <>
                <h2 className="text-2xl font-black mb-1 text-[#1D4ED8]">
                  {duelWinner === 'p1'
                    ? `🏆 ${p1Name} Kazandı!`
                    : duelWinner === 'p2'
                    ? `🏆 ${p2Name} Kazandı!`
                    : '🤝 Berabere!'}
                </h2>
                <p className="text-xs text-slate-600 font-semibold mb-3">
                  {endReason === 'lives'
                    ? `💔 ${duelWinner === 'p1' ? p2Name : p1Name} 3 hata yaparak elendi!`
                    : endReason === 'done'
                    ? `⚡ ${duelWinner === 'p1' ? p1Name : p2Name} 7 doğru cevaba ilk ulaşarak kazandı!`
                    : '⏰ 100 Saniye Süre Doldu!'}
                </p>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className={`p-2.5 rounded-xl border-2 ${duelWinner === 'p1' ? 'bg-[#F3F8FF] border-[#3B82F6]' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="text-xs font-black text-[#1D4ED8] truncate">{p1Name}</div>
                    <div className="text-2xl font-black text-[#14213D] mt-0.5">{p1.score} P</div>
                    <div className="text-[11px] text-slate-600 font-semibold">{p1.correctCount} Doğru • {p1.mistakes} Hata</div>
                  </div>
                  <div className={`p-2.5 rounded-xl border-2 ${duelWinner === 'p2' ? 'bg-[#FFF8EE] border-[#F97316]' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="text-xs font-black text-[#C2410C] truncate">{p2Name}</div>
                    <div className="text-2xl font-black text-[#14213D] mt-0.5">{p2.score} P</div>
                    <div className="text-[11px] text-slate-600 font-semibold">{p2.correctCount} Doğru • {p2.mistakes} Hata</div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="inline-block px-3 py-0.5 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] font-bold text-xs uppercase mb-1.5">
                  {endReason === 'done' ? '7 Doğru Tamamlandı' : endReason === 'lives' ? '3 Hata Yapıldı' : '100 Saniye Doldu'}
                </div>
                <h2 className="text-2xl font-black mb-1 text-[#14213D]">
                  {endReason === 'lives'
                    ? '💔 Elendin!'
                    : endReason === 'time'
                    ? '⏰ Süre Bitti!'
                    : p1.correctCount >= TARGET_CORRECT
                    ? '🌟 Harika! 7 Doğru Tamam!'
                    : '👏 Çok İyi!'}
                </h2>
                <div className="bg-[#F3F8FF] border border-[#BFDBFE] rounded-2xl p-3 mb-4 flex items-center justify-around">
                  <div className="text-center">
                    <div className="text-[10px] text-emerald-700 font-bold uppercase">Doğru</div>
                    <div className="text-xl font-black text-emerald-600">{p1.correctCount} / {TARGET_CORRECT}</div>
                  </div>
                  <div className="w-px h-8 bg-[#BFDBFE]" />
                  <div className="text-center">
                    <div className="text-[10px] text-rose-700 font-bold uppercase">Hata</div>
                    <div className="text-xl font-black text-rose-600">{p1.mistakes} / {MAX_MISTAKES}</div>
                  </div>
                  <div className="w-px h-8 bg-[#BFDBFE]" />
                  <div className="text-center">
                    <div className="text-[10px] text-[#1D4ED8] font-bold uppercase">Puan</div>
                    <div className="text-xl font-black text-[#1D4ED8]">{p1.score}</div>
                  </div>
                </div>
              </>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={handleRestart}
                className="flex-1 py-2.5 px-4 bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black rounded-xl shadow flex items-center justify-center gap-1.5 cursor-pointer text-sm"
              >
                <RotateCcw size={16} />
                <span>Tekrar Oyna</span>
              </button>
              <button
                onClick={onClose}
                className="py-2.5 px-5 bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#14213D] font-bold rounded-xl border border-[#93C5FD] flex items-center justify-center gap-1.5 cursor-pointer text-sm"
              >
                <X size={16} />
                <span>Kapat</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

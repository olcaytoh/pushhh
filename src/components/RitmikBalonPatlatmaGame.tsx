import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Trophy,
  RotateCcw,
  X,
  Clock,
  Heart,
  HeartCrack,
  Home,
  User,
  Users,
  Eye,
  EyeOff,
  Star,
  ArrowRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';

export type RitmikStep = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface RitmikStepConfig {
  step: RitmikStep;
  title: string;
  shortTitle: string;
  buttonLabel: string;
  rangeText: string;
  subtitle: string;
  sequence: number[];
  colorTheme: string;
}

export const ALL_RITMIK_STEPS: RitmikStep[] = [2, 3, 4, 5, 6, 7, 8, 9, 10];

export const RITMIK_CONFIGS: Record<RitmikStep, RitmikStepConfig> = {
  2: {
    step: 2,
    title: "2'şer Ritmik Balon",
    shortTitle: "2'şer Sayma",
    buttonLabel: "2'şer",
    rangeText: "2 - 20",
    subtitle: "2'den 20'ye kadar sırayla balonları patlat!",
    sequence: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
    colorTheme: 'from-pink-500 to-rose-500',
  },
  3: {
    step: 3,
    title: "3'er Ritmik Balon",
    shortTitle: "3'er Sayma",
    buttonLabel: "3'er",
    rangeText: "3 - 30",
    subtitle: "3'ten 30'a kadar sırayla balonları patlat!",
    sequence: [3, 6, 9, 12, 15, 18, 21, 24, 27, 30],
    colorTheme: 'from-amber-500 to-orange-500',
  },
  4: {
    step: 4,
    title: "4'er Ritmik Balon",
    shortTitle: "4'er Sayma",
    buttonLabel: "4'er",
    rangeText: "4 - 40",
    subtitle: "4'ten 40'a kadar sırayla balonları patlat!",
    sequence: [4, 8, 12, 16, 20, 24, 28, 32, 36, 40],
    colorTheme: 'from-emerald-500 to-teal-500',
  },
  5: {
    step: 5,
    title: "5'er Ritmik Balon",
    shortTitle: "5'er Sayma",
    buttonLabel: "5'er",
    rangeText: "5 - 50",
    subtitle: "5'ten 50'ye kadar sırayla balonları patlat!",
    sequence: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50],
    colorTheme: 'from-sky-500 to-blue-500',
  },
  6: {
    step: 6,
    title: "6'şar Ritmik Balon",
    shortTitle: "6'şar Sayma",
    buttonLabel: "6'şar",
    rangeText: "6 - 60",
    subtitle: "6'dan 60'a kadar sırayla balonları patlat!",
    sequence: [6, 12, 18, 24, 30, 36, 42, 48, 54, 60],
    colorTheme: 'from-purple-500 to-pink-500',
  },
  7: {
    step: 7,
    title: "7'şer Ritmik Balon",
    shortTitle: "7'şer Sayma",
    buttonLabel: "7'şer",
    rangeText: "7 - 70",
    subtitle: "7'den 70'e kadar sırayla balonları patlat!",
    sequence: [7, 14, 21, 28, 35, 42, 49, 56, 63, 70],
    colorTheme: 'from-rose-500 to-red-500',
  },
  8: {
    step: 8,
    title: "8'er Ritmik Balon",
    shortTitle: "8'er Sayma",
    buttonLabel: "8'er",
    rangeText: "8 - 80",
    subtitle: "8'den 80'e kadar sırayla balonları patlat!",
    sequence: [8, 16, 24, 32, 40, 48, 56, 64, 72, 80],
    colorTheme: 'from-cyan-500 to-sky-500',
  },
  9: {
    step: 9,
    title: "9'ar Ritmik Balon",
    shortTitle: "9'ar Sayma",
    buttonLabel: "9'ar",
    rangeText: "9 - 90",
    subtitle: "9'dan 90'a kadar sırayla balonları patlat!",
    sequence: [9, 18, 27, 36, 45, 54, 63, 72, 81, 90],
    colorTheme: 'from-lime-500 to-emerald-500',
  },
  10: {
    step: 10,
    title: "10'ar Ritmik Balon",
    shortTitle: "10'ar Sayma",
    buttonLabel: "10'ar",
    rangeText: "10 - 100",
    subtitle: "10'dan 100'e kadar sırayla balonları patlat!",
    sequence: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    colorTheme: 'from-indigo-500 to-blue-500',
  },
};

export function formatRitmikButtonLabel(step: RitmikStep): string {
  return RITMIK_CONFIGS[step]?.buttonLabel ?? `${step}'er`;
}

// Canlı, yüksek kontrastlı balon renk stilleri
const BALLOON_COLOR_STYLES = [
  { gradient: 'from-rose-500 via-red-500 to-rose-700', border: 'border-rose-200', text: 'text-white', knot: 'bg-rose-700', shadow: 'shadow-rose-900/40' },
  { gradient: 'from-amber-400 via-orange-500 to-amber-600', border: 'border-amber-100', text: 'text-slate-950', knot: 'bg-orange-700', shadow: 'shadow-orange-900/40' },
  { gradient: 'from-emerald-400 via-teal-500 to-emerald-700', border: 'border-emerald-200', text: 'text-white', knot: 'bg-emerald-800', shadow: 'shadow-emerald-900/40' },
  { gradient: 'from-sky-400 via-blue-500 to-sky-700', border: 'border-sky-200', text: 'text-white', knot: 'bg-blue-800', shadow: 'shadow-blue-900/40' },
  { gradient: 'from-purple-500 via-fuchsia-600 to-purple-800', border: 'border-purple-200', text: 'text-white', knot: 'bg-purple-900', shadow: 'shadow-purple-900/40' },
  { gradient: 'from-pink-400 via-rose-500 to-pink-700', border: 'border-pink-200', text: 'text-white', knot: 'bg-rose-800', shadow: 'shadow-pink-900/40' },
  { gradient: 'from-cyan-400 via-teal-500 to-cyan-700', border: 'border-cyan-100', text: 'text-slate-950', knot: 'bg-teal-800', shadow: 'shadow-cyan-900/40' },
  { gradient: 'from-lime-400 via-emerald-500 to-lime-600', border: 'border-lime-100', text: 'text-slate-950', knot: 'bg-emerald-700', shadow: 'shadow-lime-900/40' },
  { gradient: 'from-indigo-500 via-purple-600 to-indigo-800', border: 'border-indigo-200', text: 'text-white', knot: 'bg-indigo-900', shadow: 'shadow-indigo-900/40' },
  { gradient: 'from-yellow-300 via-amber-400 to-yellow-600', border: 'border-yellow-100', text: 'text-slate-950', knot: 'bg-amber-700', shadow: 'shadow-yellow-900/40' },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// 10 Dairesel Slot Koordinatları: 1 Merkez (50,50), 3 İç Halka (r=21%), 6 Dış Halka (r=37%)
function generateBalloonSlots(rotationDeg: number = 0): { x: number; y: number }[] {
  const rot = (rotationDeg * Math.PI) / 180;
  const slots: { x: number; y: number }[] = [{ x: 50, y: 50 }];

  for (let k = 0; k < 3; k++) {
    const ang = ((k * 120 - 90) * Math.PI) / 180 + rot;
    slots.push({
      x: Math.round((50 + 21 * Math.cos(ang)) * 10) / 10,
      y: Math.round((50 + 21 * Math.sin(ang)) * 10) / 10,
    });
  }

  for (let k = 0; k < 6; k++) {
    const ang = ((k * 60 - 60) * Math.PI) / 180 + rot;
    slots.push({
      x: Math.round((50 + 37 * Math.cos(ang)) * 10) / 10,
      y: Math.round((50 + 37 * Math.sin(ang)) * 10) / 10,
    });
  }

  return slots;
}

function readSoloBestTime(step: RitmikStep): number | null {
  try {
    const raw = window.localStorage.getItem(`ritmik_balon_solo_best_${step}`);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeSoloBestTime(step: RitmikStep, seconds: number): void {
  try {
    window.localStorage.setItem(`ritmik_balon_solo_best_${step}`, String(seconds));
  } catch {
    // ignore storage errors
  }
}

function formatDurationTr(seconds: number): string {
  if (seconds >= 60) {
    return `${Math.floor(seconds / 60)} dk ${String(seconds % 60).padStart(2, '0')} sn`;
  }
  return `${seconds} sn`;
}

interface BalloonTile {
  id: string;
  value: number;
  x: number;
  y: number;
  colorStyle: typeof BALLOON_COLOR_STYLES[number];
}

interface PoppedAnim {
  id: string;
  x: number;
  y: number;
  value: number;
}

export interface RitmikBalonPatlatmaGameProps {
  initialStep?: RitmikStep;
  initialPlayerMode?: 1 | 2;
  gradeContext?: 1 | 2 | 3 | 4;
  onStepChange?: (step: RitmikStep) => void;
  onPlayerModeChange?: (mode: 1 | 2) => void;
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  students?: Student[];
  selectedStudentIds?: (string | null)[];
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

const ROUND_TIME_SECONDS = 100;
const MAX_MISTAKES = 3;

export const RitmikBalonPatlatmaGame: React.FC<RitmikBalonPatlatmaGameProps> = ({
  initialStep = 3,
  initialPlayerMode = 2,
  gradeContext = 2,
  onStepChange,
  onPlayerModeChange,
  onClose,
  onGoHome,
  playMp3,
  students,
  selectedStudentIds,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted,
}) => {
  const [currentStep, setCurrentStep] = useState<RitmikStep>(initialStep);
  const [playerMode, setPlayerMode] = useState<1 | 2>(initialPlayerMode);
  const [showTargetHint, setShowTargetHint] = useState<boolean>(true);

  useEffect(() => {
    setCurrentStep(initialStep);
  }, [initialStep]);

  useEffect(() => {
    setPlayerMode(initialPlayerMode);
  }, [initialPlayerMode]);

  const activeConfig = RITMIK_CONFIGS[currentStep] || RITMIK_CONFIGS[3];

  const p1Student = selectedStudentIds?.[0] ? students?.find(s => s.id === selectedStudentIds[0]) : null;
  const p2Student = selectedStudentIds?.[1] ? students?.find(s => s.id === selectedStudentIds[1]) : null;

  // Balon Listeleri
  const [p1Balloons, setP1Balloons] = useState<BalloonTile[]>([]);
  const [p2Balloons, setP2Balloons] = useState<BalloonTile[]>([]);

  // Patlatılan Sayılar
  const [p1Popped, setP1Popped] = useState<number[]>([]);
  const [p2Popped, setP2Popped] = useState<number[]>([]);

  // Hata Sayacı (0, 1, 2, 3 -> 3'te elenir)
  const [p1Mistakes, setP1Mistakes] = useState<number>(0);
  const [p2Mistakes, setP2Mistakes] = useState<number>(0);

  // Yanlış Tıklama Animasyonu için ID
  const [p1WrongId, setP1WrongId] = useState<string | null>(null);
  const [p2WrongId, setP2WrongId] = useState<string | null>(null);

  // Patlama Efekti Animasyonları
  const [p1PoppedAnims, setP1PoppedAnims] = useState<PoppedAnim[]>([]);
  const [p2PoppedAnims, setP2PoppedAnims] = useState<PoppedAnim[]>([]);

  // Tek Kişilik Seri & Kişisel Rekor
  const [soloCombo, setSoloCombo] = useState<number>(0);
  const [soloBestCombo, setSoloBestCombo] = useState<number>(0);
  const [bestTimeSeconds, setBestTimeSeconds] = useState<number | null>(() => readSoloBestTime(initialStep));
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [soloElapsedSeconds, setSoloElapsedSeconds] = useState<number | null>(null);
  const [soloOutcome, setSoloOutcome] = useState<'won' | 'burned' | 'time_up' | null>(null);

  // 100 Saniyelik Sayaç
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_TIME_SECONDS);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(true);
  const [finishTimeSeconds, setFinishTimeSeconds] = useState<number | null>(null);
  const roundStartTimeRef = useRef<number>(Date.now());

  // 2 Kişilik Sonuç Durumu
  const [winner, setWinner] = useState<'p1' | 'p2' | 'tie' | null>(null);
  const [winReason, setWinReason] = useState<'all_popped' | 'opponent_burned' | 'both_burned' | 'time_up' | null>(null);

  const isRoundOver = playerMode === 1 ? soloOutcome !== null : winner !== null;

  const triggerSound = useCallback((type: 'pop' | 'wrong' | 'win' | 'burn' | 'click') => {
    if (!playMp3) return;
    if (type === 'pop') playMp3('/op.mp3');
    else if (type === 'wrong') playMp3('/hata.mp3');
    else if (type === 'burn') playMp3('/buzzer.mp3');
    else if (type === 'win') playMp3('/kazandinn.mp3');
    else playMp3('/coin.mp3');
  }, [playMp3]);

  // Sıradaki hedefler
  const currentP1Target = activeConfig.sequence[p1Popped.length] ?? null;
  const currentP2Target = activeConfig.sequence[p2Popped.length] ?? null;
  const lastPoppedSolo = p1Popped.length > 0 ? p1Popped[p1Popped.length - 1] : 0;

  // Yeni Tur Kurulumu
  const setupRound = useCallback((stepToUse?: RitmikStep) => {
    const step = stepToUse || currentStep;
    const cfg = RITMIK_CONFIGS[step] || RITMIK_CONFIGS[3];
    const sequence = cfg.sequence;

    const shuffledColors = shuffleArray(BALLOON_COLOR_STYLES);

    // 1. Oyuncu / Tek Kişilik slotları
    const p1Slots = generateBalloonSlots(0);
    const p1ShuffledSeq = shuffleArray(sequence);
    const p1List: BalloonTile[] = p1ShuffledSeq.map((val, idx) => ({
      id: `p1_balloon_${val}_${idx}`,
      value: val,
      x: p1Slots[idx].x,
      y: p1Slots[idx].y,
      colorStyle: shuffledColors[idx % shuffledColors.length],
    }));

    // 2. Oyuncu slotları
    const p2Slots = generateBalloonSlots(40);
    const p2ShuffledSeq = shuffleArray(sequence);
    const p2List: BalloonTile[] = p2ShuffledSeq.map((val, idx) => ({
      id: `p2_balloon_${val}_${idx}`,
      value: val,
      x: p2Slots[idx].x,
      y: p2Slots[idx].y,
      colorStyle: shuffledColors[(idx + 3) % shuffledColors.length],
    }));

    setP1Balloons(p1List);
    setP2Balloons(p2List);

    setP1Popped([]);
    setP2Popped([]);
    setP1Mistakes(0);
    setP2Mistakes(0);
    setP1WrongId(null);
    setP2WrongId(null);
    setP1PoppedAnims([]);
    setP2PoppedAnims([]);

    setSoloCombo(0);
    setSoloBestCombo(0);
    setBestTimeSeconds(readSoloBestTime(step));
    setIsNewRecord(false);
    setSoloElapsedSeconds(null);
    setSoloOutcome(null);

    setTimeLeft(ROUND_TIME_SECONDS);
    roundStartTimeRef.current = Date.now();
    setFinishTimeSeconds(null);
    setIsTimerActive(true);
    setWinner(null);
    setWinReason(null);
  }, [currentStep]);

  const handleSelectStep = (step: RitmikStep) => {
    if (step === currentStep) return;
    setCurrentStep(step);
    onStepChange?.(step);
    setupRound(step);
    triggerSound('click');
  };

  const handleSwitchPlayerMode = (mode: 1 | 2) => {
    if (mode === playerMode) return;
    setPlayerMode(mode);
    onPlayerModeChange?.(mode);
    setupRound(currentStep);
    triggerSound('click');
  };

  const quickSteps: RitmikStep[] = currentStep >= 7
    ? (currentStep === 10 ? [6, 7, 8, 9, 10] : [6, 7, 8, 9])
    : (currentStep === 2 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6]);

  const nextStepIndex = ALL_RITMIK_STEPS.indexOf(currentStep);
  const nextRitmikStep: RitmikStep | null =
    nextStepIndex >= 0 && nextStepIndex < ALL_RITMIK_STEPS.length - 1
      ? ALL_RITMIK_STEPS[nextStepIndex + 1]
      : null;

  useEffect(() => {
    setupRound(currentStep);
  }, [currentStep, setupRound]);

  // Geri Sayım Sayacı (100 Saniye)
  useEffect(() => {
    if (!isTimerActive || isRoundOver) return;

    if (timeLeft <= 0) {
      setIsTimerActive(false);
      if (playerMode === 1) {
        setSoloOutcome('time_up');
        triggerSound('burn');
        onGameCompleted?.(null, 1);
      } else {
        if (p1Popped.length > p2Popped.length) {
          setWinner('p1');
          onGameCompleted?.(0, 2);
        } else if (p2Popped.length > p1Popped.length) {
          setWinner('p2');
          onGameCompleted?.(1, 2);
        } else {
          setWinner('tie');
        }
        setWinReason('time_up');
        triggerSound('win');
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isTimerActive, isRoundOver, playerMode, p1Popped.length, p2Popped.length, onGameCompleted, triggerSound]);

  // Balon Tıklama Mantığı (Tek Kişilik & 2 Kişilik)
  const handleBalloonClick = (player: 'p1' | 'p2', balloon: BalloonTile) => {
    if (isRoundOver || timeLeft <= 0) return;

    const isP1 = player === 'p1';
    const currentMistakes = isP1 ? p1Mistakes : p2Mistakes;
    const currentPopped = isP1 ? p1Popped : p2Popped;
    const currentTarget = activeConfig.sequence[currentPopped.length];

    if (currentMistakes >= MAX_MISTAKES) return;
    if (currentPopped.includes(balloon.value)) return;

    // DOĞRU BALON
    if (balloon.value === currentTarget) {
      triggerSound('pop');
      onQuestionAnswered?.(true, isP1 ? 0 : 1);

      const animItem: PoppedAnim = {
        id: `pop_${Date.now()}_${Math.random()}`,
        x: balloon.x,
        y: balloon.y,
        value: balloon.value,
      };
      if (isP1) {
        setP1PoppedAnims(prev => [...prev, animItem]);
        setTimeout(() => {
          setP1PoppedAnims(prev => prev.filter(a => a.id !== animItem.id));
        }, 700);
      } else {
        setP2PoppedAnims(prev => [...prev, animItem]);
        setTimeout(() => {
          setP2PoppedAnims(prev => prev.filter(a => a.id !== animItem.id));
        }, 700);
      }

      const nextPopped = [...currentPopped, balloon.value];
      if (isP1) {
        setP1Popped(nextPopped);
      } else {
        setP2Popped(nextPopped);
      }

      if (playerMode === 1) {
        const nextCombo = soloCombo + 1;
        setSoloCombo(nextCombo);
        setSoloBestCombo(prev => Math.max(prev, nextCombo));
      }

      // TÜM BALONLAR PATLATILDI
      if (nextPopped.length >= activeConfig.sequence.length) {
        const elapsed = Math.max(1, Math.floor((Date.now() - roundStartTimeRef.current) / 1000));
        setIsTimerActive(false);

        if (playerMode === 1) {
          setSoloElapsedSeconds(elapsed);
          if (currentMistakes === 0) {
            setFinishTimeSeconds(elapsed);
          }
          const prevBest = readSoloBestTime(currentStep);
          if (prevBest === null || elapsed < prevBest) {
            writeSoloBestTime(currentStep, elapsed);
            setBestTimeSeconds(elapsed);
            setIsNewRecord(true);
          }
          setSoloOutcome('won');
          triggerSound('win');
          onGameCompleted?.(0, 1);

          try {
            confetti({
              particleCount: 120,
              spread: 95,
              origin: { x: 0.5, y: 0.55 },
            });
          } catch {
            // ignore
          }
        } else {
          if (currentMistakes === 0) {
            setFinishTimeSeconds(elapsed);
          }
          setWinner(player);
          setWinReason('all_popped');
          triggerSound('win');
          onGameCompleted?.(isP1 ? 0 : 1, 2);

          try {
            confetti({
              particleCount: 120,
              spread: 90,
              origin: { x: isP1 ? 0.3 : 0.7, y: 0.5 },
            });
          } catch {
            // ignore
          }
        }
      }
    } else {
      // YANLIŞ BALON
      triggerSound('wrong');
      onQuestionAnswered?.(false, isP1 ? 0 : 1);

      if (isP1) {
        setP1WrongId(balloon.id);
        setTimeout(() => setP1WrongId(null), 450);
      } else {
        setP2WrongId(balloon.id);
        setTimeout(() => setP2WrongId(null), 450);
      }

      if (playerMode === 1) {
        setSoloCombo(0);
      }

      const nextMistakes = currentMistakes + 1;
      if (isP1) {
        setP1Mistakes(nextMistakes);
      } else {
        setP2Mistakes(nextMistakes);
      }

      // 3 HATA YAPAN YANAR
      if (nextMistakes >= MAX_MISTAKES) {
        triggerSound('burn');

        if (playerMode === 1) {
          setIsTimerActive(false);
          setSoloOutcome('burned');
          onGameCompleted?.(null, 1);
        } else {
          const otherPlayer = isP1 ? 'p2' : 'p1';
          const otherMistakes = isP1 ? p2Mistakes : p1Mistakes;

          if (otherMistakes >= MAX_MISTAKES) {
            setIsTimerActive(false);
            setWinner('tie');
            setWinReason('both_burned');
          } else {
            setIsTimerActive(false);
            setWinner(otherPlayer);
            setWinReason('opponent_burned');
            triggerSound('win');
            onGameCompleted?.(isP1 ? 1 : 0, 2);

            try {
              confetti({
                particleCount: 100,
                spread: 80,
                origin: { x: otherPlayer === 'p1' ? 0.3 : 0.7, y: 0.5 },
              });
            } catch {
              // ignore
            }
          }
        }
      }
    }
  };

  // Üstteki başlık çubuğunda App tarafından açılan yuva
  const [statusSlot, setStatusSlot] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const find = () => document.getElementById('ritmik-status-slot');
    const initial = find();
    if (initial) {
      setStatusSlot(initial);
      return;
    }
    let tries = 0;
    const t = window.setInterval(() => {
      tries += 1;
      const el = find();
      if (el) {
        setStatusSlot(el);
        window.clearInterval(t);
      } else if (tries >= 12) {
        window.clearInterval(t);
      }
    }, 300);
    return () => window.clearInterval(t);
  }, []);

  const renderStatusControls = () => (
    <>
      {/* 1 Kişilik / 2 Kişilik Mod Değiştirici */}
      <div
        className="flex items-center gap-0.5 p-0.5 rounded-xl bg-white/95 border border-[#93C5FD] shadow-xs shrink-0"
        role="group"
        aria-label="Oyuncu modu"
      >
        <button
          type="button"
          onClick={() => handleSwitchPlayerMode(1)}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            playerMode === 1
              ? 'bg-[#1A73F8] text-white shadow-xs'
              : 'text-[#14213D] hover:bg-[#DBEAFE]'
          }`}
          title="Tek Kişilik Mod"
        >
          <User size={12} />
          <span>1 Kişi</span>
        </button>
        <button
          type="button"
          onClick={() => handleSwitchPlayerMode(2)}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            playerMode === 2
              ? 'bg-[#FF6B00] text-white shadow-xs'
              : 'text-[#14213D] hover:bg-[#DBEAFE]'
          }`}
          title="2 Kişilik Düello Modu"
        >
          <Users size={12} />
          <span>2 Kişi</span>
        </button>
      </div>

      {/* 100 Saniye Süre */}
      <div
        className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-xl border font-black text-xs sm:text-sm tracking-wider shadow-xs transition-all tabular-nums shrink-0 ${
          timeLeft <= 15
            ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
            : 'bg-[#1E293B] border-[#1E293B] text-white'
        }`}
      >
        <Clock size={13} className={timeLeft <= 15 ? 'text-rose-100' : 'text-sky-300'} />
        <span>{timeLeft}s</span>
      </div>

      {/* Canlar: Tek Kişilikte 1 grup, 2 Kişilikte 1.O & 2.O */}
      {playerMode === 1 ? (
        <div
          className="flex items-center gap-0.5 sm:gap-1 px-2 py-1 rounded-xl bg-white/95 border border-rose-300 shadow-xs shrink-0"
          title="Kalan Can (3 hata yapan yanar)"
        >
          {[1, 2, 3].map(heartIdx => {
            const isLost = p1Mistakes >= heartIdx;
            return isLost ? (
              <HeartCrack key={heartIdx} size={14} className="text-rose-300 opacity-50" />
            ) : (
              <Heart key={heartIdx} size={14} className="text-rose-500 fill-rose-500" />
            );
          })}
        </div>
      ) : (
        <>
          <div
            className="flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1 rounded-xl bg-white/95 border border-[#3B82F6] shadow-xs shrink-0"
            title="1. Oyuncu Kalan Can (3 hata yapan yanar)"
          >
            <span className="text-[10px] sm:text-xs font-black text-[#1D4ED8] mr-0.5">1.O:</span>
            {[1, 2, 3].map(heartIdx => {
              const isLost = p1Mistakes >= heartIdx;
              return isLost ? (
                <HeartCrack key={heartIdx} size={14} className="text-slate-300 opacity-60" />
              ) : (
                <Heart key={heartIdx} size={14} className="text-rose-500 fill-rose-500" />
              );
            })}
          </div>

          <div
            className="flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1 rounded-xl bg-white/95 border border-[#F97316] shadow-xs shrink-0"
            title="2. Oyuncu Kalan Can (3 hata yapan yanar)"
          >
            <span className="text-[10px] sm:text-xs font-black text-[#C2410C] mr-0.5">2.O:</span>
            {[1, 2, 3].map(heartIdx => {
              const isLost = p2Mistakes >= heartIdx;
              return isLost ? (
                <HeartCrack key={heartIdx} size={14} className="text-slate-300 opacity-60" />
              ) : (
                <Heart key={heartIdx} size={14} className="text-[#FF6B00] fill-[#FF6B00]" />
              );
            })}
          </div>
        </>
      )}

      {/* Hızlı Ritmik Adım Geçiş Butonları */}
      <div
        className="flex items-center gap-1 bg-white/95 p-0.5 sm:p-1 rounded-xl border border-[#93C5FD] ml-0.5 sm:ml-1 shrink-0 shadow-xs"
        title="Ritmik sayma balon etkinliğini seç"
      >
        {quickSteps.map(step => {
          const isActive = currentStep === step;
          const label = formatRitmikButtonLabel(step);
          return (
            <button
              key={step}
              type="button"
              onClick={() => handleSelectStep(step)}
              className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ${
                isActive
                  ? 'bg-[#1A73F8] text-white shadow-xs'
                  : 'bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#14213D] border border-[#BFDBFE]'
              }`}
              title={`${label} Ritmik Balon (${step} - ${step * 10})`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Hızlı Butonlar: Yeniden, Ana Sayfa, Kapat */}
      <div className="flex items-center gap-1 ml-0.5 sm:ml-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            triggerSound('click');
            setupRound(currentStep);
          }}
          className="p-1.5 rounded-lg bg-[#FF6B00] hover:bg-[#EA580C] text-white font-black text-xs transition-all cursor-pointer active:scale-95 shadow-xs"
          title="Yeniden Başlat"
        >
          <RotateCcw size={13} />
        </button>

        {onGoHome && (
          <button
            type="button"
            onClick={() => {
              triggerSound('click');
              onGoHome();
            }}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#00B84B] hover:bg-[#16A34A] text-white font-black text-xs transition-all cursor-pointer active:scale-95 shadow-xs whitespace-nowrap shrink-0"
            title="Ana Sayfaya Dön"
          >
            <Home size={13} />
            <span className="hidden lg:inline text-[11px]">Ana Sayfa</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            triggerSound('click');
            onClose();
          }}
          className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black text-xs transition-all cursor-pointer active:scale-95 shadow-xs"
          title="Kapat"
        >
          <X size={13} />
        </button>
      </div>
    </>
  );

  const soloStars = p1Mistakes === 0 ? 3 : p1Mistakes === 1 ? 2 : 1;

  return (
    <div
      style={{ top: 'var(--app-header-height, 60px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col bg-sky-100 text-[#14213D] select-none overflow-hidden font-sans"
    >
      <ActivityBackground theme="doga" />

      {/* SÜRE + MOD + CANLAR: başlık çubuğundaki yuvaya veya fallback sağ üste */}
      {statusSlot
        ? createPortal(renderStatusControls(), statusSlot)
        : (
          <div className="absolute top-1.5 right-2 z-30 flex items-center gap-1 sm:gap-1.5 flex-wrap justify-end">
            {renderStatusControls()}
          </div>
        )}

      {/* ===================================================================== */}
      {/* TEK KİŞİLİK ARENA (TAM EKRAN MERKEZİ OYUN ALANI)                      */}
      {/* ===================================================================== */}
      {playerMode === 1 ? (
        <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center p-2 sm:p-3 relative overflow-hidden">
          <div className="flex-1 min-h-0 w-full max-w-5xl bg-[#F3F8FF]/95 border-[2.5px] border-[#3B82F6] rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_rgba(15,23,42,0.16)] flex flex-col items-center justify-between overflow-hidden">
          {/* Üst Bilgi Satırı: Sol Oyuncu/Başlık — Orta Hedef & İpucu — Sağ Skor/Rekor */}
          <div className="w-full px-3 sm:px-5 py-2 bg-white/95 border-b-2 border-[#93C5FD] flex flex-wrap items-center justify-between gap-2 z-20 shrink-0">
            {/* Sol: Oyuncu & Adım Bilgisi */}
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#14213D] min-w-0">
              <span className="font-black text-[#1D4ED8] truncate max-w-[160px] sm:max-w-[220px]">
                {p1Student ? p1Student.name : 'Tek Kişilik'}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-[#EA580C] font-black whitespace-nowrap">
                {activeConfig.shortTitle} ({activeConfig.rangeText})
              </span>
            </div>

            {/* Orta: Ana Hedef Göstergesi + İpucu Gizle/Göster */}
            <div className="flex items-center gap-2 sm:gap-3">
              {currentP1Target !== null && p1Mistakes < MAX_MISTAKES && (
                <div className="flex items-center gap-2 px-3.5 py-1 rounded-xl bg-[#1A73F8] text-white font-black shadow-sm border-2 border-[#1D4ED8]">
                  {showTargetHint ? (
                    <>
                      <span className="text-xs sm:text-sm tracking-tight">Sıradaki Sayı:</span>
                      <span className="text-lg sm:text-2xl leading-none tabular-nums">
                        {currentP1Target}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xs sm:text-sm tracking-tight tabular-nums">
                        {lastPoppedSolo === 0 ? `Başlangıç: +${currentStep}` : `${lastPoppedSolo} + ${currentStep} =`}
                      </span>
                      <span className="text-lg sm:text-2xl leading-none">?</span>
                    </>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  triggerSound('click');
                  setShowTargetHint(prev => !prev);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#14213D] text-xs font-bold border border-[#93C5FD] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title={showTargetHint ? 'Hedef sayıyı gizleyip zihinden say' : 'Hedef sayıyı tekrar göster'}
              >
                {showTargetHint ? <EyeOff size={14} className="text-[#FF6B00]" /> : <Eye size={14} className="text-[#00B84B]" />}
                <span>{showTargetHint ? 'İpucunu Gizle' : 'İpucunu Göster'}</span>
              </button>
            </div>

            {/* Sağ: Temiz Tabular Metrikler */}
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
              <span>
                Patlatılan: <strong className="text-[#14213D]">{p1Popped.length}/{activeConfig.sequence.length}</strong>
              </span>
              {soloCombo >= 2 && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-[#16A34A]">Seri: {soloCombo}x</span>
                </>
              )}
              {bestTimeSeconds !== null && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-[#EA580C]">En İyi: {formatDurationTr(bestTimeSeconds)}</span>
                </>
              )}
            </div>
          </div>

          {/* Ritmik İlerleme Şeridi (10 Adım) */}
          <div className="w-full max-w-2xl flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 px-2 z-20 shrink-0 overflow-x-auto no-scrollbar">
            {activeConfig.sequence.map((num, idx) => {
              const isPopped = p1Popped.includes(num);
              const isCurrent = currentP1Target === num;
              const displayValue = isPopped || showTargetHint ? num : isCurrent ? '?' : '·';
              return (
                <div
                  key={idx}
                  className={`min-w-[2.1rem] sm:min-w-[2.6rem] text-center px-2 py-1 rounded-lg font-black text-xs sm:text-sm tabular-nums transition-all ${
                    isPopped
                      ? 'bg-[#00B84B] text-white line-through opacity-85 scale-95'
                      : isCurrent
                      ? 'bg-[#FF6B00] text-white scale-110 ring-2 ring-[#FDBA74] shadow-md'
                      : 'bg-white text-[#14213D] border border-[#BFDBFE]'
                  }`}
                >
                  {displayValue}
                </div>
              );
            })}
          </div>

          {/* MERKEZ BÜYÜK BALON ARENASI */}
          <div className="relative flex-1 min-h-0 w-full flex items-center justify-center py-1">
            <div
              className={`relative w-[min(86vw,52vh)] sm:w-[min(74vw,54vh)] md:w-[min(62vw,56vh)] aspect-square bg-gradient-to-b from-sky-100 via-white to-blue-50 rounded-full border-[4px] sm:border-[5px] border-[#3B82F6] shadow-[0_12px_32px_rgba(15,23,42,0.16)] overflow-hidden transition-all duration-300 ${
                soloOutcome === 'won' ? 'ring-8 ring-emerald-400 scale-[1.02]' : ''
              } ${p1Mistakes >= MAX_MISTAKES ? 'grayscale opacity-65' : ''}`}
            >
              {/* Gökyüzü ışıltısı */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(255,255,255,0.9),transparent_70%)] pointer-events-none" />

              {/* 10 Büyük Balon */}
              {p1Balloons.map(b => {
                const isPopped = p1Popped.includes(b.value);
                const isWrong = p1WrongId === b.id;
                const isCurrent = currentP1Target === b.value;

                if (isPopped) {
                  return (
                    <div
                      key={b.id}
                      style={{
                        left: `${b.x}%`,
                        top: `${b.y}%`,
                        width: '18%',
                        height: '18%',
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="absolute flex items-center justify-center pointer-events-none"
                    >
                      <span className="text-2xl sm:text-3xl opacity-20">💥</span>
                    </div>
                  );
                }

                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleBalloonClick('p1', b)}
                    disabled={p1Mistakes >= MAX_MISTAKES || isRoundOver}
                    style={{
                      left: `${b.x}%`,
                      top: `${b.y}%`,
                      width: '19%',
                      height: '22%',
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`absolute flex flex-col items-center justify-center cursor-pointer transition-transform duration-150 select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 rounded-full ${
                      isWrong
                        ? 'animate-shake ring-4 ring-rose-500 scale-110'
                        : isCurrent && showTargetHint
                        ? 'hover:scale-110 active:scale-95 animate-float'
                        : 'hover:scale-105 active:scale-95'
                    }`}
                    aria-label={`${b.value} balonu`}
                  >
                    <div
                      className={`relative w-full h-[88%] rounded-[50%_50%_50%_50%_/_42%_42%_58%_58%] bg-gradient-to-br ${b.colorStyle.gradient} border-2 ${b.colorStyle.border} shadow-lg ${b.colorStyle.shadow} flex items-center justify-center overflow-hidden`}
                    >
                      <div className="absolute top-1.5 left-2 w-3.5 h-2 sm:w-5 sm:h-2.5 rounded-full bg-white/65 rotate-[-25deg] pointer-events-none" />
                      <span
                        className={`font-black text-2xl sm:text-3xl md:text-4xl lg:text-[42px] tabular-nums ${b.colorStyle.text} drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] z-10`}
                      >
                        {b.value}
                      </span>
                    </div>
                    <div className={`w-2.5 h-2 ${b.colorStyle.knot} rounded-xs -mt-0.5 shadow-sm`} />
                    <div className="w-0.5 h-3 sm:h-4 bg-slate-500/60 rounded-full" />
                  </button>
                );
              })}

              {/* Patlama Efektleri */}
              {p1PoppedAnims.map(a => (
                <div
                  key={a.id}
                  style={{
                    left: `${a.x}%`,
                    top: `${a.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute pointer-events-none z-30 flex flex-col items-center justify-center animate-ping"
                >
                  <span className="text-4xl">💥</span>
                  <span className="text-sm font-black text-emerald-700 bg-white/95 px-1.5 py-0.5 rounded shadow tabular-nums">
                    +{a.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Alt Tüm Ritmik Adımlar Seçici (2'şer - 10'ar) */}
          <div className="w-full px-3 py-2 bg-white/95 border-t-2 border-[#93C5FD] flex items-center justify-center gap-1 sm:gap-1.5 z-20 shrink-0 overflow-x-auto no-scrollbar">
            {ALL_RITMIK_STEPS.map(step => {
              const isActive = currentStep === step;
              const label = formatRitmikButtonLabel(step);
              return (
                <button
                  key={step}
                  type="button"
                  onClick={() => handleSelectStep(step)}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ${
                    isActive
                      ? 'bg-[#1A73F8] text-white shadow-sm'
                      : 'bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#14213D] border border-[#BFDBFE]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          </div>
        </div>
      ) : (
        /* =================================================================== */
        /* 2 KİŞİLİK DÜELLO ALANI (MAVİ VE TURUNCU ÇERÇEVELİ KARTLAR)          */
        /* =================================================================== */
        <div className="flex-1 min-h-0 w-full flex flex-row gap-2 sm:gap-3 p-2 sm:p-3 relative overflow-hidden">
          {/* SOL YARI: 1. OYUNCU (MAVİ KART) */}
          <div className="w-1/2 h-full bg-[#F3F8FF]/95 border-[2.5px] border-[#3B82F6] rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_rgba(15,23,42,0.16)] flex flex-col items-center justify-between overflow-hidden relative">
            <div className="w-full px-2.5 sm:px-4 py-1.5 sm:py-2 bg-white/95 border-b-2 border-[#93C5FD] flex items-center justify-between gap-1.5 z-20 shrink-0">
              <span className="font-black text-xs sm:text-sm tracking-wide text-[#1D4ED8] truncate">
                {p1Student ? `🔵 ${p1Student.name}` : '🔵 1. Oyuncu'}
              </span>

              {currentP1Target !== null && p1Mistakes < MAX_MISTAKES && (
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-xl bg-[#1A73F8] text-white font-black text-xs sm:text-sm shadow-xs tabular-nums">
                  <span>🎯 Hedef:</span>
                  <span className="text-sm sm:text-base font-black">{currentP1Target}</span>
                </div>
              )}
            </div>

            <div className="w-full max-w-md flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 px-2 z-20 shrink-0 overflow-x-auto no-scrollbar">
              {activeConfig.sequence.map((num, idx) => {
                const isPopped = p1Popped.includes(num);
                const isCurrent = currentP1Target === num;
                return (
                  <div
                    key={idx}
                    className={`px-1.5 sm:px-2 py-0.5 rounded-lg font-black text-[10px] sm:text-xs tabular-nums transition-all ${
                      isPopped
                        ? 'bg-[#00B84B] text-white line-through opacity-80 scale-90'
                        : isCurrent
                        ? 'bg-[#1A73F8] text-white scale-110 ring-2 ring-[#93C5FD] shadow-sm animate-pulse'
                        : 'bg-white text-[#14213D] border border-[#BFDBFE]'
                    }`}
                  >
                    {num}
                  </div>
                );
              })}
            </div>

            <div className="relative flex-1 w-full flex items-center justify-center my-auto px-2">
              <div
                className={`relative w-[92vw] max-w-[min(42vw,60vh)] aspect-square bg-gradient-to-b from-sky-100 via-white to-blue-50 rounded-full border-[4px] sm:border-[5px] border-[#3B82F6] shadow-[0_8px_24px_rgba(15,23,42,0.14)] overflow-hidden transition-all duration-300 ${
                  winner === 'p1' ? 'ring-8 ring-amber-400 scale-[1.02]' : ''
                } ${p1Mistakes >= MAX_MISTAKES ? 'grayscale opacity-60' : ''}`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.8),transparent_70%)] pointer-events-none" />

                {p1Balloons.map(b => {
                  const isPopped = p1Popped.includes(b.value);
                  const isWrong = p1WrongId === b.id;
                  const isCurrent = currentP1Target === b.value;

                  if (isPopped) {
                    return (
                      <div
                        key={b.id}
                        style={{
                          left: `${b.x}%`,
                          top: `${b.y}%`,
                          width: '18%',
                          height: '18%',
                          transform: 'translate(-50%, -50%)',
                        }}
                        className="absolute flex items-center justify-center pointer-events-none"
                      >
                        <span className="text-xl sm:text-2xl opacity-20 filter drop-shadow">💥</span>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleBalloonClick('p1', b)}
                      disabled={p1Mistakes >= MAX_MISTAKES || winner !== null}
                      style={{
                        left: `${b.x}%`,
                        top: `${b.y}%`,
                        width: '18%',
                        height: '21%',
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`absolute flex flex-col items-center justify-center cursor-pointer transition-transform duration-150 select-none ${
                        isWrong
                          ? 'animate-shake ring-4 ring-rose-500 scale-110'
                          : isCurrent
                          ? 'hover:scale-115 active:scale-95 animate-float'
                          : 'hover:scale-105 active:scale-95'
                      }`}
                    >
                      <div className={`relative w-full h-[88%] rounded-[50%_50%_50%_50%_/_42%_42%_58%_58%] bg-gradient-to-br ${b.colorStyle.gradient} border-2 ${b.colorStyle.border} shadow-lg ${b.colorStyle.shadow} flex items-center justify-center overflow-hidden`}>
                        <div className="absolute top-1 left-1.5 w-3 h-2 sm:w-4 sm:h-2.5 rounded-full bg-white/70 filter blur-[0.4px] rotate-[-25deg] pointer-events-none" />
                        <span className={`font-black text-xl sm:text-2xl md:text-3xl lg:text-4xl tabular-nums ${b.colorStyle.text} drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] z-10`}>
                          {b.value}
                        </span>
                      </div>
                      <div className={`w-2 sm:w-2.5 h-1.5 sm:h-2 ${b.colorStyle.knot} rounded-xs -mt-0.5 shadow-sm`} />
                      <div className="w-0.5 h-2.5 sm:h-3.5 bg-slate-500/60 rounded-full" />
                    </button>
                  );
                })}

                {p1PoppedAnims.map(a => (
                  <div
                    key={a.id}
                    style={{
                      left: `${a.x}%`,
                      top: `${a.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute pointer-events-none z-30 flex flex-col items-center justify-center animate-ping"
                  >
                    <span className="text-3xl sm:text-4xl">💥</span>
                    <span className="text-xs sm:text-sm font-black text-emerald-600 bg-white/90 px-1 rounded shadow tabular-nums">
                      +{a.value}
                    </span>
                  </div>
                ))}

                {p1Mistakes >= MAX_MISTAKES && (
                  <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center p-4 z-40 text-center animate-fadeIn">
                    <div className="w-14 h-14 rounded-full bg-rose-600 flex items-center justify-center text-3xl mb-2 shadow-lg border-2 border-white animate-bounce">
                      💥
                    </div>
                    <h4 className="font-black text-base sm:text-xl text-white">YANDIN!</h4>
                    <p className="text-xs sm:text-sm text-rose-300 font-bold mt-1">3 Hata Yaptın</p>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full flex items-center justify-between text-xs font-bold text-[#1D4ED8] bg-white/90 border-t border-[#BFDBFE] z-20 shrink-0 px-3 py-1.5 tabular-nums">
              <span>Patlatılan: {p1Popped.length} / {activeConfig.sequence.length}</span>
              <span>Kalan Hata Hakkı: {Math.max(0, MAX_MISTAKES - p1Mistakes)}</span>
            </div>
          </div>

          {/* SAĞ YARI: 2. OYUNCU (TURUNCU KART) */}
          <div className="w-1/2 h-full bg-[#FFF8EE]/95 border-[2.5px] border-[#F97316] rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_rgba(15,23,42,0.16)] flex flex-col items-center justify-between overflow-hidden relative">
            <div className="w-full px-2.5 sm:px-4 py-1.5 sm:py-2 bg-white/95 border-b-2 border-[#FDBA74] flex items-center justify-between gap-1.5 z-20 shrink-0">
              <span className="font-black text-xs sm:text-sm tracking-wide text-[#C2410C] truncate">
                {p2Student ? `🟠 ${p2Student.name}` : '🟠 2. Oyuncu'}
              </span>

              {currentP2Target !== null && p2Mistakes < MAX_MISTAKES && (
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-xl bg-[#FF6B00] text-white font-black text-xs sm:text-sm shadow-xs tabular-nums">
                  <span>🎯 Hedef:</span>
                  <span className="text-sm sm:text-base font-black">{currentP2Target}</span>
                </div>
              )}
            </div>

            <div className="w-full max-w-md flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 px-2 z-20 shrink-0 overflow-x-auto no-scrollbar">
              {activeConfig.sequence.map((num, idx) => {
                const isPopped = p2Popped.includes(num);
                const isCurrent = currentP2Target === num;
                return (
                  <div
                    key={idx}
                    className={`px-1.5 sm:px-2 py-0.5 rounded-lg font-black text-[10px] sm:text-xs tabular-nums transition-all ${
                      isPopped
                        ? 'bg-[#00B84B] text-white line-through opacity-80 scale-90'
                        : isCurrent
                        ? 'bg-[#FF6B00] text-white scale-110 ring-2 ring-[#FDBA74] shadow-sm animate-pulse'
                        : 'bg-white text-[#14213D] border border-[#FED7AA]'
                    }`}
                  >
                    {num}
                  </div>
                );
              })}
            </div>

            <div className="relative flex-1 w-full flex items-center justify-center my-auto px-2">
              <div
                className={`relative w-[92vw] max-w-[min(42vw,60vh)] aspect-square bg-gradient-to-b from-amber-50 via-white to-orange-50 rounded-full border-[4px] sm:border-[5px] border-[#F97316] shadow-[0_8px_24px_rgba(15,23,42,0.14)] overflow-hidden transition-all duration-300 ${
                  winner === 'p2' ? 'ring-8 ring-amber-400 scale-[1.02]' : ''
                } ${p2Mistakes >= MAX_MISTAKES ? 'grayscale opacity-60' : ''}`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.8),transparent_70%)] pointer-events-none" />

                {p2Balloons.map(b => {
                  const isPopped = p2Popped.includes(b.value);
                  const isWrong = p2WrongId === b.id;
                  const isCurrent = currentP2Target === b.value;

                  if (isPopped) {
                    return (
                      <div
                        key={b.id}
                        style={{
                          left: `${b.x}%`,
                          top: `${b.y}%`,
                          width: '18%',
                          height: '18%',
                          transform: 'translate(-50%, -50%)',
                        }}
                        className="absolute flex items-center justify-center pointer-events-none"
                      >
                        <span className="text-xl sm:text-2xl opacity-20 filter drop-shadow">💥</span>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleBalloonClick('p2', b)}
                      disabled={p2Mistakes >= MAX_MISTAKES || winner !== null}
                      style={{
                        left: `${b.x}%`,
                        top: `${b.y}%`,
                        width: '18%',
                        height: '21%',
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`absolute flex flex-col items-center justify-center cursor-pointer transition-transform duration-150 select-none ${
                        isWrong
                          ? 'animate-shake ring-4 ring-rose-500 scale-110'
                          : isCurrent
                          ? 'hover:scale-115 active:scale-95 animate-float'
                          : 'hover:scale-105 active:scale-95'
                      }`}
                    >
                      <div className={`relative w-full h-[88%] rounded-[50%_50%_50%_50%_/_42%_42%_58%_58%] bg-gradient-to-br ${b.colorStyle.gradient} border-2 ${b.colorStyle.border} shadow-lg ${b.colorStyle.shadow} flex items-center justify-center overflow-hidden`}>
                        <div className="absolute top-1 left-1.5 w-3 h-2 sm:w-4 sm:h-2.5 rounded-full bg-white/70 filter blur-[0.4px] rotate-[-25deg] pointer-events-none" />
                        <span className={`font-black text-xl sm:text-2xl md:text-3xl lg:text-4xl tabular-nums ${b.colorStyle.text} drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] z-10`}>
                          {b.value}
                        </span>
                      </div>
                      <div className={`w-2 sm:w-2.5 h-1.5 sm:h-2 ${b.colorStyle.knot} rounded-xs -mt-0.5 shadow-sm`} />
                      <div className="w-0.5 h-2.5 sm:h-3.5 bg-slate-500/60 rounded-full" />
                    </button>
                  );
                })}

                {p2PoppedAnims.map(a => (
                  <div
                    key={a.id}
                    style={{
                      left: `${a.x}%`,
                      top: `${a.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute pointer-events-none z-30 flex flex-col items-center justify-center animate-ping"
                  >
                    <span className="text-3xl sm:text-4xl">💥</span>
                    <span className="text-xs sm:text-sm font-black text-emerald-600 bg-white/90 px-1 rounded shadow tabular-nums">
                      +{a.value}
                    </span>
                  </div>
                ))}

                {p2Mistakes >= MAX_MISTAKES && (
                  <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center p-4 z-40 text-center animate-fadeIn">
                    <div className="w-14 h-14 rounded-full bg-rose-600 flex items-center justify-center text-3xl mb-2 shadow-lg border-2 border-white animate-bounce">
                      💥
                    </div>
                    <h4 className="font-black text-base sm:text-xl text-white">YANDIN!</h4>
                    <p className="text-xs sm:text-sm text-rose-300 font-bold mt-1">3 Hata Yaptın</p>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full flex items-center justify-between text-xs font-bold text-[#C2410C] bg-white/90 border-t border-[#FED7AA] z-20 shrink-0 px-3 py-1.5 tabular-nums">
              <span>Patlatılan: {p2Popped.length} / {activeConfig.sequence.length}</span>
              <span>Kalan Hata Hakkı: {Math.max(0, MAX_MISTAKES - p2Mistakes)}</span>
            </div>
          </div>
        </div>
      )}

      {/* ALT DOCK: AKILLI TAHTA ÖĞRENCİ SEÇİCİ */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-40 px-1 sm:px-2 pb-0.5 mt-auto">
          <StudentAvatarDock
            students={students}
            currentGrade={gradeContext}
            playerCount={playerMode}
            selectedStudentIds={selectedStudentIds || []}
            onSelectStudentForPlayer={onSelectStudentForPlayer || (() => {})}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={playMp3}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* TEK KİŞİLİK OYUN SONU MODALI                                          */}
      {/* ===================================================================== */}
      {playerMode === 1 && soloOutcome && (
        <div className="absolute inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`relative w-full max-w-md bg-white border-[2.5px] rounded-3xl p-6 text-center text-[#14213D] shadow-[0_18px_48px_rgba(15,23,42,0.28)] animate-scale-up ${
              soloOutcome === 'won' ? 'border-[#16A34A]' : 'border-rose-400'
            }`}
          >
            {soloOutcome === 'won' ? (
              <>
                <div className="w-20 h-20 mx-auto mb-3 rounded-2xl bg-[#00B84B] flex items-center justify-center shadow-md border-2 border-emerald-200">
                  <Trophy size={42} className="text-white" />
                </div>

                {/* Yıldız Değerlendirmesi */}
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  {[1, 2, 3].map(starIdx => (
                    <Star
                      key={starIdx}
                      size={26}
                      className={
                        starIdx <= soloStars
                          ? 'text-amber-400 fill-amber-400 drop-shadow'
                          : 'text-slate-300'
                      }
                    />
                  ))}
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-[#16A34A] tracking-wide">
                  {p1Student ? `Harikasın, ${p1Student.name}!` : 'Tebrikler!'}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 font-semibold">
                  {activeConfig.shortTitle} ({activeConfig.rangeText}) balonlarının tamamını sırayla patlattın.
                </p>

                {isNewRecord && soloElapsedSeconds !== null && (
                  <p className="text-xs sm:text-sm font-black text-[#EA580C] mt-2">
                    Yeni Kişisel Rekor: {formatDurationTr(soloElapsedSeconds)}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2 my-5 p-3 rounded-2xl bg-[#F3F8FF] border border-[#BFDBFE] text-center tabular-nums">
                  <div>
                    <div className="text-[11px] font-bold text-slate-500">Süre</div>
                    <div className="text-lg font-black text-[#14213D] mt-0.5">
                      {soloElapsedSeconds !== null ? formatDurationTr(soloElapsedSeconds) : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-500">Hata</div>
                    <div className="text-lg font-black text-[#14213D] mt-0.5">{p1Mistakes}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-500">En İyi Seri</div>
                    <div className="text-lg font-black text-[#16A34A] mt-0.5">{soloBestCombo}x</div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="w-18 h-18 mx-auto mb-3 rounded-2xl bg-rose-600 flex items-center justify-center text-3xl shadow-md border-2 border-rose-200">
                  {soloOutcome === 'burned' ? '💥' : '⏱️'}
                </div>
                <h3 className="text-2xl font-black text-rose-600 tracking-wide">
                  {soloOutcome === 'burned' ? '3 Hata Hakkın Doldu' : 'Süre Doldu!'}
                </h3>
                <p className="text-sm text-slate-600 mt-2 font-semibold">
                  {activeConfig.shortTitle} oyununda <strong className="text-[#14213D] tabular-nums">{p1Popped.length} / {activeConfig.sequence.length}</strong> balon patlattın.
                  {currentP1Target !== null && (
                    <> Sıradaki sayı <strong className="text-[#1D4ED8] tabular-nums">{currentP1Target}</strong> idi.</>
                  )}
                </p>
                <div className="my-5" />
              </>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerSound('click');
                  setupRound(currentStep);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm tracking-wide shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <RotateCcw size={16} />
                <span>Tekrar Oyna</span>
              </button>

              {soloOutcome === 'won' && nextRitmikStep !== null && (
                <button
                  type="button"
                  onClick={() => handleSelectStep(nextRitmikStep)}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#00B84B] hover:bg-[#16A34A] text-white font-black text-sm tracking-wide shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>{formatRitmikButtonLabel(nextRitmikStep)} Saymaya Geç</span>
                  <ArrowRight size={16} />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  triggerSound('click');
                  onClose();
                }}
                className="py-3 px-4 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#14213D] font-bold text-sm border border-[#93C5FD] shadow-xs cursor-pointer transition-all active:scale-95 whitespace-nowrap"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2 KİŞİLİK ZAFER / OYUN SONU MODALI                                    */}
      {/* ===================================================================== */}
      {playerMode === 2 && winner && (
        <div className="absolute inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-6 text-center text-[#14213D] shadow-[0_18px_48px_rgba(15,23,42,0.28)] animate-scale-up">
            <div className="w-20 h-20 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-md border-2 border-amber-200 animate-bounce">
              <Trophy size={44} className="text-white" />
            </div>

            {winner === 'tie' ? (
              <>
                <h3 className="text-2xl font-black text-[#1D4ED8] tracking-wide uppercase">
                  Dostluk Kazandı! (Berabere)
                </h3>
                <p className="text-sm text-slate-600 mt-2 font-semibold">
                  {winReason === 'both_burned'
                    ? 'İki yarışmacı da 3 hata yaptı!'
                    : 'Süre bittiğinde iki oyuncunun da patlattığı balon sayısı eşitti!'}
                </p>
              </>
            ) : (
              <>
                <h3 className="text-2xl sm:text-3xl font-black text-[#1D4ED8] tracking-wide uppercase">
                  Tebrikler! Kazanan:
                </h3>
                <div className="mt-2 py-2 px-4 rounded-2xl bg-[#F3F8FF] border-2 border-[#3B82F6] inline-block">
                  <span className="text-xl sm:text-2xl font-black text-[#14213D]">
                    {winner === 'p1'
                      ? p1Student ? `🔵 ${p1Student.name}` : '1. OYUNCU'
                      : p2Student ? `🟠 ${p2Student.name}` : '2. OYUNCU'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-3 font-semibold">
                  {winReason === 'all_popped'
                    ? 'Tüm balonları sırasıyla ilk bitirerek şampiyon oldu! 🎈🏆'
                    : winReason === 'opponent_burned'
                    ? 'Rakip 3 hata yaparak elendi, şampiyon belli oldu! 🎯'
                    : '100 saniye sonunda en çok balon patlatan oyuncu oldu! ⏱️'}
                </p>
                {winReason === 'all_popped' &&
                  (winner === 'p1' ? p1Mistakes : p2Mistakes) === 0 &&
                  finishTimeSeconds !== null && (
                    <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#16A34A] bg-[#F2FDF6] px-4 py-2 text-[#15803D] font-bold tabular-nums">
                      <Clock size={16} />
                      <span>
                        Hatasız bitirme süresi:{' '}
                        <strong>{formatDurationTr(finishTimeSeconds)}</strong>
                      </span>
                    </div>
                  )}
              </>
            )}

            <div className="grid grid-cols-2 gap-3 my-5 p-3 rounded-2xl bg-[#F3F8FF] border border-[#BFDBFE] text-center tabular-nums">
              <div className="p-2 rounded-xl bg-white border-2 border-[#3B82F6]">
                <div className="text-[11px] font-bold text-[#1D4ED8]">1. Oyuncu</div>
                <div className="text-xl font-black text-[#14213D] mt-0.5">{p1Popped.length} / 10</div>
                <div className="text-[10px] text-rose-600 font-bold mt-0.5">{p1Mistakes} Hata</div>
              </div>
              <div className="p-2 rounded-xl bg-[#FFF8EE] border-2 border-[#F97316]">
                <div className="text-[11px] font-bold text-[#C2410C]">2. Oyuncu</div>
                <div className="text-xl font-black text-[#14213D] mt-0.5">{p2Popped.length} / 10</div>
                <div className="text-[10px] text-rose-600 font-bold mt-0.5">{p2Mistakes} Hata</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  triggerSound('click');
                  setupRound();
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm tracking-wider uppercase shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <RotateCcw size={16} />
                <span>Tekrar Oyna</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerSound('click');
                  onClose();
                }}
                className="py-3 px-5 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#14213D] font-bold text-sm tracking-wider uppercase border border-[#93C5FD] shadow-xs cursor-pointer transition-all active:scale-95"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useRef, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Home,
  RotateCcw,
  Lightbulb,
  Trophy,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  User,
  Users,
} from 'lucide-react';
import { ActivityBackground } from '../ActivityBackground';
import { StudentAvatarDock } from '../StudentAvatarDock';
import { useAppLanguage } from '../../utils/appLanguage';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type SlotId = 'newTens' | 'newOnesTens' | 'newOnesOnes' | 'resultOnes' | 'resultTens';

interface Problem {
  t1: number;
  o1: number;
  t2: number;
  o2: number;
  a: number;
  b: number;
  diff: number;
  borrowedOnes: number;
  expected: Record<SlotId, number>;
}

interface PlayerState {
  questionIndex: number;
  recentDiffs: number[];
  problem: Problem;
  slots: Record<SlotId, number | null>;
  score: number;
  correctFirstTryCount: number;
  hadErrorThisQuestion: boolean;
  questionSolved: boolean;
  finished: boolean;
  feedback: { text: string; tone: 'neutral' | 'ok' | 'err' } | null;
  shakingSlot: SlotId | null;
  hoveredSlot: SlotId | null;
  selectedDigit: number | null;
  selectedSlot: SlotId | null;
}

interface DragEntry {
  pointerId: number;
  playerIdx: number;
  digit: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

const TOTAL_QUESTIONS = 10;

const DIGIT_STYLES: { bg: string; border: string; shadow: string; text: string }[] = [
  { bg: 'from-[#38BDF8] via-[#0EA5E9] to-[#0284C7]', border: '#7DD3FC', shadow: '#0369A1', text: '#FFFFFF' }, // 0
  { bg: 'from-[#FF4D8D] via-[#EC1C6A] to-[#C81256]', border: '#FFA3C4', shadow: '#8C0B3B', text: '#FFFFFF' }, // 1
  { bg: 'from-[#FF7A45] via-[#F9572B] to-[#D93D16]', border: '#FFB899', shadow: '#9A250A', text: '#FFFFFF' }, // 2
  { bg: 'from-[#A855F7] via-[#9333EA] to-[#7E22CE]', border: '#D8B4FE', shadow: '#581C87', text: '#FFFFFF' }, // 3
  { bg: 'from-[#34D399] via-[#10B981] to-[#059669]', border: '#A7F3D0', shadow: '#047857', text: '#FFFFFF' }, // 4
  { bg: 'from-[#FB7185] via-[#F43F5E] to-[#E11D48]', border: '#FECDD3', shadow: '#9F1239', text: '#FFFFFF' }, // 5
  { bg: 'from-[#2DD4BF] via-[#14B8A6] to-[#0D9488]', border: '#99F6E4', shadow: '#115E59', text: '#FFFFFF' }, // 6
  { bg: 'from-[#818CF8] via-[#6366F1] to-[#4F46E5]', border: '#C7D2FE', shadow: '#3730A3', text: '#FFFFFF' }, // 7
  { bg: 'from-[#FBBF24] via-[#F59E0B] to-[#D97706]', border: '#FDE68A', shadow: '#92400E', text: '#FFFFFF' }, // 8
  { bg: 'from-[#EC4899] via-[#DB2777] to-[#BE185D]', border: '#F9A8D4', shadow: '#831843', text: '#FFFFFF' }, // 9
];

const EMPTY_SLOTS: Record<SlotId, number | null> = {
  newTens: null,
  newOnesTens: null,
  newOnesOnes: null,
  resultOnes: null,
  resultTens: null,
};

const ALL_SLOT_IDS: SlotId[] = ['newTens', 'newOnesTens', 'newOnesOnes', 'resultOnes', 'resultTens'];

function buildProblem(t1: number, o1: number, t2: number, o2: number): Problem {
  const a = t1 * 10 + o1;
  const b = t2 * 10 + o2;
  const diff = a - b;
  const borrowedOnes = 10 + o1;
  const newTensVal = t1 - 1;
  return {
    t1,
    o1,
    t2,
    o2,
    a,
    b,
    diff,
    borrowedOnes,
    expected: {
      newTens: newTensVal,
      newOnesTens: 1,
      newOnesOnes: o1,
      resultOnes: borrowedOnes - o2,
      resultTens: newTensVal - t2,
    },
  };
}

function generateBorrowingProblem(
  recentDiffs: number[],
  firstPreset?: [number, number, number, number]
): Problem {
  if (firstPreset) {
    return buildProblem(firstPreset[0], firstPreset[1], firstPreset[2], firstPreset[3]);
  }
  for (let attempt = 0; attempt < 150; attempt++) {
    const o1 = Math.floor(Math.random() * 8); // 0..7
    const o2 = o1 + 1 + Math.floor(Math.random() * (9 - o1)); // o1+1..9 -> kesinlikle onluk bozma!
    const t1 = 3 + Math.floor(Math.random() * 7); // 3..9 -> eksilen <= 97
    const maxT2 = t1 - 2; // sonuç en az 11 olsun
    if (maxT2 < 1) continue;
    const t2 = 1 + Math.floor(Math.random() * maxT2); // 1..t1-2
    const p = buildProblem(t1, o1, t2, o2);
    if (p.a <= 99 && p.diff >= 11 && !recentDiffs.includes(p.diff)) {
      return p;
    }
  }
  return buildProblem(5, 3, 2, 8);
}

function createInitialPlayerState(playerIdx: number): PlayerState {
  // 1. Oyuncu: 52 - 27 = 25; 2. Oyuncu: 64 - 38 = 26
  const preset: [number, number, number, number] = playerIdx === 0 ? [5, 2, 2, 7] : [6, 4, 3, 8];
  const problem = generateBorrowingProblem([], preset);
  return {
    questionIndex: 0,
    recentDiffs: [problem.diff],
    problem,
    slots: { ...EMPTY_SLOTS },
    score: 0,
    correctFirstTryCount: 0,
    hadErrorThisQuestion: false,
    questionSolved: false,
    finished: false,
    feedback: null,
    shakingSlot: null,
    hoveredSlot: null,
    selectedDigit: null,
    selectedSlot: null,
  };
}

// Tam boyutlu, boşluksuz 600 x 418 koordinat sistemi — 1P ve 2P'de tam sığar!
const BOARD_W = 600;
const BOARD_H = 418;
const pctX = (x: number) => `${(x / BOARD_W) * 100}%`;
const pctY = (y: number) => `${(y / BOARD_H) * 100}%`;

const SLOT_COORDS: Record<SlotId, { x: number; y: number; w: number; h: number; isBadge?: boolean }> = {
  newTens: { x: 102, y: 48, w: 68, h: 64, isBadge: true },
  newOnesTens: { x: 200, y: 48, w: 56, h: 64 },
  newOnesOnes: { x: 262, y: 48, w: 56, h: 64 },
  resultTens: { x: 96, y: 329, w: 80, h: 80 },
  resultOnes: { x: 196, y: 329, w: 80, h: 80 },
};

/** 3D renkli gölgeli rakam bloğu */
const DigitTile3D: React.FC<{
  digit: number;
  sizeClass?: string;
  textClass?: string;
  radiusClass?: string;
  extrudePx?: number;
  isSelected?: boolean;
  isDragging?: boolean;
  onPointerDown?: (e: React.PointerEvent) => void;
  ariaLabel?: string;
  className?: string;
}> = ({
  digit,
  sizeClass = 'w-11 h-11 sm:w-12 sm:h-12',
  textClass = 'text-xl sm:text-2xl',
  radiusClass = 'rounded-2xl',
  extrudePx = 5,
  isSelected = false,
  isDragging = false,
  onPointerDown,
  ariaLabel,
  className = '',
}) => {
  const st = DIGIT_STYLES[digit] || DIGIT_STYLES[0];
  return (
    <button
      type="button"
      onPointerDown={onPointerDown}
      aria-label={ariaLabel ?? String(digit)}
      className={`relative select-none touch-none flex items-center justify-center font-black bg-gradient-to-b ${st.bg} ${radiusClass} ${sizeClass} ${textClass} transition-transform duration-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
        isSelected ? 'scale-110 -translate-y-1 ring-4 ring-amber-300' : 'hover:-translate-y-0.5 active:translate-y-0.5'
      } ${isDragging ? 'opacity-35 scale-95' : 'opacity-100'} ${className}`}
      style={{
        color: st.text,
        border: `2.5px solid ${st.border}`,
        boxShadow: `inset 0 3px 2px rgba(255,255,255,0.48), inset 0 -2px 3px rgba(0,0,0,0.16), 0 ${extrudePx}px 0 ${st.shadow}, 0 ${extrudePx + 4}px 8px rgba(15,23,42,0.22)`,
        textShadow: '0 2px 3px rgba(0,0,0,0.28)',
      }}
    >
      <span
        className="pointer-events-none absolute top-[9%] left-[14%] right-[14%] h-[24%] rounded-full bg-white/35"
        aria-hidden="true"
      />
      <span className="relative z-10 leading-none tabular-nums">{digit}</span>
    </button>
  );
};

/** Verilen sayılar için güneş sarısı 3D blok (onluk bozulunca çapraz çizgi belirir) */
const YellowNumberTile: React.FC<{
  digit: number;
  style: React.CSSProperties;
  highlight?: boolean;
  crossed?: boolean;
}> = ({ digit, style, highlight = false, crossed = false }) => (
  <div
    className={`absolute rounded-[22%] bg-gradient-to-b from-[#FFEA56] via-[#FFD319] to-[#F5B400] flex items-center justify-center font-black text-[#0B2545] transition-all duration-200 ${
      highlight ? 'scale-[1.04] ring-4 ring-rose-400/90' : ''
    } ${crossed ? 'opacity-70' : 'opacity-100'}`}
    style={{
      ...style,
      border: '3px solid #FFF3A1',
      boxShadow:
        'inset 0 4px 3px rgba(255,255,255,0.65), inset 0 -3px 4px rgba(180,83,9,0.25), 0 6px 0 #CC8400, 0 10px 14px rgba(15,23,42,0.18)',
      containerType: 'size',
    }}
  >
    <span
      className="pointer-events-none absolute top-[8%] left-[14%] right-[14%] h-[24%] rounded-full bg-white/45"
      aria-hidden="true"
    />
    <span
      className="relative z-10 leading-none tabular-nums font-black"
      style={{ fontSize: 'min(64cqh, 64cqw)', textShadow: '0 2px 0 rgba(255,255,255,0.35)' }}
    >
      {digit}
    </span>
    {crossed && (
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
        aria-hidden="true"
      >
        <line
          x1="16"
          y1="84"
          x2="84"
          y2="16"
          stroke="#E11D48"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.92"
        />
      </svg>
    )}
  </div>
);

const BOARD_THEMES = [
  {
    frame: 'from-[#2DD4BF] via-[#0D9488] to-[#0F766E]',
    frameBorder: '#99F6E4',
    frameShadow: '#115E59',
    inner: 'from-[#F0FDFA] via-[#E6FFFA] to-[#CCFBF1]',
    tray: 'from-[#BFF3EA] via-[#D7FAF3] to-[#ECFEFF]',
    trayBorder: '#7CE8D6',
    badgeBg: 'bg-[#0F766E]',
    minusFill: '#0F766E',
    minusStroke: '#5EEAD4',
    minusShadow: '#115E59',
    accentRing: '#0D9488',
    titleColor: '#0F766E',
    cardBorder: '#5EEAD4',
  },
  {
    frame: 'from-[#C084FC] via-[#9333EA] to-[#7E22CE]',
    frameBorder: '#E9D5FF',
    frameShadow: '#581C87',
    inner: 'from-[#FAF5FF] via-[#F3E8FF] to-[#EDE9FE]',
    tray: 'from-[#E4D1FC] via-[#EEE2FE] to-[#F7F1FF]',
    trayBorder: '#D0B2FA',
    badgeBg: 'bg-[#7E22CE]',
    minusFill: '#7E22CE',
    minusStroke: '#D8B4FE',
    minusShadow: '#581C87',
    accentRing: '#9333EA',
    titleColor: '#6B21A8',
    cardBorder: '#D8B4FE',
  },
];

function getNextSuggestedSlot(p: PlayerState): SlotId | null {
  if (p.questionSolved || p.finished) return null;
  if (p.slots.newTens === null) return 'newTens';
  if (p.slots.newOnesTens === null) return 'newOnesTens';
  if (p.slots.newOnesOnes === null) return 'newOnesOnes';
  if (p.slots.resultOnes === null) return 'resultOnes';
  if (p.slots.resultTens === null) return 'resultTens';
  return null;
}

function getStepHintText(slot: SlotId | null, problem: Problem, isEn: boolean): string {
  if (!slot) {
    return isEn
      ? `Awesome! ${problem.a} − ${problem.b} = ${problem.diff}`
      : `Harika! ${problem.a} − ${problem.b} = ${problem.diff}`;
  }
  switch (slot) {
    case 'newTens':
      return isEn
        ? `Borrow 1 ten: ${problem.t1} − 1 = ${problem.expected.newTens}`
        : `1 onluk al: ${problem.t1} − 1 = ${problem.expected.newTens}`;
    case 'newOnesTens':
    case 'newOnesOnes':
      return isEn
        ? `${problem.o1} + 10 = ${problem.borrowedOnes} → top right boxes`
        : `${problem.o1} + 10 = ${problem.borrowedOnes} → üst sağ kutulara`;
    case 'resultOnes':
      return isEn
        ? `${problem.borrowedOnes} − ${problem.o2} = ?`
        : `${problem.borrowedOnes} − ${problem.o2} = ?`;
    case 'resultTens':
      return isEn
        ? `${problem.expected.newTens} − ${problem.t2} = ?`
        : `${problem.expected.newTens} − ${problem.t2} = ?`;
  }
}

export const OnlukBozmaliCikarmaGorselGame: React.FC<NewActivityCommonProps> = ({
  grade = 2,
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students = [],
  selectedStudentIds = [null, null, null],
  onSelectStudentForPlayer,
  onOpenRoster,
  onAnswerRecorded,
  onGameCompleted,
}) => {
  const { effectiveLang } = useAppLanguage();
  const isEn = effectiveLang === 'en';

  const [playerCount, setPlayerCount] = useState<1 | 2>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 900 ? 2 : 1
  );
  const [players, setPlayers] = useState<PlayerState[]>(() => [
    createInitialPlayerState(0),
    createInitialPlayerState(1),
  ]);
  const [showHint, setShowHint] = useState(false);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [activeDrags, setActiveDrags] = useState<Record<number, DragEntry>>({});

  const slotRefs = useRef<[Partial<Record<SlotId, HTMLDivElement | null>>, Partial<Record<SlotId, HTMLDivElement | null>>]>([
    {},
    {},
  ]);
  const advanceTimersRef = useRef<[number | null, number | null]>([null, null]);
  const shakeTimersRef = useRef<[number | null, number | null]>([null, null]);
  const playersRef = useRef(players);
  playersRef.current = players;
  const activeDragsRef = useRef(activeDrags);
  activeDragsRef.current = activeDrags;
  const sessionCompleteRef = useRef(sessionComplete);
  sessionCompleteRef.current = sessionComplete;
  const playerCountRef = useRef(playerCount);
  playerCountRef.current = playerCount;

  const playSfx = useCallback(
    (path: string) => {
      try {
        playMp3?.(path);
      } catch {
        // Ses çalınamazsa sessiz devam et
      }
    },
    [playMp3]
  );

  const clearPlayerTimers = useCallback((pIdx: number) => {
    if (advanceTimersRef.current[pIdx]) {
      window.clearTimeout(advanceTimersRef.current[pIdx]!);
      advanceTimersRef.current[pIdx] = null;
    }
    if (shakeTimersRef.current[pIdx]) {
      window.clearTimeout(shakeTimersRef.current[pIdx]!);
      shakeTimersRef.current[pIdx] = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPlayerTimers(0);
      clearPlayerTimers(1);
    };
  }, [clearPlayerTimers]);

  const loadNextQuestionForPlayer = useCallback(
    (pIdx: number) => {
      if (advanceTimersRef.current[pIdx]) {
        window.clearTimeout(advanceTimersRef.current[pIdx]!);
        advanceTimersRef.current[pIdx] = null;
      }

      const cur = playersRef.current[pIdx];
      if (!cur || sessionCompleteRef.current) return;

      if (cur.questionIndex + 1 >= TOTAL_QUESTIONS) {
        setPlayers((prev) =>
          prev.map((pl, i) => (i === pIdx ? { ...pl, finished: true } : pl))
        );
        if (!sessionCompleteRef.current) {
          sessionCompleteRef.current = true;
          setWinnerIndex(pIdx);
          setSessionComplete(true);
          onGameCompleted?.(pIdx, playerCountRef.current);
          confetti({ particleCount: 95, spread: 85, origin: { y: 0.52 } });
        }
        return;
      }

      const nextProb = generateBorrowingProblem(cur.recentDiffs);
      setPlayers((prev) =>
        prev.map((pl, i) =>
          i === pIdx
            ? {
                ...pl,
                questionIndex: pl.questionIndex + 1,
                recentDiffs: [...pl.recentDiffs.slice(-5), nextProb.diff],
                problem: nextProb,
                slots: { ...EMPTY_SLOTS },
                hadErrorThisQuestion: false,
                questionSolved: false,
                selectedDigit: null,
                selectedSlot: null,
                feedback: null,
                shakingSlot: null,
                hoveredSlot: null,
              }
            : pl
        )
      );
    },
    [onGameCompleted]
  );

  const handleRestart = useCallback(() => {
    clearPlayerTimers(0);
    clearPlayerTimers(1);
    setActiveDrags({});
    setWinnerIndex(null);
    setSessionComplete(false);
    sessionCompleteRef.current = false;
    setPlayers([createInitialPlayerState(0), createInitialPlayerState(1)]);
  }, [clearPlayerTimers]);

  const handleModeChange = useCallback(
    (nextMode: 1 | 2) => {
      if (nextMode === playerCount) return;
      playSfx('/op.mp3');
      setPlayerCount(nextMode);
      handleRestart();
    },
    [playerCount, playSfx, handleRestart]
  );

  const attemptPlaceDigit = useCallback(
    (pIdx: number, slotId: SlotId, digit: number) => {
      if (sessionCompleteRef.current) return;
      const cur = playersRef.current[pIdx];
      if (!cur || cur.questionSolved || cur.finished) return;
      if (cur.slots[slotId] !== null) return;

      const expectedDigit = cur.problem.expected[slotId];
      if (digit === expectedDigit) {
        const updatedSlots = { ...cur.slots, [slotId]: digit };
        const allFilled = ALL_SLOT_IDS.every((id) => updatedSlots[id] !== null);

        if (allFilled) {
          const isClean = !cur.hadErrorThisQuestion;
          setPlayers((prev) =>
            prev.map((pl, i) =>
              i === pIdx
                ? {
                    ...pl,
                    slots: updatedSlots,
                    selectedDigit: null,
                    selectedSlot: null,
                    questionSolved: true,
                    score: pl.score + (isClean ? 10 : 5),
                    correctFirstTryCount: pl.correctFirstTryCount + (isClean ? 1 : 0),
                    feedback: {
                      text: `${pl.problem.a} − ${pl.problem.b} = ${pl.problem.diff}!`,
                      tone: 'ok',
                    },
                  }
                : pl
            )
          );
          playSfx('/para.mp3');
          confetti({
            particleCount: 45,
            spread: 62,
            origin: {
              x: playerCountRef.current === 2 ? (pIdx === 0 ? 0.27 : 0.73) : 0.5,
              y: 0.58,
            },
          });
          onAnswerRecorded?.(isClean, pIdx);

          advanceTimersRef.current[pIdx] = window.setTimeout(() => {
            loadNextQuestionForPlayer(pIdx);
          }, 1600);
        } else {
          playSfx('/coin.mp3');
          let msg = isEn ? 'Correct!' : 'Doğru!';
          if (slotId === 'newTens') {
            msg = isEn ? '1 ten borrowed!' : '1 onluk alındı!';
          } else if (
            (slotId === 'newOnesTens' && updatedSlots.newOnesOnes !== null) ||
            (slotId === 'newOnesOnes' && updatedSlots.newOnesTens !== null)
          ) {
            msg = isEn
              ? `Now ${cur.problem.borrowedOnes} ones!`
              : `Birler ${cur.problem.borrowedOnes} oldu!`;
          }
          setPlayers((prev) =>
            prev.map((pl, i) =>
              i === pIdx
                ? {
                    ...pl,
                    slots: updatedSlots,
                    selectedDigit: null,
                    selectedSlot: null,
                    feedback: { text: msg, tone: 'ok' },
                  }
                : pl
            )
          );
        }
      } else {
        playSfx('/hata.mp3');
        let errMsg = '';
        if (slotId === 'newTens') {
          errMsg = `${cur.problem.t1} − 1 = ${cur.problem.expected.newTens}`;
        } else if (slotId === 'newOnesTens' || slotId === 'newOnesOnes') {
          errMsg = `${cur.problem.o1} + 10 = ${cur.problem.borrowedOnes}`;
        } else if (slotId === 'resultOnes') {
          errMsg = `${cur.problem.borrowedOnes} − ${cur.problem.o2} = ${cur.problem.expected.resultOnes}`;
        } else {
          errMsg = `${cur.problem.expected.newTens} − ${cur.problem.t2} = ${cur.problem.expected.resultTens}`;
        }

        setPlayers((prev) =>
          prev.map((pl, i) =>
            i === pIdx
              ? {
                  ...pl,
                  hadErrorThisQuestion: true,
                  shakingSlot: slotId,
                  feedback: { text: errMsg, tone: 'err' },
                }
              : pl
          )
        );
        if (shakeTimersRef.current[pIdx]) window.clearTimeout(shakeTimersRef.current[pIdx]!);
        shakeTimersRef.current[pIdx] = window.setTimeout(() => {
          setPlayers((prev) =>
            prev.map((pl, i) => (i === pIdx ? { ...pl, shakingSlot: null } : pl))
          );
        }, 460);
      }
    },
    [isEn, playSfx, onAnswerRecorded, loadNextQuestionForPlayer]
  );

  // Çoklu dokunmatik (Multi-touch) pointer-tabanlı sürükle-bırak: 2 öğrenci aynı anda oynayabilir!
  const findHitSlotForPlayer = useCallback(
    (pIdx: number, clientX: number, clientY: number): SlotId | null => {
      const HIT_PAD = 18;
      let best: { id: SlotId; dist: number } | null = null;
      const refs = slotRefs.current[pIdx];
      for (const id of ALL_SLOT_IDS) {
        const el = refs[id];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (
          clientX >= r.left - HIT_PAD &&
          clientX <= r.right + HIT_PAD &&
          clientY >= r.top - HIT_PAD &&
          clientY <= r.bottom + HIT_PAD
        ) {
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const d = Math.hypot(clientX - cx, clientY - cy);
          if (!best || d < best.dist) best = { id, dist: d };
        }
      }
      return best ? best.id : null;
    },
    []
  );

  const handleDigitPointerDown = useCallback(
    (pIdx: number, digit: number, e: React.PointerEvent) => {
      if (sessionCompleteRef.current) return;
      const cur = playersRef.current[pIdx];
      if (!cur || cur.questionSolved || cur.finished) return;
      e.preventDefault();
      playSfx('/op.mp3');
      const entry: DragEntry = {
        pointerId: e.pointerId,
        playerIdx: pIdx,
        digit,
        x: e.clientX,
        y: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
      };
      setActiveDrags((prev) => ({ ...prev, [e.pointerId]: entry }));
    },
    [playSfx]
  );

  useEffect(() => {
    const hasDrags = Object.keys(activeDrags).length > 0;
    if (!hasDrags) return;

    const onMove = (e: PointerEvent) => {
      const drag = activeDragsRef.current[e.pointerId];
      if (!drag) return;
      const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      const moved = drag.moved || dist >= 8;

      setActiveDrags((prev) => {
        const cur = prev[e.pointerId];
        if (!cur) return prev;
        return { ...prev, [e.pointerId]: { ...cur, x: e.clientX, y: e.clientY, moved } };
      });

      if (moved) {
        const hit = findHitSlotForPlayer(drag.playerIdx, e.clientX, e.clientY);
        const pl = playersRef.current[drag.playerIdx];
        const nextHover = hit && pl && pl.slots[hit] === null ? hit : null;
        if (pl && pl.hoveredSlot !== nextHover) {
          setPlayers((prev) =>
            prev.map((item, idx) =>
              idx === drag.playerIdx ? { ...item, hoveredSlot: nextHover } : item
            )
          );
        }
      }
    };

    const finishDrag = (e: PointerEvent, cancelled: boolean) => {
      const drag = activeDragsRef.current[e.pointerId];
      if (!drag) return;

      const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      const isTap = !cancelled && !drag.moved && dist < 8;
      const pl = playersRef.current[drag.playerIdx];

      if (isTap && pl) {
        // 1) Önce ilgili boş kutuya dokunulduysa -> rakamı hemen oraya koy
        if (pl.selectedSlot !== null && pl.slots[pl.selectedSlot] === null) {
          attemptPlaceDigit(drag.playerIdx, pl.selectedSlot, drag.digit);
        } else {
          // 2) Yoksa rakamı seçili yap -> sonraki kutuya dokununca yerleşsin
          setPlayers((prev) =>
            prev.map((item, idx) =>
              idx === drag.playerIdx
                ? { ...item, selectedDigit: item.selectedDigit === drag.digit ? null : drag.digit }
                : item
            )
          );
        }
      } else if (!cancelled && pl) {
        const hit = findHitSlotForPlayer(drag.playerIdx, e.clientX, e.clientY);
        if (hit && pl.slots[hit] === null) {
          attemptPlaceDigit(drag.playerIdx, hit, drag.digit);
        }
      }

      setPlayers((prev) =>
        prev.map((item, idx) =>
          idx === drag.playerIdx ? { ...item, hoveredSlot: null } : item
        )
      );
      setActiveDrags((prev) => {
        const copy = { ...prev };
        delete copy[e.pointerId];
        return copy;
      });
    };

    const onUp = (e: PointerEvent) => finishDrag(e, false);
    const onCancel = (e: PointerEvent) => finishDrag(e, true);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [activeDrags, findHitSlotForPlayer, attemptPlaceDigit]);

  const handleSlotClick = useCallback(
    (pIdx: number, id: SlotId) => {
      if (sessionCompleteRef.current) return;
      const cur = playersRef.current[pIdx];
      if (!cur || cur.slots[id] !== null || cur.questionSolved || cur.finished) return;
      // Kullanıcı önce rakam seçtiyse hemen bu kutuya koy
      if (cur.selectedDigit !== null) {
        attemptPlaceDigit(pIdx, id, cur.selectedDigit);
        return;
      }
      // Aksi hâlde kutuyu seç (sonra alttan rakama dokununca yerleşsin)
      playSfx('/op.mp3');
      setPlayers((prev) =>
        prev.map((pl, i) =>
          i === pIdx ? { ...pl, selectedSlot: pl.selectedSlot === id ? null : id } : pl
        )
      );
    },
    [attemptPlaceDigit, playSfx]
  );

  const renderPlayerBoard = (pIdx: number) => {
    const p = players[pIdx];
    const theme = BOARD_THEMES[pIdx];
    const isTwoP = playerCount === 2;
    const nextSuggestedSlot = getNextSuggestedSlot(p);
    const newTensDone = p.slots.newTens !== null;
    const borrowedOnesDone = p.slots.newOnesTens !== null && p.slots.newOnesOnes !== null;
    const resultOnesDone = p.slots.resultOnes !== null;
    const resultTensDone = p.slots.resultTens !== null;

    const borrowArrowActive = nextSuggestedSlot === 'newTens' || nextSuggestedSlot === 'newOnesTens' || nextSuggestedSlot === 'newOnesOnes';
    const onesResultArrowActive = borrowedOnesDone && !resultOnesDone;
    const tensCalcActive = borrowedOnesDone && resultOnesDone && !resultTensDone;

    const assignedStudent = selectedStudentIds[pIdx]
      ? students.find((s) => s.id === selectedStudentIds[pIdx]) || null
      : null;
    const playerLabel = assignedStudent
      ? assignedStudent.name.split(' ')[0]
      : isEn
        ? `Student ${pIdx + 1}`
        : `${pIdx + 1}. Öğrenci`;

    const svgIdPrefix = `obc-p${pIdx}`;

    const steps = [
      {
        num: '1',
        title: isEn ? 'Borrow 1 Ten' : '1 Onluk Al',
        expr: `${p.problem.t1} − 1 = ${newTensDone ? p.problem.expected.newTens : '?'}`,
        done: newTensDone,
        active: nextSuggestedSlot === 'newTens',
      },
      {
        num: '2',
        title: isEn ? 'Add +10 to Ones' : 'Birliğe +10 Ekle',
        expr: `${p.problem.o1} + 10 = ${borrowedOnesDone ? p.problem.borrowedOnes : '??'}`,
        done: borrowedOnesDone,
        active: nextSuggestedSlot === 'newOnesTens' || nextSuggestedSlot === 'newOnesOnes',
      },
      {
        num: '3',
        title: isEn ? 'Subtract Ones' : 'Birleri Çıkar',
        expr: `${borrowedOnesDone ? p.problem.borrowedOnes : '?'} − ${p.problem.o2} = ${resultOnesDone ? p.problem.expected.resultOnes : '?'}`,
        done: resultOnesDone,
        active: nextSuggestedSlot === 'resultOnes',
      },
      {
        num: '4',
        title: isEn ? 'Subtract Tens' : 'Onları Çıkar',
        expr: `${newTensDone ? p.problem.expected.newTens : '?'} − ${p.problem.t2} = ${resultTensDone ? p.problem.expected.resultTens : '?'}`,
        done: resultTensDone,
        active: nextSuggestedSlot === 'resultTens',
      },
    ];

    return (
      <div
        key={pIdx}
        className={`relative flex flex-col flex-1 min-w-0 min-h-0 h-full rounded-[22px] sm:rounded-[28px] p-1.5 sm:p-2 md:p-2.5 bg-gradient-to-b ${theme.frame} ${
          isTwoP ? 'w-full' : 'w-full max-w-[900px] mx-auto'
        }`}
        style={{
          border: `3px solid ${theme.frameBorder}`,
          boxShadow: `inset 0 3px 3px rgba(255,255,255,0.42), 0 7px 0 ${theme.frameShadow}, 0 14px 26px rgba(15,23,42,0.28)`,
        }}
      >
        {/* İç Yüzey */}
        <div
          className={`flex-1 min-h-0 flex flex-col justify-between gap-1 rounded-[16px] sm:rounded-[21px] bg-gradient-to-b ${theme.inner} px-1.5 sm:px-3 pt-1.5 sm:pt-2 pb-1.5 sm:pb-2 overflow-hidden`}
          style={{
            boxShadow: 'inset 0 3px 8px rgba(15,23,42,0.14), inset 0 -2px 3px rgba(255,255,255,0.9)',
          }}
        >
          {/* Kompakt Oyuncu Başlık & Dönüt Satırı */}
          <div className="shrink-0 flex items-center justify-between gap-1.5 min-h-[28px] sm:min-h-[32px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-xl text-white font-black text-[11px] sm:text-xs whitespace-nowrap shrink-0 ${theme.badgeBg}`}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>{playerLabel}</span>
              </span>
              <span className="text-[11px] sm:text-xs font-black text-slate-700 tabular-nums whitespace-nowrap shrink-0">
                {`${Math.min(p.questionIndex + 1, TOTAL_QUESTIONS)}/${TOTAL_QUESTIONS}`}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] sm:text-xs font-black text-amber-700 tabular-nums whitespace-nowrap shrink-0">
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                {p.score}
              </span>
            </div>

            <div className="flex items-center gap-1.5 min-w-0">
              {p.feedback ? (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] sm:text-xs font-extrabold truncate ${
                    p.feedback.tone === 'ok'
                      ? 'text-emerald-700'
                      : p.feedback.tone === 'err'
                        ? 'text-rose-600'
                        : 'text-slate-700'
                  }`}
                >
                  {p.feedback.tone === 'ok' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{p.feedback.text}</span>
                </span>
              ) : (
                <span className="text-[11px] sm:text-xs font-bold text-slate-600 truncate">
                  {showHint
                    ? getStepHintText(nextSuggestedSlot, p.problem, isEn)
                    : p.selectedSlot !== null
                      ? isEn ? 'Tap a digit!' : 'Rakama dokun!'
                      : p.selectedDigit !== null
                        ? isEn ? `Place ${p.selectedDigit}` : `${p.selectedDigit} → kutuya`
                        : isEn ? 'Drag or tap' : 'Sürükle veya dokun'}
                </span>
              )}

              {p.questionSolved && (
                <button
                  type="button"
                  onClick={() => loadNextQuestionForPlayer(pIdx)}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[11px] shadow-[0_2px_0_#047857] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Orta İşlem Diyagramı — Maksimum Boyutta, Boşluksuz Tam Sığdırma */}
          <div className="flex-1 min-h-0 flex items-center justify-center w-full overflow-hidden">
            <div
              className="relative w-full h-full max-w-full max-h-full flex items-center justify-center"
              style={{ containerType: 'size' }}
            >
              <div
                className="relative"
                style={{
                  width: `min(100cqw, calc(100cqh * ${BOARD_W} / ${BOARD_H}))`,
                  height: `min(100cqh, calc(100cqw * ${BOARD_H} / ${BOARD_W}))`,
                }}
              >
                {/* SVG Katmanı: Kıvrımlı Onluk Bozma Oku, Eksi İşareti, Çizgi & Yardımcı Oklar */}
                <svg
                  viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <filter id={`${svgIdPrefix}-shadow`} x="-15%" y="-15%" width="130%" height="140%">
                      <feDropShadow dx="0" dy="3.5" stdDeviation="2" floodColor="#0F172A" floodOpacity="0.18" />
                    </filter>
                  </defs>

                  {/* Kıvrımlı Onluk Bozma Oku (Onlar → +10 → Birler) */}
                  <g opacity={borrowArrowActive || borrowedOnesDone ? 1 : 0.72}>
                    <path
                      d="M 136 44 Q 198 2 252 40"
                      fill="none"
                      stroke={borrowedOnesDone ? '#10B981' : borrowArrowActive ? '#E11D48' : '#334155'}
                      strokeWidth={borrowArrowActive ? '6' : '5'}
                      strokeLinecap="round"
                      strokeDasharray={borrowArrowActive ? '10 6' : undefined}
                    >
                      {borrowArrowActive && (
                        <animate attributeName="stroke-dashoffset" from="32" to="0" dur="1.1s" repeatCount="indefinite" />
                      )}
                    </path>
                    <path
                      d="M 236 37 L 254 42 L 247 25"
                      fill="none"
                      stroke={borrowedOnesDone ? '#10B981' : borrowArrowActive ? '#E11D48' : '#334155'}
                      strokeWidth={borrowArrowActive ? '5.5' : '4.5'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* +10 Rozeti */}
                    <rect
                      x="176"
                      y="7"
                      width="42"
                      height="21"
                      rx="10.5"
                      fill={borrowedOnesDone ? '#10B981' : '#E11D48'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x="197"
                      y="22"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12.5"
                      fontWeight="900"
                    >
                      +10
                    </text>
                  </g>

                  {/* Ana 2x2 Izgara Basamak Başlıkları */}
                  <text x="136" y="128" textAnchor="middle" fill="#B91C1C" fontSize="12.5" fontWeight="900">
                    {isEn ? 'Tens Place' : 'Onlar Basamağı'}
                  </text>
                  <text x="236" y="128" textAnchor="middle" fill="#0369A1" fontSize="12.5" fontWeight="900">
                    {isEn ? 'Ones Place' : 'Birler Basamağı'}
                  </text>

                  {/* Eksi İşareti (−) */}
                  <g filter={`url(#${svgIdPrefix}-shadow)`}>
                    <rect
                      x="32"
                      y="255"
                      width="50"
                      height="18"
                      rx="9"
                      fill={theme.minusFill}
                      stroke={theme.minusStroke}
                      strokeWidth="2.5"
                    />
                    <rect x="36" y="271" width="42" height="4" rx="2" fill={theme.minusShadow} />
                  </g>

                  {/* Çıkarma Çizgisi */}
                  <g filter={`url(#${svgIdPrefix}-shadow)`}>
                    <rect
                      x="30"
                      y="313"
                      width="256"
                      height="9"
                      rx="4.5"
                      fill={theme.minusFill}
                      stroke={theme.minusStroke}
                      strokeWidth="1.5"
                    />
                  </g>

                  {/* Dirsekli Akış Oku (Üst Yeni Birler → Sonuç Birler) */}
                  <g opacity={onesResultArrowActive || resultOnesDone ? 1 : 0.45}>
                    <path
                      d="M 318 80 L 338 80 L 338 369 L 284 369"
                      fill="none"
                      stroke={resultOnesDone ? '#10B981' : onesResultArrowActive ? '#0EA5E9' : '#64748B'}
                      strokeWidth={onesResultArrowActive ? '6' : '4'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={onesResultArrowActive ? '12 7' : undefined}
                    >
                      {onesResultArrowActive && (
                        <animate attributeName="stroke-dashoffset" from="38" to="0" dur="1.1s" repeatCount="indefinite" />
                      )}
                    </path>
                    <path
                      d="M 299 354 L 280 369 L 299 384"
                      fill="none"
                      stroke={resultOnesDone ? '#10B981' : onesResultArrowActive ? '#0EA5E9' : '#64748B'}
                      strokeWidth={onesResultArrowActive ? '6' : '4'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>

                {/* Sağ Yardımcı Adım Kartı (Görsel Öğrenme Rehberi) */}
                <div
                  className="absolute rounded-[18px] bg-white/85 backdrop-blur-sm flex flex-col justify-between p-2.5 sm:p-3"
                  style={{
                    left: pctX(358),
                    top: pctY(48),
                    width: pctX(226),
                    height: pctY(356),
                    border: `2.5px solid ${theme.cardBorder}`,
                    boxShadow: '0 6px 16px rgba(15,23,42,0.08), inset 0 2px 0 rgba(255,255,255,0.9)',
                    containerType: 'size',
                  }}
                >
                  <div
                    className="font-black text-center leading-tight pb-1 border-b border-slate-200/80"
                    style={{
                      color: theme.titleColor,
                      fontSize: 'min(9.5cqw, 5.2cqh)',
                    }}
                  >
                    {isEn ? 'Borrowing Steps' : 'Çıkarma Adımları'}
                  </div>

                  <div className="flex-1 flex flex-col justify-evenly gap-1.5 pt-1">
                    {steps.map((st) => (
                      <div
                        key={st.num}
                        className={`rounded-xl px-2 py-1.5 border-2 transition-all duration-200 flex items-center gap-1.5 ${
                          st.done
                            ? 'bg-emerald-50 border-emerald-400'
                            : st.active
                              ? 'bg-amber-50 border-amber-400 scale-[1.02]'
                              : 'bg-slate-50/90 border-slate-200'
                        }`}
                      >
                        <span
                          className={`shrink-0 rounded-full flex items-center justify-center font-black text-white ${
                            st.done
                              ? 'bg-emerald-500'
                              : st.active
                                ? 'bg-amber-500'
                                : 'bg-slate-400'
                          }`}
                          style={{
                            width: 'min(13cqw, 9cqh)',
                            height: 'min(13cqw, 9cqh)',
                            fontSize: 'min(6.5cqw, 4.4cqh)',
                          }}
                        >
                          {st.done ? '✓' : st.num}
                        </span>
                        <div className="min-w-0 flex-1 leading-tight">
                          <div
                            className="font-extrabold text-slate-600 truncate"
                            style={{ fontSize: 'min(6.2cqw, 3.8cqh)' }}
                          >
                            {st.title}
                          </div>
                          <div
                            className={`font-black tabular-nums truncate ${
                              st.done
                                ? 'text-emerald-700'
                                : st.active
                                  ? 'text-slate-900'
                                  : 'text-slate-500'
                            }`}
                            style={{ fontSize: 'min(9.5cqw, 5.6cqh)' }}
                          >
                            {st.expr}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Verilen 2×2 Sarı 3D Sayı Blokları */}
                <YellowNumberTile
                  digit={p.problem.t1}
                  crossed={newTensDone}
                  highlight={nextSuggestedSlot === 'newTens' || tensCalcActive}
                  style={{ left: pctX(96), top: pctY(134), width: pctX(80), height: pctY(80) }}
                />
                <YellowNumberTile
                  digit={p.problem.o1}
                  crossed={borrowedOnesDone}
                  highlight={nextSuggestedSlot === 'newOnesTens' || nextSuggestedSlot === 'newOnesOnes'}
                  style={{ left: pctX(196), top: pctY(134), width: pctX(80), height: pctY(80) }}
                />
                <YellowNumberTile
                  digit={p.problem.t2}
                  highlight={tensCalcActive}
                  style={{ left: pctX(96), top: pctY(224), width: pctX(80), height: pctY(80) }}
                />
                <YellowNumberTile
                  digit={p.problem.o2}
                  highlight={onesResultArrowActive}
                  style={{ left: pctX(196), top: pctY(224), width: pctX(80), height: pctY(80) }}
                />

                {/* 5 Etkileşimli Hedef Kutusu */}
                {ALL_SLOT_IDS.map((id) => {
                  const cfg = SLOT_COORDS[id];
                  const val = p.slots[id];
                  const isHovered = p.hoveredSlot === id;
                  const isSlotSelected = p.selectedSlot === id && val === null;
                  const isSuggested = nextSuggestedSlot === id;
                  const isShaking = p.shakingSlot === id;
                  const isBadge = Boolean(cfg.isBadge);

                  return (
                    <div
                      key={id}
                      ref={(el) => {
                        slotRefs.current[pIdx][id] = el;
                      }}
                      onClick={() => handleSlotClick(pIdx, id)}
                      role="button"
                      tabIndex={val === null ? 0 : -1}
                      aria-label={id}
                      className={`absolute flex items-center justify-center transition-all duration-150 ${
                        isBadge ? 'rounded-full' : 'rounded-[22%]'
                      } ${isShaking ? 'animate-shake' : ''} ${
                        val === null ? 'cursor-pointer hover:scale-[1.03]' : ''
                      }`}
                      style={{
                        left: pctX(cfg.x),
                        top: pctY(cfg.y),
                        width: pctX(cfg.w),
                        height: pctY(cfg.h),
                        containerType: 'size',
                        backgroundColor:
                          val !== null
                            ? 'transparent'
                            : isHovered || isSlotSelected
                              ? '#FEF3C7'
                              : '#FFFFFF',
                        border:
                          val !== null
                            ? 'none'
                            : isSlotSelected
                              ? '3.5px solid #F59E0B'
                              : isHovered
                                ? '3.5px dashed #F59E0B'
                                : isSuggested
                                  ? `3px dashed ${theme.accentRing}`
                                  : isBadge
                                    ? '3px solid #E11D48'
                                    : '3px dashed #64748B',
                        boxShadow:
                          val !== null
                            ? 'none'
                            : isSlotSelected
                              ? '0 0 0 6px rgba(245,158,11,0.36), inset 0 3px 6px rgba(245,158,11,0.2)'
                              : isHovered
                                ? '0 0 0 5px rgba(245,158,11,0.28), inset 0 3px 6px rgba(245,158,11,0.18)'
                                : isSuggested
                                  ? '0 0 0 4px rgba(13,148,136,0.2), inset 0 3px 6px rgba(13,148,136,0.1)'
                                  : 'inset 0 3px 7px rgba(15,23,42,0.12)',
                        transform: isHovered || isSlotSelected ? 'scale(1.06)' : undefined,
                      }}
                    >
                      {val !== null ? (
                        <DigitTile3D
                          digit={val}
                          sizeClass="w-full h-full"
                          radiusClass={isBadge ? 'rounded-full' : 'rounded-[22%]'}
                          textClass=""
                          extrudePx={isBadge ? 4 : 5}
                          className="!pointer-events-none !text-[length:min(64cqh,64cqw)]"
                        />
                      ) : (
                        <span
                          className={`font-black leading-none select-none pointer-events-none ${
                            isHovered || isSlotSelected
                              ? 'text-amber-500 animate-pulse'
                              : isSuggested
                                ? 'text-teal-500 animate-pulse'
                                : 'text-slate-300'
                          }`}
                          style={{ fontSize: 'min(44cqh, 44cqw)' }}
                        >
                          ?
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Alt Girintili 0–9 Renkli 3D Rakam Tepsisi */}
          <div
            className={`shrink-0 rounded-xl sm:rounded-2xl bg-gradient-to-b ${theme.tray} px-1.5 sm:px-2 py-1.5 flex flex-nowrap items-center justify-center gap-1 sm:gap-1.5`}
            style={{
              border: `2px solid ${theme.trayBorder}`,
              boxShadow: 'inset 0 3px 6px rgba(15,23,42,0.14), 0 1px 0 rgba(255,255,255,0.9)',
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
              const isDraggingThis = Object.values(activeDrags).some(
                (dr) => dr.moved && dr.playerIdx === pIdx && dr.digit === d
              );
              return (
                <DigitTile3D
                  key={d}
                  digit={d}
                  isSelected={p.selectedDigit === d}
                  isDragging={isDraggingThis}
                  onPointerDown={(e) => handleDigitPointerDown(pIdx, d, e)}
                  sizeClass="flex-1 min-w-0 h-10 sm:h-11 md:h-12 lg:h-[52px]"
                  textClass="text-lg sm:text-xl md:text-2xl lg:text-[26px]"
                  radiusClass="rounded-lg sm:rounded-xl md:rounded-2xl"
                  extrudePx={4}
                  ariaLabel={`${playerLabel} ${d}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{ top: 'var(--app-header-height, 68px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] md:top-[68px] z-30 flex flex-col overflow-hidden select-none"
    >
      <ActivityBackground theme="doga" />

      {/* İnce Üst Kontrol Çubuğu */}
      <header className="relative z-20 shrink-0 px-1.5 sm:px-3 pt-1 pb-1">
        <div className="w-full max-w-[1920px] mx-auto bg-white/95 backdrop-blur-md border-2 border-teal-200/90 rounded-2xl px-2 sm:px-3 py-1 shadow-[0_4px_14px_rgba(13,148,136,0.14)] flex items-center justify-between gap-2">
          {/* Sol: Gezinme + Başlık */}
          <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
            {onPrevActivity && (
              <button
                type="button"
                onClick={onPrevActivity}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
                title={isEn ? 'Previous Activity' : 'Önceki Etkinlik'}
                aria-label={isEn ? 'Previous Activity' : 'Önceki Etkinlik'}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Back' : 'Geri'}</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-amber-50 text-amber-600 border border-slate-200 hover:border-amber-300 transition cursor-pointer shrink-0"
              title={isEn ? 'Home' : 'Ana Sayfa'}
              aria-label={isEn ? 'Home' : 'Ana Sayfa'}
            >
              <Home className="w-4 h-4" />
            </button>
            {onNextActivity && (
              <button
                type="button"
                onClick={onNextActivity}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
                title={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
                aria-label={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <h1 className="hidden lg:block pl-2 ml-0.5 border-l border-slate-200 text-sm font-black text-slate-900 whitespace-nowrap">
              {isEn ? 'Subtraction with Borrowing (≤ 99)' : 'Onluk Bozarak Çıkarma İşlemi (≤ 99)'}
            </h1>
          </div>

          {/* Orta: 1 Kişi / 2 Kişi Seçici */}
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => handleModeChange(1)}
              className={`px-2.5 sm:px-3 py-1 rounded-lg font-black text-xs flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                playerCount === 1
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{isEn ? '1P' : '1 Kişi'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange(2)}
              className={`px-2.5 sm:px-3 py-1 rounded-lg font-black text-xs flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                playerCount === 2
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{isEn ? '2P' : '2 Kişi'}</span>
            </button>
          </div>

          {/* Sağ: İpucu & Sıfırla */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 border transition cursor-pointer whitespace-nowrap shrink-0 ${
                showHint
                  ? 'bg-amber-400 text-slate-900 border-amber-500 shadow-sm'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">{isEn ? 'Hint' : 'İpucu'}</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
              title={isEn ? 'Restart' : 'Yeniden Başlat'}
              aria-label={isEn ? 'Restart' : 'Yeniden Başlat'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Ana Oyun Alanı */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-[1920px] mx-auto px-1.5 sm:px-2.5 pb-2 pt-0.5 flex flex-row items-stretch gap-2 sm:gap-2.5 overflow-hidden">
        {playerCount === 1 ? (
          renderPlayerBoard(0)
        ) : (
          <>
            {renderPlayerBoard(0)}
            {renderPlayerBoard(1)}
          </>
        )}
      </main>

      {/* Sınıf Öğrenci Seçici */}
      {students.length > 0 && onSelectStudentForPlayer && (
        <div className="relative z-20 shrink-0 px-2 pb-1 hidden xl:flex justify-center">
          <StudentAvatarDock
            students={students}
            currentGrade={grade}
            selectedStudentIds={selectedStudentIds}
            onSelectStudentForPlayer={onSelectStudentForPlayer}
            onOpenRosterModal={() => onOpenRoster?.()}
            playerCount={playerCount}
          />
        </div>
      )}

      {/* Çoklu Dokunmatik Sürükleme Önizlemeleri */}
      {Object.values(activeDrags).map((dr) =>
        dr.moved ? (
          <div
            key={dr.pointerId}
            className="fixed pointer-events-none z-[9999]"
            style={{
              left: dr.x,
              top: dr.y,
              transform: 'translate(-50%, -50%) scale(1.16) rotate(-3deg)',
            }}
          >
            <DigitTile3D
              digit={dr.digit}
              sizeClass="w-14 h-14 sm:w-16 sm:h-16"
              textClass="text-3xl sm:text-4xl"
              radiusClass="rounded-2xl"
              extrudePx={7}
            />
          </div>
        ) : null
      )}

      {/* Tamamlama / Kazanan Modalı */}
      {sessionComplete && (
        <div className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 text-center border-4 border-teal-300"
            style={{ boxShadow: '0 12px 0 #0F766E, 0 24px 48px rgba(0,0,0,0.32)' }}
          >
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center shadow-[0_5px_0_#C2410C]">
              <Sparkles className="w-9 h-9 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-1">
              {playerCount === 2 && winnerIndex !== null
                ? isEn
                  ? `Student ${winnerIndex + 1} Wins!`
                  : `${winnerIndex + 1}. Öğrenci Kazandı!`
                : isEn
                  ? 'Activity Complete!'
                  : 'Harika İş Çıkardın!'}
            </h2>
            <p className="text-sm font-semibold text-slate-600 mb-4">
              {isEn
                ? `${TOTAL_QUESTIONS} borrowing subtractions finished!`
                : `${TOTAL_QUESTIONS} onluk bozarak çıkarma işlemi tamamlandı!`}
            </p>

            {playerCount === 2 ? (
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl p-3 border-2 ${
                      winnerIndex === idx
                        ? 'bg-amber-50 border-amber-400'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="text-xs font-black text-slate-700 uppercase">
                      {isEn ? `Student ${idx + 1}` : `${idx + 1}. Öğrenci`}
                    </div>
                    <div className="text-3xl font-black text-teal-700 tabular-nums">
                      {players[idx].score}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 tabular-nums">
                      {`${players[idx].correctFirstTryCount}/${TOTAL_QUESTIONS}`}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3">
                  <div className="text-xs font-bold text-amber-700 uppercase">
                    {isEn ? 'Score' : 'Puan'}
                  </div>
                  <div className="text-3xl font-black text-amber-600 tabular-nums">
                    {players[0].score}
                  </div>
                </div>
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3">
                  <div className="text-xs font-bold text-emerald-700 uppercase">
                    {isEn ? 'First Try' : 'İlk Deneme'}
                  </div>
                  <div className="text-3xl font-black text-emerald-600 tabular-nums">
                    {`${players[0].correctFirstTryCount}/${TOTAL_QUESTIONS}`}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-b from-teal-400 to-teal-600 hover:from-teal-500 hover:to-teal-700 text-white font-black text-sm shadow-[0_4px_0_#0F766E] cursor-pointer"
              >
                {isEn ? 'Play Again' : 'Tekrar Oyna'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-sm border-2 border-slate-200 cursor-pointer"
              >
                {isEn ? 'Back to Menu' : 'Menüye Dön'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

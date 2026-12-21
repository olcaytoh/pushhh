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

type SlotId = 'onesSumTens' | 'onesSumOnes' | 'carry' | 'resultOnes' | 'resultTens';

interface Problem {
  t1: number;
  o1: number;
  t2: number;
  o2: number;
  a: number;
  b: number;
  sum: number;
  onesSum: number;
  expected: Record<SlotId, number>;
}

interface PlayerState {
  questionIndex: number;
  recentSums: number[];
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
  onesSumTens: null,
  onesSumOnes: null,
  carry: null,
  resultOnes: null,
  resultTens: null,
};

const ALL_SLOT_IDS: SlotId[] = ['onesSumTens', 'onesSumOnes', 'carry', 'resultOnes', 'resultTens'];

function buildProblem(t1: number, o1: number, t2: number, o2: number): Problem {
  const a = t1 * 10 + o1;
  const b = t2 * 10 + o2;
  const sum = a + b;
  const onesSum = o1 + o2;
  return {
    t1,
    o1,
    t2,
    o2,
    a,
    b,
    sum,
    onesSum,
    expected: {
      onesSumTens: Math.floor(onesSum / 10),
      onesSumOnes: onesSum % 10,
      carry: Math.floor(onesSum / 10),
      resultOnes: onesSum % 10,
      resultTens: Math.floor(sum / 10),
    },
  };
}

function generateCarryingProblem(recentSums: number[], firstPreset?: [number, number, number, number]): Problem {
  if (firstPreset) {
    return buildProblem(firstPreset[0], firstPreset[1], firstPreset[2], firstPreset[3]);
  }
  for (let attempt = 0; attempt < 120; attempt++) {
    const o1 = 2 + Math.floor(Math.random() * 8); // 2..9
    const o2 = 2 + Math.floor(Math.random() * 8); // 2..9
    if (o1 + o2 < 10) continue; // Elde kesinlikle oluşsun
    const t1 = 1 + Math.floor(Math.random() * 7); // 1..7
    const t2 = 1 + Math.floor(Math.random() * 7); // 1..7
    if (t1 + t2 + 1 > 9) continue; // Toplam 99'u asla geçmesin
    const p = buildProblem(t1, o1, t2, o2);
    if (p.sum <= 99 && p.sum >= 30 && !recentSums.includes(p.sum)) {
      return p;
    }
  }
  return buildProblem(4, 8, 2, 7);
}

function createInitialPlayerState(playerIdx: number): PlayerState {
  // 1. Oyuncu: 3. görseldeki 56 + 37 = 93 örneği; 2. Oyuncu: farklı ama eşit zorlukta 48 + 36 = 84
  const preset: [number, number, number, number] = playerIdx === 0 ? [5, 6, 3, 7] : [4, 8, 3, 6];
  const problem = generateCarryingProblem([], preset);
  return {
    questionIndex: 0,
    recentSums: [problem.sum],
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

// Sıkıştırılmış, boşluksuz koordinat sistemi (600 x 418) — 2 kişilikte dahi tam boyutta sığar!
const BOARD_W = 600;
const BOARD_H = 418;
const pctX = (x: number) => `${(x / BOARD_W) * 100}%`;
const pctY = (y: number) => `${(y / BOARD_H) * 100}%`;

const SLOT_COORDS: Record<SlotId, { x: number; y: number; w: number; h: number; isCircle?: boolean }> = {
  carry: { x: 112, y: 38, w: 58, h: 58, isCircle: true },
  onesSumTens: { x: 392, y: 178, w: 80, h: 80 },
  onesSumOnes: { x: 488, y: 178, w: 80, h: 80 },
  resultTens: { x: 102, y: 328, w: 80, h: 80 },
  resultOnes: { x: 196, y: 328, w: 80, h: 80 },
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

/** Verilen toplanan sayılar için güneş sarısı 3D blok */
const YellowAddendTile: React.FC<{ digit: number; style: React.CSSProperties; highlight?: boolean }> = ({
  digit,
  style,
  highlight = false,
}) => (
  <div
    className={`absolute rounded-[22%] bg-gradient-to-b from-[#FFEA56] via-[#FFD319] to-[#F5B400] flex items-center justify-center font-black text-[#0B2545] transition-transform duration-200 ${
      highlight ? 'scale-[1.04] ring-4 ring-emerald-400/90' : ''
    }`}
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
  </div>
);

const BOARD_THEMES = [
  {
    frame: 'from-[#2ED3DF] via-[#12B5C6] to-[#0891B2]',
    frameBorder: '#7BEBF2',
    frameShadow: '#0A6F89',
    inner: 'from-[#F4FCFF] via-[#E9F8FE] to-[#DCF3FC]',
    tray: 'from-[#CBEBF6] via-[#DCF4FC] to-[#EBF9FF]',
    trayBorder: '#9ADBF0',
    badgeBg: 'bg-[#0E7490]',
    plusFill: '#0E9AA7',
    plusStroke: '#67E8F9',
    plusShadow: '#0A6F89',
    accentText: 'text-[#0E7490]',
    accentRing: '#0EA5E9',
    titleColor: '#0E7490',
  },
  {
    frame: 'from-[#FF9F6E] via-[#FF7A45] to-[#EA580C]',
    frameBorder: '#FFD0B5',
    frameShadow: '#B43E07',
    inner: 'from-[#FFF9F5] via-[#FFF3EC] to-[#FFEBDF]',
    tray: 'from-[#FDE0CC] via-[#FEECE0] to-[#FFF5EE]',
    trayBorder: '#F7C2A0',
    badgeBg: 'bg-[#C2410C]',
    plusFill: '#EA580C',
    plusStroke: '#FDBA74',
    plusShadow: '#9A3412',
    accentText: 'text-[#C2410C]',
    accentRing: '#F97316',
    titleColor: '#C2410C',
  },
];

function getNextSuggestedSlot(p: PlayerState): SlotId | null {
  if (p.questionSolved || p.finished) return null;
  if (p.slots.onesSumTens === null) return 'onesSumTens';
  if (p.slots.onesSumOnes === null) return 'onesSumOnes';
  if (p.slots.carry === null) return 'carry';
  if (p.slots.resultOnes === null) return 'resultOnes';
  if (p.slots.resultTens === null) return 'resultTens';
  return null;
}

function getStepHintText(slot: SlotId | null, problem: Problem, isEn: boolean): string {
  if (!slot) {
    return isEn
      ? `Awesome! ${problem.a} + ${problem.b} = ${problem.sum}`
      : `Harika! ${problem.a} + ${problem.b} = ${problem.sum}`;
  }
  switch (slot) {
    case 'onesSumTens':
    case 'onesSumOnes':
      return isEn
        ? `${problem.o1} + ${problem.o2} = ${problem.onesSum} → right boxes`
        : `${problem.o1} + ${problem.o2} = ${problem.onesSum} → sağ kutulara`;
    case 'carry':
      return isEn
        ? `Carry ${problem.expected.carry} to the palm!`
        : `Elde ${problem.expected.carry} → elin içine`;
    case 'resultOnes':
      return isEn
        ? `Move ${problem.expected.resultOnes} down the arrow!`
        : `${problem.expected.resultOnes} → alt birler kutusuna`;
    case 'resultTens':
      return isEn
        ? `${problem.expected.carry} + ${problem.t1} + ${problem.t2} = ?`
        : `${problem.expected.carry} + ${problem.t1} + ${problem.t2} = ?`;
  }
}

export const EldeliToplamaGorselGame: React.FC<NewActivityCommonProps> = ({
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

  // Her oyuncunun kendi 5 kutusunun DOM referansı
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

      const nextProb = generateCarryingProblem(cur.recentSums);
      setPlayers((prev) =>
        prev.map((pl, i) =>
          i === pIdx
            ? {
                ...pl,
                questionIndex: pl.questionIndex + 1,
                recentSums: [...pl.recentSums.slice(-5), nextProb.sum],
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
                      text: `${pl.problem.a} + ${pl.problem.b} = ${pl.problem.sum}!`,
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
          const msg =
            slotId === 'carry'
              ? isEn ? 'Carry placed!' : 'Elde yerleşti!'
              : isEn ? 'Correct!' : 'Doğru!';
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
        if (slotId === 'onesSumTens' || slotId === 'onesSumOnes') {
          errMsg = `${cur.problem.o1} + ${cur.problem.o2} = ${cur.problem.onesSum}`;
        } else if (slotId === 'carry') {
          errMsg = isEn ? `Carry is ${cur.problem.expected.carry}` : `Elde: ${cur.problem.expected.carry}`;
        } else if (slotId === 'resultOnes') {
          errMsg = isEn ? `Ones: ${cur.problem.expected.resultOnes}` : `Birler: ${cur.problem.expected.resultOnes}`;
        } else {
          errMsg = `${cur.problem.expected.carry}+${cur.problem.t1}+${cur.problem.t2}=${cur.problem.expected.resultTens}`;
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

  // Çoklu dokunmatik (Multi-touch) pointer-tabanlı sürükle-bırak: 2 öğrenci aynı anda sürükleyebilir!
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

  /** Tek bir oyuncunun tam boyutlu oyuncak tahtası (1P ve 2P'de aynı büyük okunaklı yapı!) */
  const renderPlayerBoard = (pIdx: number) => {
    const p = players[pIdx];
    const theme = BOARD_THEMES[pIdx];
    const isTwoP = playerCount === 2;
    const nextSuggestedSlot = getNextSuggestedSlot(p);
    const carryArrowActive = p.slots.onesSumTens !== null && p.slots.carry === null;
    const onesArrowActive = p.slots.onesSumOnes !== null && p.slots.resultOnes === null;
    const tensCalcActive =
      p.slots.carry !== null && p.slots.resultOnes !== null && p.slots.resultTens === null;

    const assignedStudent = selectedStudentIds[pIdx]
      ? students.find((s) => s.id === selectedStudentIds[pIdx]) || null
      : null;
    const playerLabel = assignedStudent
      ? assignedStudent.name.split(' ')[0]
      : isEn
        ? `Student ${pIdx + 1}`
        : `${pIdx + 1}. Öğrenci`;

    const svgIdPrefix = `etg-p${pIdx}`;

    return (
      <div
        key={pIdx}
        className={`relative flex flex-col flex-1 min-w-0 min-h-0 h-full rounded-[22px] sm:rounded-[28px] p-1.5 sm:p-2 md:p-2.5 bg-gradient-to-b ${theme.frame} ${
          isTwoP ? 'w-full' : 'w-full max-w-[900px] mx-auto'
        }`}
        style={{
          border: `3px solid ${theme.frameBorder}`,
          boxShadow: `inset 0 3px 3px rgba(255,255,255,0.42), 0 7px 0 ${theme.frameShadow}, 0 14px 26px rgba(8,51,68,0.28)`,
        }}
      >
        {/* Girintili Açık Renk İç Yüzey */}
        <div
          className={`flex-1 min-h-0 flex flex-col justify-between gap-1 rounded-[16px] sm:rounded-[21px] bg-gradient-to-b ${theme.inner} px-1.5 sm:px-3 pt-1.5 sm:pt-2 pb-1.5 sm:pb-2 overflow-hidden`}
          style={{
            boxShadow: 'inset 0 3px 8px rgba(8,145,178,0.18), inset 0 -2px 3px rgba(255,255,255,0.9)',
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
                        : 'text-cyan-800'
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
                {/* SVG Katmanı */}
                <svg
                  viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${svgIdPrefix}-skin`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFE1C4" />
                      <stop offset="100%" stopColor="#F4B88A" />
                    </linearGradient>
                    <filter id={`${svgIdPrefix}-shadow`} x="-15%" y="-15%" width="130%" height="140%">
                      <feDropShadow dx="0" dy="3.5" stdDeviation="2" floodColor="#0E7490" floodOpacity="0.2" />
                    </filter>
                  </defs>

                  {/* El İkonu (Onlar Basamağının Üstünde) */}
                  <g filter={`url(#${svgIdPrefix}-shadow)`}>
                    <path
                      d="
                        M 98 87
                        L 98 30 A 7.5 7.5 0 0 1 113 30 L 113 46
                        L 113 17 A 7.5 7.5 0 0 1 128 17 L 128 42
                        L 128 10 A 8 8 0 0 1 144 10 L 144 42
                        L 144 20 A 7.5 7.5 0 0 1 159 20 L 159 54
                        L 167 63
                        L 180 48 A 8.5 8.5 0 0 1 193 59
                        L 173 87
                        C 167 98, 157 103, 141 103
                        C 113 103, 98 97, 98 87 Z
                      "
                      fill={`url(#${svgIdPrefix}-skin)`}
                      stroke="#C26D3A"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />
                    <line x1="113" y1="32" x2="113" y2="50" stroke="#D98A54" strokeWidth="1.5" strokeOpacity="0.55" />
                    <line x1="128" y1="28" x2="128" y2="48" stroke="#D98A54" strokeWidth="1.5" strokeOpacity="0.55" />
                    <line x1="144" y1="30" x2="144" y2="50" stroke="#D98A54" strokeWidth="1.5" strokeOpacity="0.55" />
                  </g>

                  {/* Ana 2x2 Izgara Basamak Başlıkları */}
                  <text x="142" y="122" textAnchor="middle" fill="#B91C1C" fontSize="13" fontWeight="900">
                    {isEn ? 'Tens Place' : 'Onlar Basamağı'}
                  </text>
                  <text x="236" y="122" textAnchor="middle" fill="#0369A1" fontSize="13" fontWeight="900">
                    {isEn ? 'Ones Place' : 'Birler Basamağı'}
                  </text>

                  {/* Sağ Ara Toplam Kutuları Basamak Başlıkları */}
                  <text x="432" y="157" textAnchor="middle" fill="#B91C1C" fontSize="12" fontWeight="900">
                    {isEn ? 'Tens' : 'Onlar'}
                  </text>
                  <text x="432" y="170" textAnchor="middle" fill="#B91C1C" fontSize="11.5" fontWeight="800">
                    {isEn ? 'Place' : 'Basamağı'}
                  </text>
                  <text x="528" y="157" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="900">
                    {isEn ? 'Ones' : 'Birler'}
                  </text>
                  <text x="528" y="170" textAnchor="middle" fill="#0369A1" fontSize="11.5" fontWeight="800">
                    {isEn ? 'Place' : 'Basamağı'}
                  </text>

                  {/* Sağ İki Kutu Çerçevesi */}
                  <rect
                    x="382"
                    y="141"
                    width="196"
                    height="127"
                    rx="18"
                    fill="#FFFFFF"
                    fillOpacity="0.68"
                    stroke={p.slots.onesSumTens !== null && p.slots.onesSumOnes !== null ? '#10B981' : '#7DD3FC'}
                    strokeWidth="2.5"
                    strokeDasharray={p.slots.onesSumTens !== null && p.slots.onesSumOnes !== null ? undefined : '7 5'}
                  />

                  {/* Birler Toplamı Mini İpucu */}
                  <text x="331" y="216" textAnchor="middle" fill={theme.titleColor} fontSize="17" fontWeight="900">
                    {`${p.problem.o1}+${p.problem.o2}=`}
                  </text>

                  {/* Artı İşareti (+) */}
                  <g filter={`url(#${svgIdPrefix}-shadow)`}>
                    <path
                      d="M 52 240 H 68 V 257 H 85 V 273 H 68 V 290 H 52 V 273 H 35 V 257 H 52 Z"
                      fill={theme.plusFill}
                      stroke={theme.plusStroke}
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path d="M 52 290 H 68 V 294 H 52 Z" fill={theme.plusShadow} />
                  </g>

                  {/* Toplama Çizgisi */}
                  <g filter={`url(#${svgIdPrefix}-shadow)`}>
                    <rect x="34" y="311" width="250" height="9" rx="4.5" fill={theme.plusFill} stroke={theme.plusStroke} strokeWidth="1.5" />
                  </g>

                  {/* Üst Dirsekli Ok (Sağ Onlar → El Avuç İçi) */}
                  <g opacity={carryArrowActive || p.slots.carry !== null ? 1 : 0.78}>
                    <path
                      d="M 432 141 L 432 67 L 208 67"
                      fill="none"
                      stroke={p.slots.carry !== null ? '#10B981' : carryArrowActive ? '#EC1C6A' : '#1E293B'}
                      strokeWidth={carryArrowActive ? '8' : '6'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={carryArrowActive ? '14 8' : undefined}
                    >
                      {carryArrowActive && (
                        <animate attributeName="stroke-dashoffset" from="44" to="0" dur="1.1s" repeatCount="indefinite" />
                      )}
                    </path>
                    <path
                      d="M 226 49 L 204 67 L 226 85"
                      fill="none"
                      stroke={p.slots.carry !== null ? '#10B981' : carryArrowActive ? '#EC1C6A' : '#1E293B'}
                      strokeWidth={carryArrowActive ? '8' : '6'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>

                  {/* Alt Dirsekli Ok (Sağ Birler → Sonuç Birler) */}
                  <g opacity={onesArrowActive || p.slots.resultOnes !== null ? 1 : 0.78}>
                    <path
                      d="M 528 268 L 528 368 L 292 368"
                      fill="none"
                      stroke={p.slots.resultOnes !== null ? '#10B981' : onesArrowActive ? '#0EA5E9' : '#1E293B'}
                      strokeWidth={onesArrowActive ? '8' : '6'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={onesArrowActive ? '14 8' : undefined}
                    >
                      {onesArrowActive && (
                        <animate attributeName="stroke-dashoffset" from="44" to="0" dur="1.1s" repeatCount="indefinite" />
                      )}
                    </path>
                    <path
                      d="M 310 350 L 288 368 L 310 386"
                      fill="none"
                      stroke={p.slots.resultOnes !== null ? '#10B981' : onesArrowActive ? '#0EA5E9' : '#1E293B'}
                      strokeWidth={onesArrowActive ? '8' : '6'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>

                {/* Verilen 2×2 Sarı 3D Toplanan Blokları */}
                <YellowAddendTile
                  digit={p.problem.t1}
                  highlight={tensCalcActive}
                  style={{ left: pctX(102), top: pctY(131), width: pctX(80), height: pctY(80) }}
                />
                <YellowAddendTile
                  digit={p.problem.o1}
                  highlight={nextSuggestedSlot === 'onesSumTens' || nextSuggestedSlot === 'onesSumOnes'}
                  style={{ left: pctX(196), top: pctY(131), width: pctX(80), height: pctY(80) }}
                />
                <YellowAddendTile
                  digit={p.problem.t2}
                  highlight={tensCalcActive}
                  style={{ left: pctX(102), top: pctY(222), width: pctX(80), height: pctY(80) }}
                />
                <YellowAddendTile
                  digit={p.problem.o2}
                  highlight={nextSuggestedSlot === 'onesSumTens' || nextSuggestedSlot === 'onesSumOnes'}
                  style={{ left: pctX(196), top: pctY(222), width: pctX(80), height: pctY(80) }}
                />

                {/* 5 Etkileşimli Hedef Kutusu */}
                {ALL_SLOT_IDS.map((id) => {
                  const cfg = SLOT_COORDS[id];
                  const val = p.slots[id];
                  const isHovered = p.hoveredSlot === id;
                  const isSlotSelected = p.selectedSlot === id && val === null;
                  const isSuggested = nextSuggestedSlot === id;
                  const isShaking = p.shakingSlot === id;
                  const isCarry = Boolean(cfg.isCircle);
                  const isTensHintActive = id === 'resultTens' && tensCalcActive;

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
                        isCarry ? 'rounded-full' : 'rounded-[22%]'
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
                                : isSuggested || isTensHintActive
                                  ? `3px dashed ${theme.accentRing}`
                                  : isCarry
                                    ? '3px solid #C26D3A'
                                    : '3px dashed #67B7CE',
                        boxShadow:
                          val !== null
                            ? 'none'
                            : isSlotSelected
                              ? '0 0 0 6px rgba(245,158,11,0.36), inset 0 3px 6px rgba(245,158,11,0.2)'
                              : isHovered
                                ? '0 0 0 5px rgba(245,158,11,0.28), inset 0 3px 6px rgba(245,158,11,0.18)'
                                : isSuggested
                                  ? '0 0 0 4px rgba(14,165,233,0.2), inset 0 3px 6px rgba(14,165,233,0.1)'
                                  : 'inset 0 3px 7px rgba(8,145,178,0.14)',
                        transform: isHovered || isSlotSelected ? 'scale(1.06)' : undefined,
                      }}
                    >
                      {val !== null ? (
                        <DigitTile3D
                          digit={val}
                          sizeClass="w-full h-full"
                          radiusClass={isCarry ? 'rounded-full' : 'rounded-[22%]'}
                          textClass=""
                          extrudePx={isCarry ? 4 : 5}
                          className="!pointer-events-none !text-[length:min(64cqh,64cqw)]"
                        />
                      ) : (
                        <span
                          className={`font-black leading-none select-none pointer-events-none ${
                            isHovered || isSlotSelected
                              ? 'text-amber-500 animate-pulse'
                              : isSuggested
                                ? 'text-sky-400 animate-pulse'
                                : 'text-cyan-200'
                          }`}
                          style={{ fontSize: 'min(44cqh, 44cqw)' }}
                        >
                          {isCarry ? (isEn ? 'C' : 'E') : '?'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Alt Girintili 0–9 Renkli 3D Rakam Tepsisi (Tam Genişlik Tek Satır!) */}
          <div
            className={`shrink-0 rounded-xl sm:rounded-2xl bg-gradient-to-b ${theme.tray} px-1.5 sm:px-2 py-1.5 flex flex-nowrap items-center justify-center gap-1 sm:gap-1.5`}
            style={{
              border: `2px solid ${theme.trayBorder}`,
              boxShadow: 'inset 0 3px 6px rgba(8,145,178,0.18), 0 1px 0 rgba(255,255,255,0.9)',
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

      {/* İnce, Yer Kaplamayan Üst Kontrol Çubuğu */}
      <header className="relative z-20 shrink-0 px-1.5 sm:px-3 pt-1 pb-1">
        <div className="w-full max-w-[1920px] mx-auto bg-white/95 backdrop-blur-md border-2 border-cyan-200/90 rounded-2xl px-2 sm:px-3 py-1 shadow-[0_4px_14px_rgba(8,145,178,0.14)] flex items-center justify-between gap-2">
          {/* Sol: Gezinme + Başlık */}
          <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
            {onPrevActivity && (
              <button
                type="button"
                onClick={onPrevActivity}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-cyan-50 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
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
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-cyan-50 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
                title={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
                aria-label={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <h1 className="hidden lg:block pl-2 ml-0.5 border-l border-slate-200 text-sm font-black text-slate-900 whitespace-nowrap">
              {isEn ? 'Addition with Regrouping (≤ 99)' : 'Eldeli Toplama İşlemi (≤ 99)'}
            </h1>
          </div>

          {/* Orta: 1 Kişi / 2 Kişi Seçici */}
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => handleModeChange(1)}
              className={`px-2.5 sm:px-3 py-1 rounded-lg font-black text-xs flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                playerCount === 1
                  ? 'bg-cyan-600 text-white shadow-sm'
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
                  ? 'bg-orange-500 text-white shadow-sm'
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

      {/* Ana Oyun Alanı — Tüm Ekran Genişliğini Kullanarak Boyutları Küçültmeden Sığdırır */}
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

      {/* Sınıf Öğrenci Seçici (Yüksek Ekranlarda Yer Kaplamayan Ayrı Satır) */}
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
            className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 text-center border-4 border-cyan-300"
            style={{ boxShadow: '0 12px 0 #0891B2, 0 24px 48px rgba(0,0,0,0.32)' }}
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
                ? `${TOTAL_QUESTIONS} regrouping additions finished!`
                : `${TOTAL_QUESTIONS} eldeli toplama işlemi tamamlandı!`}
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
                    <div className="text-3xl font-black text-cyan-700 tabular-nums">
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
                className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-b from-cyan-400 to-cyan-600 hover:from-cyan-500 hover:to-cyan-700 text-white font-black text-sm shadow-[0_4px_0_#0E7490] cursor-pointer"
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

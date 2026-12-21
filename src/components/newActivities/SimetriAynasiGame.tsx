import React, { useState, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Eye, Sparkles, ArrowRight, RotateCcw, AlertCircle } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type Mode = 'mirror' | 'axis';

interface MirrorLevel {
  id: string;
  name: string;
  orientation: 'vertical' | 'horizontal';
  rows: number;
  cols: number;
  color: string;
  /** Left half (for vertical) or Top half (for horizontal) coordinates [row, col] */
  givenCells: [number, number][];
}

const MIRROR_LEVELS: MirrorLevel[] = [
  {
    id: 'kalp',
    name: 'Kalp Deseni',
    orientation: 'vertical',
    rows: 6,
    cols: 6,
    color: '#e11d48',
    givenCells: [[1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 1], [3, 2], [4, 2]],
  },
  {
    id: 'cam',
    name: 'Çam Ağacı',
    orientation: 'vertical',
    rows: 6,
    cols: 6,
    color: '#059669',
    givenCells: [[0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 1], [3, 2], [4, 2], [5, 2]],
  },
  {
    id: 'kelebek',
    name: 'Kelebek',
    orientation: 'vertical',
    rows: 6,
    cols: 6,
    color: '#7c3aed',
    givenCells: [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2], [3, 1], [3, 2], [4, 0], [4, 1]],
  },
  {
    id: 'roket',
    name: 'Uzay Roketi',
    orientation: 'vertical',
    rows: 6,
    cols: 6,
    color: '#2563eb',
    givenCells: [[0, 2], [1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [3, 2], [4, 0], [4, 1], [4, 2], [5, 0]],
  },
  {
    id: 'tac',
    name: 'Kral Tacı',
    orientation: 'vertical',
    rows: 6,
    cols: 6,
    color: '#d97706',
    givenCells: [[1, 0], [2, 0], [2, 2], [3, 0], [3, 1], [3, 2], [4, 0], [4, 1], [4, 2]],
  },
  {
    id: 'ev',
    name: 'Simetrik Ev',
    orientation: 'vertical',
    rows: 6,
    cols: 6,
    color: '#ea580c',
    givenCells: [[0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 1], [4, 1], [5, 1], [5, 2]],
  },
  {
    id: 'elmas',
    name: 'Elmas Taşı',
    orientation: 'horizontal',
    rows: 6,
    cols: 6,
    color: '#0891b2',
    givenCells: [[0, 2], [0, 3], [1, 1], [1, 2], [1, 3], [1, 4], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5]],
  },
  {
    id: 'gemi',
    name: 'Yansıyan Gemi',
    orientation: 'horizontal',
    rows: 6,
    cols: 6,
    color: '#0284c7',
    givenCells: [[0, 2], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3], [2, 4]],
  },
  {
    id: 'cicek',
    name: 'Dört Yaprak',
    orientation: 'horizontal',
    rows: 6,
    cols: 6,
    color: '#db2777',
    givenCells: [[0, 1], [0, 4], [1, 1], [1, 2], [1, 3], [1, 4], [2, 2], [2, 3]],
  },
  {
    id: 'robot',
    name: 'Robot Yüzü',
    orientation: 'vertical',
    rows: 6,
    cols: 6,
    color: '#4f46e5',
    givenCells: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 2], [3, 0], [3, 1], [3, 2], [4, 1], [4, 2]],
  },
];

interface AxisQuestion {
  id: string;
  prompt: string;
  shape: 'square' | 'rectangle' | 'heart' | 'letterA' | 'letterE' | 'letterF' | 'isosceles' | 'arrow';
  line: 'vertical' | 'horizontal' | 'diagonal' | 'offCenter';
  isSymmetry: boolean;
  explanation: string;
}

const AXIS_QUESTIONS: AxisQuestion[] = [
  {
    id: 'ax1',
    prompt: 'Kesikli çizgi bu kalbin simetri doğrusu mudur?',
    shape: 'heart',
    line: 'vertical',
    isSymmetry: true,
    explanation: 'Evet! Dikey çizgiden katlandığında iki yarı tam üst üste gelir.',
  },
  {
    id: 'ax2',
    prompt: 'Kesikli çizgi bu kalbin simetri doğrusu mudur?',
    shape: 'heart',
    line: 'horizontal',
    isSymmetry: false,
    explanation: 'Hayır. Yatay katlandığında üst kısım ile alt sivri uç eşleşmez.',
  },
  {
    id: 'ax3',
    prompt: 'Köşegen çizgi bu karenin simetri doğrusu mudur?',
    shape: 'square',
    line: 'diagonal',
    isSymmetry: true,
    explanation: 'Evet! Karenin köşegenleri de simetri doğrusudur.',
  },
  {
    id: 'ax4',
    prompt: 'Köşegen çizgi bu dikdörtgenin simetri doğrusu mudur?',
    shape: 'rectangle',
    line: 'diagonal',
    isSymmetry: false,
    explanation: 'Hayır! Dikdörtgen köşegenden katlanınca köşeler üst üste gelmez.',
  },
  {
    id: 'ax5',
    prompt: 'Dikey çizgi "A" harfinin simetri doğrusu mudur?',
    shape: 'letterA',
    line: 'vertical',
    isSymmetry: true,
    explanation: 'Evet! A harfinin sol ve sağ tarafı birbirinin ayna görüntüsüdür.',
  },
  {
    id: 'ax6',
    prompt: 'Yatay çizgi "E" harfinin simetri doğrusu mudur?',
    shape: 'letterE',
    line: 'horizontal',
    isSymmetry: true,
    explanation: 'Evet! E harfi ortadan yatay katlandığında üst ve alt yarı çakışır.',
  },
  {
    id: 'ax7',
    prompt: 'Dikey çizgi "F" harfinin simetri doğrusu mudur?',
    shape: 'letterF',
    line: 'vertical',
    isSymmetry: false,
    explanation: 'Hayır! F harfinin kolları sadece sağ tarafa uzanır.',
  },
  {
    id: 'ax8',
    prompt: 'Bu çizgi ikizkenar üçgenin simetri doğrusu mudur?',
    shape: 'isosceles',
    line: 'vertical',
    isSymmetry: true,
    explanation: 'Evet! Tepe noktasından tabana inen dikey doğru üçgeni iki eş parçaya böler.',
  },
  {
    id: 'ax9',
    prompt: 'Yatay çizgi bu okun simetri doğrusu mudur?',
    shape: 'arrow',
    line: 'horizontal',
    isSymmetry: true,
    explanation: 'Evet! Okun üst ve alt yarısı birbirinin aynısıdır.',
  },
  {
    id: 'ax10',
    prompt: 'Bu çizgi karenin simetri doğrusu mudur?',
    shape: 'square',
    line: 'offCenter',
    isSymmetry: false,
    explanation: 'Hayır! Simetri doğrusu şekli tam ortadan iki eş parçaya bölmelidir.',
  },
];

function cellKey(r: number, c: number) {
  return `${r},${c}`;
}

export const SimetriAynasiGame: React.FC<NewActivityCommonProps> = ({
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
  const [mode, setMode] = useState<Mode>('mirror');
  const [levelIdx, setLevelIdx] = useState(0);
  const [painted, setPainted] = useState<Set<string>>(() => new Set());
  const [isPointerDown, setIsPointerDown] = useState(false);
  const [paintAction, setPaintAction] = useState<'add' | 'remove'>('add');
  const [showGhostHint, setShowGhostHint] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [score, setScore] = useState(0);
  const [solvedMirror, setSolvedMirror] = useState<Set<string>>(() => new Set());

  // Axis mode states
  const [axisIdx, setAxisIdx] = useState(0);
  const [axisChoice, setAxisChoice] = useState<boolean | null>(null);

  const level = MIRROR_LEVELS[levelIdx];
  const axisQ = AXIS_QUESTIONS[axisIdx];

  const givenSet = useMemo(() => {
    return new Set(level.givenCells.map(([r, c]) => cellKey(r, c)));
  }, [level]);

  const targetSet = useMemo(() => {
    const s = new Set<string>();
    for (const [r, c] of level.givenCells) {
      if (level.orientation === 'vertical') {
        s.add(cellKey(r, level.cols - 1 - c));
      } else {
        s.add(cellKey(level.rows - 1 - r, c));
      }
    }
    return s;
  }, [level]);

  const isTargetHalf = useCallback(
    (r: number, c: number) => {
      if (level.orientation === 'vertical') return c >= level.cols / 2;
      return r >= level.rows / 2;
    },
    [level]
  );

  const applyCell = useCallback(
    (r: number, c: number, action: 'add' | 'remove') => {
      if (!isTargetHalf(r, c)) return;
      const key = cellKey(r, c);
      setPainted((prev) => {
        const next = new Set(prev);
        if (action === 'add') next.add(key);
        else next.delete(key);
        return next;
      });
      setFeedback(null);
    },
    [isTargetHalf]
  );

  const handleCellDown = (r: number, c: number) => {
    if (!isTargetHalf(r, c)) return;
    const key = cellKey(r, c);
    const action: 'add' | 'remove' = painted.has(key) ? 'remove' : 'add';
    setIsPointerDown(true);
    setPaintAction(action);
    applyCell(r, c, action);
    playMp3?.('/op.mp3');
  };

  const handleCheckMirror = () => {
    let missing = 0;
    let extra = 0;
    for (const k of targetSet) {
      if (!painted.has(k)) missing++;
    }
    for (const k of painted) {
      if (!targetSet.has(k)) extra++;
    }

    if (missing === 0 && extra === 0) {
      playMp3?.('/alkis.mp3');
      confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
      if (!solvedMirror.has(level.id)) {
        setScore((s) => s + 20);
        setSolvedMirror((prev) => new Set(prev).add(level.id));
        onAnswerRecorded?.(true, 0);
      }
      setFeedback({ type: 'ok', text: `Harika! "${level.name}" simetrisi eksiksiz tamamlandı!` });
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      const parts: string[] = [];
      if (missing > 0) parts.push(`${missing} kare eksik`);
      if (extra > 0) parts.push(`${extra} fazla kare boyalı`);
      setFeedback({ type: 'err', text: `Kontrol et: ${parts.join(', ')}. Ayna çizgisine uzaklıkları say!` });
    }
  };

  const goMirrorLevel = (idx: number) => {
    const safeIdx = (idx + MIRROR_LEVELS.length) % MIRROR_LEVELS.length;
    setLevelIdx(safeIdx);
    setPainted(new Set());
    setShowGhostHint(false);
    setFeedback(null);
  };

  const handleAxisAnswer = (answer: boolean) => {
    if (axisChoice !== null) return;
    setAxisChoice(answer);
    const correct = answer === axisQ.isSymmetry;
    if (correct) {
      playMp3?.('/alkis.mp3');
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.65 } });
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
    }
  };

  const handleReset = () => {
    if (mode === 'mirror') {
      setPainted(new Set());
      setShowGhostHint(false);
      setFeedback(null);
    } else {
      setAxisIdx(0);
      setAxisChoice(null);
    }
  };

  return (
    <NewActivityShell
      title="Simetri Aynası ve Desen Tamamlama"
      subject="Matematik"
      grade={grade}
      score={score}
      progressLabel={
        mode === 'mirror'
          ? `Desen ${levelIdx + 1}/${MIRROR_LEVELS.length}`
          : `Soru ${axisIdx + 1}/${AXIS_QUESTIONS.length}`
      }
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={handleReset}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-violet-50 via-white to-indigo-50"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setMode('mirror');
              setFeedback(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
              mode === 'mirror' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🪞 Deseni Tamamla
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('axis');
              setAxisChoice(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
              mode === 'axis' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ✂️ Simetri Doğrusu mu?
          </button>
        </div>
      }
    >
      {mode === 'mirror' ? (
        <div
          className="h-full flex flex-col lg:flex-row items-center justify-center gap-5 py-2"
          onPointerUp={() => setIsPointerDown(false)}
          onPointerLeave={() => setIsPointerDown(false)}
        >
          {/* Sol/Orta Etkileşimli Ayna Izgarası */}
          <div className="bg-white border-2 border-violet-200 rounded-3xl p-4 sm:p-6 shadow-lg flex flex-col items-center">
            <div className="mb-3 flex items-center justify-between w-full gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">{level.name}</h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-500">
                  {level.orientation === 'vertical'
                    ? 'Sağ taraftaki karelere dokunarak ayna görüntüsünü boya.'
                    : 'Alt taraftaki karelere dokunarak ayna görüntüsünü boya.'}
                </p>
              </div>
            </div>

            <div className="relative p-2 bg-slate-100 rounded-2xl border border-slate-200 touch-none">
              <div
                className="grid gap-1 sm:gap-1.5"
                style={{ gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: level.rows }).map((_, r) =>
                  Array.from({ length: level.cols }).map((__, c) => {
                    const key = cellKey(r, c);
                    const isGiven = givenSet.has(key);
                    const editable = isTargetHalf(r, c);
                    const isPainted = painted.has(key);
                    const isHint = showGhostHint && targetSet.has(key) && !isPainted;
                    const isMirrorBoundaryRight = level.orientation === 'vertical' && c === level.cols / 2 - 1;
                    const isMirrorBoundaryBottom = level.orientation === 'horizontal' && r === level.rows / 2 - 1;

                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={!editable}
                        onPointerDown={() => handleCellDown(r, c)}
                        onPointerEnter={() => {
                          if (isPointerDown && editable) applyCell(r, c, paintAction);
                        }}
                        className={`w-11 h-11 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl border-2 transition-all flex items-center justify-center ${
                          editable ? 'cursor-pointer hover:scale-[1.03]' : 'cursor-default'
                        } ${isMirrorBoundaryRight ? 'mr-1.5 sm:mr-2' : ''} ${
                          isMirrorBoundaryBottom ? 'mb-1.5 sm:mb-2' : ''
                        } ${
                          isGiven
                            ? 'border-black/15 shadow-inner'
                            : isPainted
                            ? 'border-black/20 shadow-md scale-[0.98]'
                            : isHint
                            ? 'bg-violet-100/90 border-dashed border-violet-400'
                            : editable
                            ? 'bg-white border-slate-200 hover:border-violet-300'
                            : 'bg-slate-50 border-slate-200/70'
                        }`}
                        style={{
                          backgroundColor: isGiven || isPainted ? level.color : undefined,
                        }}
                        aria-label={`Satır ${r + 1} Sütun ${c + 1}`}
                      >
                        {isHint && <span className="w-2.5 h-2.5 rounded-full bg-violet-400" />}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Simetri Aynası Çizgisi */}
              {level.orientation === 'vertical' ? (
                <div className="pointer-events-none absolute top-1 bottom-1 left-1/2 -translate-x-1/2 w-1.5 rounded-full bg-gradient-to-b from-rose-500 via-fuchsia-500 to-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.65)]" />
              ) : (
                <div className="pointer-events-none absolute left-1 right-1 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.65)]" />
              )}
            </div>
          </div>

          {/* Sağ Kontrol Paneli */}
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-5 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-slate-700">Boyanan Kare</span>
              <span className="text-lg font-black text-violet-700 tabular-nums">
                {painted.size} / {targetSet.size}
              </span>
            </div>

            {feedback && (
              <div
                className={`rounded-2xl p-3.5 text-sm font-bold flex items-start gap-2.5 border ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-rose-50 border-rose-300 text-rose-800'
                }`}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={handleCheckMirror}
                className="w-full py-3.5 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-black text-base shadow-md flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.98]"
              >
                <Sparkles className="w-5 h-5" />
                Kontrol Et
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowGhostHint((v) => !v)}
                  className="py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  {showGhostHint ? 'İpucunu Gizle' : 'İpucu Göster'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPainted(new Set());
                    setFeedback(null);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Temizle
                </button>
              </div>
            </div>

            {/* Desen Seçici */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Desenler</span>
                <button
                  type="button"
                  onClick={() => goMirrorLevel(levelIdx + 1)}
                  className="text-xs font-black text-violet-700 hover:text-violet-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  Sonraki Desen <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {MIRROR_LEVELS.map((lv, idx) => {
                  const done = solvedMirror.has(lv.id);
                  const active = idx === levelIdx;
                  return (
                    <button
                      key={lv.id}
                      type="button"
                      onClick={() => goMirrorLevel(idx)}
                      className={`py-2 rounded-xl text-xs font-black tabular-nums border transition cursor-pointer ${
                        active
                          ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                          : done
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* SİMETRİ DOĞRUSU BULMA MODU */
        <div className="h-full flex flex-col items-center justify-center gap-5 py-3">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 text-center max-w-2xl">
            {axisQ.prompt}
          </h2>

          <div className="bg-white border-2 border-violet-200 rounded-3xl p-6 sm:p-8 shadow-lg flex items-center justify-center w-full max-w-md">
            <svg viewBox="0 0 240 200" className="w-60 h-48 sm:w-72 sm:h-56">
              {/* Şekil */}
              {axisQ.shape === 'square' && (
                <rect x="60" y="40" width="120" height="120" rx="8" fill="#8b5cf6" fillOpacity="0.22" stroke="#6d28d9" strokeWidth="4" />
              )}
              {axisQ.shape === 'rectangle' && (
                <rect x="35" y="55" width="170" height="90" rx="8" fill="#0ea5e9" fillOpacity="0.22" stroke="#0369a1" strokeWidth="4" />
              )}
              {axisQ.shape === 'heart' && (
                <path
                  d="M120 165 C120 165 45 120 45 72 C45 46 66 30 90 30 C105 30 115 39 120 49 C125 39 135 30 150 30 C174 30 195 46 195 72 C195 120 120 165 120 165 Z"
                  fill="#f43f5e"
                  fillOpacity="0.24"
                  stroke="#e11d48"
                  strokeWidth="4"
                />
              )}
              {axisQ.shape === 'isosceles' && (
                <polygon points="120,30 45,165 195,165" fill="#10b981" fillOpacity="0.24" stroke="#047857" strokeWidth="4" strokeLinejoin="round" />
              )}
              {axisQ.shape === 'arrow' && (
                <polygon
                  points="40,75 130,75 130,45 200,100 130,155 130,125 40,125"
                  fill="#f59e0b"
                  fillOpacity="0.25"
                  stroke="#d97706"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              )}
              {axisQ.shape === 'letterA' && (
                <text x="120" y="152" textAnchor="middle" fontSize="145" fontWeight="900" fill="#4f46e5">
                  A
                </text>
              )}
              {axisQ.shape === 'letterE' && (
                <text x="120" y="152" textAnchor="middle" fontSize="145" fontWeight="900" fill="#0d9488">
                  E
                </text>
              )}
              {axisQ.shape === 'letterF' && (
                <text x="120" y="152" textAnchor="middle" fontSize="145" fontWeight="900" fill="#ea580c">
                  F
                </text>
              )}

              {/* Kesikli Simetri Çizgisi */}
              {axisQ.line === 'vertical' && (
                <line x1="120" y1="12" x2="120" y2="188" stroke="#e11d48" strokeWidth="4" strokeDasharray="9 7" strokeLinecap="round" />
              )}
              {axisQ.line === 'horizontal' && (
                <line x1="18" y1="100" x2="222" y2="100" stroke="#e11d48" strokeWidth="4" strokeDasharray="9 7" strokeLinecap="round" />
              )}
              {axisQ.line === 'diagonal' && (
                <line x1="30" y1="35" x2="210" y2="165" stroke="#e11d48" strokeWidth="4" strokeDasharray="9 7" strokeLinecap="round" />
              )}
              {axisQ.line === 'offCenter' && (
                <line x1="92" y1="12" x2="92" y2="188" stroke="#e11d48" strokeWidth="4" strokeDasharray="9 7" strokeLinecap="round" />
              )}
            </svg>
          </div>

          <div className="flex items-center gap-4 w-full max-w-md">
            <button
              type="button"
              onClick={() => handleAxisAnswer(true)}
              disabled={axisChoice !== null}
              className={`flex-1 py-4 rounded-2xl font-black text-lg border-2 transition cursor-pointer ${
                axisChoice === true
                  ? axisQ.isSymmetry
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-300 shadow-sm'
              }`}
            >
              ✓ Evet, Simetrik
            </button>
            <button
              type="button"
              onClick={() => handleAxisAnswer(false)}
              disabled={axisChoice !== null}
              className={`flex-1 py-4 rounded-2xl font-black text-lg border-2 transition cursor-pointer ${
                axisChoice === false
                  ? !axisQ.isSymmetry
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white hover:bg-rose-50 text-rose-800 border-rose-300 shadow-sm'
              }`}
            >
              ✗ Hayır, Değil
            </button>
          </div>

          {axisChoice !== null && (
            <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-sm font-bold text-slate-800">{axisQ.explanation}</p>
              <button
                type="button"
                onClick={() => {
                  setAxisIdx((i) => (i + 1) % AXIS_QUESTIONS.length);
                  setAxisChoice(null);
                }}
                className="shrink-0 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-black text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                Sonraki <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </NewActivityShell>
  );
};

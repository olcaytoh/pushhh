import React, { useState, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type JumpMode = 'toplama' | 'cikarma' | 'carpma' | 'kesir';

interface JumpProblem {
  mode: JumpMode;
  prompt: string;
  start: number;
  target: number;
  stepSize: number;
  maxTick: number;
  denom?: number; // for fractions 0..1
}

function generateProblem(mode: JumpMode, round: number): JumpProblem {
  const seed = (round + 1) * 17;
  if (mode === 'toplama') {
    const a = 2 + (seed % 9);
    const b = 2 + ((seed * 3) % 8);
    return {
      mode,
      prompt: `${a} + ${b} = ?`,
      start: a,
      target: a + b,
      stepSize: 1,
      maxTick: 20,
    };
  }
  if (mode === 'cikarma') {
    const a = 9 + (seed % 11);
    const b = 2 + ((seed * 5) % (a - 2));
    return {
      mode,
      prompt: `${a} − ${b} = ?`,
      start: a,
      target: a - b,
      stepSize: 1,
      maxTick: 20,
    };
  }
  if (mode === 'carpma') {
    const groups = 2 + (round % 4); // 2..5 jumps
    const step = 2 + ((round * 2) % 4); // step 2..5
    return {
      mode,
      prompt: `${groups} × ${step} = ? (${groups} kere ${step}’er zıpla!)`,
      start: 0,
      target: groups * step,
      stepSize: step,
      maxTick: Math.max(20, groups * step + step),
    };
  }
  // Kesir 0..1
  const denoms = [2, 3, 4, 5, 6, 8];
  const denom = denoms[round % denoms.length];
  const num = 1 + (round % (denom - 1));
  return {
    mode: 'kesir',
    prompt: `Kurbağayı 0 ile 1 arasında ${num}/${denom} kesrine zıplat!`,
    start: 0,
    target: num,
    stepSize: 1,
    maxTick: denom,
    denom,
  };
}

export const SayiDogrusuGame: React.FC<NewActivityCommonProps> = ({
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
  const [mode, setMode] = useState<JumpMode>(grade === 1 ? 'toplama' : grade >= 3 ? 'kesir' : 'toplama');
  const [round, setRound] = useState(0);
  const problem = useMemo(() => generateProblem(mode, round), [mode, round]);

  const [frogPos, setFrogPos] = useState<number>(problem.start);
  const [hops, setHops] = useState<{ from: number; to: number }[]>([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const resetForProblem = (nextMode: JumpMode, nextRound: number) => {
    const nextP = generateProblem(nextMode, nextRound);
    setMode(nextMode);
    setRound(nextRound);
    setFrogPos(nextP.start);
    setHops([]);
    setFeedback(null);
  };

  const doHop = (delta: number) => {
    const nextPos = frogPos + delta;
    if (nextPos < 0 || nextPos > problem.maxTick) return;
    playMp3?.('/op.mp3');
    setHops((prev) => [...prev, { from: frogPos, to: nextPos }]);
    setFrogPos(nextPos);
    setFeedback(null);
  };

  const handleCheck = () => {
    if (frogPos === problem.target) {
      playMp3?.('/alkis.mp3');
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      const ansText =
        problem.mode === 'kesir' && problem.denom
          ? `${problem.target}/${problem.denom}`
          : String(problem.target);
      setFeedback({ ok: true, text: `Doğru! Kurbağa ${ansText} noktasına ulaştı!` });
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      const hint =
        frogPos < problem.target
          ? 'Biraz daha ileri zıplamalısın!'
          : 'Fazla gittin, biraz geri zıpla!';
      setFeedback({ ok: false, text: hint });
    }
  };

  const ticks = Array.from({ length: problem.maxTick + 1 }, (_, i) => i);
  const lineLeft = 40;
  const lineRight = 760;
  const xForTick = (val: number) => lineLeft + (val / problem.maxTick) * (lineRight - lineLeft);

  return (
    <NewActivityShell
      title="Sayı Doğrusunda Zıplama"
      subject="Matematik"
      grade={grade}
      score={score}
      progressLabel={`Tur ${round + 1}`}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => resetForProblem(mode, round)}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-emerald-50 via-white to-teal-50"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 flex-wrap">
          {(
            [
              { id: 'toplama', label: '➕ Toplama' },
              { id: 'cikarma', label: '➖ Çıkarma' },
              { id: 'carpma', label: '✖️ Çarpma' },
              { id: 'kesir', label: '🍕 Kesirler (0–1)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => resetForProblem(tab.id, 0)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
                mode === tab.id ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="h-full flex flex-col items-center justify-center gap-5 py-2">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tabular-nums">
            {problem.prompt}
          </h2>
          <p className="text-sm font-semibold text-slate-500">
            Zıpla butonlarını kullan veya doğrudan sayı doğrusu üzerindeki noktaya tıkla.
          </p>
        </div>

        {/* Sayı Doğrusu SVG Sahnesi */}
        <div className="w-full max-w-5xl bg-white border-2 border-emerald-200 rounded-3xl p-4 sm:p-6 shadow-lg overflow-x-auto">
          <svg viewBox="0 0 800 220" className="w-full min-w-[640px] h-auto select-none">
            {/* Zıplama Yayları */}
            {hops.map((h, i) => {
              const x1 = xForTick(h.from);
              const x2 = xForTick(h.to);
              const mx = (x1 + x2) / 2;
              const isForward = h.to >= h.from;
              const arcY = 120 - Math.min(72, Math.abs(x2 - x1) * 0.45 + 24);
              return (
                <g key={i}>
                  <path
                    d={`M ${x1} 135 Q ${mx} ${arcY} ${x2} 135`}
                    fill="none"
                    stroke={isForward ? '#10b981' : '#f97316'}
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={mx}
                    y={arcY + 14}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="800"
                    fill={isForward ? '#047857' : '#c2410c'}
                  >
                    {isForward ? `+${h.to - h.from}` : `${h.to - h.from}`}
                  </text>
                </g>
              );
            })}

            {/* Ana Doğru */}
            <line x1={lineLeft - 14} y1="145" x2={lineRight + 14} y2="145" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />

            {/* Çentikler */}
            {ticks.map((t) => {
              const x = xForTick(t);
              const isStart = t === problem.start;
              const isCurrent = t === frogPos;
              const label =
                problem.mode === 'kesir' && problem.denom
                  ? t === 0
                    ? '0'
                    : t === problem.denom
                    ? '1'
                    : `${t}/${problem.denom}`
                  : String(t);

              return (
                <g
                  key={t}
                  onClick={() => {
                    if (t !== frogPos) {
                      playMp3?.('/op.mp3');
                      setHops((prev) => [...prev, { from: frogPos, to: t }]);
                      setFrogPos(t);
                      setFeedback(null);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <line
                    x1={x}
                    y1={isCurrent ? 130 : 136}
                    x2={x}
                    y2={isCurrent ? 160 : 154}
                    stroke={isCurrent ? '#059669' : '#334155'}
                    strokeWidth={isCurrent ? 4 : 2.5}
                  />
                  <circle cx={x} cy="145" r={isCurrent ? 8 : 5} fill={isCurrent ? '#10b981' : isStart ? '#0ea5e9' : '#cbd5e1'} />
                  <text
                    x={x}
                    y="182"
                    textAnchor="middle"
                    fontSize={problem.maxTick > 20 ? 12 : 15}
                    fontWeight="900"
                    fill={isCurrent ? '#047857' : '#334155'}
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {/* Kurbağa Karakteri */}
            <g transform={`translate(${xForTick(frogPos)}, 102)`} className="transition-transform duration-300">
              <circle cx="0" cy="0" r="24" fill="#10b981" stroke="#065f46" strokeWidth="3" />
              <circle cx="-10" cy="-16" r="8" fill="#10b981" stroke="#065f46" strokeWidth="2.5" />
              <circle cx="10" cy="-16" r="8" fill="#10b981" stroke="#065f46" strokeWidth="2.5" />
              <circle cx="-10" cy="-16" r="3.5" fill="#0f172a" />
              <circle cx="10" cy="-16" r="3.5" fill="#0f172a" />
              <path d="M -10 4 Q 0 13 10 4" fill="none" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Zıplama Kontrolleri */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => doHop(-problem.stepSize)}
            disabled={frogPos - problem.stepSize < 0}
            className="px-5 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white font-black text-base shadow-md transition cursor-pointer active:scale-95"
          >
            ← {problem.stepSize} Geri Zıpla
          </button>

          <button
            type="button"
            onClick={() => doHop(problem.stepSize)}
            disabled={frogPos + problem.stepSize > problem.maxTick}
            className="px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-black text-base shadow-md transition cursor-pointer active:scale-95"
          >
            {problem.stepSize} İleri Zıpla →
          </button>

          <button
            type="button"
            onClick={() => {
              setFrogPos(problem.start);
              setHops([]);
              setFeedback(null);
            }}
            className="px-4 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Başa Al
          </button>

          <button
            type="button"
            onClick={handleCheck}
            className="px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base shadow-md transition cursor-pointer active:scale-95"
          >
            Kontrol Et
          </button>
        </div>

        {feedback && (
          <div
            className={`w-full max-w-2xl rounded-2xl p-4 border flex items-center justify-between gap-3 ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
              {feedback.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              {feedback.text}
            </div>
            {feedback.ok && (
              <button
                type="button"
                onClick={() => resetForProblem(mode, round + 1)}
                className="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm inline-flex items-center gap-1 cursor-pointer"
              >
                Yeni Soru <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </NewActivityShell>
  );
};

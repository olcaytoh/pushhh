import React, { useState, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle2, AlertCircle, Plus, Minus } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

interface DataCategory {
  id: string;
  label: string;
  emoji: string;
  count: number;
  barColor: string;
}

interface DataScenario {
  id: string;
  title: string;
  categories: DataCategory[];
}

const SCENARIOS: DataScenario[] = [
  {
    id: 'meyveler',
    title: '2-A Sınıfının En Sevdiği Meyveler',
    categories: [
      { id: 'elma', label: 'Elma', emoji: '🍎', count: 6, barColor: 'bg-rose-500' },
      { id: 'muz', label: 'Muz', emoji: '🍌', count: 4, barColor: 'bg-amber-400' },
      { id: 'cilek', label: 'Çilek', emoji: '🍓', count: 7, barColor: 'bg-pink-500' },
      { id: 'uzum', label: 'Üzüm', emoji: '🍇', count: 3, barColor: 'bg-violet-500' },
    ],
  },
  {
    id: 'ulasim',
    title: 'Okula Geliş Araçları',
    categories: [
      { id: 'servis', label: 'Servis', emoji: '🚌', count: 7, barColor: 'bg-amber-500' },
      { id: 'yaya', label: 'Yürüyerek', emoji: '🚶', count: 5, barColor: 'bg-emerald-500' },
      { id: 'araba', label: 'Araba', emoji: '🚗', count: 4, barColor: 'bg-sky-500' },
      { id: 'bisiklet', label: 'Bisiklet', emoji: '🚲', count: 2, barColor: 'bg-indigo-500' },
    ],
  },
  {
    id: 'hayvanlar',
    title: 'Çiftlikteki Hayvanlar',
    categories: [
      { id: 'tavuk', label: 'Tavuk', emoji: '🐔', count: 8, barColor: 'bg-orange-500' },
      { id: 'koyun', label: 'Koyun', emoji: '🐑', count: 5, barColor: 'bg-sky-500' },
      { id: 'inek', label: 'İnek', emoji: '🐄', count: 3, barColor: 'bg-emerald-600' },
      { id: 'at', label: 'At', emoji: '🐴', count: 2, barColor: 'bg-amber-700' },
    ],
  },
  {
    id: 'sporlar',
    title: 'Sevilen Spor Dalları',
    categories: [
      { id: 'futbol', label: 'Futbol', emoji: '⚽', count: 6, barColor: 'bg-emerald-500' },
      { id: 'basket', label: 'Basketbol', emoji: '🏀', count: 5, barColor: 'bg-orange-500' },
      { id: 'yuzme', label: 'Yüzme', emoji: '🏊', count: 7, barColor: 'bg-cyan-500' },
      { id: 'tenis', label: 'Tenis', emoji: '🎾', count: 4, barColor: 'bg-lime-500' },
    ],
  },
];

function TallyMarks({ count }: { count: number }) {
  if (count === 0) return <span className="text-xs font-bold text-slate-400">0</span>;
  const groups = Math.floor(count / 5);
  const rem = count % 5;
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {Array.from({ length: groups }).map((_, g) => (
        <svg key={`g${g}`} viewBox="0 0 38 28" className="w-9 h-7">
          <line x1="5" y1="3" x2="5" y2="25" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <line x1="13" y1="3" x2="13" y2="25" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <line x1="21" y1="3" x2="21" y2="25" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <line x1="29" y1="3" x2="29" y2="25" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <line x1="2" y1="22" x2="34" y2="6" stroke="#e11d48" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      ))}
      {rem > 0 && (
        <svg viewBox={`0 0 ${rem * 9 + 4} 28`} className="h-7" style={{ width: `${rem * 9 + 4}px` }}>
          {Array.from({ length: rem }).map((_, idx) => (
            <line
              key={idx}
              x1={idx * 9 + 5}
              y1="3"
              x2={idx * 9 + 5}
              y2="25"
              stroke="#0f172a"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ))}
        </svg>
      )}
    </div>
  );
}

type Stage = 'tally' | 'chart' | 'quiz';

export const CeteleGrafikGame: React.FC<NewActivityCommonProps> = ({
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
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stage, setStage] = useState<Stage>('tally');
  const [tallies, setTallies] = useState<Record<string, number>>({});
  const [bars, setBars] = useState<Record<string, number>>({});
  const [quizStep, setQuizStep] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [score, setScore] = useState(0);

  const scenario = SCENARIOS[scenarioIdx];

  const shuffledIcons = useMemo(() => {
    const list: { key: string; emoji: string }[] = [];
    scenario.categories.forEach((cat) => {
      for (let i = 0; i < cat.count; i++) {
        list.push({ key: `${cat.id}-${i}`, emoji: cat.emoji });
      }
    });
    // Deterministic shuffle
    for (let i = list.length - 1; i > 0; i--) {
      const j = (i * 7 + scenarioIdx * 5) % (i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [scenario, scenarioIdx]);

  const quizQuestions = useMemo(() => {
    const sorted = [...scenario.categories].sort((a, b) => b.count - a.count);
    const maxCat = sorted[0];
    const minCat = sorted[sorted.length - 1];
    const total = scenario.categories.reduce((acc, c) => acc + c.count, 0);
    const diff = maxCat.count - minCat.count;

    return [
      {
        prompt: 'Grafiğe göre EN ÇOK hangisi var?',
        options: scenario.categories.map((c) => `${c.emoji} ${c.label}`),
        answer: `${maxCat.emoji} ${maxCat.label}`,
      },
      {
        prompt: 'Grafiğe göre EN AZ hangisi var?',
        options: scenario.categories.map((c) => `${c.emoji} ${c.label}`),
        answer: `${minCat.emoji} ${minCat.label}`,
      },
      {
        prompt: `En çok (${maxCat.label}) ile en az (${minCat.label}) arasındaki FARK kaçtır?`,
        options: [diff, diff + 1, Math.max(1, diff - 1), diff + 2].sort((a, b) => a - b).map(String),
        answer: String(diff),
      },
      {
        prompt: 'Tablodaki verilerin TOPLAMI kaçtır?',
        options: [total - 2, total, total + 1, total + 3].map(String),
        answer: String(total),
      },
    ];
  }, [scenario]);

  const resetScenario = (nextIdx: number) => {
    setScenarioIdx(nextIdx % SCENARIOS.length);
    setStage('tally');
    setTallies({});
    setBars({});
    setQuizStep(0);
    setFeedback(null);
  };

  const checkTally = () => {
    const allMatch = scenario.categories.every((c) => (tallies[c.id] || 0) === c.count);
    if (allMatch) {
      playMp3?.('/alkis.mp3');
      setScore((s) => s + 20);
      onAnswerRecorded?.(true, 0);
      setFeedback({ ok: true, text: 'Çetele tablosu eksiksiz! Şimdi sütun grafiğini çizelim.' });
      window.setTimeout(() => {
        setStage('chart');
        setFeedback(null);
      }, 900);
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setFeedback({ ok: false, text: 'Yukarıdaki simgeleri tek tek sayıp çetele sayılarını kontrol et!' });
    }
  };

  const checkChart = () => {
    const allMatch = scenario.categories.every((c) => (bars[c.id] || 0) === c.count);
    if (allMatch) {
      playMp3?.('/alkis.mp3');
      confetti({ particleCount: 45, spread: 55, origin: { y: 0.6 } });
      setScore((s) => s + 20);
      onAnswerRecorded?.(true, 0);
      setFeedback({ ok: true, text: 'Sütun grafiği harika! Şimdi grafiği yorumlayalım.' });
      window.setTimeout(() => {
        setStage('quiz');
        setFeedback(null);
      }, 900);
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setFeedback({ ok: false, text: 'Sütunların yüksekliği çetele tablosundaki sayılarla aynı olmalı!' });
    }
  };

  const handleQuizPick = (opt: string) => {
    const q = quizQuestions[quizStep];
    if (opt === q.answer) {
      playMp3?.('/alkis.mp3');
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      if (quizStep + 1 >= quizQuestions.length) {
        confetti({ particleCount: 65, spread: 70, origin: { y: 0.6 } });
        setFeedback({ ok: true, text: 'Tüm veri sorularını çözdün! Yeni veriye geçebilirsin.' });
      } else {
        setQuizStep((k) => k + 1);
        setFeedback(null);
      }
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setFeedback({ ok: false, text: 'Sütunların üstündeki sayılara bakıp tekrar dene!' });
    }
  };

  const maxBarRows = 9;

  return (
    <NewActivityShell
      title="Çetele Tablosu ve Sütun Grafiği"
      subject="Matematik"
      grade={grade}
      score={score}
      progressLabel={`Veri ${scenarioIdx + 1}/${SCENARIOS.length}`}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => resetScenario(scenarioIdx)}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-sky-50 via-white to-blue-50"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          {(
            [
              { id: 'tally', label: '1. Çetele' },
              { id: 'chart', label: '2. Sütun Grafiği' },
              { id: 'quiz', label: '3. Sorular' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setStage(s.id);
                setFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
                stage === s.id ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="h-full flex flex-col items-center justify-center gap-4 py-2">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 text-center">{scenario.title}</h2>

        {stage === 'tally' && (
          <div className="w-full max-w-4xl space-y-4">
            {/* Sayılacak Veriler */}
            <div className="bg-white border-2 border-sky-200 rounded-3xl p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-3xl sm:text-4xl">
                {shuffledIcons.map((it) => (
                  <span key={it.key} className="inline-block select-none">
                    {it.emoji}
                  </span>
                ))}
              </div>
            </div>

            {/* Çetele Tablosu */}
            <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-md divide-y divide-slate-100">
              {scenario.categories.map((cat) => {
                const val = tallies[cat.id] || 0;
                return (
                  <div key={cat.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 w-36">
                      <span className="text-2xl">{cat.emoji}</span>
                      <span className="font-black text-slate-800">{cat.label}</span>
                    </div>

                    <div className="flex-1 min-w-[140px]">
                      <TallyMarks count={val} />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playMp3?.('/op.mp3');
                          setTallies((prev) => ({ ...prev, [cat.id]: Math.max(0, (prev[cat.id] || 0) - 1) }));
                        }}
                        className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-800 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-black text-lg text-slate-900 tabular-nums">{val}</span>
                      <button
                        type="button"
                        onClick={() => {
                          playMp3?.('/op.mp3');
                          setTallies((prev) => ({ ...prev, [cat.id]: Math.min(12, (prev[cat.id] || 0) + 1) }));
                        }}
                        className="w-10 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={checkTally}
                className="px-8 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base shadow-md cursor-pointer"
              >
                Çeteleyi Kontrol Et
              </button>
            </div>
          </div>
        )}

        {stage === 'chart' && (
          <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
            {/* Referans Sayılar */}
            <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm space-y-2">
              <h3 className="text-sm font-black text-slate-600 uppercase">Çetele Özeti</h3>
              {scenario.categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                  <span className="font-bold text-slate-800">
                    {c.emoji} {c.label}
                  </span>
                  <span className="font-black text-sky-700 tabular-nums">{c.count}</span>
                </div>
              ))}
              <p className="text-xs font-semibold text-slate-500 pt-1">
                Sağdaki grafikte kutulara tıklayarak sütunları yükselt!
              </p>
            </div>

            {/* Etkileşimli Sütun Grafiği */}
            <div className="lg:col-span-2 bg-white border-2 border-sky-200 rounded-3xl p-5 shadow-md">
              <div className="grid grid-cols-4 gap-3 items-end">
                {scenario.categories.map((cat) => {
                  const h = bars[cat.id] || 0;
                  return (
                    <div key={cat.id} className="flex flex-col items-center gap-1">
                      <span className="text-sm font-black text-slate-800 tabular-nums">{h}</span>
                      <div className="w-full flex flex-col-reverse gap-1">
                        {Array.from({ length: maxBarRows }).map((_, idx) => {
                          const levelVal = idx + 1;
                          const filled = levelVal <= h;
                          return (
                            <button
                              key={levelVal}
                              type="button"
                              onClick={() => {
                                playMp3?.('/op.mp3');
                                setBars((prev) => ({
                                  ...prev,
                                  [cat.id]: prev[cat.id] === levelVal ? levelVal - 1 : levelVal,
                                }));
                                setFeedback(null);
                              }}
                              className={`h-6 sm:h-7 w-full rounded-md border transition cursor-pointer ${
                                filled
                                  ? `${cat.barColor} border-black/10 shadow-xs`
                                  : 'bg-slate-50 border-slate-200 hover:bg-sky-50'
                              }`}
                              aria-label={`${cat.label} ${levelVal}`}
                            />
                          );
                        })}
                      </div>
                      <span className="text-xl mt-1">{cat.emoji}</span>
                      <span className="text-xs font-black text-slate-700 truncate">{cat.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={checkChart}
                  className="px-8 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-base shadow-md cursor-pointer"
                >
                  Grafiği Kontrol Et
                </button>
              </div>
            </div>
          </div>
        )}

        {stage === 'quiz' && (
          <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-5 items-center">
            {/* Sabit Doğru Grafik Görünümü */}
            <div className="bg-white border-2 border-sky-200 rounded-3xl p-5 shadow-md">
              <div className="grid grid-cols-4 gap-3 items-end h-56 pt-4">
                {scenario.categories.map((cat) => (
                  <div key={cat.id} className="flex flex-col items-center justify-end h-full gap-1">
                    <span className="text-sm font-black text-slate-900 tabular-nums">{cat.count}</span>
                    <div
                      className={`w-12 sm:w-14 rounded-t-xl ${cat.barColor} transition-all`}
                      style={{ height: `${(cat.count / maxBarRows) * 100}%` }}
                    />
                    <span className="text-lg">{cat.emoji}</span>
                    <span className="text-xs font-black text-slate-700">{cat.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Yorum Sorusu */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-md space-y-4">
              <div className="text-xs font-black text-sky-700 uppercase">
                Soru {quizStep + 1} / {quizQuestions.length}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                {quizQuestions[quizStep].prompt}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {quizQuestions[quizStep].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleQuizPick(opt)}
                    className="py-3.5 px-4 rounded-2xl bg-slate-50 hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-400 font-black text-base text-slate-900 cursor-pointer transition active:scale-95"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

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
            {stage === 'quiz' && feedback.ok && (
              <button
                type="button"
                onClick={() => resetScenario(scenarioIdx + 1)}
                className="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm inline-flex items-center gap-1 cursor-pointer"
              >
                Yeni Veri Seti <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </NewActivityShell>
  );
};

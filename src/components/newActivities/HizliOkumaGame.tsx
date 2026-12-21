import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Play, Pause, Eye, Zap, Triangle, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type ReadTab = 'takistoskop' | 'piramit' | 'goz';

const FLASH_BANK = [
  { target: 'KELEBEK', distractors: ['KELER', 'KELEPÇE', 'BEBEK'] },
  { target: 'GÖKKUŞAĞI', distractors: ['GÖKYÜZÜ', 'KUŞAK', 'GÖLGE'] },
  { target: 'KÜTÜPHANE', distractors: ['KÜTÜK', 'HASTANE', 'KİTAPLIK'] },
  { target: 'MATEMATİK', distractors: ['MEKANİK', 'MANTIK', 'METRE'] },
  { target: 'CUMHURİYET', distractors: ['CEMİYET', 'HÜRRİYET', 'CÜMLE'] },
  { target: 'BİLGİSAYAR', distractors: ['BİLGİN', 'SAYILAR', 'BİLİM'] },
  { target: 'PENCERE', distractors: ['TENCERE', 'PERDE', 'PENÇE'] },
  { target: 'ARKADAŞLIK', distractors: ['ARKADAŞ', 'KARDEŞLİK', 'AĞAÇLIK'] },
  { target: 'MEVSİMLER', distractors: ['MEYVELER', 'MİSAFİR', 'MESLEKLER'] },
  { target: 'GÜNEŞLİ GÜN', distractors: ['GÜZEL GÜN', 'GÜNEŞ IŞIĞI', 'GÜNDÜZ'] },
  { target: 'KİTAP OKU', distractors: ['KİTAP YAZ', 'KÂĞIT KES', 'KUTU AÇ'] },
  { target: 'YEŞİL ORMAN', distractors: ['YEŞİL YAPRAK', 'GENİŞ ORMAN', 'YÜCE DAĞ'] },
];

const PYRAMIDS: string[][] = [
  [
    'Güneş',
    'Sıcak güneş',
    'Sabah sıcak güneş',
    'Parlak sabah sıcak güneş',
    'Gökyüzünde parlak güneş doğdu',
    'Kuşlar neşeyle dallarda şarkı söyledi',
    'Çocuklar okula gülümseyerek birlikte yürüdü',
  ],
  [
    'Kitap',
    'Yeni kitap',
    'Renkli yeni kitap',
    'Çok güzel renkli kitap',
    'Her akşam düzenli kitap okurum',
    'Yeni kelimeler öğrenmek beni mutlu eder',
    'Hızlı ve anlayarak okumak her gün gelişir',
  ],
  [
    'Deniz',
    'Mavi deniz',
    'Sakin mavi deniz',
    'Dalgalı serin mavi deniz',
    'Beyaz martılar denizde süzülüyor',
    'Küçük yelkenli rüzgârla hızla ilerliyor',
    'Ufuk çizgisinde güneş yavaşça batıyor',
  ],
];

export const HizliOkumaGame: React.FC<NewActivityCommonProps> = ({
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
  const [tab, setTab] = useState<ReadTab>('takistoskop');
  const [score, setScore] = useState(0);

  // Takistoskop
  const [flashMs, setFlashMs] = useState<number>(grade <= 2 ? 900 : 500);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashPhase, setFlashPhase] = useState<'ready' | 'showing' | 'choose'>('ready');
  const [flashFeedback, setFlashFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const flashTimer = useRef<number | null>(null);

  // Piramit
  const [pyramidIdx, setPyramidIdx] = useState(0);
  const [activeRow, setActiveRow] = useState(0);

  // Göz takip
  const [eyeRunning, setEyeRunning] = useState(false);
  const [eyePattern, setEyePattern] = useState<'horizontal' | 'infinity' | 'zigzag'>('horizontal');
  const [eyeSpeed, setEyeSpeed] = useState<number>(1.2);
  const [eyePos, setEyePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const rafRef = useRef<number | null>(null);

  const currentFlash = FLASH_BANK[flashIdx % FLASH_BANK.length];
  const flashOptions = (() => {
    const arr = [currentFlash.target, ...currentFlash.distractors];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i * 5 + flashIdx * 3) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  })();

  useEffect(() => {
    return () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!eyeRunning || tab !== 'goz') {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = ((now - start) / 1000) * eyeSpeed;
      let x = 50;
      let y = 50;
      if (eyePattern === 'horizontal') {
        x = 50 + Math.sin(t * 2.2) * 42;
        y = 25 + ((Math.floor(t * 0.7) % 3) * 25);
      } else if (eyePattern === 'infinity') {
        x = 50 + Math.sin(t * 1.8) * 40;
        y = 50 + Math.sin(t * 3.6) * 26;
      } else {
        const cycle = (t * 0.8) % 1;
        x = 12 + ((t * 38) % 76);
        y = 18 + cycle * 64;
      }
      setEyePos({ x, y });
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [eyeRunning, eyePattern, eyeSpeed, tab]);

  const startFlash = () => {
    playMp3?.('/op.mp3');
    setFlashFeedback(null);
    setFlashPhase('showing');
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      setFlashPhase('choose');
    }, flashMs);
  };

  const handleFlashPick = (choice: string) => {
    if (choice === currentFlash.target) {
      playMp3?.('/alkis.mp3');
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      setFlashFeedback({ ok: true, text: `Süper gözler! Doğru kelime: ${currentFlash.target}` });
      if ((flashIdx + 1) % 4 === 0) {
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.65 } });
      }
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setFlashFeedback({ ok: false, text: `Görünen kelime "${currentFlash.target}" idi. Tekrar dene!` });
    }
  };

  return (
    <NewActivityShell
      title="Hızlı Okuma ve Göz Egzersizi"
      subject="Türkçe"
      grade={grade}
      score={score}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        setFlashPhase('ready');
        setFlashFeedback(null);
        setActiveRow(0);
        setEyeRunning(false);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-cyan-50 via-white to-sky-50"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 flex-wrap">
          <button
            type="button"
            onClick={() => setTab('takistoskop')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer ${
              tab === 'takistoskop' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Takistoskop
          </button>
          <button
            type="button"
            onClick={() => setTab('piramit')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer ${
              tab === 'piramit' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Triangle className="w-3.5 h-3.5" /> Kelime Piramidi
          </button>
          <button
            type="button"
            onClick={() => setTab('goz')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer ${
              tab === 'goz' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Göz Takip
          </button>
        </div>
      }
    >
      {tab === 'takistoskop' && (
        <div className="h-full flex flex-col items-center justify-center gap-5 py-2 max-w-2xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-extrabold text-slate-500 uppercase">Gösterim Süresi:</span>
            {[1200, 800, 500, 300].map((ms) => (
              <button
                key={ms}
                type="button"
                onClick={() => setFlashMs(ms)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black tabular-nums border cursor-pointer ${
                  flashMs === ms
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-cyan-50'
                }`}
              >
                {ms} ms
              </button>
            ))}
          </div>

          {/* Odak Kutusu */}
          <div className="w-full h-44 bg-slate-900 border-4 border-cyan-400 rounded-3xl shadow-xl flex items-center justify-center relative">
            <div className="absolute top-3 w-3 h-3 rounded-full bg-rose-500" />
            {flashPhase === 'ready' && (
              <button
                type="button"
                onClick={startFlash}
                className="px-7 py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xl shadow-lg inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5" /> Kelimeyi Göster
              </button>
            )}
            {flashPhase === 'showing' && (
              <span className="text-4xl sm:text-5xl font-black text-white tracking-wider">
                {currentFlash.target}
              </span>
            )}
            {flashPhase === 'choose' && (
              <span className="text-xl sm:text-2xl font-black text-cyan-300">
                Ekranda hangi kelime belirdi?
              </span>
            )}
          </div>

          {flashPhase === 'choose' && (
            <div className="w-full grid grid-cols-2 gap-3">
              {flashOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleFlashPick(opt)}
                  className="py-4 px-4 rounded-2xl bg-white hover:bg-cyan-50 border-2 border-cyan-200 hover:border-cyan-500 font-black text-lg sm:text-xl text-slate-900 shadow-sm cursor-pointer transition active:scale-95"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {flashFeedback && (
            <div
              className={`w-full rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                flashFeedback.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                {flashFeedback.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                {flashFeedback.text}
              </div>
              <button
                type="button"
                onClick={() => {
                  setFlashIdx((i) => (i + 1) % FLASH_BANK.length);
                  setFlashPhase('ready');
                  setFlashFeedback(null);
                }}
                className="shrink-0 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-black text-sm inline-flex items-center gap-1 cursor-pointer"
              >
                Sonraki <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'piramit' && (
        <div className="max-w-3xl mx-auto py-2 space-y-4">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Ortadaki kırmızı çizgiye bakarak her satırı tek bakışta oku!
            </h2>
          </div>

          <div className="relative bg-white border-2 border-cyan-200 rounded-3xl p-6 shadow-md space-y-2.5 overflow-hidden">
            {/* Dikey Odak Çizgisi */}
            <div className="pointer-events-none absolute top-4 bottom-4 left-1/2 -translate-x-1/2 w-0.5 bg-rose-400/70" />

            {PYRAMIDS[pyramidIdx].map((line, idx) => {
              const isCurrent = idx === activeRow;
              return (
                <button
                  key={line}
                  type="button"
                  onClick={() => setActiveRow(idx)}
                  className={`relative z-10 w-full py-2.5 px-4 rounded-xl text-center transition cursor-pointer ${
                    isCurrent
                      ? 'bg-cyan-100 text-slate-950 font-black text-lg sm:text-2xl shadow-xs'
                      : 'text-slate-500 font-bold text-base sm:text-lg hover:bg-slate-50'
                  }`}
                >
                  {line}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                if (activeRow + 1 < PYRAMIDS[pyramidIdx].length) {
                  setActiveRow((r) => r + 1);
                } else {
                  setPyramidIdx((p) => (p + 1) % PYRAMIDS.length);
                  setActiveRow(0);
                  setScore((s) => s + 15);
                }
              }}
              className="px-6 py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white font-black text-base shadow-md cursor-pointer"
            >
              {activeRow + 1 < PYRAMIDS[pyramidIdx].length ? 'Sonraki Satıra İn ↓' : 'Yeni Piramide Geç →'}
            </button>
          </div>
        </div>
      )}

      {tab === 'goz' && (
        <div className="max-w-4xl mx-auto py-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'horizontal', label: 'Satır Takibi' },
                  { id: 'infinity', label: 'Sonsuzluk (∞)' },
                  { id: 'zigzag', label: 'Zikzak' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setEyePattern(p.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black border cursor-pointer ${
                    eyePattern === p.id
                      ? 'bg-cyan-600 text-white border-cyan-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {[
                { val: 0.75, label: 'Yavaş' },
                { val: 1.25, label: 'Orta' },
                { val: 1.9, label: 'Hızlı' },
              ].map((sp) => (
                <button
                  key={sp.label}
                  type="button"
                  onClick={() => setEyeSpeed(sp.val)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                    eyeSpeed === sp.val
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setEyeRunning((r) => !r)}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                {eyeRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {eyeRunning ? 'Durdur' : 'Başlat'}
              </button>
            </div>
          </div>

          <div className="relative w-full h-80 sm:h-96 bg-slate-950 rounded-3xl border-4 border-cyan-400 shadow-xl overflow-hidden">
            <div className="absolute top-3 inset-x-0 text-center text-xs font-bold text-slate-400">
              Başını sabit tut, yalnızca gözlerinle parlak noktayı takip et!
            </div>
            <div
              style={{ left: `${eyePos.x}%`, top: `${eyePos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-amber-300 to-rose-500 border-4 border-white shadow-[0_0_24px_rgba(251,191,36,0.9)]"
            />
          </div>
        </div>
      )}
    </NewActivityShell>
  );
};

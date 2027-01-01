import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, AlertCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type Mode = 'bag' | 'scenarios';

interface BagItem {
  id: string;
  name: string;
  emoji: string;
  essential: boolean;
  note: string;
}

const BAG_ITEMS: BagItem[] = [
  { id: 'su', name: 'İçme Suyu', emoji: '💧', essential: true, note: 'Temiz içme suyu en temel yaşam ihtiyacıdır.' },
  { id: 'fener', name: 'El Feneri', emoji: '🔦', essential: true, note: 'Elektrikler kesildiğinde karanlıkta yol gösterir.' },
  { id: 'duduk', name: 'Düdük', emoji: '📯', essential: true, note: 'Sesimizi duyurmak ve yerimizi bildirmek için şarttır.' },
  { id: 'ilkyardim', name: 'İlk Yardım Çantası', emoji: '🩹', essential: true, note: 'Küçük yaralanmalara hemen müdahale edilir.' },
  { id: 'pil', name: 'Yedek Pil', emoji: '🔋', essential: true, note: 'El feneri ve radyo için yedek enerji sağlar.' },
  { id: 'battaniye', name: 'Battaniye', emoji: '🧣', essential: true, note: 'Soğuk havada vücut ısımızı korur.' },
  { id: 'gida', name: 'Bozulmayan Gıda', emoji: '🥫', essential: true, note: 'Konserve ve kuru gıda uzun süre dayanır.' },
  { id: 'radyo', name: 'Pilli Radyo', emoji: '📻', essential: true, note: 'Resmi duyuruları takip etmek için kullanılır.' },
  { id: 'konsol', name: 'Oyun Konsolu', emoji: '🎮', essential: false, note: 'Acil durumda hayati bir ihtiyaç değildir.' },
  { id: 'vazo', name: 'Porselen Vazo', emoji: '🏺', essential: false, note: 'Ağırdır, kırılabilir ve çantada yer kaplar.' },
  { id: 'kaykay', name: 'Kaykay', emoji: '🛹', essential: false, note: 'Deprem çantasına sığmaz ve gerekli değildir.' },
  { id: 'pasta', name: 'Yaş Pasta', emoji: '🎂', essential: false, note: 'Çabuk bozulur, afet çantasına konmaz.' },
];

const ESSENTIAL_COUNT = BAG_ITEMS.filter((i) => i.essential).length;

interface SafetyScenario {
  id: string;
  title: string;
  prompt: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const SCENARIOS: SafetyScenario[] = [
  {
    id: 's1',
    title: 'Deprem Anında Sınıftayız',
    prompt: 'Sınıfta ders işlerken deprem sarsıntısı başladı. İlk olarak ne yapmalısın?',
    options: [
      'Pencereye koşup dışarı bakmalıyım',
      'Sağlam sıranın yanında ÇÖK – KAPAN – TUTUN yapmalıyım',
      'Hemen merdivenlere koşmalıyım',
    ],
    correctIdx: 1,
    explanation: 'Sarsıntı bitene kadar sağlam bir eşyanın yanında Çök–Kapan–Tutun hareketi yapılır.',
  },
  {
    id: 's2',
    title: 'Deprem Sonrası Binadan Çıkış',
    prompt: 'Sarsıntı tamamen durdu ve binayı terk edeceğiz. Neyi KESİNLİKLE kullanmamalıyız?',
    options: ['Asansörü', 'Öğretmenimizin gösterdiği çıkış kapısını', 'Toplanma alanına giden yolu'],
    correctIdx: 0,
    explanation: 'Deprem sırasında ve sonrasında asansör kesinlikle kullanılmaz.',
  },
  {
    id: 's3',
    title: 'Acil Durum Numarası',
    prompt: 'Yangın, deprem, sel veya sağlık acil durumunda Türkiye’de tek bir numarayı ararız. Hangisidir?',
    options: ['112', '150', '188'],
    correctIdx: 0,
    explanation: 'Türkiye’de itfaiye, ambulans, polis ve AFAD için tek acil çağrı numarası 112’dir.',
  },
  {
    id: 's4',
    title: 'Deprem Öncesi Ev Güvenliği',
    prompt: 'Evde deprem öncesi hangi önlemi almalıyız?',
    options: [
      'Kitaplık ve ağır dolapları duvara sabitlemeliyiz',
      'Deprem çantasını en üst rafa kaldırmalıyız',
      'Yatağın üstüne ağır tablolar asmalıyız',
    ],
    correctIdx: 0,
    explanation: 'Devrilebilecek dolap ve kitaplıklar mutlaka duvara sabitlenmelidir.',
  },
  {
    id: 's5',
    title: 'Sel Uyarısı Yapıldığında',
    prompt: 'Şiddetli yağmur nedeniyle sel uyarısı verildi. Nerede beklemeliyiz?',
    options: [
      'Dere yatağına yakın bahçede',
      'Yüksek ve güvenli alanlarda',
      'Bodrum katta',
    ],
    correctIdx: 1,
    explanation: 'Sel anında dere yataklarından ve bodrum katlardan uzak durulup yüksek yerlere çıkılır.',
  },
  {
    id: 's6',
    title: 'Deprem Sonrası Buluşma',
    prompt: 'Deprem sonrası güvenli şekilde dışarı çıktık. Ailemizle nerede buluşmalıyız?',
    options: [
      'Binaların hemen duvar dibinde',
      'Önceden belirlenmiş Afet ve Acil Durum Toplanma Alanında',
      'Elektrik direklerinin altında',
    ],
    correctIdx: 1,
    explanation: 'Bina, duvar ve elektrik direklerinden uzak açık toplanma alanlarına gidilmelidir.',
  },
];

export const DepremCantasiGame: React.FC<NewActivityCommonProps> = ({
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
  const [mode, setMode] = useState<Mode>('bag');
  const [packedIds, setPackedIds] = useState<string[]>([]);
  const [bagFeedback, setBagFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [score, setScore] = useState(0);

  // Scenarios
  const [scenIdx, setScenIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);

  const currentScen = SCENARIOS[scenIdx];
  const bagDone = packedIds.length === ESSENTIAL_COUNT;

  const tryPack = (item: BagItem) => {
    if (packedIds.includes(item.id)) return;
    if (item.essential) {
      playMp3?.('/alkis.mp3');
      const next = [...packedIds, item.id];
      setPackedIds(next);
      setScore((s) => s + 10);
      onAnswerRecorded?.(true, 0);
      setBagFeedback({ ok: true, text: `Eklendi: ${item.name} — ${item.note}` });
      if (next.length === ESSENTIAL_COUNT) {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      }
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setBagFeedback({ ok: false, text: `Gerekli değil! ${item.name}: ${item.note}` });
    }
  };

  const handleScenPick = (optIdx: number) => {
    if (pickedOpt !== null) return;
    setPickedOpt(optIdx);
    const ok = optIdx === currentScen.correctIdx;
    if (ok) {
      playMp3?.('/alkis.mp3');
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.65 } });
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
    }
  };

  return (
    <NewActivityShell
      title="Deprem Çantası ve Afet Güvenliği"
      subject="Hayat Bilgisi"
      grade={grade}
      score={score}
      progressLabel={
        mode === 'bag'
          ? `Çanta ${packedIds.length}/${ESSENTIAL_COUNT}`
          : `Senaryo ${scenIdx + 1}/${SCENARIOS.length}`
      }
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        setPackedIds([]);
        setBagFeedback(null);
        setScenIdx(0);
        setPickedOpt(null);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-orange-50 via-white to-red-50"
      maxWidthClassName="max-w-[1800px]"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => setMode('bag')}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-sm sm:text-base lg:text-lg font-black transition cursor-pointer ${
              mode === 'bag' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            🎒 Deprem Çantası
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('scenarios');
              setPickedOpt(null);
            }}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-sm sm:text-base lg:text-lg font-black transition cursor-pointer ${
              mode === 'scenarios' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            🛡️ Afet Senaryoları
          </button>
        </div>
      }
    >
      {mode === 'bag' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 py-2 items-start">
          {/* Sol: Deprem Çantası Hedef Alanı */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData('text/plain');
              const found = BAG_ITEMS.find((b) => b.id === id);
              if (found) tryPack(found);
            }}
            className="lg:col-span-5 bg-gradient-to-b from-red-600 to-orange-600 text-white rounded-3xl p-5 sm:p-6 shadow-xl border-4 border-red-200 space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-5xl sm:text-6xl shrink-0">🎒</span>
                <div>
                  <h2 className="text-2xl sm:text-3xl xl:text-4xl font-black leading-tight">
                    Afet ve Acil Durum Çantası
                  </h2>
                  <p className="text-base sm:text-lg lg:text-xl font-bold text-orange-100 leading-snug mt-0.5">
                    Gerekli eşyaları çantaya sürükle veya tıkla
                  </p>
                </div>
              </div>
              <span className="text-2xl sm:text-3xl lg:text-4xl font-black tabular-nums shrink-0">
                {packedIds.length}/{ESSENTIAL_COUNT}
              </span>
            </div>

            <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-4 sm:p-5 min-h-[220px] border-2 border-dashed border-white/40 flex flex-wrap gap-2.5 sm:gap-3 content-start">
              {packedIds.length === 0 ? (
                <div className="w-full min-h-[160px] flex items-center justify-center text-lg sm:text-xl lg:text-2xl font-bold text-orange-100 text-center leading-snug px-2">
                  Çanta henüz boş. Sağdaki eşyalardan sadece hayati olanları seç!
                </div>
              ) : (
                packedIds.map((id) => {
                  const it = BAG_ITEMS.find((b) => b.id === id);
                  if (!it) return null;
                  return (
                    <div
                      key={id}
                      className="px-4 py-2.5 rounded-xl bg-white text-slate-900 font-black text-lg sm:text-xl lg:text-2xl inline-flex items-center gap-2 shadow-sm"
                    >
                      <span className="text-2xl sm:text-3xl">{it.emoji}</span>
                      <span>{it.name}</span>
                    </div>
                  );
                })
              )}
            </div>

            {bagDone && (
              <button
                type="button"
                onClick={() => setMode('scenarios')}
                className="w-full py-4 rounded-2xl bg-white text-red-700 hover:bg-amber-50 font-black text-xl sm:text-2xl shadow-md inline-flex items-center justify-center gap-2.5 cursor-pointer"
              >
                Çanta Hazır! Afet Senaryolarına Geç <ArrowRight className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}
          </div>

          {/* Sağ: Eşya Seçim Gridi */}
          <div className="lg:col-span-7 space-y-4">
            {bagFeedback && (
              <div
                className={`rounded-2xl p-4 sm:p-5 text-lg sm:text-xl lg:text-2xl font-extrabold leading-snug border-2 flex items-start gap-3 ${
                  bagFeedback.ok
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-rose-50 border-rose-300 text-rose-900'
                }`}
              >
                {bagFeedback.ok ? (
                  <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-7 h-7 sm:w-8 sm:h-8 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{bagFeedback.text}</span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
              {BAG_ITEMS.map((item) => {
                const packed = packedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={packed}
                    draggable={!packed}
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                    onClick={() => tryPack(item)}
                    className={`p-4 sm:p-5 rounded-3xl border-2 flex flex-col items-center gap-2 text-center transition ${
                      packed
                        ? 'bg-emerald-50 border-emerald-300 opacity-60 cursor-default'
                        : 'bg-white border-slate-200 hover:border-orange-400 hover:bg-orange-50/50 shadow-sm cursor-grab active:scale-95'
                    }`}
                  >
                    <span className="text-4xl sm:text-5xl lg:text-6xl">{item.emoji}</span>
                    <span className="text-lg sm:text-xl lg:text-2xl xl:text-[26px] font-black text-slate-900 leading-snug">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* AFET GÜVENLİĞİ SENARYOLARI */
        <div className="max-w-6xl mx-auto min-h-full flex flex-col items-center gap-5 py-3">
          <div className="my-auto w-full bg-white border-2 border-orange-200 rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
            <div className="flex items-center gap-2.5 text-orange-700 font-black text-base sm:text-lg lg:text-xl uppercase">
              <ShieldAlert className="w-6 h-6 sm:w-7 sm:h-7" />
              {currentScen.title}
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-[40px] font-black text-slate-900 leading-snug">
              {currentScen.prompt}
            </h2>

            <div className="space-y-3.5">
              {currentScen.options.map((opt, idx) => {
                const isPicked = pickedOpt === idx;
                const isRight = idx === currentScen.correctIdx;
                let style = 'bg-slate-50 hover:bg-orange-50 border-slate-200 text-slate-900';
                if (pickedOpt !== null) {
                  if (isRight) style = 'bg-emerald-600 border-emerald-600 text-white';
                  else if (isPicked) style = 'bg-rose-600 border-rose-600 text-white';
                  else style = 'bg-slate-50 border-slate-200 text-slate-400';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={pickedOpt !== null}
                    onClick={() => handleScenPick(idx)}
                    className={`w-full p-5 sm:p-6 rounded-2xl border-2 text-left font-black text-xl sm:text-2xl lg:text-[28px] leading-snug transition cursor-pointer ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {pickedOpt !== null && (
              <div className="rounded-2xl p-5 bg-amber-50 border-2 border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 leading-snug">
                  {currentScen.explanation}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setScenIdx((i) => (i + 1) % SCENARIOS.length);
                    setPickedOpt(null);
                  }}
                  className="shrink-0 px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-lg sm:text-xl lg:text-2xl inline-flex items-center gap-2 cursor-pointer"
                >
                  Sonraki Senaryo <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </NewActivityShell>
  );
};

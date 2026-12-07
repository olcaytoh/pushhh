import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type LabTab = 'magnet' | 'float' | 'matter';

interface MagnetObj {
  id: string;
  name: string;
  emoji: string;
  magnetic: boolean;
}

const MAGNET_OBJECTS: MagnetObj[] = [
  { id: 'civi', name: 'Demir Çivi', emoji: '🔩', magnetic: true },
  { id: 'atas', name: 'Metal Ataş', emoji: '📎', magnetic: true },
  { id: 'makas', name: 'Çelik Makas', emoji: '✂️', magnetic: true },
  { id: 'anahtar', name: 'Demir Anahtar', emoji: '🗝️', magnetic: true },
  { id: 'tahta', name: 'Tahta Blok', emoji: '🪵', magnetic: false },
  { id: 'silgi', name: 'Silgi', emoji: '🧽', magnetic: false },
  { id: 'top', name: 'Plastik Top', emoji: '⚽', magnetic: false },
  { id: 'elma', name: 'Elma', emoji: '🍎', magnetic: false },
];

interface FloatObj {
  id: string;
  name: string;
  emoji: string;
  floats: boolean;
}

const FLOAT_OBJECTS: FloatObj[] = [
  { id: 'mantar', name: 'Mantar Tıpa', emoji: '🍾', floats: true },
  { id: 'yaprak', name: 'Yaprak', emoji: '🍃', floats: true },
  { id: 'tahta_k', name: 'Tahta Kaşık', emoji: '🥄', floats: true },
  { id: 'ordek', name: 'Plastik Ördek', emoji: '🦆', floats: true },
  { id: 'tas', name: 'Çakıl Taşı', emoji: '🪨', floats: false },
  { id: 'para', name: 'Madeni Para', emoji: '🪙', floats: false },
  { id: 'bilye', name: 'Cam Bilye', emoji: '🔮', floats: false },
  { id: 'civi2', name: 'Demir Vida', emoji: '🔩', floats: false },
];

type MatterState = 'kati' | 'sivi' | 'gaz';

interface MatterItem {
  id: string;
  name: string;
  emoji: string;
  state: MatterState;
}

const MATTER_ITEMS: MatterItem[] = [
  { id: 'buz', name: 'Buz Küpü', emoji: '🧊', state: 'kati' },
  { id: 'su', name: 'İçme Suyu', emoji: '💧', state: 'sivi' },
  { id: 'buhar', name: 'Su Buharı', emoji: '💨', state: 'gaz' },
  { id: 'kitap', name: 'Kitap', emoji: '📘', state: 'kati' },
  { id: 'sut', name: 'Süt', emoji: '🥛', state: 'sivi' },
  { id: 'balon', name: 'Balondaki Hava', emoji: '🎈', state: 'gaz' },
  { id: 'kalem', name: 'Kalem', emoji: '✏️', state: 'kati' },
  { id: 'bal', name: 'Sıvı Bal', emoji: '🍯', state: 'sivi' },
  { id: 'bulut', name: 'Bulut / Gaz', emoji: '☁️', state: 'gaz' },
];

export const MiknatisMaddeGame: React.FC<NewActivityCommonProps> = ({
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
  const [tab, setTab] = useState<LabTab>('magnet');
  const [score, setScore] = useState(0);

  // Magnet lab
  const [leftPoleRightSide, setLeftPoleRightSide] = useState<'N' | 'S'>('N');
  const [rightPoleLeftSide, setRightPoleLeftSide] = useState<'N' | 'S'>('S');
  const [activeMagnetObj, setActiveMagnetObj] = useState<MagnetObj | null>(null);

  // Water tank
  const [droppedFloatIds, setDroppedFloatIds] = useState<string[]>([]);

  // Matter sorting
  const [matterIdx, setMatterIdx] = useState(0);
  const [matterFeedback, setMatterFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [sortedMatter, setSortedMatter] = useState<Record<MatterState, MatterItem[]>>({
    kati: [],
    sivi: [],
    gaz: [],
  });

  const attracts = leftPoleRightSide !== rightPoleLeftSide;
  const currentMatter = MATTER_ITEMS[matterIdx];

  const handleSortMatter = (choice: MatterState) => {
    if (!currentMatter) return;
    if (choice === currentMatter.state) {
      playMp3?.('/alkis.mp3');
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      setSortedMatter((prev) => ({
        ...prev,
        [choice]: [...prev[choice], currentMatter],
      }));
      const nextIdx = matterIdx + 1;
      setMatterIdx(nextIdx);
      setMatterFeedback({ ok: true, text: `Doğru! ${currentMatter.name} bir ${choice.toUpperCase()} maddedir.` });
      if (nextIdx >= MATTER_ITEMS.length) {
        confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });
      }
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setMatterFeedback({ ok: false, text: `Tekrar düşün! ${currentMatter.name} akışkan mı, belirli şekli var mı?` });
    }
  };

  return (
    <NewActivityShell
      title="Mıknatıs ve Maddenin Halleri Deneyi"
      subject="Fen Bilimleri"
      grade={grade}
      score={score}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        setActiveMagnetObj(null);
        setDroppedFloatIds([]);
        setMatterIdx(0);
        setSortedMatter({ kati: [], sivi: [], gaz: [] });
        setMatterFeedback(null);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-rose-50 via-white to-sky-50"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 flex-wrap">
          <button
            type="button"
            onClick={() => setTab('magnet')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
              tab === 'magnet' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🧲 Mıknatıs
          </button>
          <button
            type="button"
            onClick={() => setTab('float')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
              tab === 'float' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            💧 Yüzer / Batar
          </button>
          <button
            type="button"
            onClick={() => setTab('matter')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
              tab === 'matter' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🧊 Katı · Sıvı · Gaz
          </button>
        </div>
      }
    >
      {tab === 'magnet' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 py-2">
          {/* Kutuplar İtme-Çekme Deneyi */}
          <div className="bg-white border-2 border-rose-200 rounded-3xl p-5 shadow-md space-y-4">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">Kutup Deneyi: İter mi, Çeker mi?</h2>
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 flex flex-col items-center gap-4">
              <div className="flex items-center justify-center w-full h-24 relative">
                {/* Sol Mıknatıs */}
                <div
                  className={`flex rounded-xl overflow-hidden border-2 border-slate-800 shadow-md transition-transform duration-500 ${
                    attracts ? 'translate-x-4' : '-translate-x-7'
                  }`}
                >
                  <div className={`w-14 h-12 flex items-center justify-center font-black text-white ${leftPoleRightSide === 'N' ? 'bg-sky-600' : 'bg-rose-600'}`}>
                    {leftPoleRightSide === 'N' ? 'S' : 'N'}
                  </div>
                  <div className={`w-14 h-12 flex items-center justify-center font-black text-white ${leftPoleRightSide === 'N' ? 'bg-rose-600' : 'bg-sky-600'}`}>
                    {leftPoleRightSide}
                  </div>
                </div>

                {/* Kuvvet oku */}
                <div className="mx-3 text-xl font-black text-slate-700">
                  {attracts ? '→ ←' : '← →'}
                </div>

                {/* Sağ Mıknatıs */}
                <div
                  className={`flex rounded-xl overflow-hidden border-2 border-slate-800 shadow-md transition-transform duration-500 ${
                    attracts ? '-translate-x-4' : 'translate-x-7'
                  }`}
                >
                  <div className={`w-14 h-12 flex items-center justify-center font-black text-white ${rightPoleLeftSide === 'N' ? 'bg-rose-600' : 'bg-sky-600'}`}>
                    {rightPoleLeftSide}
                  </div>
                  <div className={`w-14 h-12 flex items-center justify-center font-black text-white ${rightPoleLeftSide === 'N' ? 'bg-sky-600' : 'bg-rose-600'}`}>
                    {rightPoleLeftSide === 'N' ? 'S' : 'N'}
                  </div>
                </div>
              </div>

              <div
                className={`px-4 py-2 rounded-xl font-black text-sm ${
                  attracts ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                }`}
              >
                {attracts
                  ? 'Zıt kutuplar (N – S) BİRBİRİNİ ÇEKER!'
                  : `Aynı kutuplar (${leftPoleRightSide} – ${rightPoleLeftSide}) BİRBİRİNİ İTER!`}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    setLeftPoleRightSide((p) => (p === 'N' ? 'S' : 'N'));
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm cursor-pointer"
                >
                  Sol Mıknatısı Çevir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    setRightPoleLeftSide((p) => (p === 'N' ? 'S' : 'N'));
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm cursor-pointer"
                >
                  Sağ Mıknatısı Çevir
                </button>
              </div>
            </div>
          </div>

          {/* Cisim Testi */}
          <div className="bg-white border-2 border-rose-200 rounded-3xl p-5 shadow-md space-y-4">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">Mıknatıs Hangilerini Çeker?</h2>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 h-28 flex items-center justify-between px-6">
              <div className="text-5xl">🧲</div>
              {activeMagnetObj ? (
                <div
                  className={`flex items-center gap-2 transition-all duration-500 ${
                    activeMagnetObj.magnetic ? '-translate-x-16 sm:-translate-x-24 scale-110' : 'translate-x-0 opacity-80'
                  }`}
                >
                  <span className="text-4xl">{activeMagnetObj.emoji}</span>
                  <div className="text-left">
                    <div className="font-black text-slate-900 text-sm">{activeMagnetObj.name}</div>
                    <div
                      className={`text-xs font-extrabold ${
                        activeMagnetObj.magnetic ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {activeMagnetObj.magnetic ? '✓ Mıknatıs Çekti!' : '✗ Çekmedi!'}
                    </div>
                  </div>
                </div>
              ) : (
                <span className="text-sm font-bold text-slate-500">Aşağıdan bir cisim seçip dene!</span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MAGNET_OBJECTS.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => {
                    setActiveMagnetObj(obj);
                    playMp3?.(obj.magnetic ? '/alkis.mp3' : '/op.mp3');
                    setScore((s) => s + 5);
                  }}
                  className={`p-2.5 rounded-2xl border-2 flex flex-col items-center gap-1 transition cursor-pointer ${
                    activeMagnetObj?.id === obj.id
                      ? 'bg-rose-50 border-rose-500'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-2xl">{obj.emoji}</span>
                  <span className="text-xs font-extrabold text-slate-800 text-center">{obj.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'float' && (
        <div className="max-w-4xl mx-auto py-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Cisimleri Suya Bırak: Yüzer mi, Batar mı?
            </h2>
            <button
              type="button"
              onClick={() => setDroppedFloatIds([])}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Havuzu Boşalt
            </button>
          </div>

          {/* Su Tankı */}
          <div className="relative h-64 rounded-3xl border-4 border-sky-300 bg-gradient-to-b from-sky-100 via-sky-200 to-blue-400 overflow-hidden shadow-inner">
            {/* Su Yüzeyi Çizgisi */}
            <div className="absolute inset-x-0 top-16 h-1 bg-white/70" />
            <span className="absolute top-3 left-4 text-xs font-black text-sky-900/70">SU YÜZEYİ (YÜZENLER)</span>
            <span className="absolute bottom-3 left-4 text-xs font-black text-white/90">SU DİBİ (BATANLAR)</span>

            {/* Yüzenler */}
            <div className="absolute top-9 inset-x-6 flex flex-wrap items-center justify-center gap-6">
              {FLOAT_OBJECTS.filter((o) => o.floats && droppedFloatIds.includes(o.id)).map((o) => (
                <div key={o.id} className="flex flex-col items-center animate-bounce">
                  <span className="text-4xl drop-shadow">{o.emoji}</span>
                  <span className="text-[11px] font-black text-sky-950 bg-white/80 px-2 rounded-md">{o.name}</span>
                </div>
              ))}
            </div>

            {/* Batanlar */}
            <div className="absolute bottom-6 inset-x-6 flex flex-wrap items-center justify-center gap-6">
              {FLOAT_OBJECTS.filter((o) => !o.floats && droppedFloatIds.includes(o.id)).map((o) => (
                <div key={o.id} className="flex flex-col items-center">
                  <span className="text-4xl drop-shadow">{o.emoji}</span>
                  <span className="text-[11px] font-black text-white bg-slate-900/50 px-2 rounded-md">{o.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {FLOAT_OBJECTS.map((obj) => {
              const dropped = droppedFloatIds.includes(obj.id);
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    if (!dropped) {
                      setDroppedFloatIds((prev) => [...prev, obj.id]);
                      setScore((s) => s + 5);
                    }
                  }}
                  className={`p-3 rounded-2xl border-2 flex items-center gap-2.5 transition cursor-pointer ${
                    dropped
                      ? obj.floats
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-sky-50 border-sky-400 text-sky-900'
                      : 'bg-white border-slate-200 hover:bg-sky-50'
                  }`}
                >
                  <span className="text-2xl">{obj.emoji}</span>
                  <div className="text-left">
                    <div className="text-xs sm:text-sm font-black">{obj.name}</div>
                    {dropped && (
                      <div className="text-[11px] font-bold">{obj.floats ? 'Yüzer ⬆️' : 'Batar ⬇️'}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'matter' && (
        <div className="max-w-4xl mx-auto py-2 space-y-5">
          {currentMatter ? (
            <div className="bg-white border-2 border-indigo-200 rounded-3xl p-6 shadow-md text-center space-y-3">
              <div className="text-xs font-black text-indigo-600 uppercase">
                Madde {matterIdx + 1} / {MATTER_ITEMS.length}
              </div>
              <div className="text-6xl">{currentMatter.emoji}</div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                {currentMatter.name} hangi haldedir?
              </h2>
            </div>
          ) : (
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-6 text-center space-y-2">
              <h2 className="text-2xl font-black text-emerald-900">Tebrikler! Tüm maddeleri doğru ayırdın!</h2>
              <button
                type="button"
                onClick={() => {
                  setMatterIdx(0);
                  setSortedMatter({ kati: [], sivi: [], gaz: [] });
                  setMatterFeedback(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-black text-sm cursor-pointer"
              >
                Tekrar Oyna
              </button>
            </div>
          )}

          {/* 3 Hal Kutusu */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(
              [
                { key: 'kati', title: 'KATI', desc: 'Belirli şekli vardır', color: 'border-amber-300 hover:bg-amber-50' },
                { key: 'sivi', title: 'SIVI', desc: 'Akışkandır, kabın şeklini alır', color: 'border-sky-300 hover:bg-sky-50' },
                { key: 'gaz', title: 'GAZ', desc: 'Bulunduğu ortama yayılır', color: 'border-violet-300 hover:bg-violet-50' },
              ] as const
            ).map((bucket) => (
              <button
                key={bucket.key}
                type="button"
                disabled={!currentMatter}
                onClick={() => handleSortMatter(bucket.key)}
                className={`bg-white border-2 ${bucket.color} rounded-3xl p-4 shadow-sm text-left space-y-2 transition cursor-pointer active:scale-[0.98]`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-slate-900">{bucket.title}</span>
                  <span className="text-xs font-bold text-slate-500">{sortedMatter[bucket.key].length}</span>
                </div>
                <p className="text-xs font-semibold text-slate-500">{bucket.desc}</p>
                <div className="flex flex-wrap gap-1.5 pt-1 min-h-[36px]">
                  {sortedMatter[bucket.key].map((it) => (
                    <span key={it.id} className="text-xl" title={it.name}>
                      {it.emoji}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>

          {matterFeedback && (
            <div
              className={`rounded-2xl p-3.5 text-sm font-bold border flex items-center gap-2 ${
                matterFeedback.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              {matterFeedback.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{matterFeedback.text}</span>
            </div>
          )}
        </div>
      )}
    </NewActivityShell>
  );
};

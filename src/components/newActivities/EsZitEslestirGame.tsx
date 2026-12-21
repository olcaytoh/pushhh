import React, { useState, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle2, GripVertical, Shuffle } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type WordMode = 'es' | 'zit' | 'karisik';

interface WordPair {
  left: string;
  right: string;
  kind: 'es' | 'zit';
}

const ES_PAIRS: WordPair[] = [
  { left: 'Yıl', right: 'Sene', kind: 'es' },
  { left: 'Okul', right: 'Mektep', kind: 'es' },
  { left: 'Öğretmen', right: 'Muallim', kind: 'es' },
  { left: 'Doktor', right: 'Hekim', kind: 'es' },
  { left: 'Siyah', right: 'Kara', kind: 'es' },
  { left: 'Beyaz', right: 'Ak', kind: 'es' },
  { left: 'Kırmızı', right: 'Al', kind: 'es' },
  { left: 'Misafir', right: 'Konuk', kind: 'es' },
  { left: 'Öykü', right: 'Hikâye', kind: 'es' },
  { left: 'Rüzgâr', right: 'Yel', kind: 'es' },
  { left: 'Cevap', right: 'Yanıt', kind: 'es' },
  { left: 'Görev', right: 'Vazife', kind: 'es' },
  { left: 'Ulus', right: 'Millet', kind: 'es' },
  { left: 'Vatan', right: 'Yurt', kind: 'es' },
  { left: 'Rüya', right: 'Düş', kind: 'es' },
  { left: 'Yaşlı', right: 'İhtiyar', kind: 'es' },
  { left: 'Armağan', right: 'Hediye', kind: 'es' },
  { left: 'Sözcük', right: 'Kelime', kind: 'es' },
  { left: 'Sonbahar', right: 'Güz', kind: 'es' },
  { left: 'Nehir', right: 'Irmak', kind: 'es' },
];

const ZIT_PAIRS: WordPair[] = [
  { left: 'Büyük', right: 'Küçük', kind: 'zit' },
  { left: 'Uzun', right: 'Kısa', kind: 'zit' },
  { left: 'Sıcak', right: 'Soğuk', kind: 'zit' },
  { left: 'Gece', right: 'Gündüz', kind: 'zit' },
  { left: 'Hızlı', right: 'Yavaş', kind: 'zit' },
  { left: 'Açık', right: 'Kapalı', kind: 'zit' },
  { left: 'Eski', right: 'Yeni', kind: 'zit' },
  { left: 'Temiz', right: 'Kirli', kind: 'zit' },
  { left: 'Sert', right: 'Yumuşak', kind: 'zit' },
  { left: 'Ağır', right: 'Hafif', kind: 'zit' },
  { left: 'Yakın', right: 'Uzak', kind: 'zit' },
  { left: 'Dolu', right: 'Boş', kind: 'zit' },
  { left: 'Kolay', right: 'Zor', kind: 'zit' },
  { left: 'Erken', right: 'Geç', kind: 'zit' },
  { left: 'İleri', right: 'Geri', kind: 'zit' },
  { left: 'Zengin', right: 'Fakir', kind: 'zit' },
  { left: 'Kalın', right: 'İnce', kind: 'zit' },
  { left: 'Aydınlık', right: 'Karanlık', kind: 'zit' },
  { left: 'Giriş', right: 'Çıkış', kind: 'zit' },
  { left: 'Soru', right: 'Cevap', kind: 'zit' },
];

function shuffleDeterministic<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 1) * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const EsZitEslestirGame: React.FC<NewActivityCommonProps> = ({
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
  const [mode, setMode] = useState<WordMode>('es');
  const [roundIdx, setRoundIdx] = useState(0);
  const [seedOffset, setSeedOffset] = useState(0);
  const [matched, setMatched] = useState<Record<number, string>>({});
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [draggingRight, setDraggingRight] = useState<string | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [shakeSlot, setShakeSlot] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const rounds = useMemo(() => {
    const source =
      mode === 'es'
        ? ES_PAIRS
        : mode === 'zit'
        ? ZIT_PAIRS
        : [...ES_PAIRS.slice(0, 12), ...ZIT_PAIRS.slice(0, 12)];
    const ordered = shuffleDeterministic(source, (mode === 'es' ? 11 : mode === 'zit' ? 23 : 37) + seedOffset);
    const chunks: WordPair[][] = [];
    for (let i = 0; i + 3 < ordered.length; i += 4) {
      chunks.push(ordered.slice(i, i + 4));
    }
    return chunks;
  }, [mode, seedOffset]);

  const currentPairs = rounds[roundIdx % rounds.length] || ES_PAIRS.slice(0, 4);

  const rightBank = useMemo(() => {
    return shuffleDeterministic(
      currentPairs.map((p) => p.right),
      roundIdx * 31 + seedOffset + 7
    );
  }, [currentPairs, roundIdx, seedOffset]);

  const matchedValues = useMemo(() => new Set(Object.values(matched)), [matched]);
  const isRoundComplete = Object.keys(matched).length === 4;

  const tryMatch = (slotIdx: number, rightWord: string) => {
    if (matched[slotIdx]) return;
    const expected = currentPairs[slotIdx].right;
    if (rightWord === expected) {
      playMp3?.('/alkis.mp3');
      const nextMatched = { ...matched, [slotIdx]: rightWord };
      setMatched(nextMatched);
      setSelectedRight(null);
      setDraggingRight(null);
      setHoverSlot(null);
      setScore((s) => s + 10);
      onAnswerRecorded?.(true, 0);
      if (Object.keys(nextMatched).length === 4) {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
      }
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setShakeSlot(slotIdx);
      setHoverSlot(null);
      window.setTimeout(() => setShakeSlot(null), 500);
    }
  };

  const goNextRound = () => {
    setRoundIdx((i) => (i + 1) % rounds.length);
    setMatched({});
    setSelectedRight(null);
    setDraggingRight(null);
  };

  const promptTitle =
    mode === 'es'
      ? 'Eş anlamlı kelimeleri sürükleyip eşleştir!'
      : mode === 'zit'
      ? 'Zıt anlamlı kelimeleri sürükleyip eşleştir!'
      : 'Kelimeleri doğru eş veya zıt anlamlısına sürükle!';

  return (
    <NewActivityShell
      title="Eş & Zıt Anlamlı Sürükle-Bırak"
      subject="Türkçe"
      grade={grade}
      score={score}
      progressLabel={`Tur ${(roundIdx % rounds.length) + 1}/${rounds.length}`}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        setSeedOffset((s) => s + 1);
        setRoundIdx(0);
        setMatched({});
        setSelectedRight(null);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-fuchsia-50 via-white to-purple-50"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          {(
            [
              { id: 'es', label: 'Eş Anlamlı' },
              { id: 'zit', label: 'Zıt Anlamlı' },
              { id: 'karisik', label: 'Karışık' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setMode(t.id);
                setRoundIdx(0);
                setMatched({});
                setSelectedRight(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
                mode === t.id ? 'bg-fuchsia-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      }
      headerRight={
        <button
          type="button"
          onClick={() => {
            setSeedOffset((s) => s + 1);
            setMatched({});
            setSelectedRight(null);
          }}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
          title="Karıştır"
        >
          <Shuffle className="w-4 h-4" />
        </button>
      }
    >
      <div className="h-full flex flex-col items-center justify-center gap-5 py-2">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 text-center">{promptTitle}</h2>

        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {/* Sol 4 Kelime + Bırakma Yuvaları */}
          <div className="space-y-3">
            {currentPairs.map((pair, idx) => {
              const placed = matched[idx];
              const isHover = hoverSlot === idx && !placed;
              const isShake = shakeSlot === idx;
              return (
                <div
                  key={`${pair.left}-${idx}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!placed) setHoverSlot(idx);
                  }}
                  onDragLeave={() => setHoverSlot((h) => (h === idx ? null : h))}
                  onDrop={(e) => {
                    e.preventDefault();
                    const payload = e.dataTransfer.getData('text/plain') || draggingRight || selectedRight;
                    if (payload) tryMatch(idx, payload);
                  }}
                  onClick={() => {
                    if (!placed && selectedRight) tryMatch(idx, selectedRight);
                  }}
                  className={`rounded-2xl border-2 p-3 sm:p-4 flex items-center justify-between gap-3 transition-all ${
                    placed
                      ? 'bg-emerald-50 border-emerald-400'
                      : isShake
                      ? 'bg-rose-50 border-rose-500 animate-pulse'
                      : isHover
                      ? 'bg-fuchsia-50 border-fuchsia-500 scale-[1.01]'
                      : 'bg-white border-slate-200 shadow-sm hover:border-fuchsia-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-black text-fuchsia-700 w-7">
                      {pair.kind === 'es' ? 'EŞ' : 'ZIT'}
                    </span>
                    <span className="text-lg sm:text-2xl font-black text-slate-900">{pair.left}</span>
                  </div>

                  {placed ? (
                    <div className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-black text-base sm:text-lg inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-5 h-5" />
                      {placed}
                    </div>
                  ) : (
                    <div className="px-4 py-2.5 rounded-xl border-2 border-dashed border-slate-300 text-xs sm:text-sm font-bold text-slate-400 min-w-[130px] text-center">
                      {selectedRight ? 'Buraya Dokun' : 'Buraya Sürükle'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sağ Sürüklenebilir 4 Kelime Kartı */}
          <div className="bg-white/90 border-2 border-fuchsia-200 rounded-3xl p-4 sm:p-5 shadow-md flex flex-col justify-center gap-3">
            {rightBank.map((word) => {
              const used = matchedValues.has(word);
              const selected = selectedRight === word;
              return (
                <button
                  key={word}
                  type="button"
                  disabled={used}
                  draggable={!used}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', word);
                    setDraggingRight(word);
                    setSelectedRight(word);
                  }}
                  onDragEnd={() => {
                    setDraggingRight(null);
                    setHoverSlot(null);
                  }}
                  onClick={() => {
                    if (used) return;
                    playMp3?.('/op.mp3');
                    setSelectedRight((prev) => (prev === word ? null : word));
                  }}
                  className={`w-full py-4 px-5 rounded-2xl border-2 font-black text-lg sm:text-2xl flex items-center justify-between transition ${
                    used
                      ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-default'
                      : selected
                      ? 'bg-fuchsia-600 border-fuchsia-700 text-white shadow-lg scale-[1.02] cursor-grab'
                      : 'bg-fuchsia-50 hover:bg-fuchsia-100 border-fuchsia-300 text-slate-900 shadow-xs cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <span>{word}</span>
                  <GripVertical className="w-5 h-5 opacity-60" />
                </button>
              );
            })}
          </div>
        </div>

        {isRoundComplete && (
          <button
            type="button"
            onClick={goNextRound}
            className="px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg shadow-lg inline-flex items-center gap-2 cursor-pointer transition active:scale-95"
          >
            Harika! Sonraki 4 Kelime <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </NewActivityShell>
  );
};

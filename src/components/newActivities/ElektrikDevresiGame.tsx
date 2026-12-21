import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Zap, CheckCircle2, AlertCircle, Power, BatteryCharging } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

interface TestMaterial {
  id: string;
  name: string;
  emoji: string;
  conductor: boolean;
  reason: string;
}

const MATERIALS: TestMaterial[] = [
  { id: 'bakir', name: 'Bakır Tel', emoji: '🧵', conductor: true, reason: 'Bakır çok iyi bir elektrik iletkenidir.' },
  { id: 'anahtar', name: 'Metal Anahtar', emoji: '🔑', conductor: true, reason: 'Metaller elektrik akımını iletir.' },
  { id: 'atas', name: 'Metal Ataş', emoji: '📎', conductor: true, reason: 'Çelik ataş iletken bir maddedir.' },
  { id: 'folyo', name: 'Alüminyum Folyo', emoji: '🪙', conductor: true, reason: 'Alüminyum metal olduğu için elektriği iletir.' },
  { id: 'kasik_m', name: 'Çelik Kaşık', emoji: '🥄', conductor: true, reason: 'Çelik elektrik akımının geçmesine izin verir.' },
  { id: 'silgi', name: 'Kauçuk Silgi', emoji: '🧽', conductor: false, reason: 'Kauçuk yalıtkandır, elektriği iletmez.' },
  { id: 'tahta', name: 'Tahta Çubuk', emoji: '🪵', conductor: false, reason: 'Kuru tahta yalıtkan bir maddedir.' },
  { id: 'plastik', name: 'Plastik Cetvel', emoji: '📏', conductor: false, reason: 'Plastik elektriği geçirmez (yalıtkan).' },
  { id: 'cam', name: 'Cam Şişe', emoji: '🫙', conductor: false, reason: 'Cam yalıtkan bir maddedir.' },
  { id: 'ip', name: 'Yün İplik', emoji: '🧶', conductor: false, reason: 'Yün elektrik akımını iletmez.' },
];

export const ElektrikDevresiGame: React.FC<NewActivityCommonProps> = ({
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
  const [batteryCount, setBatteryCount] = useState<0 | 1 | 2>(1);
  const [switchClosed, setSwitchClosed] = useState(false);
  const [slotMaterial, setSlotMaterial] = useState<TestMaterial | null>(MATERIALS[0]);
  const [testedIds, setTestedIds] = useState<Set<string>>(() => new Set());
  const [quizTarget, setQuizTarget] = useState<TestMaterial | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [score, setScore] = useState(0);

  const isLit = batteryCount > 0 && switchClosed && slotMaterial !== null && slotMaterial.conductor;

  const handleSelectMaterial = (mat: TestMaterial) => {
    playMp3?.('/op.mp3');
    setSlotMaterial(mat);
    setQuizFeedback(null);
    if (!testedIds.has(mat.id)) {
      setTestedIds((prev) => new Set(prev).add(mat.id));
    }
  };

  const handleToggleSwitch = () => {
    const next = !switchClosed;
    setSwitchClosed(next);
    if (next && batteryCount > 0 && slotMaterial?.conductor) {
      playMp3?.('/alkis.mp3');
    } else {
      playMp3?.('/op.mp3');
    }
  };

  const handleClassifyGuess = (guessConductor: boolean) => {
    if (!slotMaterial) return;
    const isCorrect = guessConductor === slotMaterial.conductor;
    if (isCorrect) {
      playMp3?.('/alkis.mp3');
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      setQuizFeedback({
        ok: true,
        text: `Doğru! ${slotMaterial.name} bir ${slotMaterial.conductor ? 'İLETKEN' : 'YALITKAN'} maddedir. ${slotMaterial.reason}`,
      });
      if (testedIds.size >= 6) {
        confetti({ particleCount: 40, spread: 55, origin: { y: 0.65 } });
      }
      setQuizTarget(slotMaterial);
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setQuizFeedback({
        ok: false,
        text: `Anahtarı kapatıp ampule dikkatle bak! Ampul yanıyorsa iletken, yanmıyorsa yalıtkandır.`,
      });
    }
  };

  const statusText =
    batteryCount === 0
      ? 'Pil yok — devrede enerji kaynağı eksik!'
      : !switchClosed
      ? 'Anahtar AÇIK — akım geçmesi için anahtarı kapat.'
      : !slotMaterial
      ? 'Test yuvası boş — aşağıdan bir madde seç.'
      : slotMaterial.conductor
      ? `Devre TAMAMLANDI! ${slotMaterial.name} elektriği iletiyor (${batteryCount === 2 ? 'Çok Parlak' : 'Normal Parlaklık'}).`
      : `Ampul YANMADI! ${slotMaterial.name} yalıtkandır, akımı geçirmez.`;

  return (
    <NewActivityShell
      title="Basit Elektrik Devresi Laboratuvarı"
      subject="Fen Bilimleri"
      grade={grade}
      score={score}
      progressLabel={`Denenen ${testedIds.size}/${MATERIALS.length}`}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        setBatteryCount(1);
        setSwitchClosed(false);
        setSlotMaterial(MATERIALS[0]);
        setQuizFeedback(null);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-amber-50 via-white to-yellow-50"
    >
      <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-4 py-1 items-start">
        {/* Sol/Orta: Etkileşimli Devre Şeması */}
        <div className="lg:col-span-7 bg-white border-2 border-amber-200 rounded-3xl p-4 sm:p-5 shadow-lg space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">Devre Masası</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playMp3?.('/op.mp3');
                  setBatteryCount((c) => ((c + 1) % 3) as 0 | 1 | 2);
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BatteryCharging className="w-4 h-4" /> Pil Sayısı: {batteryCount}
              </button>
              <button
                type="button"
                onClick={handleToggleSwitch}
                className={`px-3.5 py-1.5 rounded-xl font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer transition ${
                  switchClosed
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                }`}
              >
                <Power className="w-4 h-4" /> Anahtar: {switchClosed ? 'KAPALI (Açık Akım)' : 'AÇIK (Kesik)'}
              </button>
            </div>
          </div>

          <div className="relative bg-slate-900 rounded-2xl p-3 overflow-hidden">
            <svg viewBox="0 0 600 320" className="w-full h-auto select-none">
              {/* Kablolar */}
              <path
                d="M 110 245 L 110 85 L 250 85 M 350 85 L 490 85 L 490 245 L 365 245 M 235 245 L 110 245"
                fill="none"
                stroke={isLit ? '#facc15' : '#64748b'}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Hareketli Akım Noktaları */}
              {isLit && (
                <path
                  d="M 110 245 L 110 85 L 490 85 L 490 245 L 110 245"
                  fill="none"
                  stroke="#fef08a"
                  strokeWidth="4"
                  strokeDasharray="10 18"
                >
                  <animate attributeName="stroke-dashoffset" from="56" to="0" dur={batteryCount === 2 ? '0.6s' : '1.1s'} repeatCount="indefinite" />
                </path>
              )}

              {/* Sol Pil Yuvası */}
              <g transform="translate(65, 130)">
                <rect x="0" y="0" width="90" height="72" rx="10" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                {batteryCount >= 1 && (
                  <g transform="translate(14, 14)">
                    <rect x="0" y="6" width="24" height="40" rx="4" fill="#f59e0b" />
                    <rect x="7" y="0" width="10" height="6" rx="2" fill="#cbd5e1" />
                    <text x="12" y="25" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">+</text>
                    <text x="12" y="40" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">−</text>
                  </g>
                )}
                {batteryCount === 2 && (
                  <g transform="translate(50, 14)">
                    <rect x="0" y="6" width="24" height="40" rx="4" fill="#f59e0b" />
                    <rect x="7" y="0" width="10" height="6" rx="2" fill="#cbd5e1" />
                    <text x="12" y="25" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">+</text>
                    <text x="12" y="40" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">−</text>
                  </g>
                )}
                {batteryCount === 0 && (
                  <text x="45" y="41" textAnchor="middle" fontSize="11" fontWeight="800" fill="#94a3b8">
                    PİL YOK
                  </text>
                )}
              </g>

              {/* Üst Ampul */}
              <g transform="translate(300, 85)">
                {isLit && (
                  <circle
                    cx="0"
                    cy="-18"
                    r={batteryCount === 2 ? 68 : 48}
                    fill="#fde047"
                    fillOpacity={batteryCount === 2 ? 0.45 : 0.28}
                  />
                )}
                <circle
                  cx="0"
                  cy="-18"
                  r="30"
                  fill={isLit ? (batteryCount === 2 ? '#fef08a' : '#fde047') : '#334155'}
                  stroke={isLit ? '#f59e0b' : '#64748b'}
                  strokeWidth="3.5"
                />
                {/* Flaman */}
                <path
                  d="M -10 2 L -6 -16 L 0 -10 L 6 -16 L 10 2"
                  fill="none"
                  stroke={isLit ? '#ea580c' : '#94a3b8'}
                  strokeWidth="3"
                />
                <rect x="-14" y="8" width="28" height="16" rx="4" fill="#94a3b8" />
                <text x="0" y="42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#e2e8f0">
                  AMPUL
                </text>
              </g>

              {/* Sağ Anahtar (Tıklanabilir) */}
              <g transform="translate(490, 165)" onClick={handleToggleSwitch} className="cursor-pointer">
                <rect x="-34" y="-34" width="68" height="68" rx="12" fill="#1e293b" stroke={switchClosed ? '#10b981' : '#f43f5e'} strokeWidth="2.5" />
                <circle cx="0" cy="-16" r="5" fill="#cbd5e1" />
                <circle cx="0" cy="16" r="5" fill="#cbd5e1" />
                <line
                  x1="0"
                  y1="16"
                  x2={switchClosed ? 0 : 20}
                  y2={switchClosed ? -16 : -10}
                  stroke={switchClosed ? '#10b981' : '#fb7185'}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <text x="0" y="50" textAnchor="middle" fontSize="11" fontWeight="800" fill="#cbd5e1">
                  ANAHTAR
                </text>
              </g>

              {/* Alt Test Maddesi Yuvası */}
              <g transform="translate(300, 245)">
                <rect
                  x="-72"
                  y="-30"
                  width="144"
                  height="60"
                  rx="14"
                  fill="#1e293b"
                  stroke={slotMaterial ? (isLit ? '#22c55e' : '#38bdf8') : '#94a3b8'}
                  strokeWidth="3"
                  strokeDasharray={slotMaterial ? undefined : '6 4'}
                />
                <circle cx="-68" cy="0" r="6" fill="#facc15" />
                <circle cx="68" cy="0" r="6" fill="#facc15" />
                {slotMaterial ? (
                  <g>
                    <text x="0" y="-2" textAnchor="middle" fontSize="22">
                      {slotMaterial.emoji}
                    </text>
                    <text x="0" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#f8fafc">
                      {slotMaterial.name}
                    </text>
                  </g>
                ) : (
                  <text x="0" y="5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#94a3b8">
                    Test Yuvası
                  </text>
                )}
              </g>
            </svg>
          </div>

          {/* Anlık Durum Göstergesi */}
          <div
            className={`rounded-2xl px-4 py-3 text-sm font-extrabold border flex items-center gap-2.5 ${
              isLit
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <Zap className={`w-5 h-5 shrink-0 ${isLit ? 'text-amber-500' : 'text-slate-400'}`} />
            <span>{statusText}</span>
          </div>
        </div>

        {/* Sağ Panel: Madde Seçimi ve Sınıflandırma Testi */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-md space-y-3">
            <h3 className="text-base font-black text-slate-900">1. Test Yuvasına Madde Yerleştir</h3>
            <div className="grid grid-cols-2 gap-2">
              {MATERIALS.map((m) => {
                const selected = slotMaterial?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMaterial(m)}
                    className={`p-2.5 rounded-2xl border-2 text-left flex items-center gap-2 transition cursor-pointer ${
                      selected
                        ? 'bg-amber-50 border-amber-500 shadow-sm'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-xl">{m.emoji}</span>
                    <span className="text-xs sm:text-sm font-extrabold text-slate-800 leading-tight">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {slotMaterial && (
            <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-md space-y-3">
              <h3 className="text-base font-black text-slate-900">
                2. Karar Ver: {slotMaterial.emoji} {slotMaterial.name} nedir?
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleClassifyGuess(true)}
                  className="py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-sm cursor-pointer active:scale-95 transition"
                >
                  ⚡ İletken (Geçirir)
                </button>
                <button
                  type="button"
                  onClick={() => handleClassifyGuess(false)}
                  className="py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm shadow-sm cursor-pointer active:scale-95 transition"
                >
                  🛡️ Yalıtkan (Geçirmez)
                </button>
              </div>

              {quizFeedback && (
                <div
                  className={`rounded-2xl p-3 text-xs sm:text-sm font-bold border flex items-start gap-2 ${
                    quizFeedback.ok
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-rose-50 border-rose-300 text-rose-900'
                  }`}
                >
                  {quizFeedback.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>{quizFeedback.text}</span>
                </div>
              )}
              {quizTarget && quizFeedback?.ok && (
                <p className="text-xs font-bold text-slate-500">
                  Başka bir madde seçip devrede denemeye devam et!
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </NewActivityShell>
  );
};

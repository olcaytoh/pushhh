import React, { useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, AlertCircle, ArrowRight, MoveHorizontal } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type WorkshopMode = 'ruler' | 'protractor';
type AngleType = 'dar' | 'dik' | 'genis' | 'dogru';

interface RulerItem {
  id: string;
  name: string;
  lengthCm: number;
  startOffsetCm: number;
  visual: 'pencil' | 'eraser' | 'crayon' | 'key' | 'leaf' | 'brush' | 'clip' | 'chalk';
}

const RULER_ITEMS: RulerItem[] = [
  { id: 'r1', name: 'Kurşun Kalem', lengthCm: 9, startOffsetCm: 1.5, visual: 'pencil' },
  { id: 'r2', name: 'Silgi', lengthCm: 4, startOffsetCm: 3.0, visual: 'eraser' },
  { id: 'r3', name: 'Pastel Boya', lengthCm: 7, startOffsetCm: 2.0, visual: 'crayon' },
  { id: 'r4', name: 'Sarı Anahtar', lengthCm: 6, startOffsetCm: 1.0, visual: 'key' },
  { id: 'r5', name: 'Yeşil Yaprak', lengthCm: 8, startOffsetCm: 2.5, visual: 'leaf' },
  { id: 'r6', name: 'Sulu Boya Fırçası', lengthCm: 11, startOffsetCm: 0.5, visual: 'brush' },
  { id: 'r7', name: 'Metal Ataş', lengthCm: 3, startOffsetCm: 4.0, visual: 'clip' },
  { id: 'r8', name: 'Tebeşir', lengthCm: 5, startOffsetCm: 2.0, visual: 'chalk' },
];

interface AngleChallenge {
  id: string;
  targetDeg: number;
  type: AngleType;
  prompt: string;
}

const ANGLE_CHALLENGES: AngleChallenge[] = [
  { id: 'a1', targetDeg: 90, type: 'dik', prompt: 'İletki kolunu 90° (Dik Açı) konumuna getir!' },
  { id: 'a2', targetDeg: 45, type: 'dar', prompt: 'İletki kolunu 45° (Dar Açı) konumuna getir!' },
  { id: 'a3', targetDeg: 120, type: 'genis', prompt: 'İletki kolunu 120° (Geniş Açı) konumuna getir!' },
  { id: 'a4', targetDeg: 60, type: 'dar', prompt: 'İletki kolunu 60° (Dar Açı) konumuna getir!' },
  { id: 'a5', targetDeg: 150, type: 'genis', prompt: 'İletki kolunu 150° (Geniş Açı) konumuna getir!' },
  { id: 'a6', targetDeg: 180, type: 'dogru', prompt: 'İletki kolunu 180° (Doğru Açı) konumuna getir!' },
  { id: 'a7', targetDeg: 30, type: 'dar', prompt: 'İletki kolunu 30° (Dar Açı) konumuna getir!' },
  { id: 'a8', targetDeg: 135, type: 'genis', prompt: 'İletki kolunu 135° (Geniş Açı) konumuna getir!' },
];

function classifyAngle(deg: number): { key: AngleType; label: string; colorClass: string } {
  if (deg < 90) return { key: 'dar', label: 'Dar Açı (< 90°)', colorClass: 'text-sky-700' };
  if (deg === 90) return { key: 'dik', label: 'Dik Açı (= 90°)', colorClass: 'text-emerald-700' };
  if (deg < 180) return { key: 'genis', label: 'Geniş Açı (90°–180°)', colorClass: 'text-amber-700' };
  return { key: 'dogru', label: 'Doğru Açı (= 180°)', colorClass: 'text-violet-700' };
}

const PX_PER_CM = 44;

export const CetvelIletkiGame: React.FC<NewActivityCommonProps> = ({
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
  const [mode, setMode] = useState<WorkshopMode>(grade >= 4 ? 'protractor' : 'ruler');
  const [score, setScore] = useState(0);

  // Ruler states
  const [itemIdx, setItemIdx] = useState(0);
  const [rulerX, setRulerX] = useState(110); // px offset
  const dragStartRef = useRef<{ clientX: number; initialX: number } | null>(null);
  const [rulerFeedback, setRulerFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Protractor states
  const [angleIdx, setAngleIdx] = useState(0);
  const [angleDeg, setAngleDeg] = useState(40);
  const [angleFeedback, setAngleFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRayRef = useRef(false);

  const currentItem = RULER_ITEMS[itemIdx];
  const currentAngleQ = ANGLE_CHALLENGES[angleIdx];
  const angleClass = classifyAngle(angleDeg);

  const rulerOptions = (() => {
    const correct = currentItem.lengthCm;
    const set = new Set<number>([correct]);
    const candidates = [correct - 2, correct - 1, correct + 1, correct + 2, correct + 3];
    for (const c of candidates) {
      if (set.size >= 4) break;
      if (c >= 1 && c <= 14) set.add(c);
    }
    return Array.from(set).sort((a, b) => a - b);
  })();

  const handleRulerPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { clientX: e.clientX, initialX: rulerX };
  };

  const handleRulerPointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current) return;
    const delta = e.clientX - dragStartRef.current.clientX;
    const next = Math.max(-40, Math.min(260, dragStartRef.current.initialX + delta));
    setRulerX(next);
  };

  const handleRulerPointerUp = () => {
    dragStartRef.current = null;
  };

  const handleRulerGuess = (cm: number) => {
    if (cm === currentItem.lengthCm) {
      playMp3?.('/alkis.mp3');
      confetti({ particleCount: 45, spread: 55, origin: { y: 0.6 } });
      setScore((s) => s + 15);
      onAnswerRecorded?.(true, 0);
      setRulerFeedback({
        ok: true,
        text: `Doğru! ${currentItem.name} tam ${currentItem.lengthCm} cm uzunluğunda.`,
      });
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setRulerFeedback({
        ok: false,
        text: `Cetvelin 0 çizgisini nesnenin sol ucuna hizalayıp sağ ucundaki sayıyı oku!`,
      });
    }
  };

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.82;
    const dx = clientX - cx;
    const dy = cy - clientY; // up is positive
    let deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
    if (deg < 0) deg = dx < 0 ? 180 : 0;
    deg = Math.max(5, Math.min(180, Math.round(deg / 5) * 5));
    setAngleDeg(deg);
    setAngleFeedback(null);
  };

  const handleCheckAngle = () => {
    const diff = Math.abs(angleDeg - currentAngleQ.targetDeg);
    if (diff <= 5) {
      playMp3?.('/alkis.mp3');
      confetti({ particleCount: 50, spread: 55, origin: { y: 0.6 } });
      setScore((s) => s + 20);
      onAnswerRecorded?.(true, 0);
      setAngleFeedback({
        ok: true,
        text: `Harika! ${angleDeg}° ile ${classifyAngle(currentAngleQ.targetDeg).label} oluşturuldu!`,
      });
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setAngleFeedback({
        ok: false,
        text: `Şu an ${angleDeg}° konumundasın. Hedef ${currentAngleQ.targetDeg}° — kolu biraz daha ${
          angleDeg < currentAngleQ.targetDeg ? 'sola (büyüt)' : 'sağa (küçült)'
        } hareket ettir.`,
      });
    }
  };

  const objectLeftPx = 40 + currentItem.startOffsetCm * PX_PER_CM;
  const objectWidthPx = currentItem.lengthCm * PX_PER_CM;

  // Protractor geometry
  const rad = (angleDeg * Math.PI) / 180;
  const rayX = 220 + Math.cos(rad) * 150;
  const rayY = 215 - Math.sin(rad) * 150;

  return (
    <NewActivityShell
      title="Sanal Cetvel ve İletki Atölyesi"
      subject="Matematik"
      grade={grade}
      score={score}
      progressLabel={
        mode === 'ruler'
          ? `Nesne ${itemIdx + 1}/${RULER_ITEMS.length}`
          : `Açı ${angleIdx + 1}/${ANGLE_CHALLENGES.length}`
      }
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        setRulerX(110);
        setRulerFeedback(null);
        setAngleDeg(40);
        setAngleFeedback(null);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      backgroundClassName="bg-gradient-to-br from-amber-50 via-white to-orange-50"
      headerCenter={
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => setMode('ruler')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
              mode === 'ruler' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📏 Cetvel (cm)
          </button>
          <button
            type="button"
            onClick={() => setMode('protractor')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
              mode === 'protractor' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📐 İletki & Açılar
          </button>
        </div>
      }
    >
      {mode === 'ruler' ? (
        <div className="h-full flex flex-col items-center justify-center gap-4 py-2">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 text-center">
            Cetveli sürükle ve <span className="text-amber-700">{currentItem.name}</span> kaç santimetre ölç!
          </h2>

          {/* Ölçüm Tezgahı */}
          <div className="w-full max-w-4xl bg-white border-2 border-amber-200 rounded-3xl p-4 sm:p-6 shadow-lg overflow-x-auto">
            <div className="relative min-w-[700px] h-56 bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
              {/* Nesne */}
              <div
                className="absolute top-8 flex items-center"
                style={{ left: `${objectLeftPx}px`, width: `${objectWidthPx}px`, height: '64px' }}
              >
                {/* Sol ve sağ uç hizalama çizgileri */}
                <div className="absolute left-0 top-0 bottom-[-90px] w-px border-l-2 border-dashed border-amber-400/70 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-[-90px] w-px border-l-2 border-dashed border-amber-400/70 pointer-events-none" />

                <svg viewBox={`0 0 ${objectWidthPx} 64`} className="w-full h-full drop-shadow-sm">
                  {currentItem.visual === 'pencil' && (
                    <g>
                      <rect x="0" y="18" width="24" height="28" rx="4" fill="#f472b6" />
                      <rect x="24" y="18" width="12" height="28" fill="#cbd5e1" />
                      <rect x="36" y="18" width={Math.max(20, objectWidthPx - 68)} height="28" fill="#f59e0b" />
                      <rect x="36" y="27" width={Math.max(20, objectWidthPx - 68)} height="10" fill="#fbbf24" />
                      <polygon
                        points={`${objectWidthPx - 32},18 ${objectWidthPx},32 ${objectWidthPx - 32},46`}
                        fill="#fde68a"
                      />
                      <polygon
                        points={`${objectWidthPx - 10},27.5 ${objectWidthPx},32 ${objectWidthPx - 10},36.5`}
                        fill="#1e293b"
                      />
                    </g>
                  )}
                  {currentItem.visual === 'eraser' && (
                    <g>
                      <rect x="0" y="12" width={objectWidthPx} height="40" rx="8" fill="#fda4af" stroke="#e11d48" strokeWidth="2" />
                      <rect x={objectWidthPx * 0.6} y="12" width={objectWidthPx * 0.4} height="40" rx="6" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
                    </g>
                  )}
                  {currentItem.visual === 'crayon' && (
                    <g>
                      <rect x="0" y="16" width={objectWidthPx - 28} height="32" rx="4" fill="#ef4444" />
                      <rect x="24" y="16" width={Math.max(24, objectWidthPx - 78)} height="32" fill="#fca5a5" />
                      <polygon points={`${objectWidthPx - 28},18 ${objectWidthPx},32 ${objectWidthPx - 28},46`} fill="#dc2626" />
                    </g>
                  )}
                  {currentItem.visual === 'key' && (
                    <g>
                      <circle cx="28" cy="32" r="22" fill="#eab308" stroke="#a16207" strokeWidth="3" />
                      <circle cx="24" cy="32" r="8" fill="#f8fafc" />
                      <rect x="48" y="25" width={objectWidthPx - 48} height="14" rx="3" fill="#eab308" stroke="#a16207" strokeWidth="2" />
                      <rect x={objectWidthPx - 32} y="39" width="8" height="10" fill="#eab308" />
                      <rect x={objectWidthPx - 18} y="39" width="8" height="13" fill="#eab308" />
                    </g>
                  )}
                  {currentItem.visual === 'leaf' && (
                    <g>
                      <path
                        d={`M0,32 Q${objectWidthPx * 0.45},2 ${objectWidthPx},32 Q${objectWidthPx * 0.45},62 0,32 Z`}
                        fill="#22c55e"
                        stroke="#15803d"
                        strokeWidth="2.5"
                      />
                      <line x1="8" y1="32" x2={objectWidthPx - 10} y2="32" stroke="#dcfce7" strokeWidth="2.5" />
                    </g>
                  )}
                  {currentItem.visual === 'brush' && (
                    <g>
                      <rect x="0" y="23" width={objectWidthPx - 58} height="18" rx="9" fill="#0284c7" />
                      <rect x={objectWidthPx - 60} y="21" width="22" height="22" fill="#94a3b8" />
                      <path
                        d={`M${objectWidthPx - 38},21 Q${objectWidthPx - 12},16 ${objectWidthPx},32 Q${objectWidthPx - 12},48 ${objectWidthPx - 38},43 Z`}
                        fill="#78350f"
                      />
                    </g>
                  )}
                  {currentItem.visual === 'clip' && (
                    <g>
                      <rect x="2" y="18" width={objectWidthPx - 4} height="28" rx="14" fill="none" stroke="#475569" strokeWidth="5" />
                      <rect x="16" y="26" width={Math.max(20, objectWidthPx - 32)} height="12" rx="6" fill="none" stroke="#64748b" strokeWidth="3.5" />
                    </g>
                  )}
                  {currentItem.visual === 'chalk' && (
                    <rect x="0" y="18" width={objectWidthPx} height="28" rx="6" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="3" />
                  )}
                </svg>
              </div>

              {/* Sürüklenebilir Sanal Cetvel (0 - 14 cm) */}
              <div
                onPointerDown={handleRulerPointerDown}
                onPointerMove={handleRulerPointerMove}
                onPointerUp={handleRulerPointerUp}
                style={{ left: `${rulerX}px` }}
                className="absolute bottom-6 h-20 w-[648px] bg-gradient-to-b from-amber-200 to-amber-300 border-2 border-amber-600 rounded-xl shadow-md cursor-grab active:cursor-grabbing touch-none select-none"
              >
                {/* 0 cm sol boşluk 16px */}
                <div className="relative w-full h-full">
                  {Array.from({ length: 141 }).map((_, mm) => {
                    const isCm = mm % 10 === 0;
                    const isHalf = mm % 5 === 0 && !isCm;
                    const cmVal = mm / 10;
                    return (
                      <div
                        key={mm}
                        style={{ left: `${16 + cmVal * PX_PER_CM}px` }}
                        className="absolute top-0 flex flex-col items-center -translate-x-1/2"
                      >
                        <div
                          className={`w-px bg-slate-900 ${
                            isCm ? 'h-6 w-[2px]' : isHalf ? 'h-4' : 'h-2.5 bg-slate-700'
                          }`}
                        />
                        {isCm && (
                          <span className="mt-1 text-xs font-black text-slate-900 tabular-nums">{cmVal}</span>
                        )}
                      </div>
                    );
                  })}
                  <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1 text-[11px] font-extrabold text-amber-900/80">
                    <MoveHorizontal className="w-3.5 h-3.5" /> Cetveli Sağa-Sola Sürükle (cm)
                  </div>
                </div>
              </div>
            </div>

            {/* Hızlı Hizalama Butonları (Akıllı Tahta kolaylığı) */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRulerX((x) => Math.max(-40, x - PX_PER_CM / 2))}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                >
                  ← Sola Kaydır
                </button>
                <button
                  type="button"
                  onClick={() => setRulerX((x) => Math.min(260, x + PX_PER_CM / 2))}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                >
                  Sağa Kaydır →
                </button>
                <button
                  type="button"
                  onClick={() => setRulerX(objectLeftPx - 16)}
                  className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-xs cursor-pointer"
                >
                  0’ı Uca Hizala
                </button>
              </div>
              <span className="text-xs font-bold text-slate-500">1 cm = 10 mm</span>
            </div>
          </div>

          {/* Cevap Seçenekleri */}
          <div className="w-full max-w-2xl grid grid-cols-2 sm:grid-cols-4 gap-3">
            {rulerOptions.map((cm) => (
              <button
                key={cm}
                type="button"
                onClick={() => handleRulerGuess(cm)}
                className="py-4 rounded-2xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-slate-900 font-black text-xl tabular-nums shadow-sm transition cursor-pointer active:scale-95"
              >
                {cm} cm
              </button>
            ))}
          </div>

          {rulerFeedback && (
            <div
              className={`w-full max-w-2xl rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                rulerFeedback.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                {rulerFeedback.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                {rulerFeedback.text}
              </div>
              {rulerFeedback.ok && (
                <button
                  type="button"
                  onClick={() => {
                    setItemIdx((i) => (i + 1) % RULER_ITEMS.length);
                    setRulerX(30 + ((itemIdx * 37) % 130));
                    setRulerFeedback(null);
                  }}
                  className="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm inline-flex items-center gap-1 cursor-pointer"
                >
                  Sonraki <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        /* İLETKİ & AÇI ATÖLYESİ */
        <div className="h-full flex flex-col lg:flex-row items-center justify-center gap-5 py-2">
          <div className="bg-white border-2 border-amber-200 rounded-3xl p-4 sm:p-6 shadow-lg flex flex-col items-center w-full max-w-xl">
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 text-center mb-2">
              {currentAngleQ.prompt}
            </h2>

            <svg
              ref={svgRef}
              viewBox="0 0 440 260"
              className="w-full max-w-[460px] touch-none select-none cursor-pointer"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                draggingRayRef.current = true;
                updateAngleFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingRayRef.current) updateAngleFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                draggingRayRef.current = false;
              }}
            >
              {/* İletki Yarım Daire Gövdesi */}
              <path
                d="M 55 215 A 165 165 0 0 1 385 215 Z"
                fill="#fef3c7"
                fillOpacity="0.65"
                stroke="#d97706"
                strokeWidth="3"
              />
              <path
                d="M 110 215 A 110 110 0 0 1 330 215"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Derece Çizgileri */}
              {Array.from({ length: 19 }).map((_, idx) => {
                const d = idx * 10;
                const r = (d * Math.PI) / 180;
                const x1 = 220 + Math.cos(r) * 150;
                const y1 = 215 - Math.sin(r) * 150;
                const x2 = 220 + Math.cos(r) * 165;
                const y2 = 215 - Math.sin(r) * 165;
                const tx = 220 + Math.cos(r) * 133;
                const ty = 215 - Math.sin(r) * 133;
                return (
                  <g key={d}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#92400e" strokeWidth={d % 30 === 0 ? 2.5 : 1.3} />
                    {d % 30 === 0 && (
                      <text
                        x={tx}
                        y={ty + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="800"
                        fill="#78350f"
                      >
                        {d}°
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Oluşturulan Açı Dilimi */}
              <path
                d={`M 220 215 L 300 215 A 80 80 0 0 0 ${220 + Math.cos(rad) * 80} ${215 - Math.sin(rad) * 80} Z`}
                fill="#f97316"
                fillOpacity="0.28"
              />

              {/* Sabit Taban Işını (0°) */}
              <line x1="220" y1="215" x2="380" y2="215" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />

              {/* Hareketli Işın */}
              <line x1="220" y1="215" x2={rayX} y2={rayY} stroke="#ea580c" strokeWidth="5.5" strokeLinecap="round" />
              <circle cx={rayX} cy={rayY} r="13" fill="#ea580c" stroke="#ffffff" strokeWidth="3.5" />
              <circle cx="220" cy="215" r="7" fill="#1e293b" />
            </svg>
          </div>

          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-5 shadow-md space-y-4">
            <div className="text-center bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div className="text-4xl font-black text-slate-900 tabular-nums">{angleDeg}°</div>
              <div className={`text-sm font-black mt-1 ${angleClass.colorClass}`}>{angleClass.label}</div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[-15, -5, 5, 15].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => {
                    setAngleDeg((d) => Math.max(5, Math.min(180, d + delta)));
                    setAngleFeedback(null);
                  }}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-900 font-black text-sm tabular-nums cursor-pointer transition"
                >
                  {delta > 0 ? `+${delta}°` : `${delta}°`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCheckAngle}
              className="w-full py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black text-base shadow-md cursor-pointer transition active:scale-[0.98]"
            >
              Açıyı Kontrol Et
            </button>

            {angleFeedback && (
              <div
                className={`rounded-2xl p-3.5 text-sm font-bold border space-y-2 ${
                  angleFeedback.ok
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-rose-50 border-rose-300 text-rose-800'
                }`}
              >
                <p>{angleFeedback.text}</p>
                {angleFeedback.ok && (
                  <button
                    type="button"
                    onClick={() => {
                      setAngleIdx((i) => (i + 1) % ANGLE_CHALLENGES.length);
                      setAngleDeg(25);
                      setAngleFeedback(null);
                    }}
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Sonraki Açı <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </NewActivityShell>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CloseIcon,
  CursorSelectIcon,
  EraserToolIcon,
  PenToolIcon,
  TrashIcon,
  UndoIcon,
} from '../pdfEditor/components/Icons';
import {
  PEN_WIDTH_RATIOS,
  SHAPE_COLOR_OPTIONS,
  type PenWidthKey,
} from '../pdfEditor/types/pdf';

type ScreenToolMode = 'select' | 'pen' | 'eraser';

interface ScreenStroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  isEraser: boolean;
}

interface ScreenDrawOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const PEN_WIDTH_PX: Record<PenWidthKey, number> = {
  thin: 3.5,
  medium: 6.5,
  thick: 12,
};

const ERASER_WIDTH_PX: Record<PenWidthKey, number> = {
  thin: 18,
  medium: 30,
  thick: 48,
};

const PEN_WIDTH_DOT_PX: Record<PenWidthKey, number> = {
  thin: 5,
  medium: 9,
  thick: 14,
};

const TOOLBAR_COLORS = SHAPE_COLOR_OPTIONS;

const TOOL_STYLE_MAP: Record<
  ScreenToolMode,
  {
    label: string;
    title: string;
    restClass: string;
    activeClass: string;
    indicatorClass: string;
  }
> = {
  select: {
    label: 'İmleç',
    title: 'İmleç: Ekrandaki butonlara ve etkinliklere normal şekilde tıkla (çizimler görünmeye devam eder)',
    restClass:
      'bg-sky-50 text-sky-700 border-sky-200/90 hover:bg-sky-100 hover:border-sky-300 hover:text-sky-800 hover:shadow-sm',
    activeClass: 'bg-sky-600 text-white border-sky-700 ring-2 ring-sky-300 shadow-md',
    indicatorClass: 'bg-sky-200',
  },
  pen: {
    label: 'Kalem',
    title: 'Kalem: Ekran üstüne fare, kalem veya dokunmatik ile serbest yazı yaz',
    restClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200/90 hover:bg-emerald-100 hover:border-emerald-300 hover:text-emerald-800 hover:shadow-sm',
    activeClass: 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-300 shadow-md',
    indicatorClass: 'bg-emerald-200',
  },
  eraser: {
    label: 'Silgi',
    title: 'Silgi: Ekran üstündeki çizimlerin üzerinden geçerek sil',
    restClass:
      'bg-rose-50 text-rose-600 border-rose-200/90 hover:bg-rose-100 hover:border-rose-300 hover:text-rose-700 hover:shadow-sm',
    activeClass: 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-300 shadow-md',
    indicatorClass: 'bg-rose-200',
  },
};

function drawSingleStroke(ctx: CanvasRenderingContext2D, stroke: ScreenStroke) {
  if (stroke.points.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = stroke.width;

  if (stroke.isEraser) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.fillStyle = 'rgba(0,0,0,1)';
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
  }

  if (stroke.points.length === 1) {
    const p = stroke.points[0];
    ctx.beginPath();
    ctx.arc(p.x, p.y, stroke.width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length - 1; i++) {
    const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
    const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
    ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, midX, midY);
  }
  const last = stroke.points[stroke.points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  ctx.restore();
}

const ScreenDrawOverlayInner: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<ScreenStroke[]>([]);
  const activeStrokeRef = useRef<ScreenStroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  const [toolMode, setToolMode] = useState<ScreenToolMode>('pen');
  const [activeColor, setActiveColor] = useState<string>('#dc2626');
  const [penWidthKey, setPenWidthKey] = useState<PenWidthKey>('medium');
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [isColorMenuOpen, setIsColorMenuOpen] = useState<boolean>(false);

  // Sürüklenebilir sol araç çubuğu konumu (varsayılan: sol alt-orta, çocukların rahat erişimi için)
  const [dockPos, setDockPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return { x: 10, y: 120 };
    return {
      x: 10,
      y: Math.max(76, window.innerHeight - 435),
    };
  });
  const dragStateRef = useRef<{
    pointerId: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const colorBtnRef = useRef<HTMLButtonElement | null>(null);
  const colorPopoverRef = useRef<HTMLDivElement | null>(null);

  const activeColorLabel =
    TOOLBAR_COLORS.find((c) => c.value === activeColor)?.label || 'Özel';

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    for (const s of strokesRef.current) {
      drawSingleStroke(ctx, s);
    }
    if (activeStrokeRef.current) {
      drawSingleStroke(ctx, activeStrokeRef.current);
    }
  }, []);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    redrawAll();

    // Ekran yeniden boyutlanırsa araç çubuğunu görünür sınırlar içinde tut
    setDockPos((prev) => ({
      x: Math.max(6, Math.min(w - 72, prev.x)),
      y: Math.max(68, Math.min(h - 120, prev.y)),
    }));
  }, [redrawAll]);

  useEffect(() => {
    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize);
    return () => window.removeEventListener('resize', syncCanvasSize);
  }, [syncCanvasSize]);

  // ESC tuşu ile kalemi kapat ve tüm çizimleri temizle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Dışarı tıklanınca renk menüsünü kapat
  useEffect(() => {
    if (!isColorMenuOpen) return;
    const onOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        (colorBtnRef.current?.contains(target) || colorPopoverRef.current?.contains(target))
      ) {
        return;
      }
      setIsColorMenuOpen(false);
    };
    window.addEventListener('pointerdown', onOutside);
    return () => window.removeEventListener('pointerdown', onOutside);
  }, [isColorMenuOpen]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (toolMode === 'select') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    setIsColorMenuOpen(false);

    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    activePointerIdRef.current = e.pointerId;

    const pt = { x: e.clientX, y: e.clientY };
    const isEraser = toolMode === 'eraser';
    const newStroke: ScreenStroke = {
      points: [pt],
      color: activeColor,
      width: isEraser ? ERASER_WIDTH_PX[penWidthKey] : PEN_WIDTH_PX[penWidthKey],
      isEraser,
    };
    activeStrokeRef.current = newStroke;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawSingleStroke(ctx, newStroke);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId || !activeStrokeRef.current) return;
    e.preventDefault();
    const pt = { x: e.clientX, y: e.clientY };
    const pts = activeStrokeRef.current.points;
    const prev = pts[pts.length - 1];
    // Çok yakın noktaları atlayarak çizgiyi yumuşat ve CPU yükünü sıfıra yakın tut
    if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 1.8) return;
    pts.push(pt);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Sadece son segmenti artımlı çiz (sıfır kasma, yüksek akıcılık)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = activeStrokeRef.current.width;
    if (activeStrokeRef.current.isEraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = activeStrokeRef.current.color;
    }

    if (pts.length >= 3) {
      const p0 = pts[pts.length - 3];
      const p1 = pts[pts.length - 2];
      const p2 = pts[pts.length - 1];
      const mid1X = (p0.x + p1.x) / 2;
      const mid1Y = (p0.y + p1.y) / 2;
      const mid2X = (p1.x + p2.x) / 2;
      const mid2Y = (p1.y + p2.y) / 2;
      ctx.beginPath();
      ctx.moveTo(mid1X, mid1Y);
      ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
      ctx.stroke();
    } else if (pts.length === 2) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.stroke();
    }
    ctx.restore();
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId || !activeStrokeRef.current) return;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    activePointerIdRef.current = null;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    strokesRef.current = [...strokesRef.current, finished];
    setStrokeCount(strokesRef.current.length);
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redrawAll();
  };

  const handleClearAll = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redrawAll();
  };

  // Araç çubuğunu ekranda istenen yere sürükleme
  const handleGripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      offsetX: e.clientX - dockPos.x,
      offsetY: e.clientY - dockPos.y,
    };
  };

  const handleGripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const panelHeight = toolbarRef.current?.offsetHeight || 390;
    const nextX = Math.max(6, Math.min(window.innerWidth - 74, e.clientX - drag.offsetX));
    const nextY = Math.max(6, Math.min(window.innerHeight - panelHeight - 6, e.clientY - drag.offsetY));
    setDockPos({ x: nextX, y: nextY });
  };

  const handleGripPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
    }
  };

  // Renk paletini araç çubuğunun sağında mı solunda mı açalım?
  const openPopoverOnLeft =
    typeof window !== 'undefined' && dockPos.x > window.innerWidth - 360;

  const renderToolIcon = (mode: ScreenToolMode) => {
    if (mode === 'pen') return <PenToolIcon className="w-5 h-5" />;
    if (mode === 'eraser') return <EraserToolIcon className="w-5 h-5" />;
    return <CursorSelectIcon className="w-5 h-5" />;
  };

  const renderToolButton = (mode: ScreenToolMode) => {
    const item = TOOL_STYLE_MAP[mode];
    const isActive = toolMode === mode;
    return (
      <button
        key={mode}
        type="button"
        aria-pressed={isActive}
        aria-label={item.label}
        title={item.title}
        onClick={() => {
          setIsColorMenuOpen(false);
          setToolMode(mode);
        }}
        className={`relative w-11 h-11 rounded-xl border inline-flex items-center justify-center transition-all duration-150 ease-out cursor-pointer hover:scale-110 active:scale-95 ${
          isActive ? `${item.activeClass} scale-[1.05]` : item.restClass
        }`}
      >
        {renderToolIcon(mode)}
        {isActive && (
          <span
            className={`absolute left-0.5 top-2 bottom-2 w-1 rounded-full ${item.indicatorClass}`}
          />
        )}
      </button>
    );
  };

  return (
    <>
      {/* Tam Ekran Şeffaf Çizim Katmanı */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        aria-label="Ekran üstü yazı çizim alanı"
        className={`fixed inset-0 z-[9990] ${
          toolMode === 'select'
            ? 'pointer-events-none'
            : toolMode === 'eraser'
            ? 'pointer-events-auto cursor-cell touch-none'
            : 'pointer-events-auto cursor-crosshair touch-none'
        }`}
      />

      {/* PDF Editöründeki Araç Çubuğuyla Aynı Stilde Yüzen Ekran Kalemi Çubuğu */}
      <div
        ref={toolbarRef}
        style={{ left: `${dockPos.x}px`, top: `${dockPos.y}px` }}
        aria-label="Ekran üstü kalem araç çubuğu"
        className="fixed z-[9995] w-[64px] bg-white/95 backdrop-blur border-2 border-slate-200/90 rounded-2xl shadow-[0_12px_36px_rgba(15,23,42,0.28)] flex flex-col items-center py-2 px-1.5 gap-1.5 select-none"
      >
        {/* Sürükleme Tutamacı */}
        <div
          onPointerDown={handleGripPointerDown}
          onPointerMove={handleGripPointerMove}
          onPointerUp={handleGripPointerUp}
          onPointerCancel={handleGripPointerUp}
          title="Araç çubuğunu sürükleyerek taşı"
          className="w-full h-4 flex items-center justify-center gap-1 cursor-grab active:cursor-grabbing touch-none text-slate-400 hover:text-slate-600"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
        </div>

        {/* Kapat (Tüm yazılanları silip çıkar) */}
        <button
          type="button"
          onClick={onClose}
          title="Kalemi Kapat (Yazılan her şey silinir)"
          aria-label="Ekran Kalemini Kapat"
          className="w-10 h-8 rounded-xl border border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white hover:border-rose-700 inline-flex items-center justify-center transition-all cursor-pointer active:scale-95"
        >
          <CloseIcon className="w-4 h-4" />
        </button>

        {/* Geri Al ve Tümünü Sil */}
        <div className="flex flex-col items-center gap-1 w-full">
          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleUndo}
            title="Son çizimi geri al"
            aria-label="Geri Al"
            className="w-10 h-8 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:border-slate-300 inline-flex items-center justify-center transition-all cursor-pointer active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <UndoIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleClearAll}
            title="Ekrandaki tüm çizimleri temizle"
            aria-label="Tümünü Temizle"
            className="w-10 h-8 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:border-amber-300 inline-flex items-center justify-center transition-all cursor-pointer active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Ayırıcı */}
        <div className="w-8 h-px bg-slate-200 shrink-0" />

        {/* Kalem / Silgi Kalınlığı (PDF Araç Çubuğuyla Birebir) */}
        <div
          role="group"
          aria-label="Kalem kalınlığı"
          className="flex flex-col items-center gap-1 w-full"
        >
          {(Object.keys(PEN_WIDTH_RATIOS) as PenWidthKey[]).map((key) => {
            const isSelected = penWidthKey === key;
            const dotPx = PEN_WIDTH_DOT_PX[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setPenWidthKey(key)}
                title={`Kalınlık: ${PEN_WIDTH_RATIOS[key].label}`}
                aria-label={`Kalınlık ${PEN_WIDTH_RATIOS[key].label}`}
                className={`w-10 h-7 rounded-xl border flex items-center justify-center transition-all duration-150 ease-out cursor-pointer hover:scale-105 active:scale-95 ${
                  isSelected
                    ? 'bg-slate-800 border-slate-900 ring-2 ring-slate-300 shadow-sm'
                    : 'bg-emerald-50/60 border-emerald-200/75 hover:bg-emerald-100/80 hover:border-emerald-300'
                }`}
              >
                <span
                  className="rounded-full block"
                  style={{
                    width: `${dotPx}px`,
                    height: `${dotPx}px`,
                    backgroundColor:
                      isSelected
                        ? '#ffffff'
                        : activeColor === '#ffffff'
                        ? '#334155'
                        : activeColor,
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Ayırıcı */}
        <div className="w-8 h-px bg-slate-300/90 shrink-0" />

        {/* En Çok Kullanılan Araçlar Grubu: İmleç, Renk Seçici, Kalem, Silgi */}
        <div
          role="group"
          aria-label="Temel ekran kalemi araçları"
          className="relative flex flex-col items-center gap-1.5 w-full py-1.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 shadow-2xs"
        >
          {renderToolButton('select')}

          {/* Tek Renk Seçici Butonu (Tıklanınca Yatay Renk Paleti Açılır) */}
          <button
            ref={colorBtnRef}
            type="button"
            aria-expanded={isColorMenuOpen}
            aria-haspopup="true"
            onClick={() => setIsColorMenuOpen((prev) => !prev)}
            title={`Aktif Renk: ${activeColorLabel} (Renk seçmek için tıklayın)`}
            aria-label={`Renk seç (${activeColorLabel})`}
            className={`relative w-11 h-11 rounded-xl border flex items-center justify-center transition-all duration-150 ease-out cursor-pointer hover:scale-110 active:scale-95 ${
              isColorMenuOpen
                ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-300 shadow-md scale-[1.06]'
                : 'bg-gradient-to-br from-amber-50 via-rose-50 to-sky-50 border-amber-200/90 hover:from-amber-100 hover:via-rose-100 hover:to-sky-100 hover:border-amber-300 hover:shadow-sm'
            }`}
          >
            <span
              className="w-6 h-6 rounded-full border-2 border-white shadow-sm ring-1 ring-black/25 block"
              style={{ backgroundColor: activeColor }}
            />
            <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-amber-500/85 border border-white" />
          </button>

          {renderToolButton('pen')}
          {renderToolButton('eraser')}

          {/* Renk Paleti Açılır Penceresi */}
          {isColorMenuOpen && (
            <div
              ref={colorPopoverRef}
              role="group"
              aria-label="Renk paleti"
              className={`absolute top-1/2 -translate-y-1/2 z-[9998] bg-white/98 backdrop-blur border-2 border-slate-300 rounded-2xl shadow-2xl px-2.5 py-2 flex items-center gap-1.5 select-none ${
                openPopoverOnLeft ? 'right-full mr-2.5' : 'left-full ml-2.5'
              }`}
            >
              {TOOLBAR_COLORS.map((c) => {
                const selected = activeColor === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setActiveColor(c.value);
                      if (toolMode !== 'pen') setToolMode('pen');
                      setIsColorMenuOpen(false);
                    }}
                    title={`Renk: ${c.label}`}
                    aria-label={`Renk ${c.label}`}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform cursor-pointer active:scale-95 ${
                      selected ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : 'hover:scale-105'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-slate-400/70 block shadow-2xs"
                      style={{ backgroundColor: c.value }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export const ScreenDrawOverlay: React.FC<ScreenDrawOverlayProps> = ({ isOpen, onClose }) => {
  // Kapandığında tamamen unmount olur -> tüm yazılanlar ve çizimler anında sıfırlanır
  if (!isOpen) return null;
  return <ScreenDrawOverlayInner onClose={onClose} />;
};

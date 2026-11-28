import React from 'react';
import type { QuizVisualQuestion } from '../data/bilsemActivitiesData';
import type {
  CommonShapeSpec,
  GridStarCommand,
} from '../data/bilsemPdf15Questions';

// ============================================================================
// 1. 6×6 RENKLİ MOZAİK DESENDE EKSİK 2×2 PARÇA (mosaic_2x2)
// ============================================================================
const Mosaic6x6SVG: React.FC<{
  grid: string[][];
  holeR: number;
  holeC: number;
}> = ({ grid, holeR, holeC }) => {
  const cell = 30;
  const pad = 6;
  const size = cell * 6 + pad * 2;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-48 h-48 sm:w-56 sm:h-56 shrink-0"
      aria-label="6x6 renkli mozaik deseni"
    >
      <rect x="2" y="2" width={size - 4} height={size - 4} rx="8" fill="#ffffff" stroke="#0f172a" strokeWidth="2.4" />
      {grid.map((row, r) =>
        row.map((color, c) => {
          const inHole = r >= holeR && r < holeR + 2 && c >= holeC && c < holeC + 2;
          if (inHole) return null;
          return (
            <rect
              key={`${r}-${c}`}
              x={pad + c * cell + 1.5}
              y={pad + r * cell + 1.5}
              width={cell - 3}
              height={cell - 3}
              rx="3"
              fill={color}
              stroke="#ffffff"
              strokeWidth="1.2"
            />
          );
        })
      )}
      {/* 2×2 Eksik Parça Kutusu */}
      <rect
        x={pad + holeC * cell + 2}
        y={pad + holeR * cell + 2}
        width={cell * 2 - 4}
        height={cell * 2 - 4}
        rx="6"
        fill="#fffbeb"
        stroke="#f59e0b"
        strokeWidth="2.8"
        strokeDasharray="5 3"
      />
      <text
        x={pad + (holeC + 1) * cell}
        y={pad + (holeR + 1) * cell + 10}
        textAnchor="middle"
        fontSize="30"
        fontWeight="900"
        fill="#d97706"
      >
        ?
      </text>
    </svg>
  );
};

const MosaicPatch2x2SVG: React.FC<{ patch: [[string, string], [string, string]] }> = ({ patch }) => {
  const cell = 30;
  const pad = 6;
  const size = cell * 2 + pad * 2;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" aria-label="2x2 mozaik seçeneği">
      <rect x="2" y="2" width={size - 4} height={size - 4} rx="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
      {patch.map((row, r) =>
        row.map((color, c) => (
          <rect
            key={`${r}-${c}`}
            x={pad + c * cell + 1.5}
            y={pad + r * cell + 1.5}
            width={cell - 3}
            height={cell - 3}
            rx="3.5"
            fill={color}
            stroke="#ffffff"
            strokeWidth="1.2"
          />
        ))
      )}
    </svg>
  );
};

// ============================================================================
// 2. SOLDAKİ 3 ŞEKLİN ORTAK ÖZELLİĞİNİ BULMA (common_property)
// ============================================================================
const CommonPropertyShapeSVG: React.FC<{
  spec: CommonShapeSpec;
  sizeClass?: string;
}> = ({ spec, sizeClass = 'w-14 h-14 sm:w-16 sm:h-16' }) => {
  const fill = spec.filled ? spec.color : '#ffffff';
  const stroke = spec.filled ? '#0f172a' : spec.color;
  const sw = spec.filled ? 3 : 4.2;

  const renderShape = () => {
    switch (spec.shape) {
      case 'circle':
        return <circle cx="40" cy="40" r="24" fill={fill} stroke={stroke} strokeWidth={sw} />;
      case 'square':
        return <rect x="17" y="17" width="46" height="46" rx="4" fill={fill} stroke={stroke} strokeWidth={sw} />;
      case 'triangle':
        return (
          <polygon
            points="40,14 66,62 14,62"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'diamond':
        return (
          <polygon
            points="40,13 65,40 40,67 15,40"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'pentagon':
        return (
          <polygon
            points="40,13 65,31 56,62 24,62 15,31"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'hexagon':
        return (
          <polygon
            points="40,14 63,27 63,53 40,66 17,53 17,27"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'star':
        return (
          <polygon
            points="40,12 48,30 67,32 52,45 56,64 40,54 24,64 28,45 13,32 32,30"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
    }
  };

  const dotY = spec.shape === 'triangle' ? 46 : spec.shape === 'star' ? 42 : 40;

  return (
    <svg viewBox="0 0 80 80" className={`${sizeClass} shrink-0`} aria-label="Geometrik şekil">
      {renderShape()}
      {spec.dot && <circle cx="40" cy={dotY} r="5.5" fill="#0f172a" />}
    </svg>
  );
};

// ============================================================================
// 3. KOORDİNATLI IZGARADA KOMUTLARLA YILDIZ TOPLAMA (grid_star_collect)
// ============================================================================
const DIR_ARROW: Record<GridStarCommand['dir'], string> = {
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
};

const GridStarCollectQuestionView: React.FC<{
  rows: number;
  cols: number;
  start: [number, number];
  commands: GridStarCommand[];
  stars: [number, number][];
}> = ({ rows, cols, start, commands, stars }) => {
  const cell = rows >= 6 ? 32 : 36;
  const padLeft = 24;
  const padTop = 22;
  const padRight = 10;
  const padBottom = 10;
  const w = padLeft + cols * cell + padRight;
  const h = padTop + rows * cell + padBottom;
  const starSet = new Set(stars.map(([r, c]) => `${r},${c}`));
  const colLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

  return (
    <div className="flex flex-col items-center gap-3 p-3 rounded-2xl bg-white border border-slate-300 shadow-sm mx-auto">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-52 h-52 sm:w-60 sm:h-60 shrink-0"
        aria-label="Yıldız toplama ızgarası"
      >
        {/* Sütun harfleri */}
        {Array.from({ length: cols }).map((_, c) => (
          <text
            key={`col-${c}`}
            x={padLeft + c * cell + cell / 2}
            y={15}
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill="#475569"
          >
            {colLetters[c]}
          </text>
        ))}
        {/* Satır numaraları */}
        {Array.from({ length: rows }).map((_, r) => (
          <text
            key={`row-${r}`}
            x={12}
            y={padTop + r * cell + cell / 2 + 4}
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill="#475569"
          >
            {r + 1}
          </text>
        ))}

        {/* Izgara kareleri */}
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((__, c) => {
            const x = padLeft + c * cell;
            const y = padTop + r * cell;
            const isStart = r === start[0] && c === start[1];
            const hasStar = starSet.has(`${r},${c}`);
            const cx = x + cell / 2;
            const cy = y + cell / 2;

            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={x}
                  y={y}
                  width={cell}
                  height={cell}
                  fill={isStart ? '#fef2f2' : '#ffffff'}
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                />
                {hasStar && (
                  <polygon
                    points={`${cx},${cy - 11} ${cx + 3.4},${cy - 3.6} ${cx + 11.4},${cy - 3.2} ${cx + 5.1},${cy + 1.8} ${cx + 7.2},${cy + 9.8} ${cx},${cy + 5.2} ${cx - 7.2},${cy + 9.8} ${cx - 5.1},${cy + 1.8} ${cx - 11.4},${cy - 3.2} ${cx - 3.4},${cy - 3.6}`}
                    fill="#facc15"
                    stroke="#b45309"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                )}
                {isStart && (
                  <g>
                    {/* Uğur böceği */}
                    <circle cx={cx} cy={cy - 8} r="4.5" fill="#0f172a" />
                    <ellipse cx={cx} cy={cy + 2} rx="9" ry="10.5" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" />
                    <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 12.5} stroke="#0f172a" strokeWidth="1.6" />
                    <circle cx={cx - 4} cy={cy - 1} r="1.8" fill="#0f172a" />
                    <circle cx={cx + 4} cy={cy - 1} r="1.8" fill="#0f172a" />
                    <circle cx={cx - 3.8} cy={cy + 5.2} r="1.8" fill="#0f172a" />
                    <circle cx={cx + 3.8} cy={cy + 5.2} r="1.8" fill="#0f172a" />
                  </g>
                )}
              </g>
            );
          })
        )}
      </svg>

      {/* Komut Şeridi */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 max-w-full">
        <span className="text-xs font-extrabold text-slate-500 mr-1">Komutlar:</span>
        {commands.map((cmd, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-white border border-slate-300 text-slate-900 font-black text-xs sm:text-sm shadow-xs"
          >
            <span className="text-sky-600 text-sm sm:text-base leading-none">{DIR_ARROW[cmd.dir]}</span>
            <span>×{cmd.steps}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 4. SÖZEL SIRALAMA & KARŞILAŞTIRMA MANTIĞI (order_logic)
// ============================================================================
const THEME_META: Record<
  'height' | 'speed' | 'age' | 'weight',
  { label: string; accent: string; badgeBg: string; border: string }
> = {
  height: { label: 'Boy Sıralaması', accent: 'text-sky-700', badgeBg: 'bg-sky-100', border: 'border-sky-200' },
  speed: { label: 'Hız Sıralaması', accent: 'text-emerald-700', badgeBg: 'bg-emerald-100', border: 'border-emerald-200' },
  age: { label: 'Yaş Sıralaması', accent: 'text-violet-700', badgeBg: 'bg-violet-100', border: 'border-violet-200' },
  weight: { label: 'Ağırlık Sıralaması', accent: 'text-amber-700', badgeBg: 'bg-amber-100', border: 'border-amber-200' },
};

const OrderLogicQuestionView: React.FC<{
  theme: 'height' | 'speed' | 'age' | 'weight';
  clues: string[];
}> = ({ theme, clues }) => {
  const meta = THEME_META[theme] ?? THEME_META.height;
  return (
    <div className="w-full max-w-md mx-auto p-3.5 sm:p-4 rounded-2xl bg-white border-2 border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-2.5">
        <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${meta.badgeBg} ${meta.accent}`}>
          {meta.label}
        </span>
        <span className="text-[11px] font-bold text-slate-400">{clues.length} İpucu</span>
      </div>
      <div className="flex flex-col gap-2">
        {clues.map((clue, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 border ${meta.border}`}
          >
            <span className="w-6 h-6 rounded-lg bg-slate-800 text-white font-black text-xs flex items-center justify-center shrink-0">
              {idx + 1}
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-800 text-left leading-snug">
              {clue}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 5. GÖRSEL SAYI KUTULU ÖRÜNTÜ DİZİLERİ (number_pattern)
// ============================================================================
const NumberPatternQuestionView: React.FC<{ numbers: number[] }> = ({ numbers }) => (
  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 p-3.5 rounded-2xl bg-white border border-slate-300 shadow-sm mx-auto">
    {numbers.map((num, idx) => (
      <div
        key={idx}
        className="min-w-11 h-11 sm:min-w-13 sm:h-13 px-2.5 rounded-xl bg-sky-50 border-2 border-sky-500 text-slate-900 font-black text-base sm:text-xl flex items-center justify-center shadow-xs"
      >
        {num}
      </div>
    ))}
    <div className="min-w-11 h-11 sm:min-w-13 sm:h-13 px-2.5 rounded-xl bg-amber-50 border-2 border-dashed border-amber-500 text-amber-600 font-black text-lg sm:text-2xl flex items-center justify-center">
      ?
    </div>
  </div>
);

// ============================================================================
// 6. İŞARETLİ NOKTALI ÇOKLU-KARE ZİHİNSEL DÖNDÜRME (marked_poly_rot)
// ============================================================================
const MarkedPolyRotSVG: React.FC<{
  cells: [number, number][];
  dot?: [number, number];
  fill?: string;
  sizeClass?: string;
}> = ({ cells, dot, fill = '#8b5cf6', sizeClass = 'w-20 h-20 sm:w-24 sm:h-24' }) => {
  const maxR = Math.max(2, ...cells.map(([r]) => r)) + 1;
  const maxC = Math.max(2, ...cells.map(([, c]) => c)) + 1;
  const gridDim = Math.max(maxR, maxC, 3);
  const cellSize = 22;
  const pad = 8;
  const total = gridDim * cellSize + pad * 2;
  const offR = Math.floor((gridDim - maxR) / 2);
  const offC = Math.floor((gridDim - maxC) / 2);
  const activeSet = new Set(cells.map(([r, c]) => `${r},${c}`));

  return (
    <svg
      viewBox={`0 0 ${total} ${total}`}
      className={`${sizeClass} shrink-0`}
      aria-label="İşaretli çoklu kare şekli"
    >
      <rect x="2" y="2" width={total - 4} height={total - 4} rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.6" />
      {Array.from({ length: gridDim }).map((_, r) =>
        Array.from({ length: gridDim }).map((__, c) => {
          const lr = r - offR;
          const lc = c - offC;
          const active = activeSet.has(`${lr},${lc}`);
          const x = pad + c * cellSize;
          const y = pad + r * cellSize;
          const isDot = dot && dot[0] === lr && dot[1] === lc;
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={active ? fill : '#ffffff'}
                stroke={active ? '#1e1b4b' : '#e2e8f0'}
                strokeWidth={active ? 1.8 : 1}
              />
              {isDot && (
                <circle
                  cx={x + cellSize / 2}
                  cy={y + cellSize / 2}
                  r={cellSize * 0.27}
                  fill="#facc15"
                  stroke="#0f172a"
                  strokeWidth="1.8"
                />
              )}
            </g>
          );
        })
      )}
    </svg>
  );
};

// ============================================================================
// DIŞA AKTARILAN SORU & SEÇENEK GÖRSEL RENDERER'LARI
// ============================================================================
export const BilsemPdf15QuestionVisual: React.FC<{
  question: QuizVisualQuestion;
}> = ({ question }) => {
  const { visualType, visualData } = question;

  if (visualType === 'mosaic_2x2' && Array.isArray(visualData?.grid)) {
    return (
      <div className="flex items-center justify-center p-2.5 rounded-2xl bg-white border border-slate-300 shadow-sm mx-auto">
        <Mosaic6x6SVG grid={visualData.grid} holeR={visualData.holeR} holeC={visualData.holeC} />
      </div>
    );
  }

  if (visualType === 'common_property' && Array.isArray(visualData?.given)) {
    return (
      <div className="flex items-center justify-center gap-3 sm:gap-5 px-4 py-3 rounded-2xl bg-white border-2 border-slate-300 shadow-sm mx-auto">
        {visualData.given.map((spec: CommonShapeSpec, idx: number) => (
          <CommonPropertyShapeSVG key={idx} spec={spec} sizeClass="w-14 h-14 sm:w-16 sm:h-16" />
        ))}
      </div>
    );
  }

  if (visualType === 'grid_star_collect' && Array.isArray(visualData?.commands)) {
    return (
      <GridStarCollectQuestionView
        rows={visualData.rows}
        cols={visualData.cols}
        start={visualData.start}
        commands={visualData.commands}
        stars={visualData.stars || []}
      />
    );
  }

  if (visualType === 'order_logic' && Array.isArray(visualData?.clues)) {
    return <OrderLogicQuestionView theme={visualData.theme} clues={visualData.clues} />;
  }

  if (visualType === 'number_pattern' && Array.isArray(visualData?.numbers)) {
    return <NumberPatternQuestionView numbers={visualData.numbers} />;
  }

  if (visualType === 'marked_poly_rot' && Array.isArray(visualData?.cells)) {
    return (
      <div className="flex items-center justify-center p-3 rounded-2xl bg-white border border-slate-300 shadow-sm mx-auto">
        <MarkedPolyRotSVG
          cells={visualData.cells}
          dot={visualData.dot}
          fill={visualData.fill}
          sizeClass="w-28 h-28 sm:w-32 sm:h-32"
        />
      </div>
    );
  }

  return null;
};

export const BilsemPdf15OptionVisual: React.FC<{
  question: QuizVisualQuestion;
  visual: any;
}> = ({ question, visual }) => {
  if (!visual) return null;
  const { visualType } = question;

  if (visualType === 'mosaic_2x2' && Array.isArray(visual.patch)) {
    return <MosaicPatch2x2SVG patch={visual.patch} />;
  }

  if (visualType === 'common_property' && visual.spec) {
    return <CommonPropertyShapeSVG spec={visual.spec} sizeClass="w-14 h-14 sm:w-16 sm:h-16" />;
  }

  if (visualType === 'marked_poly_rot' && Array.isArray(visual.cells)) {
    return (
      <MarkedPolyRotSVG
        cells={visual.cells}
        dot={visual.dot}
        fill={visual.fill}
        sizeClass="w-16 h-16 sm:w-20 sm:h-20"
      />
    );
  }

  return null;
};

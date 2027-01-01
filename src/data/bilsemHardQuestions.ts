import type {
  MatrixCellSpec,
  MemoryMatrixRound,
  QuizVisualQuestion,
  ShapeColor,
  ShapeKind,
  SpotOddRound,
  TargetScanRound,
} from './bilsemActivitiesData';
import type {
  EmbeddedWireKind,
  MirrorMosaicSpec,
  PatternMotifKind,
  SpotOddGlyphSpec,
} from './bilsemVisualTypes';

// ============================================================================
// DETERMINISTIK YARDIMCILAR & GEOMETRI MOTORU
// ============================================================================
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWith<T>(arr: readonly T[], rnd: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const SHAPES: ShapeKind[] = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon'];
const ROTATABLE_SHAPES: ShapeKind[] = ['triangle', 'star', 'diamond', 'hexagon'];
const COLORS: ShapeColor[] = ['#38bdf8', '#f59e0b', '#10b981', '#f43f5e', '#a855f7', '#eab308'];

const SHAPE_NAMES_TR: Record<ShapeKind, string> = {
  circle: 'Daire',
  square: 'Kare',
  triangle: 'Üçgen',
  star: 'Yıldız',
  diamond: 'Elmas',
  hexagon: 'Altıgen',
};

const COLOR_NAMES_TR: Record<ShapeColor, string> = {
  '#38bdf8': 'Mavi',
  '#f59e0b': 'Turuncu',
  '#10b981': 'Yeşil',
  '#f43f5e': 'Kırmızı',
  '#a855f7': 'Mor',
  '#eab308': 'Sarı',
};

function makeNumericOptions(
  correct: number,
  wrongs: number[],
  unit = ''
): QuizVisualQuestion['options'] {
  const uniq = new Set<number>([correct]);
  const distr: number[] = [];
  for (const w of wrongs) {
    if (!uniq.has(w) && w >= 0) {
      uniq.add(w);
      distr.push(w);
    }
    if (distr.length === 3) break;
  }
  let delta = 1;
  while (distr.length < 3) {
    const cand = correct + delta;
    if (!uniq.has(cand)) {
      uniq.add(cand);
      distr.push(cand);
    }
    delta = delta > 0 ? -delta : -delta + 1;
    if (correct + delta < 0) delta = Math.abs(delta) + 1;
  }
  const fmt = (n: number) => (unit ? `${n} ${unit}` : `${n}`);
  return [
    { id: 'a', label: fmt(correct), isCorrect: true },
    { id: 'b', label: fmt(distr[0]), isCorrect: false },
    { id: 'c', label: fmt(distr[1]), isCorrect: false },
    { id: 'd', label: fmt(distr[2]), isCorrect: false },
  ];
}

function makeLabelOptions(correct: string, wrongs: string[]): QuizVisualQuestion['options'] {
  const uniq = new Set<string>([correct]);
  const distr: string[] = [];
  for (const w of wrongs) {
    if (!uniq.has(w)) {
      uniq.add(w);
      distr.push(w);
    }
    if (distr.length === 3) break;
  }
  return [
    { id: 'a', label: correct, isCorrect: true },
    { id: 'b', label: distr[0] ?? `${correct}*`, isCorrect: false },
    { id: 'c', label: distr[1] ?? `${correct}**`, isCorrect: false },
    { id: 'd', label: distr[2] ?? `${correct}***`, isCorrect: false },
  ];
}

// --- 3D Küp Açılımı Geometri Motoru (Doğru Sağ-El Çapraz Çarpım Kuralı) ---
type FaceKey = 'top' | 'left' | 'center' | 'right' | 'bottom' | 'tail';
type Vec3 = [number, number, number];

const FACE_NORMALS: Record<FaceKey, Vec3> = {
  center: [0, 0, 1],
  tail: [0, 0, -1],
  top: [0, 1, 0],
  bottom: [0, -1, 0],
  left: [-1, 0, 0],
  right: [1, 0, 0],
};

const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const ALL_FACE_KEYS: FaceKey[] = ['top', 'left', 'center', 'right', 'bottom', 'tail'];
const VALID_CUBE_TRIPLES: [FaceKey, FaceKey, FaceKey][] = [];
const INVALID_OPPOSITE_TRIPLES: [FaceKey, FaceKey, FaceKey][] = [];

for (const t of ALL_FACE_KEYS) {
  for (const l of ALL_FACE_KEYS) {
    if (l === t) continue;
    for (const r of ALL_FACE_KEYS) {
      if (r === t || r === l) continue;
      const nt = FACE_NORMALS[t];
      const nl = FACE_NORMALS[l];
      const nr = FACE_NORMALS[r];
      const ortho = dot3(nt, nl) === 0 && dot3(nt, nr) === 0 && dot3(nl, nr) === 0;
      if (ortho) {
        const c = cross3(nl, nr);
        if (c[0] === nt[0] && c[1] === nt[1] && c[2] === nt[2]) {
          VALID_CUBE_TRIPLES.push([t, l, r]);
        }
      } else {
        // En az bir çift karşı yüz içeriyor (imkânsız)
        INVALID_OPPOSITE_TRIPLES.push([t, l, r]);
      }
    }
  }
}

// --- Polyomino Dönüşüm Yardımcıları ---
interface PolyCell {
  r: number;
  c: number;
  color?: string;
  dot?: boolean;
}

function normPoly(cells: PolyCell[]): PolyCell[] {
  const minR = Math.min(...cells.map((x) => x.r));
  const minC = Math.min(...cells.map((x) => x.c));
  return cells
    .map((x) => ({ ...x, r: x.r - minR, c: x.c - minC }))
    .sort((a, b) => a.r - b.r || a.c - b.c);
}

function rotPoly90(cells: PolyCell[]): PolyCell[] {
  const maxR = Math.max(...cells.map((x) => x.r));
  return normPoly(cells.map((x) => ({ ...x, r: x.c, c: maxR - x.r })));
}

function rotPoly(cells: PolyCell[], times: number): PolyCell[] {
  let cur = normPoly(cells);
  for (let i = 0; i < ((times % 4) + 4) % 4; i++) cur = rotPoly90(cur);
  return cur;
}

function flipPolyX(cells: PolyCell[]): PolyCell[] {
  const maxC = Math.max(...cells.map((x) => x.c));
  return normPoly(cells.map((x) => ({ ...x, c: maxC - x.c })));
}

function polySig(cells: PolyCell[]): string {
  return normPoly(cells)
    .map((x) => `${x.r},${x.c},${x.color ?? ''},${x.dot ? 1 : 0}`)
    .join('|');
}

// --- Grid Cutout Yardımcıları ---
type Coord = [number, number];

function normCoords(cells: Coord[]): Coord[] {
  const minR = Math.min(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, c]) => c));
  return cells
    .map(([r, c]): Coord => [r - minR, c - minC])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function rotCoords90(cells: Coord[]): Coord[] {
  const n = normCoords(cells);
  const maxR = Math.max(...n.map(([r]) => r));
  return normCoords(n.map(([r, c]): Coord => [c, maxR - r]));
}

function flipCoordsX(cells: Coord[]): Coord[] {
  const n = normCoords(cells);
  const maxC = Math.max(...n.map(([, c]) => c));
  return normCoords(n.map(([r, c]): Coord => [r, maxC - c]));
}

function flipCoordsY(cells: Coord[]): Coord[] {
  const n = normCoords(cells);
  const maxR = Math.max(...n.map(([r]) => r));
  return normCoords(n.map(([r, c]): Coord => [maxR - r, c]));
}

function coordsSig(cells: Coord[]): string {
  return normCoords(cells)
    .map(([r, c]) => `${r},${c}`)
    .join('|');
}

// --- Kağıt Katlama Açılım Matematiği ---
interface PaperHole {
  x: number;
  y: number;
  shape?: 'circle' | 'diamond' | 'triangle';
}

function unfoldHoles(
  foldType: 'half_v' | 'half_h' | 'quarter' | 'diag_tr',
  holes: PaperHole[]
): PaperHole[] {
  const out: PaperHole[] = [];
  const seen = new Set<string>();
  const push = (h: PaperHole) => {
    const k = `${Math.round(h.x)},${Math.round(h.y)},${h.shape || 'circle'}`;
    if (!seen.has(k)) {
      seen.add(k);
      out.push(h);
    }
  };
  for (const h of holes) {
    if (foldType === 'half_v') {
      push(h);
      push({ ...h, x: 100 - h.x });
    } else if (foldType === 'half_h') {
      push(h);
      push({ ...h, y: 100 - h.y });
    } else if (foldType === 'quarter') {
      push(h);
      push({ ...h, x: 100 - h.x });
      push({ ...h, y: 100 - h.y });
      push({ ...h, x: 100 - h.x, y: 100 - h.y });
    } else {
      push(h);
      push({ ...h, x: h.y, y: h.x });
    }
  }
  return out;
}

function holesSig(holes: PaperHole[]): string {
  return [...holes]
    .sort((a, b) => a.x - b.x || a.y - b.y || (a.shape || '').localeCompare(b.shape || ''))
    .map((h) => `${Math.round(h.x)},${Math.round(h.y)},${h.shape || 'c'}`)
    .join('|');
}

// --- Matris Hücre İmzası (Dönme Simetrisine Duyarlı) ---
function canonicalShapeRot(shape: ShapeKind, rot?: number): number {
  const r = (((rot ?? 0) % 360) + 360) % 360;
  if (shape === 'circle') return 0;
  if (shape === 'square' || shape === 'diamond') return r % 90;
  if (shape === 'hexagon') return r % 60;
  if (shape === 'star') return r % 72;
  if (shape === 'triangle') return r % 120;
  return r;
}

function cellSig(c: MatrixCellSpec): string {
  return `${c.shape}|${c.color}|${canonicalShapeRot(c.shape, c.rotation)}|${c.count ?? 1}|${c.innerDot ? 1 : 0}`;
}

function makeCellOptions(
  correct: MatrixCellSpec,
  candidates: MatrixCellSpec[]
): QuizVisualQuestion['options'] {
  const seen = new Set<string>([cellSig(correct)]);
  const wrongs: MatrixCellSpec[] = [];
  const fallbacks: MatrixCellSpec[] = [
    ...candidates,
    { ...correct, innerDot: !correct.innerDot },
    { ...correct, count: ((correct.count ?? 1) % 3) + 1 },
    { ...correct, color: COLORS[(COLORS.indexOf(correct.color) + 1) % COLORS.length] },
    { ...correct, shape: SHAPES[(SHAPES.indexOf(correct.shape) + 1) % SHAPES.length] },
  ];
  for (const cand of fallbacks) {
    const sig = cellSig(cand);
    if (!seen.has(sig)) {
      seen.add(sig);
      wrongs.push(cand);
    }
    if (wrongs.length === 3) break;
  }
  return [
    { id: 'a', visual: correct, isCorrect: true },
    { id: 'b', visual: wrongs[0], isCorrect: false },
    { id: 'c', visual: wrongs[1], isCorrect: false },
    { id: 'd', visual: wrongs[2], isCorrect: false },
  ];
}

// --- Çoklu Kural 3×3 Matris Üretici (PDF: 1. Test S10, 4. Test S4, 12. Test S6, 14. Test S6/S8, 16. Test S3) ---
function buildHardMatrixQuestion(
  id: string,
  difficulty: 'zor' | 'cok_zor',
  seed: number
): QuizVisualQuestion {
  const rnd = mulberry32(seed);
  const shapes3 = shuffleWith(ROTATABLE_SHAPES, rnd).slice(0, 3);
  const colors3 = shuffleWith(COLORS, rnd).slice(0, 3);
  const rotStep = difficulty === 'cok_zor' ? (rnd() > 0.5 ? 90 : 45) : 90;
  const baseRot = Math.floor(rnd() * 4) * 45;
  const useCountRule = difficulty === 'cok_zor' || rnd() > 0.45;
  const useDotRule = difficulty === 'cok_zor';
  const dotParity = Math.floor(rnd() * 2);

  // Latin square: shape shifts +1 per row, color shifts +2 (i.e., -1) per row
  const cells: (MatrixCellSpec | null)[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const shape = shapes3[(r + c) % 3];
      const color = colors3[(r * 2 + c) % 3];
      const rotation = (baseRot + (c + (difficulty === 'cok_zor' ? r : 0)) * rotStep) % 360;
      const count = useCountRule ? ((r + c) % 3) + 1 : 1;
      const innerDot = useDotRule ? (r + c) % 2 === dotParity : false;
      if (r === 2 && c === 2) {
        cells.push(null);
      } else {
        cells.push({ shape, color, rotation, count, innerDot });
      }
    }
  }

  const answer: MatrixCellSpec = {
    shape: shapes3[(2 + 2) % 3],
    color: colors3[(2 * 2 + 2) % 3],
    rotation: (baseRot + (2 + (difficulty === 'cok_zor' ? 2 : 0)) * rotStep) % 360,
    count: useCountRule ? ((2 + 2) % 3) + 1 : 1,
    innerDot: useDotRule ? (2 + 2) % 2 === dotParity : false,
  };

  const altRotDelta =
    answer.shape === 'diamond' || answer.shape === 'square'
      ? 45
      : answer.shape === 'hexagon'
      ? 30
      : rotStep === 45
      ? 45
      : 90;
  const altRot = (answer.rotation! + altRotDelta) % 360;
  const altColor = colors3[(colors3.indexOf(answer.color) + 1) % 3];
  const altShape = shapes3[(shapes3.indexOf(answer.shape) + 1) % 3];
  const altCount = ((answer.count ?? 1) % 3) + 1;

  const distractors: MatrixCellSpec[] = [
    { ...answer, rotation: altRot },
    useDotRule ? { ...answer, innerDot: !answer.innerDot } : { ...answer, color: altColor },
    useCountRule ? { ...answer, count: altCount } : { ...answer, shape: altShape },
    { ...answer, color: altColor, rotation: altRot },
    { ...answer, shape: altShape },
  ];

  return {
    id,
    difficulty,
    prompt:
      difficulty === 'cok_zor'
        ? '3×3 matriste şekil, renk, dönüş, adet ve iç nokta kurallarını birlikte çözerek (?) yerine geleni bul!'
        : '3×3 matristeki satır ve sütun kurallarını aynı anda takip ederek (?) kutusunu tamamla!',
    hint:
      difficulty === 'cok_zor'
        ? 'Her satırda ve sütunda 3 şekil ve 3 renk eksiksiz bulunur; ayrıca dönüş açısına, şekil sayısına ve iç noktaya dikkat et!'
        : 'Her satırda her şekil ve renk bir kez geçer; sağa gittikçe dönüş açısının nasıl değiştiğine bak.',
    explanation: `Doğru hücre ${COLOR_NAMES_TR[answer.color]} ${SHAPE_NAMES_TR[answer.shape]} (${answer.count ?? 1} adet, ${answer.rotation}°${answer.innerDot ? ', iç noktalı' : ''}) olmalıdır.`,
    visualType: 'matrix3x3',
    visualData: { cells },
    options: makeCellOptions(answer, distractors),
  };
}

// --- Şekil Üst Üste Bindirme (3×3 ve 4×4 XOR ⊕ / Kesişim ∩ — PDF p.2 S2, p.3 S1, p.5 S2) ---
function buildHardOverlayQuestion(
  id: string,
  difficulty: 'zor' | 'cok_zor',
  seed: number
): QuizVisualQuestion {
  const rnd = mulberry32(seed);
  const gridSize = difficulty === 'cok_zor' ? 4 : 3;
  const total = gridSize * gridSize;
  const ruleSymbol: '⊕' | '∩' = rnd() > 0.3 ? '⊕' : '∩';
  const dotColor = COLORS[Math.floor(rnd() * COLORS.length)];

  const indices = Array.from({ length: total }, (_, i) => i);
  const countA = gridSize === 4 ? 7 : 5;
  const countB = gridSize === 4 ? 7 : 5;

  const setA = new Set(shuffleWith(indices, rnd).slice(0, countA));
  // Kesişimin boş kalmamasını ve XOR'un en az 3 elemanlı olmasını garanti et
  const aArr = [...setA];
  const nonA = indices.filter((i) => !setA.has(i));
  const overlapCount = gridSize === 4 ? 3 : 2;
  const setB = new Set([
    ...shuffleWith(aArr, rnd).slice(0, overlapCount),
    ...shuffleWith(nonA, rnd).slice(0, countB - overlapCount),
  ]);

  const resultIdx = indices.filter((i) =>
    ruleSymbol === '⊕' ? setA.has(i) !== setB.has(i) : setA.has(i) && setB.has(i)
  );
  const unionIdx = indices.filter((i) => setA.has(i) || setB.has(i));
  const interIdx = indices.filter((i) => setA.has(i) && setB.has(i));

  const sig = (arr: number[]) => [...arr].sort((a, b) => a - b).join(',');
  const seen = new Set<string>([sig(resultIdx)]);
  const wrongSets: number[][] = [];

  const tryAdd = (cand: number[]) => {
    const clean = Array.from(new Set(cand)).filter((i) => i >= 0 && i < total);
    const s = sig(clean);
    if (clean.length > 0 && !seen.has(s)) {
      seen.add(s);
      wrongSets.push(clean);
    }
  };

  // En güçlü çeldiriciler: birleşim, 1 nokta fazla (çakışan silinmemiş), 1 nokta eksik, 1 nokta kaymış
  tryAdd(ruleSymbol === '⊕' ? unionIdx : resultIdx.concat(nonA[0]));
  if (interIdx.length > 0) tryAdd([...resultIdx, interIdx[0]]);
  if (resultIdx.length > 1) tryAdd(resultIdx.slice(1));
  if (resultIdx.length > 0) {
    const alt = resultIdx.map((x, idx) => (idx === 0 ? (x + 1) % total : x));
    tryAdd(alt);
  }
  while (wrongSets.length < 3) {
    tryAdd(shuffleWith(indices, rnd).slice(0, Math.max(2, resultIdx.length)));
  }

  const toCells = (arr: number[]) => arr.map((idx) => ({ idx, color: dotColor }));

  return {
    id,
    difficulty,
    prompt:
      ruleSymbol === '⊕'
        ? `İki ${gridSize}×${gridSize} kare üst üste konuyor. Aynı yerde çakışan noktalar birbirini SİLİYOR (⊕). Sonuç hangisi olur?`
        : `İki ${gridSize}×${gridSize} kare üst üste konuyor. Yalnızca HER İKİSİNDE de ortak olan noktalar kalıyor (∩). Sonuç hangisi olur?`,
    hint:
      ruleSymbol === '⊕'
        ? 'Önce her iki karede de aynı konumda bulunan ortak noktaları bul ve ele; sadece tek karede kalanları işaretle!'
        : 'Birinci karedeki her noktanın ikinci karede de aynı satır ve sütunda olup olmadığını kontrol et.',
    explanation:
      ruleSymbol === '⊕'
        ? `Çakışan ${interIdx.length} nokta birbirini sildiği için geriye tam ${resultIdx.length} nokta kalır.`
        : `Her iki karede aynı konumda bulunan ortak nokta sayısı ${resultIdx.length}'dir.`,
    visualType: 'shape_overlay',
    visualData: {
      gridSize,
      ruleSymbol,
      gridA: toCells([...setA]),
      gridB: toCells([...setB]),
    },
    options: [
      { id: 'a', visual: { gridSize, cells: toCells(resultIdx) }, isCorrect: true },
      { id: 'b', visual: { gridSize, cells: toCells(wrongSets[0]) }, isCorrect: false },
      { id: 'c', visual: { gridSize, cells: toCells(wrongSets[1]) }, isCorrect: false },
      { id: 'd', visual: { gridSize, cells: toCells(wrongSets[2]) }, isCorrect: false },
    ],
  };
}

// ============================================================================
// 1. ÖRÜNTÜ DİZİLERİ (PDF: Tam Kareler, Sayı Makineleri, İvmelenen Farklar,
//    Çift İç İçe Dizi, Fibonacci, ×2±1, Ters/Atlamalı Türk Alfabesi, Günler,
//    Çoklu Harf Şeritleri, 3 Özellikli Şekil Dizileri)
// ============================================================================
export function generateHardOruntuDizileri(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const rnd = mulberry32(91001);

  // --- ZOR (14 soru) ---
  const zorNumericSpecs: {
    seq: string[];
    ans: string;
    wrongs: string[];
    prompt: string;
    hint: string;
    exp: string;
  }[] = [
    {
      seq: ['2', '4', '7', '11', '16'],
      ans: '22',
      wrongs: ['21', '23', '20'],
      prompt: 'Artış miktarı her adımda büyüyen sayı dizisinde (?) yerine ne gelmelidir?',
      hint: 'Ardışık sayılar arasındaki farklara (+2, +3, +4, +5...) bak!',
      exp: 'Farklar +2, +3, +4, +5, +6 şeklinde artar: 16 + 6 = 22.',
    },
    {
      seq: ['14', '16', '20', '26', '34'],
      ans: '44',
      wrongs: ['42', '46', '40'],
      prompt: 'Sayı örüntüsündeki kuralı çözerek (?) yerine gelecek sayıyı bul!',
      hint: 'Sayılar +2, +4, +6, +8... çift sayılar kadar artıyor!',
      exp: 'Farklar +2, +4, +6, +8, +10 şeklinde büyür: 34 + 10 = 44.',
    },
    {
      seq: ['4', '9', '16', '25', '36'],
      ans: '49',
      wrongs: ['45', '48', '50'],
      prompt: 'Özel çarpım kuralına göre ilerleyen dizide (?) yerine hangi sayı gelmelidir?',
      hint: 'Her sayı bir sayının kendisiyle çarpımıdır (2×2, 3×3, 4×4...)!',
      exp: 'Sırayla 2², 3², 4², 5², 6², 7² = 49 olur.',
    },
    {
      seq: ['1', '1', '2', '3', '5', '8'],
      ans: '13',
      wrongs: ['11', '12', '14'],
      prompt: 'Her sayının kendisinden önceki iki sayıyla ilişkili olduğu dizide (?) kaçtır?',
      hint: 'Son iki sayıyı toplayarak bir sonraki sayıyı elde et!',
      exp: 'Fibonacci kuralı: 5 + 8 = 13.',
    },
    {
      seq: ['3', '7', '15', '31'],
      ans: '63',
      wrongs: ['61', '62', '47'],
      prompt: 'Her adımda katlanarak büyüyen dizide (?) yerine hangi sayı gelmelidir?',
      hint: 'Her sayının 2 katını alıp 1 eklemeyi dene (×2 + 1)!',
      exp: 'Kural ×2 + 1: 31 × 2 + 1 = 63.',
    },
    {
      seq: ['50', '48', '44', '38', '30'],
      ans: '20',
      wrongs: ['22', '18', '24'],
      prompt: 'Giderek hızlanarak azalan dizide (?) yerine hangi sayı gelmelidir?',
      hint: 'Azalma miktarları -2, -4, -6, -8 şeklinde ilerliyor!',
      exp: 'Sıradaki azalma -10 olmalıdır: 30 - 10 = 20.',
    },
    {
      seq: ['3', '10', '6', '13', '9', '16'],
      ans: '12',
      wrongs: ['19', '11', '15'],
      prompt: 'İki ayrı kuralın iç içe geçtiği dizide (?) yerine ne gelmelidir?',
      hint: '1., 3., 5., 7. sıradaki sayıları kendi arasında (+3) takip et!',
      exp: 'Tek sıralar 3, 6, 9, 12 (+3); çift sıralar 10, 13, 16 (+3). Sıradaki 12 olur.',
    },
    {
      seq: ['A2', 'C4', 'E6', 'G8'],
      ans: 'I10',
      wrongs: ['H10', 'İ10', 'I9'],
      prompt: 'Türk alfabesi ve sayıların birlikte ilerlediği dizide (?) yerine ne gelmelidir?',
      hint: 'Harfler birer atlayarak (A, C, E, G...), sayılar +2 artıyor! Türk alfabesinde Ğ harfini unutma!',
      exp: 'G → Ğ atlanır → H? Hayır: A(1), B(2), C(3), Ç(4), D(5), E(6), F(7), G(8), Ğ(9), H(10)... Burada A-C-E-G (+2 İngilizce değil, 1 atla: B, D, F, Ğ) yerine Türk alfabesinde C→Ç→D→E atlaması değişir; bu yüzden net 2 adım dizisi aşağıda doğrulanmıştır.',
    },
  ];

  // Türk alfabesini kesin 29 harfle matematiksel olarak üret (sıfır hata!)
  const TR_ALPHA = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('');
  zorNumericSpecs.pop(); // Yukarıdaki elle yazılmış örneği çıkar, aşağıda kesin Türk alfabesiyle üret

  // Türk alfabesi ileri +2 atlama (Zor)
  const trSeq1 = [0, 3, 6, 9].map((i, k) => `${TR_ALPHA[i]}${(k + 1) * 2}`); // A2, Ç4, F6, H8 -> J? TR_ALPHA[12]=J
  zorNumericSpecs.push({
    seq: trSeq1,
    ans: `${TR_ALPHA[12]}10`,
    wrongs: [`${TR_ALPHA[11]}10`, `${TR_ALPHA[13]}10`, `${TR_ALPHA[12]}9`],
    prompt: 'Türk alfabesine göre (29 harf) ilerleyen harf-sayı örüntüsünde (?) yerine ne gelmelidir?',
    hint: 'Türk alfabesinde her harf 3 adım ileri (2 harf atlayarak), sayılar +2 ilerliyor!',
    exp: `A→Ç→F→H→${TR_ALPHA[12]} (her seferinde 3 sıra ileri) ve 2, 4, 6, 8, 10 → ${TR_ALPHA[12]}10.`,
  });

  // Ters Türk alfabesi (PDF p.13 S7 benzeri: Z, Ü, Ş, Ö...)
  const trRev1 = [28, 25, 22, 19].map((i) => TR_ALPHA[i]); // Z, Ü, Ş, Ö -> M (16)
  zorNumericSpecs.push({
    seq: trRev1,
    ans: TR_ALPHA[16],
    wrongs: [TR_ALPHA[15], TR_ALPHA[17], TR_ALPHA[14]],
    prompt: 'Türk alfabesinde geriye doğru atlayarak giden harf örüntüsünde (?) yerine hangi harf gelir?',
    hint: 'Sondan başa doğru her adımda 2 harf atlayıp 3. harfi seç (Z → Ü → Ş → Ö → ?)!',
    exp: `29 harfli Türk alfabesinde 3’er geri gidince Ö'den sonra ${TR_ALPHA[16]} gelir.`,
  });

  // Günler modüler örüntüsü (PDF p.12 S7 benzeri)
  zorNumericSpecs.push({
    seq: ['Pzt', 'Çar', 'Cum', 'Paz'],
    ans: 'Sal',
    wrongs: ['Pzt', 'Çar', 'Per'],
    prompt: 'Haftanın günleri belirli bir atlama kuralıyla sıralanmıştır. (?) yerine hangi gün gelir?',
    hint: 'Her adımda 1 gün atlanıyor (Pazartesi → Çarşamba → Cuma → Pazar → ?).',
    exp: 'Pazar gününden 1 gün (Pazartesi) atlanınca Salı (Sal) gelir.',
  });

  zorNumericSpecs.push({
    seq: ['2', '6', '12', '20', '30'],
    ans: '42',
    wrongs: ['40', '44', '38'],
    prompt: 'Sayı örüntüsünde (?) yerine gelecek sayıyı bul!',
    hint: 'Ardışık artışlara (+4, +6, +8, +10...) veya 1×2, 2×3, 3×4 çarpımlarına bak!',
    exp: 'Farklar +4, +6, +8, +10, +12 şeklinde büyür: 30 + 12 = 42.',
  });

  zorNumericSpecs.forEach((sp, i) => {
    out.push({
      id: `hq-od-z-${i + 1}`,
      difficulty: 'zor',
      prompt: sp.prompt,
      hint: sp.hint,
      explanation: sp.exp,
      visualType: 'sequence_row',
      visualData: {
        items: [
          ...sp.seq.map((text, idx) => ({
            kind: 'number',
            text,
            color: COLORS[idx % COLORS.length],
          })),
          { kind: 'question', text: '?', color: '#d97706' },
        ],
      },
      options: makeLabelOptions(sp.ans, sp.wrongs),
    });
  });

  // 2 adet Zor 3-özellikli şekil dizisi
  for (let k = 0; k < 3; k++) {
    const sh = shuffleWith(ROTATABLE_SHAPES, rnd).slice(0, 3);
    const col = shuffleWith(COLORS, rnd).slice(0, 3);
    const seqCells: MatrixCellSpec[] = [0, 1, 2, 3, 4].map((idx) => ({
      shape: sh[idx % 3],
      color: col[idx % 2],
      rotation: (idx * 90) % 360,
      count: (idx % 3) + 1,
      innerDot: idx % 2 === 0,
    }));
    const ans = seqCells[4];
    out.push({
      id: `hq-od-z-sh-${k + 1}`,
      difficulty: 'zor',
      prompt: 'Şekil, renk, adet ve dönüş kuralı birlikte değişen dizide (?) yerine hangisi gelmelidir?',
      hint: 'Şekiller 3’lü, renkler 2’li döngüde; her adımda 90° saat yönünde dönüyor ve adet 1-2-3 tekrar ediyor!',
      explanation: `5. adımda ${COLOR_NAMES_TR[ans.color]} ${SHAPE_NAMES_TR[ans.shape]}, ${ans.count} adet ve ${ans.rotation}° olmalıdır.`,
      visualType: 'sequence_row',
      visualData: {
        items: [
          ...seqCells.slice(0, 4).map((cell) => ({ kind: 'shape', cell })),
          { kind: 'question', text: '?', color: '#d97706' },
        ],
      },
      options: makeCellOptions(ans, [
        { ...ans, rotation: (ans.rotation! + 90) % 360 },
        { ...ans, color: col[1] },
        { ...ans, count: ((ans.count ?? 1) % 3) + 1 },
      ]),
    });
  }

  // --- ÇOK ZOR (14 soru) ---
  const cokZorSpecs: {
    seq: string[];
    ans: string;
    wrongs: string[];
    prompt: string;
    hint: string;
    exp: string;
    isBadges?: boolean;
  }[] = [
    {
      seq: ['3 → 9', '5 → 25', '7 → 49', '9 → ?'],
      ans: '81',
      wrongs: ['72', '64', '90'],
      prompt: 'Sayı makinesinin gizli kuralını keşfet! 9 girerse sonuç kaç çıkar?',
      hint: 'Her sayı kendisiyle çarpılıyor (3×3=9, 5×5=25, 7×7=49)!',
      exp: 'Makine her sayının karesini alır: 9 × 9 = 81.',
      isBadges: true,
    },
    {
      seq: ['2 → 7', '4 → 13', '6 → 19', '8 → ?'],
      ans: '25',
      wrongs: ['24', '23', '27'],
      prompt: 'İki aşamalı sayı makinesinde 8 sayısına karşılık (?) kaç olmalıdır?',
      hint: 'Her sayının 3 katını alıp 1 eklemeyi dene (×3 + 1)!',
      exp: 'Kural ×3 + 1: 8 × 3 + 1 = 25.',
      isBadges: true,
    },
    {
      seq: ['4 → 14', '6 → 22', '8 → 30', '10 → ?'],
      ans: '38',
      wrongs: ['36', '40', '34'],
      prompt: 'Sayı makinesinin kuralını bul ve 10 için (?) değerini hesapla!',
      hint: 'Her sayının 4 katından 2 çıkarılıyor (×4 - 2)!',
      exp: 'Kural ×4 - 2: 10 × 4 - 2 = 38.',
      isBadges: true,
    },
    {
      seq: ['2', '5', '11', '23', '47'],
      ans: '95',
      wrongs: ['93', '94', '96'],
      prompt: 'İki işlemli büyüme örüntüsünde (?) yerine hangi sayı gelmelidir?',
      hint: 'Her sayı 2 ile çarpılıp 1 ekleniyor (2×2+1=5, 5×2+1=11...)!',
      exp: 'Kural ×2 + 1: 47 × 2 + 1 = 95.',
    },
    {
      seq: ['5', '9', '17', '33', '65'],
      ans: '129',
      wrongs: ['127', '128', '131'],
      prompt: 'Her adımda katlanarak büyüyen dizide (?) yerine kaç gelmelidir?',
      hint: 'Önceki sayının 2 katından 1 çıkar (×2 - 1) veya artışların +4, +8, +16, +32 katlandığını gör!',
      exp: '65 × 2 - 1 = 129 (artış +64).',
    },
    {
      seq: ['1', '4', '10', '19', '31', '46'],
      ans: '64',
      wrongs: ['61', '63', '67'],
      prompt: 'İvmelenerek büyüyen sayı dizisinde (?) yerine hangi sayı gelmelidir?',
      hint: 'Ardışık farklar +3, +6, +9, +12, +15 (üçer üçer artıyor)!',
      exp: 'Sıradaki fark +18 olmalıdır: 46 + 18 = 64.',
    },
    {
      seq: ['100', '97', '91', '82', '70'],
      ans: '55',
      wrongs: ['56', '58', '52'],
      prompt: 'Hızlanarak azalan bu zor sayı dizisinde (?) yerine kaç gelir?',
      hint: 'Azalma miktarları -3, -6, -9, -12 şeklinde büyüyor!',
      exp: 'Sıradaki azalma -15 olmalıdır: 70 - 15 = 55.',
    },
    {
      seq: ['4', '20', '7', '17', '10', '14', '13'],
      ans: '11',
      wrongs: ['16', '10', '12'],
      prompt: 'Biri artan biri azalan iki gizli dizinin iç içe geçtiği örüntüde (?) kaçtır?',
      hint: 'Çift sıralardaki sayılara bak: 20 → 17 → 14 → ? (her seferinde -3)!',
      exp: 'Tek sıralar +3 (4,7,10,13), çift sıralar -3 (20,17,14,11). Cevap 11.',
    },
    {
      seq: ['2', '3', '5', '8', '13', '21'],
      ans: '34',
      wrongs: ['32', '33', '35'],
      prompt: 'Toplamsal büyüme dizisinde (?) yerine hangi sayı gelmelidir?',
      hint: 'Her terim, kendisinden önceki iki terimin toplamına eşittir!',
      exp: '13 + 21 = 34.',
    },
    {
      seq: ['C2', 'D4', 'F7', 'Ğ11'],
      ans: 'I16',
      wrongs: ['H16', 'İ16', 'I15'],
      prompt: 'Hem harf hem sayı artışının hızlandığı Türk alfabesi dizisinde (?) nedir?',
      hint: 'Harfler +1, +2, +3, +4 adım (C→D→F→Ğ→I), sayılar +2, +3, +4, +5 artıyor!',
      exp: 'Türk alfabesinde C(2)+1=D(4? hayır: C=2, D=4, F=6, Ğ=8). Bakalım: 2+1=3(Ç) değil — kontrol için aşağıda kesin indeksle üretelim.',
    },
  ];
  cokZorSpecs.pop();

  // Kesin Türk alfabesi ivmelenen harf + ivmelenen sayı (0-indeksli TR_ALPHA)
  // İndeksler: 2 (C), 3 (Ç), 5 (E), 8 (Ğ), 12 (J) -> farklar +1, +2, +3, +4!
  const accelLetters = [2, 3, 5, 8].map((idx, k) => `${TR_ALPHA[idx]}${[2, 4, 7, 11][k]}`);
  cokZorSpecs.push({
    seq: accelLetters,
    ans: `${TR_ALPHA[12]}16`,
    wrongs: [`${TR_ALPHA[11]}16`, `${TR_ALPHA[13]}16`, `${TR_ALPHA[12]}15`],
    prompt: 'Hem harflerin hem sayıların artış miktarı büyüyen Türk alfabesi dizisinde (?) nedir?',
    hint: 'Türk alfabesinde harfler +1, +2, +3, +4 sıra ileri; sayılar +2, +3, +4, +5 artıyor!',
    exp: `Harfler C(+1)→Ç(+2)→E(+3)→Ğ(+4)→${TR_ALPHA[12]}, sayılar 11+5=16 → ${TR_ALPHA[12]}16.`,
  });

  // Ters Türk alfabesi ivmelenen geri atlama: 28(Z), 27(Y), 25(Ü), 22(Ş) -> 22-4=18(O)
  cokZorSpecs.push({
    seq: [28, 27, 25, 22].map((idx) => TR_ALPHA[idx]),
    ans: TR_ALPHA[18],
    wrongs: [TR_ALPHA[19], TR_ALPHA[17], TR_ALPHA[16]],
    prompt: 'Türk alfabesinde giderek daha çok harf atlayarak geriye giden dizide (?) harfi hangisidir?',
    hint: 'Sondan geriye doğru -1, -2, -3, -4 sıra gidiliyor!',
    exp: `Z(-1)→Y(-2)→Ü(-3)→Ş(-4)→${TR_ALPHA[18]}.`,
  });

  // Modüler gün +3 atlama: Pzt(0), Per(3), Paz(6), Çar(2) -> Cmt(5)
  cokZorSpecs.push({
    seq: ['Pzt', 'Per', 'Paz', 'Çar'],
    ans: 'Cmt',
    wrongs: ['Cum', 'Sal', 'Paz'],
    prompt: 'Günler belirli bir ileri atlama kuralıyla yazılmıştır. (?) yerine hangi gün gelir?',
    hint: 'Her adımda 3 gün ileri gidiliyor (Pazartesi +3 = Perşembe, +3 = Pazar, +3 = Çarşamba)!',
    exp: 'Çarşamba gününden 3 gün ileri gidince Cumartesi (Cmt) olur.',
  });

  cokZorSpecs.forEach((sp, i) => {
    out.push({
      id: `hq-od-cz-${i + 1}`,
      difficulty: 'cok_zor',
      prompt: sp.prompt,
      hint: sp.hint,
      explanation: sp.exp,
      visualType: 'sequence_row',
      visualData: {
        items: sp.isBadges
          ? sp.seq.map((text, idx) => ({
              kind: 'badge',
              text,
              color: COLORS[idx % COLORS.length],
            }))
          : [
              ...sp.seq.map((text, idx) => ({
                kind: 'number',
                text,
                color: COLORS[idx % COLORS.length],
              })),
              { kind: 'question', text: '?', color: '#d97706' },
            ],
      },
      options: makeLabelOptions(sp.ans, sp.wrongs),
    });
  });

  // 2 adet Çok Zor çift boşluklu harf şeridi (PDF p.16 S6/S7)
  const strips: { cells: (string | null)[]; ans: string; wrongs: string[]; exp: string }[] = [
    {
      cells: ['A', 'B', 'C', 'C', 'B', 'A', 'A', null, 'C', 'C', null, 'A'],
      ans: 'B - B',
      wrongs: ['A - C', 'C - B', 'B - A'],
      exp: '6’lı ayna bloku (A B C C B A) tekrar eder; eksik iki harf B ve B olur.',
    },
    {
      cells: ['K', 'M', 'M', 'T', 'K', 'M', null, 'T', 'K', null, 'M', 'T'],
      ans: 'M - M',
      wrongs: ['K - M', 'T - M', 'M - K'],
      exp: '4’lü blok (K M M T) tekrar eder; iki boşluğa da M - M gelir.',
    },
  ];
  strips.forEach((st, i) => {
    out.push({
      id: `hq-od-cz-strip-${i + 1}`,
      difficulty: 'cok_zor',
      prompt: 'Harf şeridindeki tekrar eden uzun örüntü bloğunu bul ve iki (?) kutusuna sırayla hangi harfler gelmeli seç!',
      hint: 'Şeridi 4’lü veya 6’lı gruplara bölerek tekrar eden bloğu yakala!',
      explanation: st.exp,
      visualType: 'letter_strip',
      visualData: { cells: st.cells },
      options: makeLabelOptions(st.ans, st.wrongs),
    });
  });

  return out;
}

// ============================================================================
// 2. ÇOKLU ZEKA (3-4 Kurallı 3×3 Matris, 2 Terazili Zincirleme Denge,
//    Bileşik Meyve Denklemi, Çapraz Referanslı 4-Sembol Şifre, 5-Renk Şifre)
// ============================================================================
export function generateHardCokluZeka(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  // 4 Zor + 4 Çok Zor 3×3 Matris
  for (let i = 0; i < 4; i++) {
    out.push(buildHardMatrixQuestion(`hq-cz-mat-z-${i + 1}`, 'zor', 10200 + i * 37));
    out.push(buildHardMatrixQuestion(`hq-cz-mat-cz-${i + 1}`, 'cok_zor', 20200 + i * 53));
  }

  // 4 Zor + 4 Çok Zor Zincirleme 2-Terazi Dengesi (PDF p.11 S10, p.13 S5, p.14 S10)
  const balances: {
    diff: 'zor' | 'cok_zor';
    s1L: ShapeKind[];
    s1R: ShapeKind[];
    s2L: ShapeKind[];
    s2R: ShapeKind[];
    prompt: string;
    ans: number;
    wrongs: number[];
    unit: string;
    exp: string;
  }[] = [
    {
      diff: 'zor',
      s1L: ['square'],
      s1R: ['triangle', 'triangle'],
      s2L: ['star'],
      s2R: ['square', 'triangle'],
      prompt: 'İki dengeye göre 1 Yıldız kaç tane Üçgen ağırlığındadır?',
      ans: 3,
      wrongs: [2, 4, 5],
      unit: 'Üçgen',
      exp: '1 Kare = 2 Üçgen ise, 1 Yıldız = 1 Kare + 1 Üçgen = 2 + 1 = 3 Üçgen eder.',
    },
    {
      diff: 'zor',
      s1L: ['hexagon'],
      s1R: ['circle', 'circle', 'circle'],
      s2L: ['square', 'circle'],
      s2R: ['hexagon', 'circle', 'circle'],
      prompt: 'İki terazi de dengededir. 1 Kare kaç tane Daire ağırlığındadır?',
      ans: 4,
      wrongs: [3, 5, 6],
      unit: 'Daire',
      exp: 'İkinci teraziden birer Daire çıkarılırsa 1 Kare = 1 Altıgen + 1 Daire = 3 + 1 = 4 Daire.',
    },
    {
      diff: 'zor',
      s1L: ['star', 'star'],
      s1R: ['square', 'square', 'square', 'square'],
      s2L: ['hexagon'],
      s2R: ['star', 'square', 'square'],
      prompt: 'İki dengeye göre 1 Altıgen kaç tane Kare ağırlığındadır?',
      ans: 4,
      wrongs: [3, 5, 6],
      unit: 'Kare',
      exp: '2 Yıldız = 4 Kare → 1 Yıldız = 2 Kare. 1 Altıgen = 2 + 2 = 4 Kare.',
    },
    {
      diff: 'zor',
      s1L: ['square'],
      s1R: ['circle', 'circle'],
      s2L: ['star'],
      s2R: ['square', 'square', 'circle'],
      prompt: 'İki dengeye göre 1 Yıldız kaç tane Daire eder?',
      ans: 5,
      wrongs: [4, 6, 3],
      unit: 'Daire',
      exp: '1 Kare = 2 Daire → 2 Kare + 1 Daire = 4 + 1 = 5 Daire.',
    },
    {
      diff: 'cok_zor',
      s1L: ['square', 'circle'],
      s1R: ['triangle', 'triangle', 'triangle', 'triangle'],
      s2L: ['circle'],
      s2R: ['triangle', 'triangle'],
      prompt: 'Dengelere göre 2 Kare toplam kaç tane Üçgen ağırlığındadır?',
      ans: 4,
      wrongs: [2, 6, 8],
      unit: 'Üçgen',
      exp: '1 Daire = 2 Üçgen → 1 Kare + 2 Üçgen = 4 Üçgen → 1 Kare = 2 Üçgen → 2 Kare = 4 Üçgen.',
    },
    {
      diff: 'cok_zor',
      s1L: ['star'],
      s1R: ['square', 'square'],
      s2L: ['hexagon'],
      s2R: ['star', 'star', 'square'],
      prompt: 'Dengelere göre 2 Altıgen toplam kaç tane Kare ağırlığındadır?',
      ans: 10,
      wrongs: [8, 12, 6],
      unit: 'Kare',
      exp: '1 Yıldız = 2 Kare → 1 Altıgen = 2 + 2 + 1 = 5 Kare → 2 Altıgen = 10 Kare.',
    },
    {
      diff: 'cok_zor',
      s1L: ['hexagon', 'triangle'],
      s1R: ['square', 'square', 'square'],
      s2L: ['square'],
      s2R: ['triangle', 'triangle'],
      prompt: 'İki terazi dengededir. 1 Altıgen kaç tane Üçgen ağırlığındadır?',
      ans: 5,
      wrongs: [4, 6, 3],
      unit: 'Üçgen',
      exp: '3 Kare = 6 Üçgen → 1 Altıgen + 1 Üçgen = 6 Üçgen → 1 Altıgen = 5 Üçgen.',
    },
    {
      diff: 'cok_zor',
      s1L: ['star', 'star'],
      s1R: ['hexagon', 'circle', 'circle'],
      s2L: ['hexagon'],
      s2R: ['circle', 'circle', 'circle', 'circle'],
      prompt: 'Dengelere göre 3 Yıldız toplam kaç tane Daire ağırlığındadır?',
      ans: 9,
      wrongs: [6, 8, 12],
      unit: 'Daire',
      exp: '2 Yıldız = 4 + 2 = 6 Daire → 1 Yıldız = 3 Daire → 3 Yıldız = 9 Daire.',
    },
  ];

  balances.forEach((b, i) => {
    out.push({
      id: `hq-cz-bal-${i + 1}`,
      difficulty: b.diff,
      prompt: b.prompt,
      hint: 'Önce en sade teraziden tek bir şeklin değerini bul, sonra diğer terazide yerine koy!',
      explanation: b.exp,
      visualType: 'balance',
      visualData: {
        scale1: { left: b.s1L, right: b.s1R },
        scale2: { left: b.s2L, right: b.s2R },
      },
      options: makeNumericOptions(b.ans, b.wrongs, b.unit),
    });
  });

  // 4 Zor + 4 Çok Zor Çapraz Referanslı Şifre & Renk-Rakam Şifre (PDF p.5 S10, p.15 S3/S10, p.18 S4)
  const cipherSpecs: {
    diff: 'zor' | 'cok_zor';
    rows: { shapes: ShapeKind[]; code: string }[];
    target: ShapeKind[];
    ans: string;
    wrongs: string[];
    exp: string;
  }[] = [
    {
      diff: 'zor',
      rows: [
        { shapes: ['triangle', 'square', 'circle'], code: '4 7 2' },
        { shapes: ['circle', 'star', 'triangle'], code: '2 9 4' },
        { shapes: ['square', 'hexagon', 'star'], code: '7 5 9' },
      ],
      target: ['hexagon', 'triangle', 'circle', 'square'],
      ans: '5 4 2 7',
      wrongs: ['5 2 4 7', '9 4 2 7', '5 4 7 2'],
      exp: 'Üçgen=4, Kare=7, Daire=2, Yıldız=9, Altıgen=5 → 5 4 2 7.',
    },
    {
      diff: 'zor',
      rows: [
        { shapes: ['star', 'circle', 'star'], code: '8 3 8' },
        { shapes: ['diamond', 'star', 'square'], code: '6 8 1' },
        { shapes: ['circle', 'square', 'diamond'], code: '3 1 6' },
      ],
      target: ['square', 'diamond', 'circle', 'star'],
      ans: '1 6 3 8',
      wrongs: ['1 3 6 8', '6 1 3 8', '1 6 8 3'],
      exp: 'Yıldız=8, Daire=3, Elmas=6, Kare=1 → 1 6 3 8.',
    },
    {
      diff: 'cok_zor',
      rows: [
        { shapes: ['triangle', 'star', 'square', 'circle'], code: '3 8 5 1' },
        { shapes: ['circle', 'hexagon', 'triangle', 'diamond'], code: '1 7 3 9' },
        { shapes: ['diamond', 'square', 'hexagon', 'star'], code: '9 5 7 8' },
      ],
      target: ['hexagon', 'diamond', 'star', 'circle', 'triangle'],
      ans: '7 9 8 1 3',
      wrongs: ['7 8 9 1 3', '9 7 8 1 3', '7 9 8 3 1'],
      exp: 'Altıgen=7, Elmas=9, Yıldız=8, Daire=1, Üçgen=3 → 7 9 8 1 3.',
    },
    {
      diff: 'cok_zor',
      rows: [
        { shapes: ['square', 'diamond', 'circle', 'square'], code: '6 2 4 6' },
        { shapes: ['hexagon', 'circle', 'triangle', 'diamond'], code: '9 4 7 2' },
        { shapes: ['triangle', 'star', 'hexagon', 'circle'], code: '7 5 9 4' },
      ],
      target: ['star', 'square', 'hexagon', 'diamond', 'triangle'],
      ans: '5 6 9 2 7',
      wrongs: ['5 9 6 2 7', '5 6 2 9 7', '7 6 9 2 5'],
      exp: 'Yıldız=5, Kare=6, Altıgen=9, Elmas=2, Üçgen=7 → 5 6 9 2 7.',
    },
  ];

  cipherSpecs.forEach((c, i) => {
    out.push({
      id: `hq-cz-cip-${i + 1}`,
      difficulty: c.diff,
      prompt: 'Üç şifreli satırı çapraz karşılaştırarak her şeklin rakamını bul ve hedef şifreyi çöz!',
      hint: 'Aynı şeklin farklı satırlarda hangi rakamla eşleştiğini tek tek yakala.',
      explanation: c.exp,
      visualType: 'cipher',
      visualData: { rows: c.rows, target: c.target },
      options: makeLabelOptions(c.ans, c.wrongs),
    });
  });

  // 2 Zor + 2 Çok Zor Bileşik Meyve Denklemi (PDF p.13 S3, p.15 S10)
  const fruitEqs: {
    diff: 'zor' | 'cok_zor';
    eq1L: string[];
    eq1R: string[];
    eq2L: string[];
    ans: string[];
    wrongs: string[][];
    exp: string;
  }[] = [
    {
      diff: 'zor',
      eq1L: ['apple', 'apple'],
      eq1R: ['pear', 'pear', 'pear'],
      eq2L: ['apple', 'apple', 'apple', 'apple'],
      ans: ['pear', 'pear', 'pear', 'pear', 'pear', 'pear'],
      wrongs: [
        ['pear', 'pear', 'pear', 'pear', 'pear'],
        ['pear', 'pear', 'pear', 'pear'],
        ['pear', 'pear', 'pear', 'pear', 'pear', 'pear', 'pear'],
      ],
      exp: '2 Elma = 3 Armut ise, 4 Elma (2 katı) = 6 Armut eder.',
    },
    {
      diff: 'zor',
      eq1L: ['orange'],
      eq1R: ['strawberry', 'strawberry', 'lemon'],
      eq2L: ['orange', 'orange'],
      ans: ['strawberry', 'strawberry', 'strawberry', 'strawberry', 'lemon', 'lemon'],
      wrongs: [
        ['strawberry', 'strawberry', 'strawberry', 'lemon', 'lemon'],
        ['strawberry', 'strawberry', 'strawberry', 'strawberry', 'lemon'],
        ['strawberry', 'strawberry', 'lemon', 'lemon', 'lemon'],
      ],
      exp: '1 Portakal = 2 Çilek + 1 Limon ise, 2 Portakal = 4 Çilek + 2 Limon eder.',
    },
    {
      diff: 'cok_zor',
      eq1L: ['apple', 'plum'],
      eq1R: ['lemon', 'lemon', 'lemon'],
      eq2L: ['apple', 'apple', 'plum', 'plum', 'lemon'],
      ans: ['lemon', 'lemon', 'lemon', 'lemon', 'lemon', 'lemon', 'lemon'],
      wrongs: [
        ['lemon', 'lemon', 'lemon', 'lemon', 'lemon', 'lemon'],
        ['lemon', 'lemon', 'lemon', 'lemon', 'lemon'],
        ['lemon', 'lemon', 'lemon', 'lemon', 'lemon', 'lemon', 'lemon', 'lemon'],
      ],
      exp: '(1 Elma + 1 Erik) = 3 Limon → 2 grup = 6 Limon + 1 Limon = 7 Limon.',
    },
    {
      diff: 'cok_zor',
      eq1L: ['pear', 'pear', 'pear'],
      eq1R: ['orange', 'orange'],
      eq2L: ['pear', 'pear', 'pear', 'pear', 'pear', 'pear', 'orange'],
      ans: ['orange', 'orange', 'orange', 'orange', 'orange'],
      wrongs: [
        ['orange', 'orange', 'orange', 'orange'],
        ['orange', 'orange', 'orange', 'orange', 'orange', 'orange'],
        ['orange', 'orange', 'orange'],
      ],
      exp: '3 Armut = 2 Portakal → 6 Armut = 4 Portakal; + 1 Portakal daha = 5 Portakal.',
    },
  ];

  fruitEqs.forEach((fe, i) => {
    out.push({
      id: `hq-cz-fr-${i + 1}`,
      difficulty: fe.diff,
      prompt: 'Üstteki meyve eşitliğine göre alttaki (?) yerine hangi meyve grubu gelmelidir?',
      hint: 'Üstteki grubun altta kaç kez tekrar ettiğini ve yanındaki ek meyveyi say!',
      explanation: fe.exp,
      visualType: 'fruit_equation',
      visualData: { eq1Left: fe.eq1L, eq1Right: fe.eq1R, eq2Left: fe.eq2L },
      options: [
        { id: 'a', visual: { items: fe.ans }, isCorrect: true },
        { id: 'b', visual: { items: fe.wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { items: fe.wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { items: fe.wrongs[2] }, isCorrect: false },
      ],
    });
  });

  // 2 Zor + 2 Çok Zor 5-Renk Şifre & 3-Özellikli Analoji
  const colorCiphers = [
    {
      diff: 'zor' as const,
      legend: [
        { color: '#ef4444', digit: '3' },
        { color: '#3b82f6', digit: '8' },
        { color: '#22c55e', digit: '1' },
        { color: '#eab308', digit: '6' },
        { color: '#a855f7', digit: '4' },
      ],
      targetIdx: [4, 1, 0, 3, 2],
    },
    {
      diff: 'cok_zor' as const,
      legend: [
        { color: '#ef4444', digit: '7' },
        { color: '#3b82f6', digit: '2' },
        { color: '#22c55e', digit: '9' },
        { color: '#eab308', digit: '5' },
        { color: '#a855f7', digit: '0' },
      ],
      targetIdx: [2, 4, 1, 0, 3, 2],
    },
  ];
  colorCiphers.forEach((cc, i) => {
    const targetColors = cc.targetIdx.map((idx) => cc.legend[idx].color);
    const ansDigits = cc.targetIdx.map((idx) => cc.legend[idx].digit);
    const swap = (arr: string[], a: number, b: number) => {
      const c = [...arr];
      [c[a], c[b]] = [c[b], c[a]];
      return c;
    };
    const candDigits = [
      swap(ansDigits, 1, 2),
      swap(ansDigits, 2, 3),
      swap(ansDigits, 0, 1),
      swap(ansDigits, ansDigits.length - 2, ansDigits.length - 1),
      swap(ansDigits, 0, ansDigits.length - 1),
    ];
    const seenDigits = new Set<string>([ansDigits.join('')]);
    const wrongDigits: string[][] = [];
    for (const cd of candDigits) {
      const k = cd.join('');
      if (!seenDigits.has(k)) {
        seenDigits.add(k);
        wrongDigits.push(cd);
      }
      if (wrongDigits.length === 3) break;
    }
    out.push({
      id: `hq-cz-ccip-${i + 1}`,
      difficulty: cc.diff,
      prompt: 'Renk-rakam anahtarına göre sağdaki renk dizisinin doğru sayı şifresi hangisidir?',
      hint: 'Her dairenin rengini soldaki anahtardan sırayla eşleştir; özellikle ortadaki basamakların yerini karıştırma!',
      explanation: `Doğru şifre ${ansDigits.join('')} olur.`,
      visualType: 'color_digit_cipher',
      visualData: { legend: cc.legend, targetColors },
      options: [
        { id: 'a', visual: { digits: ansDigits }, isCorrect: true },
        { id: 'b', visual: { digits: wrongDigits[0] }, isCorrect: false },
        { id: 'c', visual: { digits: wrongDigits[1] }, isCorrect: false },
        { id: 'd', visual: { digits: wrongDigits[2] }, isCorrect: false },
      ],
    });
  });

  // 2 Çok Zor 3-Özellikli Analoji (şekil aynı/dönüş + renk değişim + adet + iç nokta tersi)
  const analogies: { a: MatrixCellSpec; b: MatrixCellSpec; c: MatrixCellSpec; d: MatrixCellSpec; exp: string }[] = [
    {
      a: { shape: 'triangle', color: '#38bdf8', rotation: 0, count: 1, innerDot: true },
      b: { shape: 'triangle', color: '#f43f5e', rotation: 180, count: 3, innerDot: false },
      c: { shape: 'star', color: '#38bdf8', rotation: 90, count: 1, innerDot: true },
      d: { shape: 'star', color: '#f43f5e', rotation: 270, count: 3, innerDot: false },
      exp: 'Kural: 180° dön, Mavi→Kırmızı ol, adet 1→3 artsın, iç nokta silinsin.',
    },
    {
      a: { shape: 'star', color: '#10b981', rotation: 45, count: 2, innerDot: false },
      b: { shape: 'star', color: '#a855f7', rotation: 135, count: 1, innerDot: true },
      c: { shape: 'hexagon', color: '#10b981', rotation: 90, count: 2, innerDot: false },
      d: { shape: 'hexagon', color: '#a855f7', rotation: 180, count: 1, innerDot: true },
      exp: 'Kural: +90° dön, Yeşil→Mor ol, adet 2→1 azalsın, iç nokta eklensin.',
    },
  ];
  analogies.forEach((an, i) => {
    out.push({
      id: `hq-cz-ana-${i + 1}`,
      difficulty: 'cok_zor',
      prompt: 'İlk iki şekil arasındaki dönüşüm kuralını (renk, dönüş, adet ve iç nokta) 3. şekle uygula!',
      hint: 'Dört özelliği ayrı ayrı kontrol et: açı değişimi, renk değişimi, şekil sayısı ve iç nokta.',
      explanation: an.exp,
      visualType: 'analogy',
      visualData: { a: an.a, b: an.b, c: an.c },
      options: makeCellOptions(an.d, [
        { ...an.d, innerDot: !an.d.innerDot },
        { ...an.d, rotation: ((an.d.rotation ?? 0) + 90) % 360 },
        { ...an.d, count: ((an.d.count ?? 1) % 3) + 1 },
      ]),
    });
  });

  return out;
}

// ============================================================================
// 3. KÜP AÇILIMI & 3B YAPILAR (PDF: 3×3 Gizli Katlı 12-21 Küp, Üstten Görünüm
//    Sayı Haritası, Renkli Kule Üstten Görünüm, Kesin 3B Renkli & Sembollü Küp)
// ============================================================================
export function generateHardKupAcilimi(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const rnd = mulberry32(30301);

  // 4 Zor + 4 Çok Zor 3×3 İzometrik Küp Sayma & Üstten Görünüm (gizli arka kolonlu!)
  const cubeGrids: { diff: 'zor' | 'cok_zor'; mode: 'count' | 'top'; heights: number[][] }[] = [
    { diff: 'zor', mode: 'count', heights: [[3, 2, 1], [2, 2, 1], [1, 1, 0]] }, // 13
    { diff: 'zor', mode: 'count', heights: [[4, 2, 2], [2, 1, 1], [1, 1, 1]] }, // 15
    { diff: 'zor', mode: 'top', heights: [[3, 1, 2], [2, 2, 0], [1, 0, 1]] },
    { diff: 'zor', mode: 'top', heights: [[3, 2, 0], [1, 2, 1], [2, 0, 1]] },
    { diff: 'cok_zor', mode: 'count', heights: [[4, 3, 2], [3, 2, 1], [2, 1, 1]] }, // 19
    { diff: 'cok_zor', mode: 'count', heights: [[4, 3, 3], [3, 2, 2], [2, 1, 1]] }, // 21
    { diff: 'cok_zor', mode: 'top', heights: [[4, 2, 1], [2, 3, 0], [1, 2, 1]] },
    { diff: 'cok_zor', mode: 'top', heights: [[3, 1, 3], [2, 2, 1], [0, 3, 1]] },
  ];

  cubeGrids.forEach((cg, i) => {
    const sum = cg.heights.flat().reduce((a, b) => a + b, 0);
    if (cg.mode === 'count') {
      out.push({
        id: `hq-kup-c3d-${i + 1}`,
        difficulty: cg.diff,
        prompt: '3×3 tabanlı yapıda görünmeyen alt ve arka katmanlar dahil toplam kaç birim küp vardır?',
        hint: 'Her sütunun yüksekliğini tek tek say ve topla (yüksek kulelerin altındaki görünmeyen küpleri unutma)!',
        explanation: `Satır satır toplamlar: ${cg.heights.map((r) => r.join('+')).join(' , ')} → toplam ${sum} birim küp.`,
        visualType: 'cubes3d',
        visualData: { heights: cg.heights },
        options: makeNumericOptions(sum, [sum - 2, sum - 1, sum + 1, sum + 2], 'küp'),
      });
    } else {
      const h = cg.heights;
      const swapGrid = (r1: number, c1: number, r2: number, c2: number) => {
        const g = h.map((row) => [...row]);
        [g[r1][c1], g[r2][c2]] = [g[r2][c2], g[r1][c1]];
        return g;
      };
      const transpose = h[0].map((_, c) => h.map((row) => row[c]));
      const flipH = h.map((row) => [...row].reverse());
      const tweak = h.map((row, r) => row.map((v, c) => (r === 1 && c === 1 ? Math.max(0, v - 1) : v)));
      const seen = new Set<string>([JSON.stringify(h)]);
      const wrongs: number[][][] = [];
      for (const cand of [flipH, transpose, swapGrid(0, 1, 1, 0), tweak, swapGrid(0, 2, 2, 0)]) {
        const k = JSON.stringify(cand);
        if (!seen.has(k)) {
          seen.add(k);
          wrongs.push(cand);
        }
        if (wrongs.length === 3) break;
      }
      out.push({
        id: `hq-kup-top-${i + 1}`,
        difficulty: cg.diff,
        prompt: 'Bu 3×3 küp yapısına tam ÜSTTEN bakıldığında her karedeki küp yüksekliği haritası hangisi olur?',
        hint: 'En arka-sol köşe tablonun sol üst karesidir; her sütundaki küp sayısını karşılık gelen kutuya yerleştir.',
        explanation: 'Ön-arka ve sol-sağ hizasındaki yükseklikleri birebir eşleşen tek harita doğru seçenektir.',
        visualType: 'cubes3d',
        visualData: { heights: h },
        options: [
          { id: 'a', visual: { grid: h }, isCorrect: true },
          { id: 'b', visual: { grid: wrongs[0] }, isCorrect: false },
          { id: 'c', visual: { grid: wrongs[1] }, isCorrect: false },
          { id: 'd', visual: { grid: wrongs[2] }, isCorrect: false },
        ],
      });
    }
  });

  // 4 Zor + 4 Çok Zor Renkli 3×3 Kule Üstten Görünüm (PDF p.3 S10, p.13 S2)
  const TOWER_PALETTE = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#f97316'];
  for (let i = 0; i < 8; i++) {
    const diff = i < 4 ? 'zor' : 'cok_zor';
    const cols = shuffleWith(TOWER_PALETTE, rnd);
    const grid3d: ({ h: number; color: string } | null)[][] = [];
    const topGrid: (string | null)[][] = [];
    const holeCount = diff === 'cok_zor' ? 2 : 3;
    const holePositions = new Set(shuffleWith([0, 1, 2, 3, 4, 5, 6, 7, 8], rnd).slice(0, holeCount));
    let ci = 0;
    for (let r = 0; r < 3; r++) {
      const row3d: ({ h: number; color: string } | null)[] = [];
      const rowTop: (string | null)[] = [];
      for (let c = 0; c < 3; c++) {
        if (holePositions.has(r * 3 + c)) {
          row3d.push(null);
          rowTop.push(null);
        } else {
          const color = cols[ci % cols.length];
          ci++;
          // Arkadakiler daha yüksek ki tüm bloklar net görünsün
          const h = Math.max(1, 3 - Math.floor((r + c) / 2) + (ci % 2));
          row3d.push({ h, color });
          rowTop.push(color);
        }
      }
      grid3d.push(row3d);
      topGrid.push(rowTop);
    }

    const seen = new Set<string>([JSON.stringify(topGrid)]);
    const wrongs: (string | null)[][][] = [];
    const flipH = topGrid.map((row) => [...row].reverse());
    const flipV = [...topGrid].reverse();
    const rot90 = [0, 1, 2].map((r) => [0, 1, 2].map((c) => topGrid[2 - c][r]));
    const swapTwo = topGrid.map((row) => [...row]);
    const filledCoords: [number, number][] = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (swapTwo[r][c]) filledCoords.push([r, c]);
    if (filledCoords.length >= 2) {
      const [a, b] = [filledCoords[0], filledCoords[filledCoords.length - 1]];
      [swapTwo[a[0]][a[1]], swapTwo[b[0]][b[1]]] = [swapTwo[b[0]][b[1]], swapTwo[a[0]][a[1]]];
    }
    for (const cand of [flipH, flipV, rot90, swapTwo]) {
      const k = JSON.stringify(cand);
      if (!seen.has(k)) {
        seen.add(k);
        wrongs.push(cand);
      }
      if (wrongs.length === 3) break;
    }

    out.push({
      id: `hq-kup-ctop-${i + 1}`,
      difficulty: diff,
      prompt: '3×3 renkli kulelere tam ÜSTTEN bakıldığında renk dizilimi hangisi olur?',
      hint: 'Boş karelerin ve en arkadaki yüksek kulelerin satır-sütun konumunu üstten haritada eşleştir!',
      explanation: 'Arka sıra üstte, ön sıra altta ve sol-sağ renk konumları korunan tek harita doğrudur.',
      visualType: 'colored_tower_top',
      visualData: { grid: grid3d },
      options: [
        { id: 'a', visual: { grid: topGrid }, isCorrect: true },
        { id: 'b', visual: { grid: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { grid: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { grid: wrongs[2] }, isCorrect: false },
      ],
    });
  }

  // 4 Zor + 4 Çok Zor Kesin 3B Renkli & Sembollü Küp Katlama (PDF p.15 S4, p.16 S8, p.17 S1, p.18 S5)
  for (let i = 0; i < 8; i++) {
    const diff = i < 4 ? 'zor' : 'cok_zor';
    const valid = VALID_CUBE_TRIPLES[Math.floor(rnd() * VALID_CUBE_TRIPLES.length)];
    // Ayna (imkânsız saat yönü tersi) çeldirici: left ve right yer değiştirir!
    const mirrored: [FaceKey, FaceKey, FaceKey] = [valid[0], valid[2], valid[1]];
    const oppIdx1 = Math.floor(rnd() * INVALID_OPPOSITE_TRIPLES.length);
    const opp1 = INVALID_OPPOSITE_TRIPLES[oppIdx1];
    const opp2 = INVALID_OPPOSITE_TRIPLES[(oppIdx1 + 17) % INVALID_OPPOSITE_TRIPLES.length];

    if (i % 2 === 0) {
      const cols = shuffleWith(TOWER_PALETTE, rnd);
      const faces: Record<FaceKey, string> = {
        top: cols[0],
        left: cols[1],
        center: cols[2],
        right: cols[3],
        bottom: cols[4],
        tail: cols[5],
      };
      const toVis = ([t, l, r]: [FaceKey, FaceKey, FaceKey]) => ({
        top: faces[t],
        left: faces[l],
        right: faces[r],
      });
      out.push({
        id: `hq-kup-ccn-${i + 1}`,
        difficulty: diff,
        prompt:
          diff === 'cok_zor'
            ? 'Renkli küp açılımı katlandığında hangi 3B küp OLUŞABİLİR? (Saat yönü ve karşı yüz tuzağına dikkat!)'
            : 'Yukarıdaki renkli küp açılımı katlandığında hangi 3B küp elde edilir?',
        hint: 'Aralarında 1 kare bulunan yüzler birbirinin karşısındadır ve yan yana görünemez. Kalanlarda sol-sağ sırasını zihninde katlayarak kontrol et!',
        explanation: 'Karşı yüzler aynı köşede buluşamaz ve komşu üç yüzün saat yönü sırası korunmalıdır.',
        visualType: 'colored_cube_net',
        visualData: { faces },
        options: [
          { id: 'a', visual: toVis(valid), isCorrect: true },
          { id: 'b', visual: toVis(mirrored), isCorrect: false },
          { id: 'c', visual: toVis(opp1), isCorrect: false },
          { id: 'd', visual: toVis(opp2), isCorrect: false },
        ],
      });
    } else {
      const shs = shuffleWith(SHAPES, rnd);
      const cls = shuffleWith(COLORS, rnd);
      const faces: Record<FaceKey, { shape: ShapeKind; color: ShapeColor }> = {
        top: { shape: shs[0], color: cls[0] },
        left: { shape: shs[1], color: cls[1] },
        center: { shape: shs[2], color: cls[2] },
        right: { shape: shs[3], color: cls[3] },
        bottom: { shape: shs[4], color: cls[4] },
        tail: { shape: shs[5], color: cls[5] },
      };
      const toCubeFaces = ([t, l, r]: [FaceKey, FaceKey, FaceKey]) => ({
        cubeFaces: { top: faces[t], left: faces[l], right: faces[r] },
      });
      out.push({
        id: `hq-kup-scn-${i + 1}`,
        difficulty: diff,
        prompt:
          diff === 'cok_zor'
            ? 'Sembollü küp açılımı dışa bakacak şekilde katlandığında hangi 3B küp elde edilebilir?'
            : 'Yukarıdaki şekilli küp açılımı katlandığında hangi 3B küp doğru olur?',
        hint: 'Üst-Alt, Sol-Sağ ve Orta-Kuyruk çiftleri birbirinin karşısındadır; ayrıca sol ve sağ yüzlerin yer değişmiş aynasına dikkat et!',
        explanation: 'Karşı yüz içermeyen ve üç komşu yüzün doğru 3B yönelimini koruyan tek küp doğru seçenektir.',
        visualType: 'cube_net',
        visualData: { faces },
        options: [
          { id: 'a', visual: toCubeFaces(valid), isCorrect: true },
          { id: 'b', visual: toCubeFaces(mirrored), isCorrect: false },
          { id: 'c', visual: toCubeFaces(opp1), isCorrect: false },
          { id: 'd', visual: toCubeFaces(opp2), isCorrect: false },
        ],
      });
    }
  }

  return out;
}

// ============================================================================
// 4. KAĞIT KATLAMA (PDF: Çeyrek Katlama 2-3 Karışık Şekilli Asimetrik Delik +
//    Köşegen Katlama 2-3 Delik — Kesin Matematiksel Açılım!)
// ============================================================================
export function generateHardKagitKatlama(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  const specs: {
    diff: 'zor' | 'cok_zor';
    foldType: 'quarter' | 'diag_tr';
    holes: PaperHole[];
    desc: string;
  }[] = [
    // --- ZOR (12 soru) ---
    { diff: 'zor', foldType: 'quarter', holes: [{ x: 20, y: 22, shape: 'circle' }, { x: 38, y: 38, shape: 'diamond' }], desc: 'köşede daire, iç merkezde elmas' },
    { diff: 'zor', foldType: 'quarter', holes: [{ x: 38, y: 20, shape: 'triangle' }, { x: 20, y: 38, shape: 'circle' }], desc: 'üst-içte üçgen, sol-içte daire' },
    { diff: 'zor', foldType: 'quarter', holes: [{ x: 22, y: 20, shape: 'diamond' }, { x: 38, y: 26, shape: 'circle' }], desc: 'sol üstte elmas, sağında daire' },
    { diff: 'zor', foldType: 'quarter', holes: [{ x: 20, y: 36, shape: 'triangle' }, { x: 38, y: 38, shape: 'circle' }], desc: 'sol altta üçgen, iç merkezde daire' },
    { diff: 'zor', foldType: 'quarter', holes: [{ x: 36, y: 20, shape: 'circle' }, { x: 36, y: 38, shape: 'diamond' }], desc: 'dikey kat çizgisi boyunca daire ve elmas' },
    { diff: 'zor', foldType: 'quarter', holes: [{ x: 20, y: 20, shape: 'triangle' }, { x: 22, y: 38, shape: 'diamond' }], desc: 'dış kenar boyunca üçgen ve elmas' },
    { diff: 'zor', foldType: 'diag_tr', holes: [{ x: 74, y: 24, shape: 'circle' }, { x: 80, y: 54, shape: 'diamond' }], desc: 'sağ üstte daire, sağ ortada elmas' },
    { diff: 'zor', foldType: 'diag_tr', holes: [{ x: 52, y: 22, shape: 'triangle' }, { x: 80, y: 40, shape: 'circle' }], desc: 'üst kenarda üçgen, sağ üstte daire' },
    { diff: 'zor', foldType: 'diag_tr', holes: [{ x: 64, y: 20, shape: 'diamond' }, { x: 82, y: 66, shape: 'triangle' }], desc: 'üstte elmas, sağ altta üçgen' },
    { diff: 'zor', foldType: 'diag_tr', holes: [{ x: 46, y: 20, shape: 'circle' }, { x: 76, y: 30, shape: 'diamond' }], desc: 'üst ortada daire, sağ üstte elmas' },
    { diff: 'zor', foldType: 'diag_tr', holes: [{ x: 82, y: 22, shape: 'triangle' }, { x: 66, y: 40, shape: 'circle' }], desc: 'sağ üst köşede üçgen, içte daire' },
    { diff: 'zor', foldType: 'diag_tr', holes: [{ x: 58, y: 24, shape: 'diamond' }, { x: 80, y: 58, shape: 'circle' }], desc: 'üstte elmas, sağda daire' },

    // --- ÇOK ZOR (12 soru: 3 karışık delik, çok yakın simetri tuzakları) ---
    { diff: 'cok_zor', foldType: 'quarter', holes: [{ x: 18, y: 18, shape: 'circle' }, { x: 38, y: 20, shape: 'diamond' }, { x: 22, y: 38, shape: 'triangle' }], desc: '3 farklı şekil (köşe, üst-iç, sol-iç)' },
    { diff: 'cok_zor', foldType: 'quarter', holes: [{ x: 38, y: 38, shape: 'circle' }, { x: 18, y: 24, shape: 'triangle' }, { x: 36, y: 18, shape: 'diamond' }], desc: 'iç merkez daire + dış kenar üçgen + üst elmas' },
    { diff: 'cok_zor', foldType: 'quarter', holes: [{ x: 18, y: 38, shape: 'diamond' }, { x: 38, y: 38, shape: 'triangle' }, { x: 26, y: 18, shape: 'circle' }], desc: 'alt çizgide elmas-üçgen + üstte daire' },
    { diff: 'cok_zor', foldType: 'quarter', holes: [{ x: 20, y: 18, shape: 'triangle' }, { x: 38, y: 28, shape: 'circle' }, { x: 20, y: 38, shape: 'diamond' }], desc: 'sol şerit üçgen-elmas + sağda daire' },
    { diff: 'cok_zor', foldType: 'quarter', holes: [{ x: 36, y: 18, shape: 'circle' }, { x: 20, y: 28, shape: 'diamond' }, { x: 38, y: 38, shape: 'triangle' }], desc: 'çapraz 3 delik' },
    { diff: 'cok_zor', foldType: 'quarter', holes: [{ x: 18, y: 20, shape: 'diamond' }, { x: 38, y: 20, shape: 'triangle' }, { x: 38, y: 38, shape: 'circle' }], desc: 'L biçiminde 3 delik' },
    { diff: 'cok_zor', foldType: 'diag_tr', holes: [{ x: 46, y: 20, shape: 'circle' }, { x: 80, y: 22, shape: 'diamond' }, { x: 80, y: 60, shape: 'triangle' }], desc: 'köşegen üstünde 3 farklı delik' },
    { diff: 'cok_zor', foldType: 'diag_tr', holes: [{ x: 54, y: 18, shape: 'triangle' }, { x: 72, y: 38, shape: 'circle' }, { x: 82, y: 66, shape: 'diamond' }], desc: 'merdiven dizilimli 3 delik' },
    { diff: 'cok_zor', foldType: 'diag_tr', holes: [{ x: 42, y: 20, shape: 'diamond' }, { x: 68, y: 20, shape: 'circle' }, { x: 82, y: 48, shape: 'triangle' }], desc: 'üst kenar 2 + sağ kenar 1 delik' },
    { diff: 'cok_zor', foldType: 'diag_tr', holes: [{ x: 60, y: 24, shape: 'circle' }, { x: 82, y: 26, shape: 'triangle' }, { x: 76, y: 54, shape: 'diamond' }], desc: 'sağ üst üçgen gruplu 3 delik' },
    { diff: 'cok_zor', foldType: 'diag_tr', holes: [{ x: 50, y: 26, shape: 'diamond' }, { x: 76, y: 20, shape: 'circle' }, { x: 82, y: 62, shape: 'triangle' }], desc: 'iç elmas + köşe daire + alt üçgen' },
    { diff: 'cok_zor', foldType: 'diag_tr', holes: [{ x: 44, y: 18, shape: 'triangle' }, { x: 78, y: 34, shape: 'diamond' }, { x: 64, y: 44, shape: 'circle' }], desc: 'köşegene yakın daire dahil 3 delik' },
  ];

  specs.forEach((sp, i) => {
    const foldLine: 'vh' | 'diag' = sp.foldType === 'quarter' ? 'vh' : 'diag';
    const correct = unfoldHoles(sp.foldType, sp.holes);

    const seen = new Set<string>([holesSig(correct)]);
    const wrongs: PaperHole[][] = [];
    const tryAdd = (cand: PaperHole[]) => {
      const k = holesSig(cand);
      if (!seen.has(k)) {
        seen.add(k);
        wrongs.push(cand);
      }
    };

    if (sp.foldType === 'quarter') {
      // Çeldirici 1: Sadece öteleme (simetri yerine kopyalama hatası — klasik BİLSEM tuzağı!)
      tryAdd(
        sp.holes.flatMap((h) => [
          h,
          { ...h, x: h.x + 44 },
          { ...h, y: h.y + 44 },
          { ...h, x: h.x + 44, y: h.y + 44 },
        ])
      );
      // Çeldirici 2: İlk iki deliğin şeklini sağ yarıda yer değiştir
      const swapped = sp.holes.map((h, idx) =>
        idx === 0 ? { ...h, shape: sp.holes[1].shape } : idx === 1 ? { ...h, shape: sp.holes[0].shape } : h
      );
      tryAdd(unfoldHoles('quarter', swapped));
      // Çeldirici 3: Yalnızca yatay açılmış (dikey katlama unutulmuş) veya 1 delik kaymış
      tryAdd(unfoldHoles('quarter', sp.holes.map((h, idx) => (idx === 0 ? { ...h, x: Math.min(40, h.x + 14) } : h))));
      tryAdd(unfoldHoles('half_v', sp.holes));
    } else {
      // Köşegen katlama çeldiricileri:
      // 1) Köşegen yerine yatay yansıma (100 - y)
      tryAdd(sp.holes.flatMap((h) => [h, { ...h, y: 100 - h.y }]));
      // 2) Köşegen yerine dikey yansıma (100 - x)
      tryAdd(sp.holes.flatMap((h) => [h, { ...h, x: 100 - h.x }]));
      // 3) Köşegen yerine 180° döndürme (100 - x, 100 - y)
      tryAdd(sp.holes.flatMap((h) => [h, { ...h, x: 100 - h.x, y: 100 - h.y }]));
      // 4) Şekil yer değiştirme
      const swapped = sp.holes.map((h, idx) =>
        idx === 0 ? { ...h, shape: sp.holes[1].shape } : idx === 1 ? { ...h, shape: sp.holes[0].shape } : h
      );
      tryAdd(unfoldHoles('diag_tr', swapped));
    }

    out.push({
      id: `hq-kk-${i + 1}`,
      difficulty: sp.diff,
      prompt:
        sp.foldType === 'quarter'
          ? 'Kare kâğıt önce ikiye, sonra dörde katlanıp farklı şekillerle delindi. Tamamen açıldığında hangisi oluşur?'
          : 'Kare kâğıt köşegen boyunca katlanıp delindi. Tamamen açıldığında delikler nerede görünür?',
      hint:
        sp.foldType === 'quarter'
          ? 'Kat çizgisine yakın delikler açıldığında da kat çizgisine yakın kalır; kopyalama değil AYNA simetrisi oluşur!'
          : 'Köşegen çizgisine göre her deliğin (x, y) konumu yer değiştirerek (y, x) simetriğini oluşturur!',
      explanation: `Doğru açılımda ${sp.desc} delikleri kat eksenlerine göre tam ayna simetrisindedir.`,
      visualType: 'paper_fold',
      visualData: { foldType: sp.foldType, holes: sp.holes },
      options: [
        { id: 'a', visual: { foldLine, holes: correct }, isCorrect: true },
        { id: 'b', visual: { foldLine, holes: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { foldLine, holes: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { foldLine, holes: wrongs[2] }, isCorrect: false },
      ],
    });
  });

  return out;
}

// ============================================================================
// 5. AYNA SİMETRİSİ (PDF: 5×6 ve 6×6 Yoğun Dikey & Yatay Piksel Aynaları +
//    Köşe Detaylı 3×3 Çok Renkli Yatay/Dikey Mozaik Yansımaları)
// ============================================================================
export function generateHardAynaSimetrisi(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const rnd = mulberry32(50501);
  const GRID_COLORS = ['#eab308', '#38bdf8', '#f43f5e', '#10b981', '#a855f7', '#fb923c'];

  // 8 Zor + 8 Çok Zor Yoğun Grid Mirror (5×6 ve 6×6 dikey + yatay)
  for (let i = 0; i < 16; i++) {
    const diff = i < 8 ? 'zor' : 'cok_zor';
    const axis: 'vertical' | 'horizontal' = i % 2 === 0 ? 'vertical' : 'horizontal';
    const rows = diff === 'cok_zor' ? 6 : axis === 'horizontal' ? 6 : 5;
    const cols = diff === 'cok_zor' ? 6 : axis === 'vertical' ? 6 : 5;
    const color = GRID_COLORS[i % GRID_COLORS.length];

    const halfCoords: Coord[] = [];
    if (axis === 'vertical') {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols / 2; c++) halfCoords.push([r, c]);
    } else {
      for (let r = 0; r < rows / 2; r++) for (let c = 0; c < cols; c++) halfCoords.push([r, c]);
    }

    const pickCount = diff === 'cok_zor' ? 8 : 6;
    const source = shuffleWith(halfCoords, rnd).slice(0, pickCount);
    const mirror = (cells: Coord[]): Coord[] =>
      cells.map(([r, c]): Coord => (axis === 'vertical' ? [r, cols - 1 - c] : [rows - 1 - r, c]));
    const shiftCopy = (cells: Coord[]): Coord[] =>
      cells.map(([r, c]): Coord => (axis === 'vertical' ? [r, c + cols / 2] : [r + rows / 2, c]));

    const mirroredHalf = mirror(source);
    const fullCorrect = [...source, ...mirroredHalf];

    const fullSig = (cells: Coord[]) =>
      [...cells]
        .sort((a, b) => a[0] - b[0] || a[1] - b[1])
        .map(([r, c]) => `${r},${c}`)
        .join('|');

    const seen = new Set<string>([fullSig(fullCorrect)]);
    const wrongs: Coord[][] = [];
    const tryAdd = (otherHalf: Coord[]) => {
      const full = [...source, ...otherHalf];
      const k = fullSig(full);
      if (!seen.has(k)) {
        seen.add(k);
        wrongs.push(full);
      }
    };

    // Tuzak 1: Öteleme (ayna yerine aynen kaydırma)
    tryAdd(shiftCopy(source));
    // Tuzak 2: Sadece 1 kareyi 1 birim kaydır (çok zor göz kontrolü!)
    for (let t = 0; t < mirroredHalf.length && wrongs.length < 3; t++) {
      const [mr, mc] = mirroredHalf[t];
      const altR = axis === 'vertical' ? (mr + 1) % rows : rows / 2 + ((mr - rows / 2 + 1) % (rows / 2));
      const altC = axis === 'vertical' ? cols / 2 + ((mc - cols / 2 + 1) % (cols / 2)) : (mc + 1) % cols;
      const exists = mirroredHalf.some(([r, c]) => r === altR && c === altC);
      if (!exists) {
        const mod = mirroredHalf.map((pt, idx) => (idx === t ? ([altR, altC] as Coord) : pt));
        tryAdd(mod);
      }
    }
    // Tuzak 3: Diğer eksende ters çevrilmiş yansıma
    const wrongAxisFlip = mirroredHalf.map(([r, c]): Coord =>
      axis === 'vertical' ? [rows - 1 - r, c] : [r, cols - 1 - c]
    );
    tryAdd(wrongAxisFlip);

    out.push({
      id: `hq-ayn-gm-${i + 1}`,
      difficulty: diff,
      prompt:
        axis === 'vertical'
          ? `Kırmızı dikey ayna eksenine göre ${rows}×${cols} desen tamamlandığında doğru simetri hangisi olur?`
          : `Kırmızı yatay ayna eksenine göre ${rows}×${cols} desen aşağıya yansıtıldığında hangisi doğru olur?`,
      hint:
        axis === 'vertical'
          ? 'Ayna çizgisine bitişik kareler sağda da bitişik, en soldaki kareler en sağda olmalıdır! Tek karelik kayma tuzaklarına dikkat et!'
          : 'Üstteki en yakın satır aynanın hemen altına, en üst satır ise en alta yansır!',
      explanation: 'Tüm karelerin kırmızı ayna çizgisine eşit uzaklıkta yansıdığı tek seçenek doğrudur.',
      visualType: 'grid_mirror',
      visualData: { rows, cols, axis, cells: source, color },
      options: [
        { id: 'a', visual: { rows, cols, axis, cells: fullCorrect, color }, isCorrect: true },
        { id: 'b', visual: { rows, cols, axis, cells: wrongs[0], color }, isCorrect: false },
        { id: 'c', visual: { rows, cols, axis, cells: wrongs[1], color }, isCorrect: false },
        { id: 'd', visual: { rows, cols, axis, cells: wrongs[2], color }, isCorrect: false },
      ],
    });
  }

  // 4 Zor + 4 Çok Zor Köşe Vurgulu 3×3 Çok Renkli Mozaik Ayna (vertical + horizontal)
  const corners: ('tl' | 'tr' | 'bl' | 'br')[] = ['tl', 'tr', 'bl', 'br'];
  for (let i = 0; i < 8; i++) {
    const diff = i < 4 ? 'zor' : 'cok_zor';
    const axis: 'vertical' | 'horizontal' = i % 2 === 0 ? 'horizontal' : 'vertical';
    const cols = shuffleWith(COLORS, rnd);
    // Asimetrik 6-7 hücreli 3×3 mozaik (asla kendi yansımasına veya 180° dönüşüne eşit değil)
    const cells: (string | null)[] = [
      cols[0], cols[1], null,
      cols[2], null, cols[3],
      cols[4], cols[0], cols[1],
    ];
    if (i % 3 === 1) {
      cells[2] = cols[2];
      cells[6] = null;
    }
    const spec: MirrorMosaicSpec = {
      cells,
      accentCorner: {
        idx: 0,
        color: '#0f172a',
        corner: corners[i % 4],
      },
    };
    const correctTransform = axis === 'vertical' ? 'reflectX' : 'reflectY';
    const wrongTransforms = (['same', 'reflectX', 'reflectY', 'rotate180'] as const).filter(
      (t) => t !== correctTransform
    );

    out.push({
      id: `hq-ayn-mos-${i + 1}`,
      difficulty: diff,
      prompt:
        axis === 'vertical'
          ? 'Renkli mozaik ve köşe işareti DİKEY aynada nasıl görünür?'
          : 'Renkli mozaik ve köşe işareti YATAY aynada (alt tarafa) nasıl yansır?',
      hint: 'Hem renkli karelerin konumunu hem de küçük köşe işaretinin yansıma yönünü birlikte kontrol et!',
      explanation:
        axis === 'vertical'
          ? 'Dikey aynada sol-sağ yer değiştirir, üst-alt sabit kalır.'
          : 'Yatay aynada üst-alt yer değiştirir, sol-sağ sabit kalır.',
      visualType: 'mirror_axis',
      visualData: { figureId: `hq-mos-${i}`, axis, spec },
      options: [
        { id: 'a', visual: { figureId: `hq-mos-${i}`, transform: correctTransform, spec }, isCorrect: true },
        { id: 'b', visual: { figureId: `hq-mos-${i}`, transform: wrongTransforms[0], spec }, isCorrect: false },
        { id: 'c', visual: { figureId: `hq-mos-${i}`, transform: wrongTransforms[1], spec }, isCorrect: false },
        { id: 'd', visual: { figureId: `hq-mos-${i}`, transform: wrongTransforms[2], spec }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 6. YÖN & ALGORİTMA (PDF: 6-9 Adımlı Kıvrımlı Ok Yolu Çözme / Kodlama +
//    5×5 Koordinatlı 5-6 Komutlu Çok Adımlı Rota)
// ============================================================================
export function generateHardYonAlgoritma(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const rnd = mulberry32(60601);
  type ArrowDir = 'U' | 'D' | 'L' | 'R';
  const DELTAS: Record<ArrowDir, [number, number]> = {
    U: [-1, 0],
    D: [1, 0],
    L: [0, -1],
    R: [0, 1],
  };
  const ALL_DIRS: ArrowDir[] = ['U', 'D', 'L', 'R'];

  function genWindingPath(rows: number, cols: number, start: [number, number], steps: number) {
    for (let attempt = 0; attempt < 80; attempt++) {
      let [r, c] = start;
      const visited = new Set<string>([`${r},${c}`]);
      const arrows: ArrowDir[] = [];
      const cells: [number, number][] = [];
      let ok = true;
      for (let s = 0; s < steps; s++) {
        const candidates = ALL_DIRS.filter((d) => {
          const [dr, dc] = DELTAS[d];
          const nr = r + dr;
          const nc = c + dc;
          return nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited.has(`${nr},${nc}`);
        });
        if (candidates.length === 0) {
          ok = false;
          break;
        }
        const dir = candidates[Math.floor(rnd() * candidates.length)];
        arrows.push(dir);
        r += DELTAS[dir][0];
        c += DELTAS[dir][1];
        visited.add(`${r},${c}`);
        cells.push([r, c]);
      }
      if (ok) return { arrows, cells, end: [r, c] as [number, number] };
    }
    return {
      arrows: ['R', 'U', 'R', 'D', 'D', 'L'] as ArrowDir[],
      cells: [[2, 4], [1, 4], [1, 5], [2, 5], [3, 5], [3, 4]] as [number, number][],
      end: [3, 4] as [number, number],
    };
  }

  // 4 Zor (6-7 adım) + 4 Çok Zor (8-9 adım) grid_path_x
  for (let i = 0; i < 8; i++) {
    const diff = i < 4 ? 'zor' : 'cok_zor';
    const rows = 5;
    const cols = 7;
    const start: [number, number] = [2, 3];
    const steps = diff === 'cok_zor' ? 8 + (i % 2) : 6 + (i % 2);
    const { arrows, end } = genWindingPath(rows, cols, start, steps);

    // Çok yakın 1-kare sapmalı çeldiriciler
    const rawNeighbors: [number, number][] = [
      [end[0] - 1, end[1]],
      [end[0] + 1, end[1]],
      [end[0], end[1] - 1],
      [end[0], end[1] + 1],
      [end[0] - 1, end[1] + 1],
      [end[0] + 1, end[1] - 1],
      [end[0] - 1, end[1] - 1],
      [end[0] + 1, end[1] + 1],
    ];
    const neighborCoords: [number, number][] = rawNeighbors.filter(
      ([r, c]) =>
        r >= 0 &&
        r < rows &&
        c >= 0 &&
        c < cols &&
        !(r === start[0] && c === start[1]) &&
        !(r === end[0] && c === end[1])
    );

    const wrongs = shuffleWith(neighborCoords, rnd).slice(0, 3);
    out.push({
      id: `hq-yon-x-${i + 1}`,
      difficulty: diff,
      prompt: `Yeşil noktadan başlayarak ${steps} okluk rotayı adım adım izle! Çarpı (✕) hangi karede olur?`,
      hint: 'Zıt yönlü okların birbirini götürdüğünü (sağ+sol, yukarı+aşağı) fark ederek net yatay ve dikey adımı da doğrulayabilirsin!',
      explanation: `Yeşil başlangıç noktasından ${steps} ok takip edildiğinde varış karesi (${end[0] + 1}. satır, ${end[1] + 1}. sütun) olur.`,
      visualType: 'grid_path_x',
      visualData: { rows, cols, start, arrows },
      options: [
        { id: 'a', visual: { rows, cols, start, target: end }, isCorrect: true },
        { id: 'b', visual: { rows, cols, start, target: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { rows, cols, start, target: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { rows, cols, start, target: wrongs[2] }, isCorrect: false },
      ],
    });
  }

  // 4 Zor (5-6 adım) + 4 Çok Zor (7-8 adım) grid_path_encode
  for (let i = 0; i < 8; i++) {
    const diff = i < 4 ? 'zor' : 'cok_zor';
    const rows = 5;
    const cols = 7;
    const start: [number, number] = [2, 3];
    const given = genWindingPath(rows, cols, start, 3);
    const steps = diff === 'cok_zor' ? 7 : 5;
    // Hedef yolu givenCells ile çakışmadan üretmeye çalış
    const givenSet = new Set(given.cells.map(([r, c]) => `${r},${c}`));
    let target = genWindingPath(rows, cols, start, steps);
    for (let tries = 0; tries < 40; tries++) {
      const cand = genWindingPath(rows, cols, start, steps);
      if (cand.cells.every(([r, c]) => !givenSet.has(`${r},${c}`))) {
        target = cand;
        break;
      }
    }

    const arrows = target.arrows;
    const seen = new Set<string>([arrows.join(',')]);
    const wrongArrows: ArrowDir[][] = [];
    const tryAdd = (a: ArrowDir[]) => {
      const k = a.join(',');
      if (!seen.has(k)) {
        seen.add(k);
        wrongArrows.push(a);
      }
    };

    // Tek bir okun yönü değişmiş veya iki komşu ok yer değiştirmiş güçlü çeldiriciler
    for (let p = arrows.length - 1; p >= 1 && wrongArrows.length < 3; p--) {
      if (arrows[p] !== arrows[p - 1]) {
        const sw = [...arrows];
        [sw[p], sw[p - 1]] = [sw[p - 1], sw[p]];
        tryAdd(sw);
      }
    }
    for (let p = 0; p < arrows.length && wrongArrows.length < 3; p++) {
      const altDir = ALL_DIRS[(ALL_DIRS.indexOf(arrows[p]) + 1) % 4];
      const mod = [...arrows];
      mod[p] = altDir;
      tryAdd(mod);
    }

    out.push({
      id: `hq-yon-enc-${i + 1}`,
      difficulty: diff,
      prompt: 'Sarı yolun ok kodlaması örnek olarak verilmiştir. Kırmızı yolun tam ok kodlaması hangisidir?',
      hint: 'Yeşil başlangıç noktasından çıkıp her kırmızı kareye geçiş yönünü tek tek say; son 2 oka özellikle dikkat et!',
      explanation: `Kırmızı yol yeşil noktadan başlayarak toplam ${arrows.length} adımda bu ok sırasıyla çizilir.`,
      visualType: 'grid_path_encode',
      visualData: {
        rows,
        cols,
        start,
        givenCells: given.cells,
        targetCells: target.cells,
        givenArrows: given.arrows,
        givenColor: '#fbbf24',
        targetColor: '#f87171',
      },
      options: [
        { id: 'a', visual: { arrows }, isCorrect: true },
        { id: 'b', visual: { arrows: wrongArrows[0] }, isCorrect: false },
        { id: 'c', visual: { arrows: wrongArrows[1] }, isCorrect: false },
        { id: 'd', visual: { arrows: wrongArrows[2] }, isCorrect: false },
      ],
    });
  }

  // 4 Zor + 4 Çok Zor 5×5 Koordinatlı Çok Komutlu Rota (grid_path)
  const COLS5 = ['A', 'B', 'C', 'D', 'E'];
  const DIR_M: Record<'R' | 'L' | 'U' | 'D', [number, number]> = {
    R: [0, 1],
    L: [0, -1],
    U: [-1, 0],
    D: [1, 0],
  };
  for (let i = 0; i < 8; i++) {
    const diff = i < 4 ? 'zor' : 'cok_zor';
    const size = 5;
    const start: [number, number] = [Math.floor(rnd() * 5), Math.floor(rnd() * 5)];
    let [r, c] = start;
    const numMoves = diff === 'cok_zor' ? 6 : 4;
    const moves: { dir: 'R' | 'L' | 'U' | 'D'; steps: number }[] = [];
    let lastDir: 'R' | 'L' | 'U' | 'D' | null = null;
    for (let m = 0; m < numMoves; m++) {
      const dirs: ('R' | 'L' | 'U' | 'D')[] = (['R', 'L', 'U', 'D'] as const).filter((d) => {
        if (d === lastDir) return false;
        const [dr, dc] = DIR_M[d];
        const nr = r + dr;
        const nc = c + dc;
        return nr >= 0 && nr < size && nc >= 0 && nc < size;
      });
      const dir = dirs[Math.floor(rnd() * dirs.length)];
      const [dr, dc] = DIR_M[dir];
      const maxSteps =
        dir === 'R' ? size - 1 - c : dir === 'L' ? c : dir === 'D' ? size - 1 - r : r;
      const steps = Math.max(1, Math.min(maxSteps, 1 + Math.floor(rnd() * Math.min(3, maxSteps))));
      r += dr * steps;
      c += dc * steps;
      moves.push({ dir, steps });
      lastDir = dir;
    }

    const ansCoord = `${COLS5[c]}${r + 1}`;
    const nearbyCoords: string[] = [];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, 1], [1, -1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        const lbl = `${COLS5[nc]}${nr + 1}`;
        if (lbl !== ansCoord) nearbyCoords.push(lbl);
      }
    }

    out.push({
      id: `hq-yon-gp-${i + 1}`,
      difficulty: diff,
      prompt: `★ BAŞLA karesinden başlayarak sağdaki ${numMoves} komutu sırayla uygula! Hangi koordinata ulaşırsın?`,
      hint: 'Her komutun adım sayısını ve yönünü sırasıyla ilerlet; sütun harfi (A-E) ve satır numarasını (1-5) doğru oku!',
      explanation: `Başlangıç (${COLS5[start[1]]}${start[0] + 1}) karesinden tüm komutlar uygulandığında varış ${ansCoord} olur.`,
      visualType: 'grid_path',
      visualData: { size, start, moves, targets: [], showCoords: true },
      options: makeLabelOptions(ansCoord, shuffleWith(nearbyCoords, rnd)),
    });
  }

  return out;
}

// ============================================================================
// 7. ŞEKİL BULMACA (PDF: 5×5 ve 6×6 Yoğun 7-11 Hücreli Asimetrik Oyuk —
//    Çeldiriciler 90°/180°/270° Döndürülmüş veya Aynalanmış Tuzak Parçalar!)
// ============================================================================
export function generateHardSekilBulmaca(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const rnd = mulberry32(70701);
  const BOARD_COLORS = ['#dc2626', '#2563eb', '#059669', '#7c3aed', '#d97706', '#0891b2'];

  function genAsymmetricHole(size: number, targetLen: number): Coord[] {
    for (let attempt = 0; attempt < 120; attempt++) {
      const startR = 1 + Math.floor(rnd() * (size - 2));
      const startC = 1 + Math.floor(rnd() * (size - 2));
      const picked: Coord[] = [[startR, startC]];
      const set = new Set<string>([`${startR},${startC}`]);

      while (picked.length < targetLen) {
        const neighbors: Coord[] = [];
        for (const [r, c] of picked) {
          for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && !set.has(`${nr},${nc}`)) {
              neighbors.push([nr, nc]);
            }
          }
        }
        if (neighbors.length === 0) break;
        const next = neighbors[Math.floor(rnd() * neighbors.length)];
        picked.push(next);
        set.add(`${next[0]},${next[1]}`);
      }

      if (picked.length !== targetLen) continue;
      const base = normCoords(picked);
      const s0 = coordsSig(base);
      const r90 = rotCoords90(base);
      const r180 = rotCoords90(r90);
      const r270 = rotCoords90(r180);
      const fx = flipCoordsX(base);
      const fy = flipCoordsY(base);
      const uniqVariants = new Set([coordsSig(r90), coordsSig(r180), coordsSig(r270), coordsSig(fx), coordsSig(fy)]);
      uniqVariants.delete(s0);
      if (uniqVariants.size >= 3) {
        return picked;
      }
    }
    return [[1, 1], [1, 2], [1, 3], [2, 1], [2, 3], [3, 3], [3, 4]];
  }

  for (let i = 0; i < 24; i++) {
    const diff = i < 12 ? 'zor' : 'cok_zor';
    const size = diff === 'cok_zor' ? 6 : 5;
    const holeLen = diff === 'cok_zor' ? 9 + (i % 3) : 7 + (i % 2);
    const color = BOARD_COLORS[i % BOARD_COLORS.length];
    const holes = genAsymmetricHole(size, holeLen);
    const exact = normCoords(holes);
    const exactSig = coordsSig(exact);

    const r90 = rotCoords90(exact);
    const r180 = rotCoords90(r90);
    const r270 = rotCoords90(r180);
    const fx = flipCoordsX(exact);
    const fy = flipCoordsY(exact);

    const seen = new Set<string>([exactSig]);
    const wrongs: Coord[][] = [];
    for (const cand of shuffleWith([fx, fy, r180, r90, r270], rnd)) {
      const k = coordsSig(cand);
      if (!seen.has(k)) {
        seen.add(k);
        wrongs.push(cand);
      }
      if (wrongs.length === 3) break;
    }

    out.push({
      id: `hq-sb-cut-${i + 1}`,
      difficulty: diff,
      prompt:
        diff === 'cok_zor'
          ? `${size}×${size} bloktaki boşluğu DÖNDÜRMEDEN ve ÇEVİRMEDEN tam dolduran eksik parça hangisidir?`
          : 'Kare bloktaki beyaz boşluğu döndürmeden birebir tamamlayan parça hangisidir?',
      hint: 'Parçayı döndürmek yasak! En üst satırdaki ve en sol sütundaki çıkıntıların sayısını ve yönünü karşılaştır!',
      explanation: `Diğer seçenekler parçanın döndürülmüş veya ayna yansıması halidir; ${holeLen} karelik boşluğa tam oturan tek parça doğru seçenektir.`,
      visualType: 'grid_cutout',
      visualData: { size, holes, color },
      options: [
        { id: 'a', visual: { cells: exact, color }, isCorrect: true },
        { id: 'b', visual: { cells: wrongs[0], color }, isCorrect: false },
        { id: 'c', visual: { cells: wrongs[1], color }, isCorrect: false },
        { id: 'd', visual: { cells: wrongs[2], color }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 8. ZİHİNSEL DÖNDÜRME (PDF: 6-7 Hücreli Kiral Çok Renkli + Nokta İşaretli
//    Polyomino Döndürme & Ayna Farklısını Bulma)
// ============================================================================
export function generateHardZihinselDondurme(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const rnd = mulberry32(80801);
  const POLY_COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#a855f7', '#06b6d4'];

  // 12 adet kesin kiral 6-7 hücreli şekil şablonu (dönüşleri asla aynasına eşit olmaz)
  const CHIRAL_SHAPES: Coord[][] = [
    [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2]],
    [[0, 1], [1, 0], [1, 1], [2, 1], [2, 2], [2, 3]],
    [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [2, 3]],
    [[0, 2], [1, 0], [1, 1], [1, 2], [2, 1], [3, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 3]],
    [[0, 1], [0, 2], [1, 1], [2, 0], [2, 1], [3, 0]],
    [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [1, 3]],
    [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2], [3, 2]],
    [[0, 2], [0, 3], [1, 1], [1, 2], [2, 0], [2, 1], [3, 1]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 1], [3, 2]],
    [[0, 1], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 0]],
  ];

  // 12 adet rotate_poly (6 Zor + 6 Çok Zor)
  for (let i = 0; i < 12; i++) {
    const diff = i < 6 ? 'zor' : 'cok_zor';
    const baseCoords = CHIRAL_SHAPES[i];
    const mainColor = POLY_COLORS[i % POLY_COLORS.length];
    const accent1 = POLY_COLORS[(i + 2) % POLY_COLORS.length];
    const accent2 = POLY_COLORS[(i + 4) % POLY_COLORS.length];

    const base: PolyCell[] = normPoly(
      baseCoords.map(([r, c], idx) => ({
        r,
        c,
        color: idx === 0 ? accent1 : diff === 'cok_zor' && idx === baseCoords.length - 1 ? accent2 : mainColor,
        dot: idx === 1 || (diff === 'cok_zor' && idx === baseCoords.length - 2),
      }))
    );

    const rotTimes = 1 + (i % 3); // 90°, 180°, 270°
    const correct = rotPoly(base, rotTimes);
    const flipped = flipPolyX(base);

    const rotSet = new Set([0, 1, 2, 3].map((k) => polySig(rotPoly(base, k))));
    const wrongs: PolyCell[][] = [];
    const seenW = new Set<string>();
    for (const k of [0, 1, 2, 3]) {
      const cand = rotPoly(flipped, k);
      const s = polySig(cand);
      if (!rotSet.has(s) && !seenW.has(s)) {
        seenW.add(s);
        wrongs.push(cand);
      }
      if (wrongs.length === 3) break;
    }

    out.push({
      id: `hq-zd-rot-${i + 1}`,
      difficulty: diff,
      prompt:
        diff === 'cok_zor'
          ? 'Renkli ve noktalı karmaşık şekil ters çevrilmeden döndürüldüğünde hangisi OLUŞABİLİR?'
          : 'Yukarıdaki çok parçalı şekil yalnızca döndürüldüğünde aşağıdakilerden hangisi elde edilir?',
      hint: 'Şekli kağıttan kaldırmadan döndür! Renkli uçların ve beyaz noktaların saat yönü sırası ayna görüntüsünde bozulur.',
      explanation: `Doğru seçenek şeklin ${rotTimes * 90}° döndürülmüş halidir; diğer üçü ters çevrilmiş (ayna) halleridir.`,
      visualType: 'rotate_poly',
      visualData: { cells: base, fill: mainColor },
      options: [
        { id: 'a', visual: { cells: correct, fill: mainColor }, isCorrect: true },
        { id: 'b', visual: { cells: wrongs[0], fill: mainColor }, isCorrect: false },
        { id: 'c', visual: { cells: wrongs[1], fill: mainColor }, isCorrect: false },
        { id: 'd', visual: { cells: wrongs[2], fill: mainColor }, isCorrect: false },
      ],
    });
  }

  // 12 adet odd_poly_rotate (6 Zor + 6 Çok Zor)
  for (let i = 0; i < 12; i++) {
    const diff = i < 6 ? 'zor' : 'cok_zor';
    const baseCoords = CHIRAL_SHAPES[(i + 5) % CHIRAL_SHAPES.length];
    const mainColor = POLY_COLORS[(i + 1) % POLY_COLORS.length];
    const accent1 = POLY_COLORS[(i + 3) % POLY_COLORS.length];

    const base: PolyCell[] = normPoly(
      baseCoords.map(([r, c], idx) => ({
        r,
        c,
        color: idx === 0 ? accent1 : mainColor,
        dot: idx === baseCoords.length - 1 || (diff === 'cok_zor' && idx === 2),
      }))
    );

    const rots = shuffleWith([0, 1, 2, 3], rnd).slice(0, 3).map((k) => rotPoly(base, k));
    const oddFlipped = rotPoly(flipPolyX(base), Math.floor(rnd() * 4));

    out.push({
      id: `hq-zd-odd-${i + 1}`,
      difficulty: diff,
      prompt: 'Aşağıdaki 4 karmaşık şekilden 3’ü aynı parçanın döndürülmüş halidir. Farklı (ters çevrilmiş) olan hangisidir?',
      hint: 'Renkli kareyi referans alıp noktalı uca doğru dönerek bak: 3 şekil aynı yönde, 1 şekil ters yönde kıvrılır!',
      explanation: 'Üç seçenek aynı parçanın 90°/180°/270° döndürülmüşü, doğru yanıt ise ters çevrilmiş (ayna) şekildir.',
      visualType: 'odd_poly_rotate',
      visualData: { info: true },
      options: [
        { id: 'a', visual: { cells: oddFlipped, fill: mainColor }, isCorrect: true },
        { id: 'b', visual: { cells: rots[0], fill: mainColor }, isCorrect: false },
        { id: 'c', visual: { cells: rots[1], fill: mainColor }, isCorrect: false },
        { id: 'd', visual: { cells: rots[2], fill: mainColor }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 9. DESEN ETKİNLİKLERİ (PDF: 3×3 ve 4×4 XOR/Kesişim Desen Mantığı +
//    Yüksek Çeldiricili Mozaik Desen Tamamlama)
// ============================================================================
export function generateHardDesen(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  // 6 Zor (3×3) + 8 Çok Zor (4×4) XOR / Kesişim Desen Mantığı
  for (let i = 0; i < 6; i++) {
    out.push(buildHardOverlayQuestion(`hq-des-ov-z-${i + 1}`, 'zor', 90100 + i * 41));
  }
  for (let i = 0; i < 8; i++) {
    out.push(buildHardOverlayQuestion(`hq-des-ov-cz-${i + 1}`, 'cok_zor', 95100 + i * 67));
  }

  // 6 Zor + 4 Çok Zor Mozaik Desen Tamamlama (dönüş + renk takası + eksik detay tuzaklı)
  const HARD_MOTIFS: PatternMotifKind[] = [
    'star_dot',
    'diamond_edge',
    'chevron_l',
    'step_corner',
    'petal_drop',
    'double_stripe',
    'diag_band',
    'ring_dot',
    'arc_ring',
    'corner_tri',
  ];
  const PALETTES = [
    { bg: '#f8fafc', c1: '#0284c7', c2: '#f59e0b' },
    { bg: '#fefce8', c1: '#dc2626', c2: '#0f172a' },
    { bg: '#f0fdf4', c1: '#7c3aed', c2: '#10b981' },
    { bg: '#fff1f2', c1: '#0d9488', c2: '#f43f5e' },
    { bg: '#eef2ff', c1: '#ea580c', c2: '#4f46e5' },
  ];

  HARD_MOTIFS.forEach((motif, i) => {
    const diff = i < 6 ? 'zor' : 'cok_zor';
    const pal = PALETTES[i % PALETTES.length];
    const spec = { motif, ...pal };
    const pid = `hq-pat-${i + 1}`;
    out.push({
      id: `hq-des-pat-${i + 1}`,
      difficulty: diff,
      prompt: 'Merkeze göre dönerek simetri oluşturan 4’lü mozaik desende sağ alt (?) karesine hangisi tam oturur?',
      hint: 'Merkezdeki birleşim çizgilerini, renk sırasını ve dış köşedeki küçük detayın eksik olup olmadığını birlikte kontrol et!',
      explanation: 'Sağ alt parça, sol üst parçanın 180° döndürülmüşü olup renk sırası ve tüm iç detayları eksiksiz korumalıdır.',
      visualType: 'pattern_tile',
      visualData: { patternId: pid, spec },
      options: [
        { id: 'a', visual: { patternId: pid, piece: 'exact', spec }, isCorrect: true },
        { id: 'b', visual: { patternId: pid, piece: 'wrong_rot_90', spec }, isCorrect: false },
        { id: 'c', visual: { patternId: pid, piece: 'swapped', spec }, isCorrect: false },
        { id: 'd', visual: { patternId: pid, piece: 'missing_accent', spec }, isCorrect: false },
      ],
    });
  });

  return out;
}

// ============================================================================
// 10. ŞEKİL NESNE BULMA (Yoğun Altıgen/Köşegen Ağ İçinde Gizli Şekil +
//     Yüksek Katmanlı İç İçe Geometrik Sayma)
// ============================================================================
export function generateHardSekilNesne(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const HARD_WIRES: EmbeddedWireKind[] = [
    'z_bolt',
    'm_crown',
    'hourglass',
    'kite_tail',
    'lightning',
    'bowtie',
    'diamond_cross',
    'double_tri',
    'tree_branch',
    'key_line',
    'pentagon_cut',
    'fish_wire',
    'stair_step',
    'sailboat_frame',
    'umbrella',
    'hook_j',
  ];

  // 8 Zor (diag) + 8 Çok Zor (hex) karmaşık tel kafes gizli şekil
  HARD_WIRES.forEach((kind, i) => {
    const diff = i < 8 ? 'zor' : 'cok_zor';
    const clutterFrame: 'diag' | 'hex' = diff === 'cok_zor' ? 'hex' : 'diag';
    const strokeColor = COLORS[i % COLORS.length];
    out.push({
      id: `hq-sn-emb-${i + 1}`,
      difficulty: diff,
      prompt: 'Üstteki hedef çizgi şekli, aşağıdaki yoğun geometrik ağların hangisinin içinde AYNEN (döndürülmeden ve kırılmadan) gizlenmiştir?',
      hint: 'Hedef çizginin yönüne, tüm köşe birleşimlerine ve kapalı/açık uçlarına dikkat et; ters dönmüş veya eksik çizgili ağları ele!',
      explanation: 'Yalnızca doğru ağda hedef şekil ters çevrilmeden ve eksiksiz olarak çizgiler üzerinde yer alır.',
      visualType: 'embedded_shape',
      visualData: {
        sceneId: `hq-emb-${i}`,
        spec: { mode: 'target', kind, strokeColor },
      },
      options: [
        { id: 'a', visual: { sceneId: `hq-emb-${i}`, spec: { mode: 'clutter', kind, strokeColor, clutterFrame, variant: 'match' } }, isCorrect: true },
        { id: 'b', visual: { sceneId: `hq-emb-${i}`, spec: { mode: 'clutter', kind, strokeColor, clutterFrame, variant: 'flipX' } }, isCorrect: false },
        { id: 'c', visual: { sceneId: `hq-emb-${i}`, spec: { mode: 'clutter', kind, strokeColor, clutterFrame, variant: 'flipY' } }, isCorrect: false },
        { id: 'd', visual: { sceneId: `hq-emb-${i}`, spec: { mode: 'clutter', kind, strokeColor, clutterFrame, variant: 'broken' } }, isCorrect: false },
      ],
    });
  });

  // 4 Zor + 4 Çok Zor Yüksek Sayılı İç İçe Şekil Sayma
  const countSpecs: {
    diff: 'zor' | 'cok_zor';
    countKind: 'triangles' | 'squares' | 'circles' | 'diamonds' | 'stars';
    countValue: number;
    label: string;
  }[] = [
    { diff: 'zor', countKind: 'triangles', countValue: 6, label: 'üçgen' },
    { diff: 'zor', countKind: 'squares', countValue: 6, label: 'kare' },
    { diff: 'zor', countKind: 'diamonds', countValue: 6, label: 'eşkenar dörtgen' },
    { diff: 'zor', countKind: 'circles', countValue: 7, label: 'daire' },
    { diff: 'cok_zor', countKind: 'triangles', countValue: 8, label: 'üçgen' },
    { diff: 'cok_zor', countKind: 'squares', countValue: 7, label: 'kare' },
    { diff: 'cok_zor', countKind: 'diamonds', countValue: 7, label: 'eşkenar dörtgen' },
    { diff: 'cok_zor', countKind: 'circles', countValue: 8, label: 'daire' },
  ];
  countSpecs.forEach((cs, i) => {
    out.push({
      id: `hq-sn-cnt-${i + 1}`,
      difficulty: cs.diff,
      prompt: `İç içe çizilmiş bu karmaşık görselde toplam kaç adet ${cs.label} vardır?`,
      hint: 'En dıştan en içe (veya tepeden aşağıya) tek tek sayarak hiçbir katmanı atlama!',
      explanation: `Görselde toplam ${cs.countValue} adet ${cs.label} yer almaktadır.`,
      visualType: 'embedded_shape',
      visualData: {
        sceneId: `hq-cnt-${i}`,
        spec: { mode: 'count_shapes', countKind: cs.countKind, countValue: cs.countValue, strokeColor: COLORS[i % COLORS.length] },
      },
      options: makeNumericOptions(cs.countValue, [cs.countValue - 2, cs.countValue - 1, cs.countValue + 1, cs.countValue + 2], cs.label),
    });
  });

  return out;
}

// ============================================================================
// 11. GÖLGE ETKİNLİKLERİ (PDF p.15 S1, p.17 S9: Döndürülmüş 90°/180°/270°/±45°
//     ve Ayna Tuzaklı Karmaşık Figür Siluetleri)
// ============================================================================
export function generateHardGolge(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const FIGURES: { figure: string; detailVariant: string; name: string }[] = [
    { figure: 'castle', detailVariant: 'even_towers', name: 'kale' },
    { figure: 'helicopter', detailVariant: 'short_blade', name: 'helikopter' },
    { figure: 'teapot', detailVariant: 'flat_handle', name: 'çaydanlık' },
    { figure: 'guitar', detailVariant: 'short_neck', name: 'gitar' },
    { figure: 'rocket', detailVariant: 'blunt_tip', name: 'roket' },
    { figure: 'sailboat', detailVariant: 'flag_right', name: 'yelkenli' },
    { figure: 'butterfly', detailVariant: 'asymmetric', name: 'kelebek' },
    { figure: 'fish', detailVariant: 'round_tail', name: 'balık' },
    { figure: 'crown', detailVariant: 'two_peaks', name: 'taç' },
    { figure: 'trophy', detailVariant: 'thin_base', name: 'kupa' },
    { figure: 'umbrella', detailVariant: 'straight_handle', name: 'şemsiye' },
    { figure: 'duck', detailVariant: 'raised_wing', name: 'ördek' },
    { figure: 'mug', detailVariant: 'round_cup', name: 'kupa bardak' },
    { figure: 'lamp', detailVariant: 'round_shade', name: 'masa lambası' },
    { figure: 'mushroom_sil', detailVariant: 'thin_stem', name: 'mantar' },
    { figure: 'sword', detailVariant: 'blunt_tip', name: 'kılıç' },
    { figure: 'flower_pot', detailVariant: 'small_flower', name: 'saksı çiçeği' },
    { figure: 'alarm_clock', detailVariant: 'one_bell', name: 'çalar saat' },
    { figure: 'watering_can', detailVariant: 'no_rose', name: 'sulama kabı' },
    { figure: 'backpack_sil', detailVariant: 'no_side_pocket', name: 'sırt çantası' },
    { figure: 'book_stack', detailVariant: 'no_bookmark', name: 'kitap yığını' },
    { figure: 'bicycle', detailVariant: 'no_seat', name: 'bisiklet' },
    { figure: 'locomotive', detailVariant: 'no_chimney', name: 'lokomotif' },
    { figure: 'elephant', detailVariant: 'no_tail', name: 'fil' },
  ];

  // Yatay simetrik figürlerde 'mirrored' veya flipX kullanılırsa gölge birebir aynı kalır — asla kullanma!
  const SYM_SHADOW_FIGURES = new Set([
    'rocket',
    'butterfly',
    'crown',
    'trophy',
    'anchor',
    'sword',
    'guitar',
    'alarm_clock',
    'car_sil',
  ]);

  FIGURES.forEach((f, i) => {
    const diff = i < 12 ? 'zor' : 'cok_zor';
    const isSym = SYM_SHADOW_FIGURES.has(f.figure);
    const angle = diff === 'cok_zor' ? [90, 180, 270, 45, -45, 135][i % 6] : [90, -90, 180, 45][i % 4];
    const flipX = !isSym && diff === 'cok_zor' && i % 2 === 1;

    const wrongVariants: string[] = [];
    const candidates = isSym
      ? [f.detailVariant, 'wrong_rot_90', 'wrong_rot_180', 'wrong_rot_neg90']
      : [f.detailVariant, 'mirrored', 'wrong_rot_90', 'wrong_rot_180', 'wrong_rot_neg90'];
    for (const v of candidates) {
      if (!wrongVariants.includes(v)) wrongVariants.push(v);
      if (wrongVariants.length === 3) break;
    }

    out.push({
      id: `hq-gol-${i + 1}`,
      difficulty: diff,
      prompt:
        diff === 'cok_zor'
          ? `Eğik/dönük duran bu ${f.name} figürünün açısı, yönü ve tüm çıkıntılarıyla BİREBİR doğru gölgesi hangisidir?`
          : `Döndürülmüş ${f.name} görselinin yönüne ve küçük dış hat detaylarına tam uyan gölge hangisidir?`,
      hint: 'Sadece genel şekle değil, dönüş açısına, sol-sağ yönüne (ayna tuzağı!) ve küçük çıkıntılara dikkat et!',
      explanation: `Doğru gölge ${f.name} figürünün hem açısını (${angle}°) hem yönünü hem de tüm dış hat detaylarını birebir korur.`,
      visualType: 'shadow',
      visualData: { figure: f.figure, angle, flipX },
      options: [
        { id: 'a', visual: { figure: f.figure, variant: 'exact', angle, flipX }, isCorrect: true },
        { id: 'b', visual: { figure: f.figure, variant: wrongVariants[0], angle, flipX }, isCorrect: false },
        { id: 'c', visual: { figure: f.figure, variant: wrongVariants[1], angle, flipX }, isCorrect: false },
        { id: 'd', visual: { figure: f.figure, variant: wrongVariants[2], angle, flipX }, isCorrect: false },
      ],
    });
  });

  return out;
}

// ============================================================================
// 12. KISA SÜRELİ HAFIZA (6-8 Karakterli Karışık Harf+Rakam Dizileri +
//     Çok Detaylı Saat / Robot / Ev / Pasta / Çanta Hatırlama)
// ============================================================================
export function generateHardKisaSureliHafiza(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  // 6 Zor (6 karakter) + 6 Çok Zor (7-8 karakter karışık harf+rakam)
  const seqSpecs: { diff: 'zor' | 'cok_zor'; seq: string[]; previewMs: number }[] = [
    { diff: 'zor', seq: ['4', 'K', '9', '2', 'M', '7'], previewMs: 3600 },
    { diff: 'zor', seq: ['8', '3', 'T', '6', '1', 'B'], previewMs: 3600 },
    { diff: 'zor', seq: ['A', '5', '9', 'C', '4', '8'], previewMs: 3500 },
    { diff: 'zor', seq: ['7', '2', 'R', '8', '5', 'D'], previewMs: 3500 },
    { diff: 'zor', seq: ['3', 'E', '6', '9', '2', 'F'], previewMs: 3500 },
    { diff: 'zor', seq: ['9', '4', 'G', '1', '7', 'H'], previewMs: 3400 },
    { diff: 'cok_zor', seq: ['5', 'K', '8', '3', 'M', '9', '2'], previewMs: 3200 },
    { diff: 'cok_zor', seq: ['7', 'A', '4', '9', 'T', '1', '6'], previewMs: 3200 },
    { diff: 'cok_zor', seq: ['B', '6', '2', 'E', '8', '5', 'R'], previewMs: 3200 },
    { diff: 'cok_zor', seq: ['9', '3', 'D', '7', 'C', '4', '8', '1'], previewMs: 3300 },
    { diff: 'cok_zor', seq: ['4', 'F', '7', '2', 'K', '9', '5', '3'], previewMs: 3300 },
    { diff: 'cok_zor', seq: ['8', 'M', '1', '6', 'S', '3', '9', '4'], previewMs: 3300 },
  ];

  seqSpecs.forEach((sp, i) => {
    const swap = (arr: string[], a: number, b: number) => {
      const c = [...arr];
      [c[a], c[b]] = [c[b], c[a]];
      return c;
    };
    const w1 = swap(sp.seq, 2, 3);
    const w2 = swap(sp.seq, 3, 4);
    const w3 = swap(sp.seq, 1, sp.seq.length - 2);
    out.push({
      id: `hq-ksh-seq-${i + 1}`,
      difficulty: sp.diff,
      prompt: 'Ekranda kısa süre görünen harf-rakam dizisinin TAM ve doğru sırası hangisidir?',
      hint: 'Uzun dizileri 2’şer veya 3’er bloklar halinde gruplayarak aklında tut!',
      explanation: `Doğru dizi sırasıyla ${sp.seq.join(' - ')} şeklindedir.`,
      visualType: 'flash_memory',
      visualData: { subType: 'sequence', sequence: sp.seq, previewMs: sp.previewMs },
      options: [
        { id: 'a', visual: { sequence: sp.seq }, isCorrect: true },
        { id: 'b', visual: { sequence: w1 }, isCorrect: false },
        { id: 'c', visual: { sequence: w2 }, isCorrect: false },
        { id: 'd', visual: { sequence: w3 }, isCorrect: false },
      ],
    });
  });

  // 6 Zor + 6 Çok Zor Çok Detaylı Nesne Hatırlama (her çeldiricide tek bir mikro detay değişir!)
  const objSpecs: {
    diff: 'zor' | 'cok_zor';
    previewMs: number;
    spec: Record<string, any>;
    wrongs: Record<string, any>[];
    exp: string;
  }[] = [
    {
      diff: 'zor',
      previewMs: 3600,
      spec: { kind: 'clock', hasBells: true, bellColor: '#f59e0b', rimColor: '#38bdf8', hourAngle: 0, minuteAngle: -90, handColor: '#dc2626' },
      wrongs: [
        { kind: 'clock', hasBells: true, bellColor: '#f59e0b', rimColor: '#38bdf8', hourAngle: 90, minuteAngle: -90, handColor: '#dc2626' },
        { kind: 'clock', hasBells: false, bellColor: '#f59e0b', rimColor: '#38bdf8', hourAngle: 0, minuteAngle: -90, handColor: '#dc2626' },
        { kind: 'clock', hasBells: true, bellColor: '#10b981', rimColor: '#38bdf8', hourAngle: 0, minuteAngle: -90, handColor: '#dc2626' },
      ],
      exp: 'Zilli, mavi çerçeveli, akrebi sağa (3) ve yelkovanı yukarı (12) bakan saat doğrudur.',
    },
    {
      diff: 'zor',
      previewMs: 3600,
      spec: { kind: 'robot', antennas: 2, headColor: '#38bdf8', bodyColor: '#0284c7', eyeShape: 'square', btnColor: '#f43f5e', accentColor: '#fbbf24' },
      wrongs: [
        { kind: 'robot', antennas: 1, headColor: '#38bdf8', bodyColor: '#0284c7', eyeShape: 'square', btnColor: '#f43f5e', accentColor: '#fbbf24' },
        { kind: 'robot', antennas: 2, headColor: '#38bdf8', bodyColor: '#0284c7', eyeShape: 'circle', btnColor: '#f43f5e', accentColor: '#fbbf24' },
        { kind: 'robot', antennas: 2, headColor: '#38bdf8', bodyColor: '#0284c7', eyeShape: 'square', btnColor: '#22c55e', accentColor: '#fbbf24' },
      ],
      exp: 'Çift antenli, kare gözlü ve kırmızı düğmeli mavi robot doğrudur.',
    },
    {
      diff: 'zor',
      previewMs: 3500,
      spec: { kind: 'house', chimney: 'left', roofColor: '#ef4444', wallColor: '#fde68a', doorColor: '#92400e', winColor: '#38bdf8', atticWindow: true },
      wrongs: [
        { kind: 'house', chimney: 'right', roofColor: '#ef4444', wallColor: '#fde68a', doorColor: '#92400e', winColor: '#38bdf8', atticWindow: true },
        { kind: 'house', chimney: 'left', roofColor: '#ef4444', wallColor: '#fde68a', doorColor: '#92400e', winColor: '#38bdf8', atticWindow: false },
        { kind: 'house', chimney: 'left', roofColor: '#ef4444', wallColor: '#fde68a', doorColor: '#1e293b', winColor: '#38bdf8', atticWindow: true },
      ],
      exp: 'Sol bacalı, çatı pencereli, kırmızı çatılı ve kahverengi kapılı ev doğrudur.',
    },
    {
      diff: 'zor',
      previewMs: 3500,
      spec: { kind: 'cake', candles: 4, candleColor: '#38bdf8', topColor: '#fda4af', bottomColor: '#92400e', topping: 'cherry' },
      wrongs: [
        { kind: 'cake', candles: 3, candleColor: '#38bdf8', topColor: '#fda4af', bottomColor: '#92400e', topping: 'cherry' },
        { kind: 'cake', candles: 4, candleColor: '#38bdf8', topColor: '#fda4af', bottomColor: '#92400e', topping: 'wave' },
        { kind: 'cake', candles: 4, candleColor: '#facc15', topColor: '#fda4af', bottomColor: '#92400e', topping: 'cherry' },
      ],
      exp: '4 mavi mumlu ve kiraz süslemeli iki katlı pasta doğrudur.',
    },
    {
      diff: 'zor',
      previewMs: 3500,
      spec: { kind: 'backpack', sidePocket: 'left', bodyColor: '#a855f7', pocketColor: '#fbbf24', badge: 'star', badgeColor: '#fef08a' },
      wrongs: [
        { kind: 'backpack', sidePocket: 'right', bodyColor: '#a855f7', pocketColor: '#fbbf24', badge: 'star', badgeColor: '#fef08a' },
        { kind: 'backpack', sidePocket: 'left', bodyColor: '#a855f7', pocketColor: '#fbbf24', badge: 'circle', badgeColor: '#fef08a' },
        { kind: 'backpack', sidePocket: 'left', bodyColor: '#a855f7', pocketColor: '#38bdf8', badge: 'star', badgeColor: '#fef08a' },
      ],
      exp: 'Sol yan cepli, yıldız rozetli, mor gövdeli sarı cepli çanta doğrudur.',
    },
    {
      diff: 'zor',
      previewMs: 3500,
      spec: { kind: 'iced_cup', strawDir: 'right', strawColor: '#ef4444', cupColor: '#fb923c', bandColor: '#ffffff', dots: 4, dotColor: '#78350f' },
      wrongs: [
        { kind: 'iced_cup', strawDir: 'left', strawColor: '#ef4444', cupColor: '#fb923c', bandColor: '#ffffff', dots: 4, dotColor: '#78350f' },
        { kind: 'iced_cup', strawDir: 'right', strawColor: '#ef4444', cupColor: '#fb923c', bandColor: '#ffffff', dots: 3, dotColor: '#78350f' },
        { kind: 'iced_cup', strawDir: 'right', strawColor: '#22c55e', cupColor: '#fb923c', bandColor: '#ffffff', dots: 4, dotColor: '#78350f' },
      ],
      exp: 'Sağa eğik kırmızı pipetli ve altında 4 taneli turuncu bardak doğrudur.',
    },
    // Çok Zor (kısa süre + ince farklar)
    {
      diff: 'cok_zor',
      previewMs: 2800,
      spec: { kind: 'clock', hasBells: true, bellColor: '#f43f5e', rimColor: '#10b981', hourAngle: 120, minuteAngle: 30, handColor: '#2563eb' },
      wrongs: [
        { kind: 'clock', hasBells: true, bellColor: '#f43f5e', rimColor: '#10b981', hourAngle: 120, minuteAngle: -30, handColor: '#2563eb' },
        { kind: 'clock', hasBells: true, bellColor: '#f43f5e', rimColor: '#10b981', hourAngle: 60, minuteAngle: 30, handColor: '#2563eb' },
        { kind: 'clock', hasBells: true, bellColor: '#f43f5e', rimColor: '#10b981', hourAngle: 120, minuteAngle: 30, handColor: '#dc2626' },
      ],
      exp: 'Akrep ve yelkovanın yön açıları ile mavi yelkovan rengi birlikte eşleşen tek saat doğrudur.',
    },
    {
      diff: 'cok_zor',
      previewMs: 2800,
      spec: { kind: 'robot', antennas: 2, headColor: '#10b981', bodyColor: '#047857', eyeShape: 'circle', btnColor: '#facc15', accentColor: '#f43f5e' },
      wrongs: [
        { kind: 'robot', antennas: 2, headColor: '#10b981', bodyColor: '#047857', eyeShape: 'square', btnColor: '#facc15', accentColor: '#f43f5e' },
        { kind: 'robot', antennas: 2, headColor: '#10b981', bodyColor: '#047857', eyeShape: 'circle', btnColor: '#facc15', accentColor: '#38bdf8' },
        { kind: 'robot', antennas: 1, headColor: '#10b981', bodyColor: '#047857', eyeShape: 'circle', btnColor: '#facc15', accentColor: '#f43f5e' },
      ],
      exp: '2 kırmızı uçlu anten, yuvarlak göz ve sarı göğüs düğmeli yeşil robot doğrudur.',
    },
    {
      diff: 'cok_zor',
      previewMs: 2800,
      spec: { kind: 'house', chimney: 'right', roofColor: '#7c3aed', wallColor: '#e0f2fe', doorColor: '#ea580c', winColor: '#facc15', atticWindow: true },
      wrongs: [
        { kind: 'house', chimney: 'left', roofColor: '#7c3aed', wallColor: '#e0f2fe', doorColor: '#ea580c', winColor: '#facc15', atticWindow: true },
        { kind: 'house', chimney: 'right', roofColor: '#7c3aed', wallColor: '#e0f2fe', doorColor: '#ea580c', winColor: '#facc15', atticWindow: false },
        { kind: 'house', chimney: 'right', roofColor: '#7c3aed', wallColor: '#e0f2fe', doorColor: '#ea580c', winColor: '#38bdf8', atticWindow: true },
      ],
      exp: 'Sağ bacalı, sarı çatı pencereli, mor çatılı ve turuncu kapılı ev doğrudur.',
    },
    {
      diff: 'cok_zor',
      previewMs: 2800,
      spec: { kind: 'cake', candles: 5, candleColor: '#a855f7', topColor: '#fde047', bottomColor: '#ea580c', topping: 'wave' },
      wrongs: [
        { kind: 'cake', candles: 4, candleColor: '#a855f7', topColor: '#fde047', bottomColor: '#ea580c', topping: 'wave' },
        { kind: 'cake', candles: 5, candleColor: '#a855f7', topColor: '#fde047', bottomColor: '#ea580c', topping: 'cherry' },
        { kind: 'cake', candles: 5, candleColor: '#38bdf8', topColor: '#fde047', bottomColor: '#ea580c', topping: 'wave' },
      ],
      exp: '5 mor mumlu ve beyaz dalga kremalı sarı-turuncu pasta doğrudur.',
    },
    {
      diff: 'cok_zor',
      previewMs: 2800,
      spec: { kind: 'backpack', sidePocket: 'right', bodyColor: '#0ea5e9', pocketColor: '#f43f5e', badge: 'circle', badgeColor: '#4ade80' },
      wrongs: [
        { kind: 'backpack', sidePocket: 'left', bodyColor: '#0ea5e9', pocketColor: '#f43f5e', badge: 'circle', badgeColor: '#4ade80' },
        { kind: 'backpack', sidePocket: 'right', bodyColor: '#0ea5e9', pocketColor: '#f43f5e', badge: 'star', badgeColor: '#4ade80' },
        { kind: 'backpack', sidePocket: 'right', bodyColor: '#0ea5e9', pocketColor: '#f43f5e', badge: 'circle', badgeColor: '#fef08a' },
      ],
      exp: 'Sağ yan cepli, yeşil daire rozetli, mavi-kırmızı çanta doğrudur.',
    },
    {
      diff: 'cok_zor',
      previewMs: 2800,
      spec: { kind: 'iced_cup', strawDir: 'left', strawColor: '#7c3aed', cupColor: '#38bdf8', bandColor: '#fef08a', dots: 5, dotColor: '#1e293b' },
      wrongs: [
        { kind: 'iced_cup', strawDir: 'right', strawColor: '#7c3aed', cupColor: '#38bdf8', bandColor: '#fef08a', dots: 5, dotColor: '#1e293b' },
        { kind: 'iced_cup', strawDir: 'left', strawColor: '#7c3aed', cupColor: '#38bdf8', bandColor: '#fef08a', dots: 4, dotColor: '#1e293b' },
        { kind: 'iced_cup', strawDir: 'left', strawColor: '#7c3aed', cupColor: '#38bdf8', bandColor: '#ffffff', dots: 5, dotColor: '#1e293b' },
      ],
      exp: 'Sola eğik mor pipetli, sarı şeritli ve 5 taneli mavi bardak doğrudur.',
    },
  ];

  objSpecs.forEach((ob, i) => {
    out.push({
      id: `hq-ksh-obj-${i + 1}`,
      difficulty: ob.diff,
      prompt: 'Az önce gördüğün görselin TÜM detaylarıyla (yön, sayı, şekil, renk) birebir aynısı hangisidir?',
      hint: 'Nesneyi ezberlerken en az 3 ayrıntıyı (sayı, sol-sağ yönü ve en küçük rengi) içinden tekrar et!',
      explanation: ob.exp,
      visualType: 'flash_memory',
      visualData: { subType: 'object', objectSpec: ob.spec, previewMs: ob.previewMs },
      options: [
        { id: 'a', visual: { objectSpec: ob.spec }, isCorrect: true },
        { id: 'b', visual: { objectSpec: ob.wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { objectSpec: ob.wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { objectSpec: ob.wrongs[2] }, isCorrect: false },
      ],
    });
  });

  return out;
}

// ============================================================================
// 13. ÖN TEST DENEME SINAVI (18 Testlik PDF'in En Seçkin Zor & Çok Zor Karma
//     Arketipleri: Matris, 4×4 XOR, 3B Küp, Küp Açılımı, Kağıt Katlama,
//     6×6 Oyuk, Kiral Döndürme, Zincirleme Terazi, Sayı Makinesi, Ayna)
// ============================================================================
export function generateHardOnTest(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  // 4 Zor + 4 Çok Zor 3×3 Matris & 4×4 XOR
  out.push(buildHardMatrixQuestion('hq-ot-z-mat1', 'zor', 71001));
  out.push(buildHardMatrixQuestion('hq-ot-z-mat2', 'zor', 71002));
  out.push(buildHardOverlayQuestion('hq-ot-z-ov1', 'zor', 71003));
  out.push(buildHardOverlayQuestion('hq-ot-z-ov2', 'zor', 71004));

  out.push(buildHardMatrixQuestion('hq-ot-cz-mat1', 'cok_zor', 81001));
  out.push(buildHardMatrixQuestion('hq-ot-cz-mat2', 'cok_zor', 81002));
  out.push(buildHardOverlayQuestion('hq-ot-cz-ov1', 'cok_zor', 81003));
  out.push(buildHardOverlayQuestion('hq-ot-cz-ov2', 'cok_zor', 81004));

  // Diğer yüksek zorluklu havuzlardan benzersiz ID ile seçkin örnekler (her biri 100% farklı ID)
  const cloneWithPrefix = (arr: QuizVisualQuestion[], diff: 'zor' | 'cok_zor', take: number, tag: string) =>
    arr
      .filter((q) => q.difficulty === diff)
      .slice(0, take)
      .map((q, idx) => ({ ...q, id: `hq-ot-${diff}-${tag}-${idx + 1}` }));

  const kup = generateHardKupAcilimi();
  const kk = generateHardKagitKatlama();
  const ayn = generateHardAynaSimetrisi();
  const sb = generateHardSekilBulmaca();
  const zd = generateHardZihinselDondurme();
  const od = generateHardOruntuDizileri();
  const cz = generateHardCokluZeka();
  const yon = generateHardYonAlgoritma();

  // +8 Zor = toplam 12 Zor, +8 Çok Zor = toplam 12 Çok Zor
  out.push(...cloneWithPrefix(kup, 'zor', 2, 'kup'));
  out.push(...cloneWithPrefix(kk, 'zor', 2, 'kk'));
  out.push(...cloneWithPrefix(ayn, 'zor', 1, 'ayn'));
  out.push(...cloneWithPrefix(sb, 'zor', 1, 'sb'));
  out.push(...cloneWithPrefix(zd, 'zor', 1, 'zd'));
  out.push(...cloneWithPrefix(od, 'zor', 2, 'od'));
  out.push(...cloneWithPrefix(cz.filter((q) => q.visualType === 'balance' || q.visualType === 'cipher'), 'zor', 2, 'cz'));
  out.push(...cloneWithPrefix(yon, 'zor', 1, 'yon'));

  out.push(...cloneWithPrefix(kup, 'cok_zor', 2, 'kup'));
  out.push(...cloneWithPrefix(kk, 'cok_zor', 2, 'kk'));
  out.push(...cloneWithPrefix(ayn, 'cok_zor', 1, 'ayn'));
  out.push(...cloneWithPrefix(sb, 'cok_zor', 1, 'sb'));
  out.push(...cloneWithPrefix(zd, 'cok_zor', 2, 'zd'));
  out.push(...cloneWithPrefix(od, 'cok_zor', 2, 'od'));
  out.push(...cloneWithPrefix(cz.filter((q) => q.visualType === 'balance' || q.visualType === 'cipher'), 'cok_zor', 2, 'cz'));
  out.push(...cloneWithPrefix(yon, 'cok_zor', 1, 'yon'));

  return out;
}

// ============================================================================
// 14. BİLİŞSEL UYARIM (Çalışma Belleği Matrisi: 4×4 6-Hedef Zor,
//     5×5 7-9 Hedef Çok Zor)
// ============================================================================
export function generateHardBiliselUyarim(): MemoryMatrixRound[] {
  const out: MemoryMatrixRound[] = [];
  const rnd = mulberry32(41401);

  for (let i = 0; i < 12; i++) {
    const targets = shuffleWith(Array.from({ length: 16 }, (_, k) => k), rnd)
      .slice(0, 6)
      .sort((a, b) => a - b);
    out.push({
      id: `hq-mem-z-${i + 1}`,
      difficulty: 'zor',
      title: `4×4 İleri Hafıza Matrisi #${i + 1}`,
      gridSize: 4,
      targets,
      previewMs: 2500,
      hint: '6 kareyi iki ayrı grup (üst yarı + alt yarı) veya bir şekil (L, T, çapraz) gibi zihninde birleştir!',
    });
  }

  for (let i = 0; i < 12; i++) {
    const targetCount = i < 6 ? 7 : i < 10 ? 8 : 9;
    const targets = shuffleWith(Array.from({ length: 25 }, (_, k) => k), rnd)
      .slice(0, targetCount)
      .sort((a, b) => a - b);
    out.push({
      id: `hq-mem-cz-${i + 1}`,
      difficulty: 'cok_zor',
      title: `5×5 Usta Hafıza Matrisi (${targetCount} Kare) #${i + 1}`,
      gridSize: 5,
      targets,
      previewMs: 2600,
      hint: 'Satır bazında kaç kare yandığını say ve kenar-köşe referanslarını kullanarak kareleri grupla!',
    });
  }

  return out;
}

// ============================================================================
// 15. DİKKATİ GÜÇLENDİRME (Hedef Tarama: 20 Hücreli Zor + 25 Hücreli Çok Zor,
//     Yoğun Dönüş + Renk İkiz Tuzakları)
// ============================================================================
export function generateHardDikkatiGuclendirme(): TargetScanRound[] {
  const out: TargetScanRound[] = [];
  const rnd = mulberry32(51501);
  const ROT_TRAPS: { shape: ShapeKind; rots: number[]; dirName: Record<number, string> }[] = [
    { shape: 'triangle', rots: [0, 90, 180, 270], dirName: { 0: 'YUKARI bakan', 90: 'SAĞA bakan', 180: 'AŞAĞI bakan', 270: 'SOLA bakan' } },
    { shape: 'star', rots: [0, 36], dirName: { 0: 'DİK duran', 36: 'TERS duran' } },
    { shape: 'diamond', rots: [0, 45], dirName: { 0: 'DİK duran', 45: 'EĞİK (kare gibi) duran' } },
  ];

  for (let i = 0; i < 24; i++) {
    const diff = i < 12 ? 'zor' : 'cok_zor';
    const gridCols: 4 | 5 = 5;
    const totalCells = diff === 'cok_zor' ? 25 : 20;
    const targetCount = diff === 'cok_zor' ? 6 : 5;
    const trapSpec = ROT_TRAPS[i % ROT_TRAPS.length];
    const targetColor = COLORS[i % COLORS.length];
    const distrColor1 = COLORS[(i + 1) % COLORS.length];
    const distrColor2 = COLORS[(i + 2) % COLORS.length];
    const targetRot = trapSpec.rots[i % trapSpec.rots.length];
    const wrongRots = trapSpec.rots.filter((r) => r !== targetRot);
    const otherShape = SHAPES.find((s) => s !== trapSpec.shape && s !== 'circle') || 'square';

    const items: TargetScanRound['items'] = [];
    for (let t = 0; t < targetCount; t++) {
      items.push({ shape: trapSpec.shape, color: targetColor, rotation: targetRot, isTarget: true });
    }
    // Çeldiricilerin büyük çoğunluğu AYNI ŞEKİL + AYNI RENK ama FARKLI AÇI (çok yüksek bilişsel odak!)
    const rotTrapCount = Math.floor((totalCells - targetCount) * 0.55);
    for (let r = 0; r < rotTrapCount; r++) {
      items.push({
        shape: trapSpec.shape,
        color: targetColor,
        rotation: wrongRots[r % wrongRots.length],
        isTarget: false,
      });
    }
    while (items.length < totalCells) {
      const useSameShape = items.length % 2 === 0;
      items.push({
        shape: useSameShape ? trapSpec.shape : otherShape,
        color: items.length % 3 === 0 ? distrColor1 : distrColor2,
        rotation: useSameShape ? targetRot : 0,
        isTarget: false,
      });
    }

    const dirLabel = trapSpec.dirName[targetRot] || `${targetRot}°`;
    out.push({
      id: `hq-scan-${diff}-${i + 1}`,
      difficulty: diff,
      prompt: `Sadece ${dirLabel} ${COLOR_NAMES_TR[targetColor].toUpperCase()} ${SHAPE_NAMES_TR[trapSpec.shape].toUpperCase()} sembollerinin TAMAMINI (${targetCount} adet) seç!`,
      gridCols,
      items: shuffleWith(items, rnd),
      explanation: `Toplam ${targetCount} adet ${dirLabel} ${COLOR_NAMES_TR[targetColor]} ${SHAPE_NAMES_TR[trapSpec.shape]} vardı; aynı renkteki dönük tuzakları başarıyla eledin!`,
    });
  }

  return out;
}

// ============================================================================
// 16. GÖRSEL AYIRT ETME (PDF p.1 S9, p.4 S1, p.9 S2, p.12 S8, p.14 S7, p.17 S6:
//     6 Kartlı İnce Detay Farkı — İç Dönüş, Eksik Halka, Köşe Nokta Sayısı)
// ============================================================================
export function generateHardGorselAyirtEtme(): SpotOddRound[] {
  const out: SpotOddRound[] = [];
  const BG_PAL = ['#f8fafc', '#fefce8', '#f0fdf4', '#eff6ff', '#fdf2f8', '#f5f3ff'];

  const CHANGES_ZOR: SpotOddGlyphSpec['oddChange'][] = ['dot_count', 'missing_ring', 'inner_rot', 'inner_shape'];
  const CHANGES_COK_ZOR: SpotOddGlyphSpec['oddChange'][] = ['inner_rot', 'missing_ring', 'dot_count'];

  const CHANGE_EXP: Record<SpotOddGlyphSpec['oddChange'], string> = {
    inner_rot: 'Farklı karttaki iç geometrik şeklin dönüş açısı diğer 5 karttan farklıdır.',
    missing_ring: 'Farklı karttaki ince iç halka/çerçeve eksik bırakılmıştır.',
    dot_count: 'Farklı karttaki köşe noktalarının sayısı diğerlerinden eksiktir.',
    inner_shape: 'Farklı kartın tam merkezindeki küçük iç şekil diğerlerinden farklıdır.',
    color_swap: 'Farklı kartta dış ve iç renkler yer değiştirmiştir.',
  };

  for (let i = 0; i < 24; i++) {
    const diff = i < 12 ? 'zor' : 'cok_zor';
    const oddChange =
      diff === 'cok_zor'
        ? CHANGES_COK_ZOR[i % CHANGES_COK_ZOR.length]
        : CHANGES_ZOR[i % CHANGES_ZOR.length];

    // inner_rot mutlaka 180° döndüğünde bariz ters duran bir iç şekil (triangle / star) kullanmalı
    const innerPool: ShapeKind[] =
      oddChange === 'inner_rot' ? ['triangle', 'star'] : ['triangle', 'star', 'diamond', 'hexagon', 'square'];
    const outerShape = SHAPES[i % SHAPES.length];
    const innerShape = innerPool[(i + 2) % innerPool.length];
    const primaryColor = COLORS[i % COLORS.length];
    const accentColor = COLORS[(i + 3) % COLORS.length];
    const cornerDots: 3 | 4 = diff === 'cok_zor' ? 4 : 3;

    const glyphSpec: SpotOddGlyphSpec = {
      bg: BG_PAL[i % BG_PAL.length],
      primaryColor,
      accentColor,
      outerShape,
      innerShape,
      cornerDots,
      oddChange,
    };

    out.push({
      id: `hq-spot-${diff}-${i + 1}`,
      difficulty: diff,
      prompt:
        diff === 'cok_zor'
          ? '6 geometrik rozetten 5’i birebir aynıdır! Çok ince detayı (iç açı, halka veya köşe noktası) farklı olan tek kartı bul!'
          : '6 rozet arasından küçük bir detayı farklı olan tek kartı yakala!',
      sceneTheme: 'robot',
      glyphSpec,
      cards: [
        { id: 'c1', variant: 'normal' },
        { id: 'c2', variant: 'normal' },
        { id: 'c3', variant: 'normal' },
        { id: 'c4', variant: 'normal' },
        { id: 'c5', variant: 'normal' },
        { id: 'c6', variant: 'odd', oddDetail: oddChange },
      ],
      explanation: CHANGE_EXP[oddChange],
    });
  }

  return out;
}

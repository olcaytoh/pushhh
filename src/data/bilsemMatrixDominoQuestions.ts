import type { QuizVisualQuestion } from './bilsemActivitiesData';

// ============================================================================
// GÖRSEL REFERANSLARA GÖRE 6 YENİ BİLSEM SORU TİPİ (KOLAY / ZOR / ÇOK ZOR)
// 1. matrix_quad_rot      -> 3×3 Matriste 2×2 Renkli Kare Birleştir + Döndür
// 2. matrix_shape_combine -> 3×3 Matriste Şekil + İç Özellik Birleştirme
// 3. matrix_shape_dots    -> 3×3 Matriste Şekil + Renk + İç Nokta Sayısı
// 4. matrix_corner_dot    -> 3×3 Matriste Köşe Gezen Nokta(lar)
// 5. domino_sequence      -> İki Renkli Çift Kurallı Domino Örüntüsü
// 6. matrix_arrow_grow    -> 3×3 Matriste Köşe Oku + Büyüyen & Renk Değiştiren Şekil
// ============================================================================

export type QuadCellSpec = (string | null)[]; // [TL, TR, BL, BR]

export type CombineShapeKind = 'circle' | 'square' | 'triangle' | 'diamond' | 'hexagon';
export type CombineFeatureKind =
  | 'v_line'
  | 'h_line'
  | 'diag_line'
  | 'cross'
  | 'center_dot'
  | 'two_dots'
  | 'inner_ring';

export interface ShapeCombineCellSpec {
  shape?: CombineShapeKind;
  fill?: string;
  features?: { kind: CombineFeatureKind; color: string }[];
}

export interface ShapeDotsCellSpec {
  shape: CombineShapeKind;
  color: string;
  dots: 1 | 2 | 3 | 4;
}

export interface CornerDotCellSpec {
  dot1: 0 | 1 | 2 | 3 | 4; // 0=TL, 1=TR, 2=BR, 3=BL, 4=Center
  dot1Color?: string;
  dot2?: 0 | 1 | 2 | 3 | 4;
  dot2Color?: string;
}

export interface DualDominoSpec {
  top: number; // 0..6 (mavi noktalar)
  bottom: number; // 0..6 (kırmızı noktalar)
}

export interface ArrowGrowCellSpec {
  shape: CombineShapeKind;
  color: string;
  size: 'sm' | 'md' | 'lg';
  arrowCorner: 0 | 1 | 2 | 3; // 0=TL, 1=TR, 2=BR, 3=BL
}

// --- Renk ve Şekil Sabitleri ---
const Q_COLORS = {
  red: '#ef4444',
  blue: '#2563eb',
  green: '#16a34a',
  yellow: '#facc15',
  purple: '#9333ea',
  orange: '#f97316',
  cyan: '#06b6d4',
  dark: '#0f172a',
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. 3×3 MATRİSTE 2×2 RENKLİ KARE BİRLEŞTİR + DÖNDÜR (matrix_quad_rot)
// ============================================================================
function rotQuadCW(q: QuadCellSpec): QuadCellSpec {
  // [TL, TR, BL, BR] -> 90° saat yönü: [BL, TL, BR, TR]
  return [q[2], q[0], q[3], q[1]];
}

function rotQuadCCW(q: QuadCellSpec): QuadCellSpec {
  // [TL, TR, BL, BR] -> 90° saat yönü tersi: [TR, BR, TL, BL]
  return [q[1], q[3], q[0], q[2]];
}

function rotQuad180(q: QuadCellSpec): QuadCellSpec {
  return [q[3], q[2], q[1], q[0]];
}

function mergeQuads(a: QuadCellSpec, b: QuadCellSpec): QuadCellSpec {
  return [a[0] ?? b[0], a[1] ?? b[1], a[2] ?? b[2], a[3] ?? b[3]];
}

function quadSig(q: QuadCellSpec): string {
  return q.map((c) => c ?? '_').join('|');
}

function swapQuadColors(q: QuadCellSpec): QuadCellSpec {
  const cols = Array.from(new Set(q.filter(Boolean))) as string[];
  if (cols.length < 2) return rotQuad180(q);
  const [c1, c2] = cols;
  return q.map((c) => (c === c1 ? c2 : c === c2 ? c1 : c));
}

export function generateMatrixQuadRotQuestions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const R = Q_COLORS.red;
  const B = Q_COLORS.blue;
  const G = Q_COLORS.green;
  const Y = Q_COLORS.yellow;
  const P = Q_COLORS.purple;
  const O = Q_COLORS.orange;

  type RowPair = [QuadCellSpec, QuadCellSpec];
  interface QuadConfig {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    rot: 'none' | 'cw90' | 'ccw90' | 'rot180';
    rows: [RowPair, RowPair, RowPair];
  }

  const configs: QuadConfig[] = [
    // --- 4 KOLAY (Birleştirme, dönüş yok) ---
    {
      id: 'ws-qrot-k-1',
      diff: 'kolay',
      rot: 'none',
      rows: [
        [[R, null, null, null], [null, B, null, null]],
        [[null, null, G, null], [null, null, null, Y]],
        [[null, P, null, null], [null, null, O, null]],
      ],
    },
    {
      id: 'ws-qrot-k-2',
      diff: 'kolay',
      rot: 'none',
      rows: [
        [[B, null, null, null], [null, null, R, null]],
        [[null, Y, null, null], [null, null, null, G]],
        [[O, null, null, null], [null, null, null, B]],
      ],
    },
    {
      id: 'ws-qrot-k-3',
      diff: 'kolay',
      rot: 'none',
      rows: [
        [[null, G, null, null], [R, null, null, null]],
        [[null, null, null, B], [null, null, Y, null]],
        [[null, null, P, null], [G, null, null, null]],
      ],
    },
    {
      id: 'ws-qrot-k-4',
      diff: 'kolay',
      rot: 'none',
      rows: [
        [[Y, null, null, null], [null, null, null, R]],
        [[null, B, null, null], [null, null, G, null]],
        [[null, null, null, O], [null, P, null, null]],
      ],
    },
    // --- 4 ZOR (Birleştir + 90° Saat Yönünde Döndür — Görsel #18 birebir stili!) ---
    {
      id: 'ws-qrot-z-1',
      diff: 'zor',
      rot: 'cw90',
      rows: [
        [[R, null, null, null], [null, B, null, null]],
        [[null, null, G, null], [Y, null, null, null]],
        [[null, null, null, R], [null, null, B, null]],
      ],
    },
    {
      id: 'ws-qrot-z-2',
      diff: 'zor',
      rot: 'cw90',
      rows: [
        [[null, G, null, null], [null, null, null, P]],
        [[B, null, null, null], [null, null, Y, null]],
        [[O, null, null, null], [null, R, null, null]],
      ],
    },
    {
      id: 'ws-qrot-z-3',
      diff: 'zor',
      rot: 'cw90',
      rows: [
        [[null, null, B, null], [null, null, null, Y]],
        [[R, null, null, null], [null, null, null, G]],
        [[null, P, null, null], [null, null, null, O]],
      ],
    },
    {
      id: 'ws-qrot-z-4',
      diff: 'zor',
      rot: 'cw90',
      rows: [
        [[Y, null, null, null], [null, null, R, null]],
        [[null, B, null, null], [null, null, G, null]],
        [[G, null, null, null], [null, null, null, P]],
      ],
    },
    // --- 4 ÇOK ZOR (90° Saat Yönü Tersi, 180° Dönüş ve 3 Kare Birleştir + 90° CW) ---
    {
      id: 'ws-qrot-cz-1',
      diff: 'cok_zor',
      rot: 'ccw90',
      rows: [
        [[R, null, null, null], [null, B, null, null]],
        [[null, null, G, null], [null, null, null, Y]],
        [[P, null, null, null], [null, null, O, null]],
      ],
    },
    {
      id: 'ws-qrot-cz-2',
      diff: 'cok_zor',
      rot: 'rot180',
      rows: [
        [[B, null, null, null], [null, Y, null, null]],
        [[null, G, null, null], [null, null, null, R]],
        [[O, null, null, null], [null, null, P, null]],
      ],
    },
    {
      id: 'ws-qrot-cz-3',
      diff: 'cok_zor',
      rot: 'cw90',
      rows: [
        [[R, B, null, null], [null, null, G, null]],
        [[Y, null, null, P], [null, O, null, null]],
        [[null, R, B, null], [null, null, null, G]],
      ],
    },
    {
      id: 'ws-qrot-cz-4',
      diff: 'cok_zor',
      rot: 'ccw90',
      rows: [
        [[G, null, Y, null], [null, B, null, null]],
        [[null, R, null, P], [O, null, null, null]],
        [[B, Y, null, null], [null, null, null, R]],
      ],
    },
  ];

  const applyRot = (q: QuadCellSpec, rot: QuadConfig['rot']): QuadCellSpec => {
    if (rot === 'cw90') return rotQuadCW(q);
    if (rot === 'ccw90') return rotQuadCCW(q);
    if (rot === 'rot180') return rotQuad180(q);
    return q;
  };

  for (const cfg of configs) {
    const cells: (QuadCellSpec | null)[] = [];
    let answer: QuadCellSpec = [null, null, null, null];

    cfg.rows.forEach(([c1, c2], rIdx) => {
      const merged = mergeQuads(c1, c2);
      const res = applyRot(merged, cfg.rot);
      cells.push(c1, c2, rIdx === 2 ? null : res);
      if (rIdx === 2) answer = res;
    });

    const mergedRow3 = mergeQuads(cfg.rows[2][0], cfg.rows[2][1]);
    const candidates: QuadCellSpec[] = [
      mergedRow3,
      rotQuadCW(mergedRow3),
      rotQuadCCW(mergedRow3),
      rotQuad180(mergedRow3),
      swapQuadColors(answer),
      swapQuadColors(mergedRow3),
      rotQuadCW(swapQuadColors(answer)),
      rotQuadCCW(swapQuadColors(answer)),
    ];

    const seen = new Set<string>([quadSig(answer)]);
    const wrongs: QuadCellSpec[] = [];
    for (const cand of candidates) {
      const sig = quadSig(cand);
      if (!seen.has(sig)) {
        seen.add(sig);
        wrongs.push(cand);
      }
      if (wrongs.length === 3) break;
    }

    const promptMap: Record<QuadConfig['rot'], string> = {
      none: 'Her satırda 1. ve 2. kutudaki renkli kareler birleşerek 3. kutuyu oluşturuyor. Eksik kutu hangisidir?',
      cw90: 'Her satırda 1. ve 2. kutudaki renkli kareler birleşip 90° saat yönünde döndürülünce 3. kutu oluşuyor. Eksik şekil hangisidir?',
      ccw90: 'Her satırda 1. ve 2. kutu birleşip 90° saat yönünün tersine döndürülerek 3. kutu elde ediliyor. (?) yerine hangisi gelir?',
      rot180: 'Her satırda 1. ve 2. kutudaki renkli kareler birleşip 180° döndürülünce 3. kutu oluşuyor. Eksik kutu hangisidir?',
    };

    const expMap: Record<QuadConfig['rot'], string> = {
      none: '3. satırdaki iki kutuyu üst üste birleştirdiğimizde renkli karelerin tam konumları doğru seçenekte verilir.',
      cw90: '3. satırdaki iki kutuyu birleştirip 90° saat yönünde çevirdiğimizde her kare bir sonraki köşeye geçer.',
      ccw90: '3. satırdaki iki kutuyu birleştirip 90° saat yönünün tersine döndürdüğümüzde doğru konum elde edilir.',
      rot180: '3. satırdaki iki kutuyu birleştirip 180° döndürdüğümüzde her kare çapraz karşı köşesine geçer.',
    };

    out.push({
      id: cfg.id,
      difficulty: cfg.diff,
      prompt: promptMap[cfg.rot],
      hint: 'Önce 3. satırdaki iki kutuyu zihninde üst üste koy, sonra kuraldaki dönüş yönüne göre her karenin yeni köşesini takip et!',
      explanation: expMap[cfg.rot],
      visualType: 'matrix_quad_rot',
      visualData: { cells },
      options: [
        { id: 'a', visual: { quad: answer }, isCorrect: true },
        { id: 'b', visual: { quad: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { quad: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { quad: wrongs[2] }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 2. 3×3 MATRİSTE ŞEKİL + İÇ ÖZELLİK BİRLEŞTİRME (matrix_shape_combine)
// ============================================================================
function combineCellSig(c: ShapeCombineCellSpec): string {
  const feats = [...(c.features ?? [])]
    .sort((a, b) => a.kind.localeCompare(b.kind) || a.color.localeCompare(b.color))
    .map((f) => `${f.kind}:${f.color}`)
    .join(',');
  return `${c.shape ?? '_'}|${c.fill ?? '_'}|${feats}`;
}

export function generateMatrixShapeCombineQuestions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const R = Q_COLORS.red;
  const B = Q_COLORS.blue;
  const G = Q_COLORS.green;
  const Y = Q_COLORS.yellow;
  const P = Q_COLORS.purple;
  const O = Q_COLORS.orange;
  const D = Q_COLORS.dark;
  const W = '#ffffff';

  interface CombineSpec {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    rows: [
      { base: ShapeCombineCellSpec; overlay: ShapeCombineCellSpec; result: ShapeCombineCellSpec },
      { base: ShapeCombineCellSpec; overlay: ShapeCombineCellSpec; result: ShapeCombineCellSpec },
      { base: ShapeCombineCellSpec; overlay: ShapeCombineCellSpec; result: ShapeCombineCellSpec },
    ];
    wrongs: ShapeCombineCellSpec[];
    prompt: string;
    explanation: string;
  }

  const specs: CombineSpec[] = [
    // --- 4 KOLAY (1. sütun şekil + 2. sütun iç detay = 3. sütun birleşimi — Görsel #11 stili!) ---
    {
      id: 'ws-comb-k-1',
      diff: 'kolay',
      rows: [
        {
          base: { shape: 'circle', fill: G },
          overlay: { features: [{ kind: 'v_line', color: D }] },
          result: { shape: 'circle', fill: G, features: [{ kind: 'v_line', color: D }] },
        },
        {
          base: { shape: 'square', fill: Y },
          overlay: { features: [{ kind: 'h_line', color: R }] },
          result: { shape: 'square', fill: Y, features: [{ kind: 'h_line', color: R }] },
        },
        {
          base: { shape: 'triangle', fill: W },
          overlay: { features: [{ kind: 'center_dot', color: B }] },
          result: { shape: 'triangle', fill: W, features: [{ kind: 'center_dot', color: B }] },
        },
      ],
      wrongs: [
        { shape: 'triangle', fill: W },
        { shape: 'triangle', fill: B },
        { shape: 'triangle', fill: W, features: [{ kind: 'two_dots', color: B }] },
      ],
      prompt: 'Her satırda 1. kutudaki şekil ile 2. kutudaki işaret birleşerek 3. kutuyu oluşturuyor. Eksik şekli bul!',
      explanation: '3. satırda beyaz üçgen ile mavi nokta birleşince ortasında tek mavi nokta bulunan beyaz üçgen oluşur.',
    },
    {
      id: 'ws-comb-k-2',
      diff: 'kolay',
      rows: [
        {
          base: { shape: 'square', fill: '#bae6fd' },
          overlay: { features: [{ kind: 'diag_line', color: D }] },
          result: { shape: 'square', fill: '#bae6fd', features: [{ kind: 'diag_line', color: D }] },
        },
        {
          base: { shape: 'circle', fill: '#fde68a' },
          overlay: { features: [{ kind: 'cross', color: R }] },
          result: { shape: 'circle', fill: '#fde68a', features: [{ kind: 'cross', color: R }] },
        },
        {
          base: { shape: 'diamond', fill: '#bbf7d0' },
          overlay: { features: [{ kind: 'h_line', color: P }] },
          result: { shape: 'diamond', fill: '#bbf7d0', features: [{ kind: 'h_line', color: P }] },
        },
      ],
      wrongs: [
        { shape: 'diamond', fill: '#bbf7d0', features: [{ kind: 'v_line', color: P }] },
        { shape: 'square', fill: '#bbf7d0', features: [{ kind: 'h_line', color: P }] },
        { shape: 'diamond', fill: '#bbf7d0', features: [{ kind: 'center_dot', color: P }] },
      ],
      prompt: 'Her satırda 1. ve 2. kutu birleşince 3. kutu oluşuyor. (?) yerine hangi şekil gelmelidir?',
      explanation: 'Yeşil elmas ile mor yatay çizgi birleştiğinde ortasından mor yatay çizgi geçen elmas oluşur.',
    },
    {
      id: 'ws-comb-k-3',
      diff: 'kolay',
      rows: [
        {
          base: { shape: 'hexagon', fill: '#fecdd3' },
          overlay: { features: [{ kind: 'inner_ring', color: D }] },
          result: { shape: 'hexagon', fill: '#fecdd3', features: [{ kind: 'inner_ring', color: D }] },
        },
        {
          base: { shape: 'triangle', fill: Y },
          overlay: { features: [{ kind: 'v_line', color: B }] },
          result: { shape: 'triangle', fill: Y, features: [{ kind: 'v_line', color: B }] },
        },
        {
          base: { shape: 'circle', fill: '#e9d5ff' },
          overlay: { features: [{ kind: 'two_dots', color: R }] },
          result: { shape: 'circle', fill: '#e9d5ff', features: [{ kind: 'two_dots', color: R }] },
        },
      ],
      wrongs: [
        { shape: 'circle', fill: '#e9d5ff', features: [{ kind: 'center_dot', color: R }] },
        { shape: 'square', fill: '#e9d5ff', features: [{ kind: 'two_dots', color: R }] },
        { shape: 'circle', fill: R, features: [{ kind: 'two_dots', color: W }] },
      ],
      prompt: '1. kutudaki şekil ve 2. kutudaki iç detay birleşerek 3. kutuyu oluşturmaktadır. Eksik şekli bul!',
      explanation: 'Lila daire ile iki kırmızı nokta birleşerek içinde iki kırmızı nokta bulunan daireyi oluşturur.',
    },
    {
      id: 'ws-comb-k-4',
      diff: 'kolay',
      rows: [
        {
          base: { shape: 'diamond', fill: W },
          overlay: { features: [{ kind: 'center_dot', color: G }] },
          result: { shape: 'diamond', fill: W, features: [{ kind: 'center_dot', color: G }] },
        },
        {
          base: { shape: 'circle', fill: '#bae6fd' },
          overlay: { features: [{ kind: 'h_line', color: D }] },
          result: { shape: 'circle', fill: '#bae6fd', features: [{ kind: 'h_line', color: D }] },
        },
        {
          base: { shape: 'hexagon', fill: '#fed7aa' },
          overlay: { features: [{ kind: 'cross', color: B }] },
          result: { shape: 'hexagon', fill: '#fed7aa', features: [{ kind: 'cross', color: B }] },
        },
      ],
      wrongs: [
        { shape: 'hexagon', fill: '#fed7aa', features: [{ kind: 'v_line', color: B }] },
        { shape: 'hexagon', fill: '#fed7aa', features: [{ kind: 'h_line', color: B }] },
        { shape: 'circle', fill: '#fed7aa', features: [{ kind: 'cross', color: B }] },
      ],
      prompt: 'Her satırda ilk iki kutu birleşerek 3. kutuyu veriyor. Eksik kutu hangisidir?',
      explanation: 'Turuncu altıgen ile mavi artı çizgisi birleştiğinde içinde mavi artı olan altıgen elde edilir.',
    },
    // --- 4 ZOR (Çift özellik birleştirme: 1. kutuda Şekil+DetayA, 2. kutuda DetayB -> 3. kutuda Şekil+DetayA+DetayB) ---
    {
      id: 'ws-comb-z-1',
      diff: 'zor',
      rows: [
        {
          base: { shape: 'circle', fill: '#bbf7d0', features: [{ kind: 'v_line', color: D }] },
          overlay: { features: [{ kind: 'h_line', color: R }] },
          result: { shape: 'circle', fill: '#bbf7d0', features: [{ kind: 'v_line', color: D }, { kind: 'h_line', color: R }] },
        },
        {
          base: { shape: 'square', fill: Y, features: [{ kind: 'inner_ring', color: B }] },
          overlay: { features: [{ kind: 'center_dot', color: R }] },
          result: { shape: 'square', fill: Y, features: [{ kind: 'inner_ring', color: B }, { kind: 'center_dot', color: R }] },
        },
        {
          base: { shape: 'triangle', fill: W, features: [{ kind: 'v_line', color: D }] },
          overlay: { features: [{ kind: 'center_dot', color: B }] },
          result: { shape: 'triangle', fill: W, features: [{ kind: 'v_line', color: D }, { kind: 'center_dot', color: B }] },
        },
      ],
      wrongs: [
        { shape: 'triangle', fill: W, features: [{ kind: 'center_dot', color: B }] },
        { shape: 'triangle', fill: W, features: [{ kind: 'h_line', color: D }, { kind: 'center_dot', color: B }] },
        { shape: 'triangle', fill: W, features: [{ kind: 'v_line', color: D }, { kind: 'two_dots', color: B }] },
      ],
      prompt: 'Her satırda 1. kutu ile 2. kutunun tüm çizgi ve noktaları üst üste birleşerek 3. kutuyu oluşturuyor. (?) yerine hangisi gelir?',
      explanation: 'Beyaz üçgendeki dikey çizgi korunur ve tam ortasına mavi nokta eklenir.',
    },
    {
      id: 'ws-comb-z-2',
      diff: 'zor',
      rows: [
        {
          base: { shape: 'square', fill: '#e0f2fe', features: [{ kind: 'h_line', color: D }] },
          overlay: { features: [{ kind: 'two_dots', color: R }] },
          result: { shape: 'square', fill: '#e0f2fe', features: [{ kind: 'h_line', color: D }, { kind: 'two_dots', color: R }] },
        },
        {
          base: { shape: 'diamond', fill: '#fef08a', features: [{ kind: 'v_line', color: P }] },
          overlay: { features: [{ kind: 'inner_ring', color: D }] },
          result: { shape: 'diamond', fill: '#fef08a', features: [{ kind: 'v_line', color: P }, { kind: 'inner_ring', color: D }] },
        },
        {
          base: { shape: 'circle', fill: '#fecdd3', features: [{ kind: 'diag_line', color: D }] },
          overlay: { features: [{ kind: 'center_dot', color: G }] },
          result: { shape: 'circle', fill: '#fecdd3', features: [{ kind: 'diag_line', color: D }, { kind: 'center_dot', color: G }] },
        },
      ],
      wrongs: [
        { shape: 'circle', fill: '#fecdd3', features: [{ kind: 'v_line', color: D }, { kind: 'center_dot', color: G }] },
        { shape: 'circle', fill: '#fecdd3', features: [{ kind: 'diag_line', color: D }] },
        { shape: 'circle', fill: '#fecdd3', features: [{ kind: 'diag_line', color: D }, { kind: 'two_dots', color: G }] },
      ],
      prompt: 'İlk iki kutudaki şekil ve işaretlerin tamamı birleşerek 3. kutuyu oluşturuyor. Eksik kutuyu bul!',
      explanation: 'Pembe dairenin eğik çizgisine ortadaki yeşil nokta eklenerek doğru şekil oluşur.',
    },
    {
      id: 'ws-comb-z-3',
      diff: 'zor',
      rows: [
        {
          base: { shape: 'hexagon', fill: '#bbf7d0', features: [{ kind: 'inner_ring', color: D }] },
          overlay: { features: [{ kind: 'v_line', color: R }] },
          result: { shape: 'hexagon', fill: '#bbf7d0', features: [{ kind: 'inner_ring', color: D }, { kind: 'v_line', color: R }] },
        },
        {
          base: { shape: 'circle', fill: W, features: [{ kind: 'two_dots', color: B }] },
          overlay: { features: [{ kind: 'h_line', color: O }] },
          result: { shape: 'circle', fill: W, features: [{ kind: 'two_dots', color: B }, { kind: 'h_line', color: O }] },
        },
        {
          base: { shape: 'square', fill: '#e9d5ff', features: [{ kind: 'cross', color: D }] },
          overlay: { features: [{ kind: 'center_dot', color: Y }] },
          result: { shape: 'square', fill: '#e9d5ff', features: [{ kind: 'cross', color: D }, { kind: 'center_dot', color: Y }] },
        },
      ],
      wrongs: [
        { shape: 'square', fill: '#e9d5ff', features: [{ kind: 'v_line', color: D }, { kind: 'center_dot', color: Y }] },
        { shape: 'square', fill: '#e9d5ff', features: [{ kind: 'cross', color: D }, { kind: 'inner_ring', color: Y }] },
        { shape: 'hexagon', fill: '#e9d5ff', features: [{ kind: 'cross', color: D }, { kind: 'center_dot', color: Y }] },
      ],
      prompt: 'Her satırda 1. ve 2. kutu birleşip 3. kutuyu veriyor. Eksik şekil hangisidir?',
      explanation: 'Lila karedeki siyah artı çizgisinin tam merkezine sarı nokta eklenmelidir.',
    },
    {
      id: 'ws-comb-z-4',
      diff: 'zor',
      rows: [
        {
          base: { shape: 'triangle', fill: '#bae6fd', features: [{ kind: 'h_line', color: D }] },
          overlay: { features: [{ kind: 'center_dot', color: R }] },
          result: { shape: 'triangle', fill: '#bae6fd', features: [{ kind: 'h_line', color: D }, { kind: 'center_dot', color: R }] },
        },
        {
          base: { shape: 'square', fill: '#fed7aa', features: [{ kind: 'diag_line', color: B }] },
          overlay: { features: [{ kind: 'inner_ring', color: D }] },
          result: { shape: 'square', fill: '#fed7aa', features: [{ kind: 'diag_line', color: B }, { kind: 'inner_ring', color: D }] },
        },
        {
          base: { shape: 'diamond', fill: '#fef08a', features: [{ kind: 'h_line', color: G }] },
          overlay: { features: [{ kind: 'v_line', color: R }] },
          result: { shape: 'diamond', fill: '#fef08a', features: [{ kind: 'h_line', color: G }, { kind: 'v_line', color: R }] },
        },
      ],
      wrongs: [
        { shape: 'diamond', fill: '#fef08a', features: [{ kind: 'h_line', color: R }, { kind: 'v_line', color: G }] },
        { shape: 'diamond', fill: '#fef08a', features: [{ kind: 'diag_line', color: G }, { kind: 'v_line', color: R }] },
        { shape: 'square', fill: '#fef08a', features: [{ kind: 'h_line', color: G }, { kind: 'v_line', color: R }] },
      ],
      prompt: 'Her satırda 1. ve 2. kutunun birleşimi 3. kutuyu oluşturur. Renk ve çizgi yönüne dikkat ederek eksikleri tamamla!',
      explanation: 'Sarı elmasın içinde yeşil yatay çizgi ve kırmızı dikey çizgi birlikte bulunmalıdır.',
    },
    // --- 4 ÇOK ZOR (Hem şekil-detay birleşimi hem de 2. kutunun renginin/özelliğinin birleşik aktarımı!) ---
    {
      id: 'ws-comb-cz-1',
      diff: 'cok_zor',
      rows: [
        {
          base: { shape: 'circle', fill: W, features: [{ kind: 'v_line', color: D }] },
          overlay: { shape: 'circle', fill: '#bbf7d0', features: [{ kind: 'center_dot', color: R }] },
          result: { shape: 'circle', fill: '#bbf7d0', features: [{ kind: 'v_line', color: D }, { kind: 'center_dot', color: R }] },
        },
        {
          base: { shape: 'square', fill: W, features: [{ kind: 'h_line', color: B }] },
          overlay: { shape: 'square', fill: '#fef08a', features: [{ kind: 'inner_ring', color: D }] },
          result: { shape: 'square', fill: '#fef08a', features: [{ kind: 'h_line', color: B }, { kind: 'inner_ring', color: D }] },
        },
        {
          base: { shape: 'hexagon', fill: W, features: [{ kind: 'diag_line', color: P }] },
          overlay: { shape: 'hexagon', fill: '#bae6fd', features: [{ kind: 'two_dots', color: R }] },
          result: { shape: 'hexagon', fill: '#bae6fd', features: [{ kind: 'diag_line', color: P }, { kind: 'two_dots', color: R }] },
        },
      ],
      wrongs: [
        { shape: 'hexagon', fill: W, features: [{ kind: 'diag_line', color: P }, { kind: 'two_dots', color: R }] },
        { shape: 'hexagon', fill: '#bae6fd', features: [{ kind: 'diag_line', color: P }, { kind: 'center_dot', color: R }] },
        { shape: 'hexagon', fill: '#bae6fd', features: [{ kind: 'v_line', color: P }, { kind: 'two_dots', color: R }] },
      ],
      prompt: 'Her satırda 1. kutunun çizgisi ile 2. kutunun dolgu rengi ve noktaları birleşip 3. kutuyu oluşturuyor. Eksik şekil hangisidir?',
      explanation: '3. satırda mavi dolgulu altıgenin içinde hem mor eğik çizgi hem iki kırmızı nokta birlikte yer almalıdır.',
    },
    {
      id: 'ws-comb-cz-2',
      diff: 'cok_zor',
      rows: [
        {
          base: { shape: 'diamond', fill: '#fecdd3', features: [{ kind: 'v_line', color: D }] },
          overlay: { shape: 'diamond', fill: W, features: [{ kind: 'h_line', color: B }] },
          result: { shape: 'diamond', fill: '#fecdd3', features: [{ kind: 'v_line', color: D }, { kind: 'h_line', color: B }] },
        },
        {
          base: { shape: 'triangle', fill: '#fed7aa', features: [{ kind: 'inner_ring', color: R }] },
          overlay: { shape: 'triangle', fill: W, features: [{ kind: 'center_dot', color: D }] },
          result: { shape: 'triangle', fill: '#fed7aa', features: [{ kind: 'inner_ring', color: R }, { kind: 'center_dot', color: D }] },
        },
        {
          base: { shape: 'square', fill: '#bbf7d0', features: [{ kind: 'diag_line', color: R }] },
          overlay: { shape: 'square', fill: W, features: [{ kind: 'inner_ring', color: B }] },
          result: { shape: 'square', fill: '#bbf7d0', features: [{ kind: 'diag_line', color: R }, { kind: 'inner_ring', color: B }] },
        },
      ],
      wrongs: [
        { shape: 'square', fill: W, features: [{ kind: 'diag_line', color: R }, { kind: 'inner_ring', color: B }] },
        { shape: 'square', fill: '#bbf7d0', features: [{ kind: 'diag_line', color: B }, { kind: 'inner_ring', color: R }] },
        { shape: 'square', fill: '#bbf7d0', features: [{ kind: 'v_line', color: R }, { kind: 'inner_ring', color: B }] },
      ],
      prompt: '1. kutunun rengi ve çizgisi ile 2. kutudaki işaret üst üste biniyor. 3. satırda (?) yerine hangisi gelir?',
      explanation: 'Yeşil karede kırmızı eğik çizgi ve mavi iç halka renkleri karışmadan birlikte görünür.',
    },
    {
      id: 'ws-comb-cz-3',
      diff: 'cok_zor',
      rows: [
        {
          base: { shape: 'circle', fill: '#fef08a', features: [{ kind: 'v_line', color: D }, { kind: 'h_line', color: D }] },
          overlay: { features: [{ kind: 'v_line', color: D }] },
          result: { shape: 'circle', fill: '#fef08a', features: [{ kind: 'h_line', color: D }] },
        },
        {
          base: { shape: 'square', fill: '#bae6fd', features: [{ kind: 'inner_ring', color: R }, { kind: 'center_dot', color: B }] },
          overlay: { features: [{ kind: 'inner_ring', color: R }] },
          result: { shape: 'square', fill: '#bae6fd', features: [{ kind: 'center_dot', color: B }] },
        },
        {
          base: { shape: 'triangle', fill: '#e9d5ff', features: [{ kind: 'v_line', color: G }, { kind: 'two_dots', color: R }] },
          overlay: { features: [{ kind: 'v_line', color: G }] },
          result: { shape: 'triangle', fill: '#e9d5ff', features: [{ kind: 'two_dots', color: R }] },
        },
      ],
      wrongs: [
        { shape: 'triangle', fill: '#e9d5ff', features: [{ kind: 'v_line', color: G }] },
        { shape: 'triangle', fill: '#e9d5ff', features: [{ kind: 'v_line', color: G }, { kind: 'two_dots', color: R }] },
        { shape: 'triangle', fill: '#e9d5ff', features: [{ kind: 'center_dot', color: R }] },
      ],
      prompt: 'Dikkat! Bu matriste 2. kutudaki işaret, 1. kutudan ÇIKARILARAK 3. kutu elde ediliyor. Eksik şekil hangisidir?',
      explanation: 'Lila üçgenden yeşil dikey çizgi çıkarılınca geriye yalnızca iki kırmızı noktalı lila üçgen kalır.',
    },
    {
      id: 'ws-comb-cz-4',
      diff: 'cok_zor',
      rows: [
        {
          base: { shape: 'hexagon', fill: '#fed7aa', features: [{ kind: 'h_line', color: D }, { kind: 'center_dot', color: B }] },
          overlay: { features: [{ kind: 'center_dot', color: B }] },
          result: { shape: 'hexagon', fill: '#fed7aa', features: [{ kind: 'h_line', color: D }] },
        },
        {
          base: { shape: 'circle', fill: '#bbf7d0', features: [{ kind: 'diag_line', color: R }, { kind: 'inner_ring', color: D }] },
          overlay: { features: [{ kind: 'diag_line', color: R }] },
          result: { shape: 'circle', fill: '#bbf7d0', features: [{ kind: 'inner_ring', color: D }] },
        },
        {
          base: { shape: 'diamond', fill: '#fecdd3', features: [{ kind: 'cross', color: B }, { kind: 'inner_ring', color: D }] },
          overlay: { features: [{ kind: 'inner_ring', color: D }] },
          result: { shape: 'diamond', fill: '#fecdd3', features: [{ kind: 'cross', color: B }] },
        },
      ],
      wrongs: [
        { shape: 'diamond', fill: '#fecdd3', features: [{ kind: 'inner_ring', color: D }] },
        { shape: 'diamond', fill: '#fecdd3', features: [{ kind: 'cross', color: B }, { kind: 'inner_ring', color: D }] },
        { shape: 'diamond', fill: '#fecdd3', features: [{ kind: 'v_line', color: B }] },
      ],
      prompt: 'Bu 3×3 matriste 2. sütundaki parça, 1. sütundan silinince 3. sütun oluşuyor. (?) yerine hangisi gelmelidir?',
      explanation: 'Pembe elmastan siyah iç halka çıkarılınca sadece mavi artı çizgili pembe elmas kalır.',
    },
  ];

  for (const s of specs) {
    const cells: (ShapeCombineCellSpec | null)[] = [
      s.rows[0].base, s.rows[0].overlay, s.rows[0].result,
      s.rows[1].base, s.rows[1].overlay, s.rows[1].result,
      s.rows[2].base, s.rows[2].overlay, null,
    ];
    const ans = s.rows[2].result;
    // Uniqueness sanity
    const seen = new Set<string>([combineCellSig(ans)]);
    const validWrongs = s.wrongs.filter((w) => {
      const k = combineCellSig(w);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    out.push({
      id: s.id,
      difficulty: s.diff,
      prompt: s.prompt,
      hint: '1. ve 2. satırda 3. kutunun nasıl oluştuğunu incele; çizgi, halka ve nokta detaylarını tek tek karşılaştır!',
      explanation: s.explanation,
      visualType: 'matrix_shape_combine',
      visualData: { cells },
      options: [
        { id: 'a', visual: { cell: ans }, isCorrect: true },
        { id: 'b', visual: { cell: validWrongs[0] }, isCorrect: false },
        { id: 'c', visual: { cell: validWrongs[1] }, isCorrect: false },
        { id: 'd', visual: { cell: validWrongs[2] }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 3. 3×3 MATRİSTE ŞEKİL + RENK + İÇ NOKTA SAYISI (matrix_shape_dots — Görsel #17)
// ============================================================================
export function generateMatrixShapeDotsQuestions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const COLOR_TR: Record<string, string> = {
    '#ef4444': 'Kırmızı',
    '#2563eb': 'Mavi',
    '#facc15': 'Sarı',
    '#16a34a': 'Yeşil',
    '#9333ea': 'Mor',
    '#f97316': 'Turuncu',
  };
  const SHAPE_TR: Record<CombineShapeKind, string> = {
    circle: 'Daire',
    square: 'Kare',
    triangle: 'Üçgen',
    diamond: 'Elmas',
    hexagon: 'Altıgen',
  };

  const shapeSets: [CombineShapeKind, CombineShapeKind, CombineShapeKind][] = [
    ['circle', 'square', 'triangle'],
    ['square', 'triangle', 'diamond'],
    ['circle', 'hexagon', 'triangle'],
    ['diamond', 'circle', 'square'],
  ];
  const colorSets: [string, string, string][] = [
    [Q_COLORS.red, Q_COLORS.blue, Q_COLORS.yellow],
    [Q_COLORS.green, Q_COLORS.purple, Q_COLORS.orange],
    [Q_COLORS.blue, Q_COLORS.green, Q_COLORS.red],
    [Q_COLORS.yellow, Q_COLORS.purple, Q_COLORS.blue],
  ];

  // 4 Kolay (Sütun bazlı sabit şekil + Latin kare renk + Latin kare 1-2-3 nokta — Görsel #17 birebir!)
  // 4 Zor   (Latin kare şekil + Latin kare renk + Latin kare 1-2-3 nokta — hepsi kayıyor!)
  // 4 Çok Zor (Latin kare şekil + ters kayan Latin kare renk + 1-4 arası nokta artış kuralı!)
  for (let i = 0; i < 12; i++) {
    const diff: 'kolay' | 'zor' | 'cok_zor' = i < 4 ? 'kolay' : i < 8 ? 'zor' : 'cok_zor';
    const shapes = shapeSets[i % shapeSets.length];
    const colors = colorSets[i % colorSets.length];
    const dotSets: (1 | 2 | 3 | 4)[] = diff === 'cok_zor' ? [2, 3, 4] : [1, 2, 3];

    const cells: (ShapeDotsCellSpec | null)[] = [];
    let answer: ShapeDotsCellSpec = { shape: shapes[0], color: colors[0], dots: 1 };

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const shape =
          diff === 'kolay'
            ? shapes[c]
            : diff === 'zor'
            ? shapes[(r + c) % 3]
            : shapes[(r * 2 + c) % 3];
        const color =
          diff === 'kolay'
            ? colors[(c - r + 3) % 3]
            : diff === 'zor'
            ? colors[(r * 2 + c) % 3]
            : colors[(c + r) % 3];
        const dots =
          diff === 'cok_zor'
            ? ((((r + c) % 4) + 1) as 1 | 2 | 3 | 4)
            : dotSets[(r + c) % 3];

        const cell: ShapeDotsCellSpec = { shape, color, dots };
        if (r === 2 && c === 2) {
          cells.push(null);
          answer = cell;
        } else {
          cells.push(cell);
        }
      }
    }

    const otherDots = ([1, 2, 3, 4] as (1 | 2 | 3 | 4)[]).filter((d) => d !== answer.dots);
    const otherColor = colors[(colors.indexOf(answer.color) + 1) % 3];
    const otherShape = shapes[(shapes.indexOf(answer.shape) + 1) % 3];

    const wrongs: ShapeDotsCellSpec[] = [
      { ...answer, dots: otherDots[0] },
      { ...answer, color: otherColor },
      { ...answer, shape: otherShape },
    ];

    out.push({
      id: `ws-sdots-${diff}-${i + 1}`,
      difficulty: diff,
      prompt:
        diff === 'cok_zor'
          ? '3×3 matriste şekil, renk ve iç nokta sayısı (1-4) farklı kurallarla değişiyor. (?) yerine hangisi gelir?'
          : 'Aşağıdaki 3×3 matriste şekiller, renkler ve içlerindeki nokta sayıları belirli bir kurala göre dizilmiştir. Eksik şekil hangisidir?',
      hint: 'Her satır ve sütunda hangi şeklin, hangi rengin ve kaç noktanın eksik kaldığını ayrı ayrı kontrol et!',
      explanation: `Eksik hücre ${COLOR_TR[answer.color]} ${SHAPE_TR[answer.shape]} ve içinde ${answer.dots} nokta olmalıdır.`,
      visualType: 'matrix_shape_dots',
      visualData: { cells },
      options: [
        { id: 'a', visual: { cell: answer }, isCorrect: true },
        { id: 'b', visual: { cell: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { cell: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { cell: wrongs[2] }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 4. 3×3 MATRİSTE KÖŞE GEZEN NOKTA(LAR) (matrix_corner_dot — Görsel #12)
// ============================================================================
export function generateMatrixCornerDotQuestions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const CORNER_TR = ['sol üst', 'sağ üst', 'sağ alt', 'sol alt'];

  // 4 Kolay (Tek siyah nokta saat yönünde adım adım)
  // 4 Zor   (Tek nokta saat yönü tersine / +2 satır kayması veya 2 zıt köşeli nokta)
  // 4 Çok Zor (İki farklı renkli nokta zıt yönlerde eşzamanlı hareket ediyor!)
  const configs: {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    s1: number;
    rStep1: number;
    cStep1: number;
    c1: string;
    dual?: { s2: number; rStep2: number; cStep2: number; c2: string };
    ruleDesc: string;
  }[] = [
    // KOLAY
    { id: 'ws-cdot-k-1', diff: 'kolay', s1: 0, rStep1: 1, cStep1: 1, c1: Q_COLORS.dark, ruleDesc: 'Siyah nokta her adımda saat yönünde 1 köşe ilerler' },
    { id: 'ws-cdot-k-2', diff: 'kolay', s1: 1, rStep1: 1, cStep1: 1, c1: Q_COLORS.blue, ruleDesc: 'Mavi nokta her satır ve sütunda saat yönünde 1 köşe ilerler' },
    { id: 'ws-cdot-k-3', diff: 'kolay', s1: 2, rStep1: 1, cStep1: 1, c1: Q_COLORS.red, ruleDesc: 'Kırmızı nokta saat yönünde 1 köşe kayar' },
    { id: 'ws-cdot-k-4', diff: 'kolay', s1: 3, rStep1: 1, cStep1: 1, c1: Q_COLORS.dark, ruleDesc: 'Siyah nokta saat yönünde köşeleri sırayla gezer' },
    // ZOR
    { id: 'ws-cdot-z-1', diff: 'zor', s1: 1, rStep1: 3, cStep1: 3, c1: Q_COLORS.dark, ruleDesc: 'Siyah nokta saat yönünün TERSİNE 1 köşe ilerler' },
    { id: 'ws-cdot-z-2', diff: 'zor', s1: 0, rStep1: 2, cStep1: 1, c1: Q_COLORS.purple, ruleDesc: 'Mor nokta sağa +1 köşe, aşağı ise çapraz (+2 köşe) atlar' },
    { id: 'ws-cdot-z-3', diff: 'zor', s1: 0, rStep1: 1, cStep1: 2, c1: Q_COLORS.green, ruleDesc: 'Yeşil nokta sağa giderken çapraz (+2), aşağı inerken saat yönünde +1 ilerler' },
    { id: 'ws-cdot-z-4', diff: 'zor', s1: 2, rStep1: 2, cStep1: 3, c1: Q_COLORS.dark, ruleDesc: 'Siyah nokta sağa saat yönü tersine, aşağı çapraz köşeye geçer' },
    // ÇOK ZOR (2 renkli nokta eşzamanlı ve farklı yönlerde — matematiksel olarak 9 hücrede 0 çakışma garantili!)
    {
      id: 'ws-cdot-cz-1',
      diff: 'cok_zor',
      s1: 0, rStep1: 1, cStep1: 1, c1: Q_COLORS.blue,
      dual: { s2: 1, rStep2: 3, cStep2: 3, c2: Q_COLORS.red },
      ruleDesc: 'Mavi nokta her adımda saat yönünde (+1), kırmızı nokta ise saat yönü tersine (-1) ilerler',
    },
    {
      id: 'ws-cdot-cz-2',
      diff: 'cok_zor',
      s1: 0, rStep1: 1, cStep1: 1, c1: Q_COLORS.dark,
      dual: { s2: 3, rStep2: 1, cStep2: 3, c2: Q_COLORS.red },
      ruleDesc: 'Siyah nokta sağa ve aşağı saat yönünde (+1), kırmızı nokta sağa ters yönde (-1) ve aşağı saat yönünde (+1) ilerler',
    },
    {
      id: 'ws-cdot-cz-3',
      diff: 'cok_zor',
      s1: 0, rStep1: 3, cStep1: 1, c1: Q_COLORS.blue,
      dual: { s2: 1, rStep2: 1, cStep2: 3, c2: Q_COLORS.orange },
      ruleDesc: 'Mavi nokta sağa +1 ve aşağı -1, turuncu nokta ise tam tersi (sağa -1 ve aşağı +1) ilerler',
    },
    {
      id: 'ws-cdot-cz-4',
      diff: 'cok_zor',
      s1: 3, rStep1: 1, cStep1: 2, c1: Q_COLORS.green,
      dual: { s2: 0, rStep2: 3, cStep2: 2, c2: Q_COLORS.purple },
      ruleDesc: 'Her iki nokta da sağa giderken çapraz (+2) atlar; aşağı inerken yeşil saat yönünde (+1), mor saat yönü tersine (-1) kayar',
    },
  ];

  const cSig = (x: CornerDotCellSpec) =>
    `${x.dot1}:${x.dot1Color ?? ''}|${x.dot2 ?? ''}:${x.dot2Color ?? ''}`;

  for (const cfg of configs) {
    const cells: (CornerDotCellSpec | null)[] = [];
    let answer: CornerDotCellSpec = { dot1: 0, dot1Color: cfg.c1 };

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const p1 = ((cfg.s1 + r * cfg.rStep1 + c * cfg.cStep1) % 4) as 0 | 1 | 2 | 3;
        const cell: CornerDotCellSpec = { dot1: p1, dot1Color: cfg.c1 };
        if (cfg.dual) {
          const p2 = ((cfg.dual.s2 + r * cfg.dual.rStep2 + c * cfg.dual.cStep2) % 4) as 0 | 1 | 2 | 3;
          cell.dot2 = p2;
          cell.dot2Color = cfg.dual.c2;
        }
        if (r === 2 && c === 2) {
          cells.push(null);
          answer = cell;
        } else {
          cells.push(cell);
        }
      }
    }

    const candidates: CornerDotCellSpec[] = cfg.dual
      ? [
          { dot1: ((answer.dot1 + 1) % 4) as 0 | 1 | 2 | 3, dot1Color: cfg.c1, dot2: answer.dot2, dot2Color: cfg.dual.c2 },
          { dot1: answer.dot1, dot1Color: cfg.c1, dot2: (((answer.dot2 ?? 0) + 1) % 4) as 0 | 1 | 2 | 3, dot2Color: cfg.dual.c2 },
          { dot1: answer.dot2!, dot1Color: cfg.c1, dot2: answer.dot1, dot2Color: cfg.dual.c2 },
          { dot1: ((answer.dot1 + 2) % 4) as 0 | 1 | 2 | 3, dot1Color: cfg.c1, dot2: (((answer.dot2 ?? 0) + 2) % 4) as 0 | 1 | 2 | 3, dot2Color: cfg.dual.c2 },
          { dot1: ((answer.dot1 + 3) % 4) as 0 | 1 | 2 | 3, dot1Color: cfg.c1, dot2: answer.dot2, dot2Color: cfg.dual.c2 },
          { dot1: answer.dot1, dot1Color: cfg.c1, dot2: (((answer.dot2 ?? 0) + 3) % 4) as 0 | 1 | 2 | 3, dot2Color: cfg.dual.c2 },
        ]
      : [
          { dot1: ((answer.dot1 + 1) % 4) as 0 | 1 | 2 | 3, dot1Color: cfg.c1 },
          { dot1: ((answer.dot1 + 2) % 4) as 0 | 1 | 2 | 3, dot1Color: cfg.c1 },
          { dot1: ((answer.dot1 + 3) % 4) as 0 | 1 | 2 | 3, dot1Color: cfg.c1 },
          { dot1: 4, dot1Color: cfg.c1 },
        ];

    const seen = new Set<string>([cSig(answer)]);
    const wrongs: CornerDotCellSpec[] = [];
    for (const cand of candidates) {
      if (cand.dot2 !== undefined && cand.dot1 === cand.dot2) continue;
      const k = cSig(cand);
      if (!seen.has(k)) {
        seen.add(k);
        wrongs.push(cand);
      }
      if (wrongs.length === 3) break;
    }

    out.push({
      id: cfg.id,
      difficulty: cfg.diff,
      prompt: cfg.dual
        ? 'Bu 3×3 matriste iki renkli nokta farklı yönlerde köşeleri geziyor. (?) kutusunda noktalar hangi köşelerde olur?'
        : '3×3 kare matriste nokta belirli bir kurala göre köşeler boyunca ilerliyor. Eksik kutu hangisidir?',
      hint: 'Noktanın hem soldan sağa hem yukarıdan aşağıya hangi köşeye sıçradığını adım adım say!',
      explanation: `${cfg.ruleDesc}; buna göre son kutuda 1. nokta ${CORNER_TR[answer.dot1]} köşede${
        answer.dot2 !== undefined ? `, 2. nokta ise ${CORNER_TR[answer.dot2]} köşede` : ''
      } yer alır.`,
      visualType: 'matrix_corner_dot',
      visualData: { cells },
      options: [
        { id: 'a', visual: { cell: answer }, isCorrect: true },
        { id: 'b', visual: { cell: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { cell: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { cell: wrongs[2] }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 5. İKİ RENKLİ ÇİFT KURALLI DOMİNO ÖRÜNTÜSÜ (domino_sequence — Görsel #13)
// ============================================================================
export function generateDominoSequenceQuestions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  interface DominoSeqSpec {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    tiles: DualDominoSpec[]; // 4 görünen domino
    answer: DualDominoSpec;  // 5. eksik domino
    prompt: string;
    explanation: string;
  }

  const specs: DominoSeqSpec[] = [
    // --- 4 KOLAY (Üst +1, Alt -1 veya sabit fark — Görsel #13 birebir!) ---
    {
      id: 'ws-dseq-k-1',
      diff: 'kolay',
      tiles: [{ top: 1, bottom: 5 }, { top: 2, bottom: 4 }, { top: 3, bottom: 3 }, { top: 4, bottom: 2 }],
      answer: { top: 5, bottom: 1 },
      prompt: 'Domino örüntüsünde üstteki mavi noktalar her adımda 1 artıyor, alttaki kırmızı noktalar 1 azalıyor. Eksik domino hangisidir?',
      explanation: 'Üst bölme 1→2→3→4→5, alt bölme 5→4→3→2→1 olur. Doğru domino 5 mavi / 1 kırmızıdır.',
    },
    {
      id: 'ws-dseq-k-2',
      diff: 'kolay',
      tiles: [{ top: 2, bottom: 6 }, { top: 3, bottom: 5 }, { top: 4, bottom: 4 }, { top: 5, bottom: 3 }],
      answer: { top: 6, bottom: 2 },
      prompt: 'Üstteki mavi ve alttaki kırmızı noktaların artış-azalış kuralını bularak 5. dominoyu tamamla!',
      explanation: 'Mavi noktalar +1 (2,3,4,5,6), kırmızı noktalar -1 (6,5,4,3,2) değişir → 6 / 2.',
    },
    {
      id: 'ws-dseq-k-3',
      diff: 'kolay',
      tiles: [{ top: 6, bottom: 1 }, { top: 5, bottom: 2 }, { top: 4, bottom: 3 }, { top: 3, bottom: 4 }],
      answer: { top: 2, bottom: 5 },
      prompt: 'Bu domino dizisinde üst ve alt bölmeler ters yönde değişiyor. Sıradaki domino hangisidir?',
      explanation: 'Mavi noktalar 1 azalır (6→5→4→3→2), kırmızı noktalar 1 artar (1→2→3→4→5) → 2 / 5.',
    },
    {
      id: 'ws-dseq-k-4',
      diff: 'kolay',
      tiles: [{ top: 0, bottom: 4 }, { top: 1, bottom: 3 }, { top: 2, bottom: 2 }, { top: 3, bottom: 1 }],
      answer: { top: 4, bottom: 0 },
      prompt: 'Domino taşlarındaki mavi ve kırmızı nokta örüntüsüne göre (?) yerine hangi domino gelmelidir?',
      explanation: 'Mavi noktalar 0→1→2→3→4 (+1), kırmızı noktalar 4→3→2→1→0 (-1) olur → 4 / 0.',
    },
    // --- 4 ZOR (Farklı adım boyları ve dönüşümlü kurallar) ---
    {
      id: 'ws-dseq-z-1',
      diff: 'zor',
      tiles: [{ top: 0, bottom: 6 }, { top: 1, bottom: 5 }, { top: 3, bottom: 4 }, { top: 4, bottom: 3 }],
      answer: { top: 6, bottom: 2 },
      prompt: 'Üst bölmede +1, +2 dönüşümlü artışı; alt bölmede -1 azalışı izleniyor. Eksik domino hangisidir?',
      explanation: 'Üst bölme 0(+1)→1(+2)→3(+1)→4(+2)→6; alt bölme 6→5→4→3→2 olur → 6 / 2.',
    },
    {
      id: 'ws-dseq-z-2',
      diff: 'zor',
      tiles: [{ top: 1, bottom: 2 }, { top: 3, bottom: 3 }, { top: 2, bottom: 4 }, { top: 4, bottom: 5 }],
      answer: { top: 3, bottom: 6 },
      prompt: 'Üst ve alt bölmeler iki farklı kurala göre ilerliyor! Sıradaki eksik domino hangisidir?',
      explanation: 'Üstteki mavi noktalar +2, -1, +2, -1 (1→3→2→4→3), alttaki kırmızı noktalar +1 (2→3→4→5→6) ilerler → 3 / 6.',
    },
    {
      id: 'ws-dseq-z-3',
      diff: 'zor',
      tiles: [{ top: 6, bottom: 1 }, { top: 4, bottom: 3 }, { top: 5, bottom: 2 }, { top: 3, bottom: 4 }],
      answer: { top: 4, bottom: 3 },
      prompt: 'Domino dizisinde her bölmede zikzak (+ ve -) kuralı uygulanıyor. 5. domino hangisi olur?',
      explanation: 'Üst bölme -2, +1, -2, +1 (6→4→5→3→4), alt bölme +2, -1, +2, -1 (1→3→2→4→3) olur → 4 / 3.',
    },
    {
      id: 'ws-dseq-z-4',
      diff: 'zor',
      tiles: [{ top: 0, bottom: 6 }, { top: 2, bottom: 5 }, { top: 1, bottom: 4 }, { top: 3, bottom: 3 }],
      answer: { top: 2, bottom: 2 },
      prompt: 'Mavi ve kırmızı nokta örüntülerini ayrı ayrı çözerek 5. dominoyu bul!',
      explanation: 'Üst bölme +2, -1, +2, -1 (0→2→1→3→2), alt bölme -1 (6→5→4→3→2) olur → 2 / 2.',
    },
    // --- 4 ÇOK ZOR (Çift kurallı: Fibonacci / çapraz aktarım / +1,+2 artan farklar!) ---
    {
      id: 'ws-dseq-cz-1',
      diff: 'cok_zor',
      tiles: [{ top: 1, bottom: 6 }, { top: 1, bottom: 5 }, { top: 2, bottom: 4 }, { top: 3, bottom: 3 }],
      answer: { top: 5, bottom: 2 },
      prompt: 'Çok dikkat! Üst bölme önceki iki taşın toplamı (Fibonacci), alt bölme ise düzenli azalıyor. 5. domino hangisidir?',
      explanation: 'Üst bölme 1, 1, 2, 3 → 2+3=5; alt bölme 6, 5, 4, 3 → 2 olur → 5 / 2.',
    },
    {
      id: 'ws-dseq-cz-2',
      diff: 'cok_zor',
      tiles: [{ top: 0, bottom: 6 }, { top: 1, bottom: 4 }, { top: 3, bottom: 5 }, { top: 4, bottom: 3 }],
      answer: { top: 6, bottom: 4 },
      prompt: 'Hem üst hem alt bölmede iki aşamalı gizli örüntü var! Eksik 5. dominoyu bul!',
      explanation: 'Üst bölme +1, +2, +1, +2 (0→1→3→4→6); alt bölme -2, +1, -2, +1 (6→4→5→3→4) olur → 6 / 4.',
    },
    {
      id: 'ws-dseq-cz-3',
      diff: 'cok_zor',
      tiles: [{ top: 2, bottom: 1 }, { top: 1, bottom: 3 }, { top: 3, bottom: 2 }, { top: 2, bottom: 4 }],
      answer: { top: 4, bottom: 3 },
      prompt: 'Bu zor domino dizisinde önceki taşın alt sayısı bir sonraki taşın üstüne geçerken, alt bölme de kendi kuralıyla (+2, -1) değişiyor. Sıradaki taş hangisi?',
      explanation: 'Her adımda önceki alt sayı yeni üste gelir (1→3→2→4); alt sayı ise 1, 3, 2, 4, 3 (+2, -1) ilerler → 4 / 3.',
    },
    {
      id: 'ws-dseq-cz-4',
      diff: 'cok_zor',
      tiles: [{ top: 1, bottom: 6 }, { top: 3, bottom: 3 }, { top: 2, bottom: 5 }, { top: 4, bottom: 2 }],
      answer: { top: 3, bottom: 4 },
      prompt: 'Üst ve alt bölmeler zıt zikzak kurallarıyla ilerliyor. 5. domino taşı hangisidir?',
      explanation: 'Üst bölme +2, -1, +2, -1 (1→3→2→4→3); alt bölme -3, +2, -3, +2 (6→3→5→2→4) olur → 3 / 4.',
    },
  ];

  for (const s of specs) {
    const { top: at, bottom: ab } = s.answer;
    const clamp = (n: number) => Math.max(0, Math.min(6, n));
    const candidates: DualDominoSpec[] = [
      { top: at, bottom: clamp(ab === 6 ? ab - 1 : ab + 1) },
      { top: clamp(at === 0 ? at + 1 : at - 1), bottom: ab },
      { top: ab, bottom: at },
      { top: clamp(at === 6 ? at - 1 : at + 1), bottom: clamp(ab === 0 ? ab + 1 : ab - 1) },
      { top: clamp(at - 1), bottom: clamp(ab + 1) },
      { top: clamp(at + 1), bottom: ab },
    ];
    const seen = new Set<string>([`${at}|${ab}`]);
    const wrongs: DualDominoSpec[] = [];
    for (const c of candidates) {
      const k = `${c.top}|${c.bottom}`;
      if (!seen.has(k)) {
        seen.add(k);
        wrongs.push(c);
      }
      if (wrongs.length === 3) break;
    }

    out.push({
      id: s.id,
      difficulty: s.diff,
      prompt: s.prompt,
      hint: 'Üstteki mavi noktaların kuralını ve alttaki kırmızı noktaların kuralını ayrı ayrı bulup birleştir!',
      explanation: s.explanation,
      visualType: 'domino_sequence',
      visualData: { tiles: s.tiles },
      options: [
        { id: 'a', visual: { tile: s.answer }, isCorrect: true },
        { id: 'b', visual: { tile: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { tile: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { tile: wrongs[2] }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 6. 3×3 MATRİSTE KÖŞE OKU + BÜYÜYEN/KÜÇÜLEN & RENK DEĞİŞTİREN ŞEKİL (Görsel #19)
// ============================================================================
export function generateMatrixArrowGrowQuestions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];
  const rnd = mulberry32(88919);

  const SHAPE_SETS: [CombineShapeKind, CombineShapeKind, CombineShapeKind][] = [
    ['circle', 'square', 'triangle'],
    ['square', 'triangle', 'diamond'],
    ['circle', 'hexagon', 'diamond'],
    ['triangle', 'circle', 'hexagon'],
  ];
  const COLOR_SETS: [string, string, string][] = [
    [Q_COLORS.red, Q_COLORS.yellow, Q_COLORS.blue],
    [Q_COLORS.green, Q_COLORS.orange, Q_COLORS.purple],
    [Q_COLORS.blue, Q_COLORS.red, Q_COLORS.green],
    [Q_COLORS.purple, Q_COLORS.yellow, Q_COLORS.cyan],
  ];
  const SIZES_GROW: ('sm' | 'md' | 'lg')[] = ['sm', 'md', 'lg'];
  const SIZES_SHRINK: ('sm' | 'md' | 'lg')[] = ['lg', 'md', 'sm'];
  const CORNER_TR = ['sol üst', 'sağ üst', 'sağ alt', 'sol alt'];
  const SIZE_TR = { sm: 'küçük', md: 'orta', lg: 'büyük' };

  for (let i = 0; i < 12; i++) {
    const diff: 'kolay' | 'zor' | 'cok_zor' = i < 4 ? 'kolay' : i < 8 ? 'zor' : 'cok_zor';
    const shapes = SHAPE_SETS[i % SHAPE_SETS.length];
    const colors = COLOR_SETS[i % COLOR_SETS.length];
    const startCorner = i % 4;
    const arrowDir = diff === 'cok_zor' ? 3 : 1; // Kolay/Zor: saat yönü (+1), Çok Zor: saat yönü tersi (-1)
    const shrink = diff === 'cok_zor' && i % 2 === 1;
    const sizeArr = shrink ? SIZES_SHRINK : SIZES_GROW;
    const latinShape = diff === 'cok_zor';

    const cells: (ArrowGrowCellSpec | null)[] = [];
    let answer: ArrowGrowCellSpec = { shape: shapes[0], color: colors[0], size: 'lg', arrowCorner: 0 };

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const shape = latinShape ? shapes[(r + c) % 3] : shapes[r];
        const color = diff === 'kolay' ? colors[c] : colors[(r + c) % 3];
        const size = sizeArr[c];
        const arrowCorner = ((startCorner + (r + c) * arrowDir) % 4) as 0 | 1 | 2 | 3;
        const cell: ArrowGrowCellSpec = { shape, color, size, arrowCorner };
        if (r === 2 && c === 2) {
          cells.push(null);
          answer = cell;
        } else {
          cells.push(cell);
        }
      }
    }

    // Güçlü çeldiriciler (Görsel #19 stili: yanlış ok köşesi, yanlış boyut, yanlış renk, yanlış şekil)
    const altCorner1 = ((answer.arrowCorner + 1) % 4) as 0 | 1 | 2 | 3;
    const altCorner2 = ((answer.arrowCorner + 3) % 4) as 0 | 1 | 2 | 3;
    const altSize: 'sm' | 'md' | 'lg' = answer.size === 'lg' ? 'sm' : answer.size === 'sm' ? 'lg' : 'sm';
    const altColor = colors[(colors.indexOf(answer.color) + 1) % 3];
    const altShape = shapes[(shapes.indexOf(answer.shape) + 1) % 3];

    const poolWrongs: ArrowGrowCellSpec[] = [
      { ...answer, arrowCorner: altCorner1 },
      { ...answer, size: altSize },
      { ...answer, color: altColor },
      { ...answer, shape: altShape },
      { ...answer, arrowCorner: altCorner2 },
    ];
    // Deterministik olarak en güçlü 3 farklı çeldirici seç
    const pickIdx = Math.floor(rnd() * 2);
    const wrongs: ArrowGrowCellSpec[] = [
      poolWrongs[0],
      poolWrongs[1],
      poolWrongs[2 + pickIdx],
    ];

    out.push({
      id: `ws-agrow-${diff}-${i + 1}`,
      difficulty: diff,
      prompt:
        diff === 'cok_zor'
          ? `3×3 matriste köşe oku saat yönünün tersine geziyor; ortadaki şekil ise soldan sağa ${shrink ? 'küçülüyor' : 'büyüyor'}, renk ve şekil değiştiriyor. Eksik kutu hangisidir?`
          : '3×3 matriste köşe oku her adımda saat yönünde köşeleri geziyor; ortadaki şekil ise soldan sağa doğru büyüyüp renk değiştiriyor. Eksik şekil hangisidir?',
      hint: 'Dört özelliği ayrı ayrı kontrol et: şeklin türü, rengi, boyutu ve okun durduğu köşe!',
      explanation: `Eksik hücrede ${SIZE_TR[answer.size]} boyutta doğru renkli şekil ve ${CORNER_TR[answer.arrowCorner]} köşede ok bulunmalıdır.`,
      visualType: 'matrix_arrow_grow',
      visualData: { cells },
      options: [
        { id: 'a', visual: { cell: answer }, isCorrect: true },
        { id: 'b', visual: { cell: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { cell: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { cell: wrongs[2] }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// ÖN TEST İÇİN 6 YENİ SORU TİPİNDEN SEÇME KARMA PAKET (12 Soru: 4K / 4Z / 4ÇZ)
// ============================================================================
export function generateWorksheetOnTestMix(): QuizVisualQuestion[] {
  const q1 = generateMatrixQuadRotQuestions();
  const q2 = generateMatrixShapeCombineQuestions();
  const q3 = generateMatrixShapeDotsQuestions();
  const q4 = generateMatrixCornerDotQuestions();
  const q5 = generateDominoSequenceQuestions();
  const q6 = generateMatrixArrowGrowQuestions();

  const pickWithId = (q: QuizVisualQuestion, suffix: string): QuizVisualQuestion => ({
    ...q,
    id: `ws-ot-${suffix}`,
  });

  return [
    // Kolay (4)
    pickWithId(q1[0], 'k-quad'),
    pickWithId(q2[0], 'k-comb'),
    pickWithId(q3[0], 'k-sdots'),
    pickWithId(q5[0], 'k-dseq'),
    // Zor (4)
    pickWithId(q1[4], 'z-quad'),
    pickWithId(q3[4], 'z-sdots'),
    pickWithId(q4[4], 'z-cdot'),
    pickWithId(q6[4], 'z-agrow'),
    // Çok Zor (4)
    pickWithId(q1[8], 'cz-quad'),
    pickWithId(q2[8], 'cz-comb'),
    pickWithId(q5[8], 'cz-dseq'),
    pickWithId(q6[8], 'cz-agrow'),
  ];
}

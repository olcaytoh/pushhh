import type {
  MemoryMatrixRound,
  QuizVisualQuestion,
  SpotOddRound,
  TargetScanRound,
} from './bilsemActivitiesData';

export type BilsemDifficulty = 'kolay' | 'zor' | 'cok_zor';
export type BilsemDifficultyMode = 'asamali' | BilsemDifficulty;

export interface BilsemDifficultyStyleMeta {
  id: BilsemDifficulty;
  label: string;
  stageLabel: string;
  shortDesc: string;
  badgeClass: string;
  activeTabClass: string;
  sectionHeaderClass: string;
  dotClass: string;
  points: number;
}

export const BILSEM_DIFFICULTY_META: Record<BilsemDifficulty, BilsemDifficultyStyleMeta> = {
  kolay: {
    id: 'kolay',
    label: 'Kolay',
    stageLabel: '1. Aşama · Kolay',
    shortDesc: 'Temel kurallar ve ısınma soruları',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    activeTabClass: 'bg-emerald-600 text-white border-emerald-700 shadow-sm',
    sectionHeaderClass: 'bg-emerald-50 border-emerald-300 text-emerald-900',
    dotClass: 'bg-emerald-500',
    points: 15,
  },
  zor: {
    id: 'zor',
    label: 'Zor',
    stageLabel: '2. Aşama · Zor',
    shortDesc: 'Çoklu ipucu, dönüş ve dikkat soruları',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    activeTabClass: 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm',
    sectionHeaderClass: 'bg-amber-50 border-amber-300 text-amber-950',
    dotClass: 'bg-amber-500',
    points: 25,
  },
  cok_zor: {
    id: 'cok_zor',
    label: 'Çok Zor',
    stageLabel: '3. Aşama · Çok Zor',
    shortDesc: 'İleri düzey BİLSEM mantık ve uzamsal sorular',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    activeTabClass: 'bg-rose-600 text-white border-rose-700 shadow-sm',
    sectionHeaderClass: 'bg-rose-50 border-rose-300 text-rose-950',
    dotClass: 'bg-rose-500',
    points: 35,
  },
};

export const BILSEM_DIFFICULTY_MODES: {
  id: BilsemDifficultyMode;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'asamali', label: 'Kolay → Çok Zor', shortLabel: 'Aşamalı' },
  { id: 'kolay', label: 'Kolay', shortLabel: 'Kolay' },
  { id: 'zor', label: 'Zor', shortLabel: 'Zor' },
  { id: 'cok_zor', label: 'Çok Zor', shortLabel: 'Çok Zor' },
];

export const getPointsForDifficulty = (difficulty?: BilsemDifficulty): number => {
  if (!difficulty) return 20;
  return BILSEM_DIFFICULTY_META[difficulty]?.points ?? 20;
};

/** 10 soruluk aşamalı oturum planı: 3 Kolay → 4 Zor → 3 Çok Zor */
export const getProgressivePlan = (
  totalCount: number
): { kolay: number; zor: number; cok_zor: number } => {
  if (totalCount <= 0) return { kolay: 0, zor: 0, cok_zor: 0 };
  if (totalCount === 10) return { kolay: 3, zor: 4, cok_zor: 3 };
  const kolay = Math.max(1, Math.floor(totalCount * 0.3));
  const cokZor = Math.max(1, Math.floor(totalCount * 0.3));
  const zor = Math.max(0, totalCount - kolay - cokZor);
  return { kolay, zor, cok_zor: cokZor };
};

// ============================================================================
// GERÇEK YAPISAL ZORLUK PUANLAYICILARI (TÜM 30 GÖRSEL TÜR + 3 ÖZEL MOD)
// ============================================================================

const COMPLEX_WIRES = new Set([
  'diamond_cross',
  'stair_step',
  'pentagon_cut',
  'hourglass',
  'sailboat_frame',
  'double_tri',
  'key_line',
  'tree_branch',
]);

const COMPLEX_SHADOW_FIGURES = new Set([
  'book_stack',
  'watering_can',
  'alarm_clock',
  'backpack_sil',
  'castle',
  'rocket',
  'octopus',
  'butterfly',
  'giraffe',
]);

export function scoreQuizQuestionDifficulty(q: QuizVisualQuestion, originalIndex: number): number {
  const vd = q.visualData ?? {};
  const idLower = q.id.toLowerCase();
  const tie = (originalIndex % 100) * 0.01;

  // Explicit generator difficulty hints in IDs
  if (idLower.includes('hard')) return 88 + tie;
  if (idLower.includes('easy')) return 18 + tie;

  switch (q.visualType) {
    case 'cubes3d': {
      const heights: number[][] = Array.isArray(vd.heights) ? vd.heights : [];
      const rows = heights.length;
      const cols = heights[0]?.length ?? 0;
      let total = 0;
      let maxH = 0;
      for (const row of heights) {
        for (const h of row) {
          total += h || 0;
          if ((h || 0) > maxH) maxH = h || 0;
        }
      }
      return total * 4 + rows * cols * 3 + maxH * 4 + tie;
    }

    case 'balance': {
      const s1L = vd.scale1?.left?.length ?? 1;
      const s1R = vd.scale1?.right?.length ?? 1;
      const s2L = vd.scale2?.left?.length ?? 1;
      const s2R = vd.scale2?.right?.length ?? 1;
      const hasCompoundPrompt = q.prompt.includes('+');
      const s1Left = new Set<string>(vd.scale1?.left ?? []);
      const s2Right: string[] = vd.scale2?.right ?? [];
      const hasChainedSubstitution = s2Right.some((x) => s1Left.has(x));
      return (
        (hasChainedSubstitution ? 28 : 10) +
        (hasCompoundPrompt ? 24 : 0) +
        (s1L + s1R + s2L + s2R) * 3 +
        tie
      );
    }

    case 'matrix3x3': {
      const cells: any[] = (Array.isArray(vd.cells) ? vd.cells : []).filter(Boolean);
      const shapes = new Set(cells.map((c) => c.shape)).size;
      const colors = new Set(cells.map((c) => c.color)).size;
      const rotations = new Set(cells.map((c) => c.rotation ?? 0)).size;
      const counts = new Set(cells.map((c) => c.count ?? 1)).size;
      const dots = new Set(cells.map((c) => Boolean(c.innerDot))).size;
      let rulesCount = 0;
      if (shapes > 1) rulesCount++;
      if (colors > 1) rulesCount++;
      if (rotations > 1) rulesCount += 1.5;
      if (counts > 1) rulesCount++;
      if (dots > 1) rulesCount += 1.2;
      return rulesCount * 20 + (rotations > 1 ? 10 : 0) + (dots > 1 ? 8 : 0) + tie;
    }

    case 'cipher': {
      const rows = Array.isArray(vd.rows) ? vd.rows.length : 2;
      const targetLen = Array.isArray(vd.target) ? vd.target.length : 3;
      return rows * 12 + targetLen * 15 + tie;
    }

    case 'color_digit_cipher': {
      const rows = Array.isArray(vd.rows) ? vd.rows.length : 3;
      const targetLen = Array.isArray(vd.targetColors) ? vd.targetColors.length : 3;
      return 30 + rows * 10 + targetLen * 12 + tie;
    }

    case 'analogy': {
      const a = vd.a ?? {};
      const b = vd.b ?? {};
      let changes = 0;
      if (a.shape !== b.shape) changes += 1.2;
      if (a.color !== b.color) changes += 1;
      if ((a.rotation ?? 0) !== (b.rotation ?? 0)) changes += 1.5;
      if ((a.count ?? 1) !== (b.count ?? 1)) changes += 1.1;
      if (Boolean(a.innerDot) !== Boolean(b.innerDot)) changes += 1.2;
      return changes * 22 + tie;
    }

    case 'shadow': {
      const angle = Math.abs(Number(vd.angle ?? 0));
      const flipX = Boolean(vd.flipX);
      const complexFig = COMPLEX_SHADOW_FIGURES.has(String(vd.figure ?? ''));
      return (
        (complexFig ? 26 : 10) +
        (flipX ? 20 : 0) +
        (angle > 0 ? 18 + Math.min(angle, 30) : 0) +
        tie
      );
    }

    case 'pattern_tile': {
      const motif = String(vd.tileSpec?.motif ?? vd.patternType ?? '');
      const hardMotifs = new Set(['chevron_l', 'step_corner', 'diamond_edge', 'petal_drop', 'star_dot']);
      const medMotifs = new Set(['arc_ring', 'double_stripe', 'ring_dot']);
      const motifScore = hardMotifs.has(motif) ? 58 : medMotifs.has(motif) ? 36 : 18;
      const hasRotation = Boolean(vd.rotated || vd.rotation || q.prompt.toLowerCase().includes('dön'));
      return motifScore + (hasRotation ? 20 : 0) + (originalIndex % 12) * 1.5 + tie;
    }

    case 'puzzle_cut': {
      const pts = String(vd.cutSpec?.boardCutPoints ?? '');
      const vertexCount = pts ? pts.trim().split(/\s+/).length : 4;
      const hasComplexPrompt = q.prompt.toLowerCase().includes('döndür') || q.prompt.toLowerCase().includes('açı');
      return vertexCount * 9 + (hasComplexPrompt ? 18 : 0) + (originalIndex % 10) * 1.8 + tie;
    }

    case 'grid_cutout': {
      const size = Number(vd.size ?? vd.gridSize ?? 4);
      const holeCells = Array.isArray(vd.missingCells) ? vd.missingCells.length : 4;
      return 32 + size * 8 + holeCells * 4 + tie;
    }

    case 'half_symmetry': {
      const cells = Array.isArray(vd.cells) ? vd.cells.length : Array.isArray(vd.leftGrid) ? vd.leftGrid.length : 4;
      const axis = vd.axis === 'horizontal' ? 14 : 6;
      return 22 + axis + cells * 2.5 + tie;
    }

    case 'embedded_shape': {
      const spec = vd.sceneSpec ?? {};
      const clutterScore =
        spec.clutterFrame === 'hex'
          ? 34
          : spec.clutterFrame === 'diag'
          ? 24
          : spec.clutterFrame === 'circle'
          ? 18
          : 10;
      const wireScore = spec.kind && COMPLEX_WIRES.has(spec.kind) ? 24 : 8;
      const countScore = spec.mode === 'count_shapes' ? (spec.countValue ?? 3) * 10 : 16;
      return clutterScore + wireScore + countScore + tie;
    }

    case 'mirror_axis': {
      const axisScore =
        vd.axis === 'diagonal' ? 42 : vd.axis === 'horizontal' ? 24 : 10;
      const mosaicCells: any[] = Array.isArray(vd.mosaicSpec?.cells)
        ? vd.mosaicSpec.cells.filter(Boolean)
        : [];
      const accentBonus = vd.mosaicSpec?.accentCorner ? 18 : 0;
      return axisScore + mosaicCells.length * 6 + accentBonus + tie;
    }

    case 'grid_mirror': {
      const size = Number(vd.size ?? 4);
      const filled = Array.isArray(vd.cells)
        ? vd.cells.filter((c: any) => c && c !== '#ffffff' && c !== null).length
        : 5;
      const axisBonus = vd.axis === 'horizontal' ? 16 : 8;
      return 24 + size * 6 + filled * 3 + axisBonus + tie;
    }

    case 'cube_net': {
      const netId = String(vd.netId ?? 'cross_basic');
      const netBonus = netId === 'cross_basic' ? 14 : 38;
      const faceCount = vd.faces ? Object.keys(vd.faces).length : 6;
      return netBonus + faceCount * 4 + (originalIndex % 8) * 2 + tie;
    }

    case 'colored_cube_net': {
      return 64 + (originalIndex % 10) * 2 + tie;
    }

    case 'top_view': {
      const heights: number[][] = Array.isArray(vd.heights) ? vd.heights : [];
      const cells = heights.reduce((acc, r) => acc + r.length, 0) || 4;
      return 34 + cells * 5 + tie;
    }

    case 'colored_tower_top': {
      const grid: any[][] = Array.isArray(vd.grid) ? vd.grid : [];
      const towers = grid.flat().filter(Boolean).length || 4;
      return 48 + towers * 4 + tie;
    }

    case 'sequence_row': {
      const items: any[] = Array.isArray(vd.items) ? vd.items : [];
      const hasRotation = items.some((it) => typeof it?.rotation === 'number' && it.rotation !== 0);
      const hasCount = items.some((it) => typeof it?.count === 'number' && it.count > 1);
      const numItems = items
        .map((it) => Number(it?.value ?? it?.text))
        .filter((n) => Number.isFinite(n));
      let numComplexity = 0;
      if (numItems.length >= 3) {
        const diffs: number[] = [];
        for (let i = 1; i < numItems.length; i++) diffs.push(numItems[i] - numItems[i - 1]);
        const uniqueDiffs = new Set(diffs).size;
        const maxVal = Math.max(...numItems.map(Math.abs));
        numComplexity = uniqueDiffs > 1 ? 45 + Math.min(maxVal, 40) * 0.4 : 16 + Math.min(maxVal, 30) * 0.3;
      }
      const badgeOnly = items.length > 0 && items.every((it) => it?.kind === 'badge');
      return (
        (badgeOnly ? 22 : 14) +
        items.length * 4 +
        (hasRotation ? 24 : 0) +
        (hasCount ? 14 : 0) +
        numComplexity +
        tie
      );
    }

    case 'letter_strip': {
      const len = Array.isArray(vd.letters) ? vd.letters.length : 6;
      return 36 + len * 5 + tie;
    }

    case 'domino_sum': {
      const dominoes = Array.isArray(vd.dominoes) ? vd.dominoes.length : 3;
      const targetSum = Number(vd.targetSum ?? 7);
      return 24 + dominoes * 7 + targetSum * 2 + tie;
    }

    case 'fruit_equation': {
      const eqs = Array.isArray(vd.equations) ? vd.equations.length : 2;
      return 32 + eqs * 16 + tie;
    }

    case 'paper_fold': {
      const foldType = String(vd.foldType ?? 'half_v');
      const holes = Array.isArray(vd.holes) ? vd.holes.length : 1;
      const foldScore =
        foldType.includes('diag')
          ? 52
          : foldType === 'quarter'
          ? 34
          : 14;
      return foldScore + holes * 16 + tie;
    }

    case 'grid_path': {
      const size = Number(vd.size ?? 4);
      const moves = Array.isArray(vd.moves) ? vd.moves.length : 2;
      const totalSteps = Array.isArray(vd.moves)
        ? vd.moves.reduce((s: number, m: any) => s + (Number(m.steps) || 1), 0)
        : 3;
      return size * 5 + moves * 11 + totalSteps * 2 + (vd.showCoords ? 6 : 0) + tie;
    }

    case 'grid_path_x': {
      const len = Array.isArray(vd.arrows) ? vd.arrows.length : 4;
      return 28 + len * 9 + tie;
    }

    case 'grid_path_encode': {
      const len = Array.isArray(vd.targetCells) ? vd.targetCells.length : 5;
      return 48 + len * 8 + tie;
    }

    case 'shape_overlay': {
      const modeScore = vd.mode === 'xor' ? 58 : vd.mode === 'intersect' ? 38 : 18;
      const cellCount = (vd.gridA?.length ?? 3) + (vd.gridB?.length ?? 3);
      return modeScore + cellCount * 2.5 + tie;
    }

    case 'flash_memory': {
      if (vd.subType === 'sequence') {
        const seq: string[] = Array.isArray(vd.sequence) ? vd.sequence : [];
        const isLetters = seq.some((ch) => /[A-ZÇĞİÖŞÜ]/i.test(ch));
        return seq.length * 14 + (isLetters ? 14 : 0) + tie;
      }
      const kind = String(vd.objectSpec?.kind ?? '');
      const kindScore =
        kind === 'clock' || kind === 'robot'
          ? 56
          : kind === 'cake' || kind === 'backpack'
          ? 38
          : 22;
      return kindScore + (originalIndex % 8) * 2 + tie;
    }

    case 'rotate_poly': {
      const cells = Array.isArray(vd.cells) ? vd.cells.length : 5;
      return cells * 11 + tie;
    }

    case 'odd_poly_rotate': {
      const firstOptCells = q.options?.[0]?.visual?.cells;
      const cells = Array.isArray(firstOptCells) ? firstOptCells.length : 4;
      return 42 + cells * 11 + tie;
    }

    default:
      return 35 + (originalIndex % 20) * 2 + tie;
  }
}

export function scoreMemoryRoundDifficulty(r: MemoryMatrixRound, originalIndex: number): number {
  const tie = (originalIndex % 100) * 0.01;
  // Grid size (3 -> 4 -> 5) and target count drive real working-memory load
  return r.gridSize * 24 + r.targets.length * 14 - Math.min(r.previewMs, 4000) * 0.002 + tie;
}

export function scoreScanRoundDifficulty(r: TargetScanRound, originalIndex: number): number {
  const tie = (originalIndex % 100) * 0.01;
  const targets = r.items.filter((x) => x.isTarget);
  const nonTargets = r.items.filter((x) => !x.isTarget);
  const targetRotations = new Set(targets.map((t) => t.rotation)).size;
  const hasRotationTraps =
    targets.length > 0 &&
    nonTargets.some(
      (nt) =>
        nt.shape === targets[0].shape &&
        nt.color === targets[0].color &&
        nt.rotation !== targets[0].rotation
    );
  const hasColorTraps =
    targets.length > 0 &&
    nonTargets.some((nt) => nt.shape === targets[0].shape && nt.color !== targets[0].color);

  return (
    r.gridCols * 12 +
    r.items.length * 1.8 +
    targets.length * 3 +
    (hasRotationTraps ? 26 : 0) +
    (hasColorTraps ? 10 : 0) +
    (targetRotations > 1 ? 8 : 0) +
    tie
  );
}

export function scoreSpotOddRoundDifficulty(r: SpotOddRound, originalIndex: number): number {
  const tie = (originalIndex % 100) * 0.01;
  if (r.glyphSpec) {
    const changeScore =
      r.glyphSpec.oddChange === 'inner_rot'
        ? 38
        : r.glyphSpec.oddChange === 'missing_ring'
        ? 34
        : r.glyphSpec.oddChange === 'dot_count'
        ? 28
        : r.glyphSpec.oddChange === 'inner_shape'
        ? 22
        : 16;
    return 40 + changeScore + r.glyphSpec.cornerDots * 6 + tie;
  }
  const variantBonus = (r.variantIndex ?? 0) * 18;
  return 16 + variantBonus + r.cards.length * 4 + (originalIndex % 12) * 1.2 + tie;
}

/**
 * Havuzu gerçek yapısal zorluk puanına ve açık zorluk etiketlerine göre 3 net
 * seviye dilimine (Kolay / Zor / Çok Zor) ayırır.
 * Açıkça 'zor' veya 'cok_zor' olarak işaretlenmiş sorular doğrudan kendi
 * zorluk havuzlarına yerleştirilir; böylece eski/kolay sorular Zor ve Çok Zor
 * seviyelerini asla seyreltmez.
 */
export function partitionByDifficulty<T extends { difficulty?: BilsemDifficulty }>(
  items: T[],
  scoreFn: (item: T, originalIndex: number) => number
): {
  kolay: (T & { difficulty: BilsemDifficulty })[];
  zor: (T & { difficulty: BilsemDifficulty })[];
  cok_zor: (T & { difficulty: BilsemDifficulty })[];
  scoreMap: WeakMap<object, number>;
} {
  const scoreMap = new WeakMap<object, number>();
  const kolay: (T & { difficulty: BilsemDifficulty })[] = [];
  const zor: (T & { difficulty: BilsemDifficulty })[] = [];
  const cok_zor: (T & { difficulty: BilsemDifficulty })[] = [];

  const untagged: { item: T; score: number }[] = [];

  items.forEach((item, idx) => {
    const rawScore = scoreFn(item, idx);
    if (item.difficulty === 'kolay') {
      const tagged = { ...item, difficulty: 'kolay' as const };
      scoreMap.set(tagged as unknown as object, rawScore);
      kolay.push(tagged);
    } else if (item.difficulty === 'zor') {
      const tagged = { ...item, difficulty: 'zor' as const };
      scoreMap.set(tagged as unknown as object, rawScore + 100);
      zor.push(tagged);
    } else if (item.difficulty === 'cok_zor') {
      const tagged = { ...item, difficulty: 'cok_zor' as const };
      scoreMap.set(tagged as unknown as object, rawScore + 200);
      cok_zor.push(tagged);
    } else {
      untagged.push({ item, score: rawScore });
    }
  });

  untagged.sort((a, b) => a.score - b.score);

  const MIN_HARD_POOL = 12;
  const needCokZor = Math.max(0, MIN_HARD_POOL - cok_zor.length);
  const needZor = Math.max(0, MIN_HARD_POOL - zor.length);

  if (cok_zor.length >= MIN_HARD_POOL && zor.length >= MIN_HARD_POOL) {
    // Yeterli açık Zor ve Çok Zor soru var: etiketsiz eski soruların tamamı Kolay havuzuna gider
    for (const entry of untagged) {
      const tagged = { ...entry.item, difficulty: 'kolay' as const };
      scoreMap.set(tagged as unknown as object, entry.score);
      kolay.push(tagged);
    }
  } else if (needCokZor === 0 && needZor > 0) {
    // Çok Zor havuzu dolu, Zor havuzu kısmen takviye ediliyor
    const split = Math.max(1, untagged.length - needZor);
    untagged.forEach((entry, i) => {
      const diff: BilsemDifficulty = i < split ? 'kolay' : 'zor';
      const tagged = { ...entry.item, difficulty: diff };
      scoreMap.set(tagged as unknown as object, diff === 'zor' ? entry.score + 80 : entry.score);
      if (diff === 'kolay') kolay.push(tagged);
      else zor.push(tagged);
    });
  } else {
    // Klasik 3 parçalı yapısal bölme (açık etiketli havuzlar eksikse)
    const n = untagged.length;
    const cut1 = Math.max(1, Math.floor(n / 3));
    const cut2 = Math.max(cut1 + 1, Math.floor((n * 2) / 3));
    untagged.forEach((entry, sortedIdx) => {
      let diff: BilsemDifficulty;
      if (sortedIdx < cut1) diff = 'kolay';
      else if (sortedIdx < cut2) diff = 'zor';
      else diff = 'cok_zor';

      const tagged = { ...entry.item, difficulty: diff };
      const bonus = diff === 'cok_zor' ? 160 : diff === 'zor' ? 80 : 0;
      scoreMap.set(tagged as unknown as object, entry.score + bonus);
      if (diff === 'kolay') kolay.push(tagged);
      else if (diff === 'zor') zor.push(tagged);
      else cok_zor.push(tagged);
    });
  }

  return { kolay, zor, cok_zor, scoreMap };
}

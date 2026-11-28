import type { QuizVisualQuestion } from './bilsemActivitiesData';

// ============================================================================
// 15 DENEME TESTLİ BİLSEM PDF'İNDEN ÖZGÜN 7 YENİ SORU TİPİ (KOLAY / ZOR / ÇOK ZOR)
// 1. mosaic_2x2        -> 6×6 Renkli Mozaik Desende Eksik 2×2 Parça
// 2. common_property   -> Soldaki 3 Şeklin Ortak Özelliğini Bulma
// 3. grid_star_collect -> Koordinatlı Izgarada Komutlarla Yıldız Toplama
// 4. order_logic       -> Sözel Sıralama & Karşılaştırma Mantığı
// 5. number_pattern    -> Görsel Sayı Kutulu Örüntü Dizileri
// 6. marked_poly_rot   -> İşaretli Noktalı Çoklu-Kare Zihinsel Döndürme
// 7. cubes3d (3×3×3)   -> 3×3×3 Büyük Küpe Tamamlama (Kaç Küp Eklenmeli?)
// ============================================================================

export type CommonShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'star';

export interface CommonShapeSpec {
  shape: CommonShapeKind;
  color: string;
  filled: boolean;
  dot?: boolean;
}

export interface GridStarCommand {
  dir: 'up' | 'down' | 'left' | 'right';
  steps: number;
}

export interface MarkedPolySpec {
  cells: [number, number][];
  dot?: [number, number];
  fill: string;
}

const C = {
  red: '#ef4444',
  blue: '#2563eb',
  sky: '#0ea5e9',
  green: '#16a34a',
  emerald: '#10b981',
  yellow: '#facc15',
  amber: '#f59e0b',
  purple: '#8b5cf6',
  violet: '#7c3aed',
  orange: '#f97316',
  pink: '#ec4899',
  teal: '#14b8a6',
  indigo: '#6366f1',
};

// ============================================================================
// 1. 6×6 RENKLİ MOZAİK DESENDE EKSİK 2×2 PARÇA (mosaic_2x2)
// ============================================================================
export function generateMosaic2x2Questions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  type Patch2x2 = [[string, string], [string, string]];
  const patchSig = (p: Patch2x2) => `${p[0][0]}|${p[0][1]}|${p[1][0]}|${p[1][1]}`;
  const rotPatchCW = (p: Patch2x2): Patch2x2 => [
    [p[1][0], p[0][0]],
    [p[1][1], p[0][1]],
  ];
  const flipPatchH = (p: Patch2x2): Patch2x2 => [
    [p[0][1], p[0][0]],
    [p[1][1], p[1][0]],
  ];
  const flipPatchV = (p: Patch2x2): Patch2x2 => [
    [p[1][0], p[1][1]],
    [p[0][0], p[0][1]],
  ];

  interface MosaicSpec {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    palette: string[];
    holeR: number;
    holeC: number;
    rule: (r: number, c: number) => number;
    hint: string;
    explanation: string;
  }

  const specs: MosaicSpec[] = [
    // --- 4 KOLAY (Yatay/dikey şeritler ve 2 renkli satranç / 2×2 blok) ---
    {
      id: 'pdf15-mos-k-1',
      diff: 'kolay',
      palette: [C.amber, C.purple, C.green],
      holeR: 2,
      holeC: 2,
      rule: (r) => r % 3,
      hint: 'Her yatay satır tek bir renkten oluşuyor. Eksik bölgedeki satırların rengine sol ve sağdan bak!',
      explanation: '3. satır yeşil, 4. satır sarı olduğu için 2×2 parçada üst iki kare yeşil, alt iki kare sarı olmalıdır.',
    },
    {
      id: 'pdf15-mos-k-2',
      diff: 'kolay',
      palette: [C.sky, C.orange, C.green],
      holeR: 1,
      holeC: 2,
      rule: (_r, c) => c % 3,
      hint: 'Her dikey sütun yukarıdan aşağıya aynı renk! Eksik parçanın üst ve altındaki sütun renklerini takip et.',
      explanation: 'Sol sütun yeşil, sağ sütun mavi devam ettiği için eksik 2×2 parçanın sol ikilisi yeşil, sağ ikilisi mavi olur.',
    },
    {
      id: 'pdf15-mos-k-3',
      diff: 'kolay',
      palette: [C.purple, C.yellow],
      holeR: 2,
      holeC: 1,
      rule: (r, c) => (r + c) % 2,
      hint: 'Kareler satranç tahtası gibi bir mor bir sarı dizilmiş!',
      explanation: 'Dama kuralına göre (2,1) sarı, (2,2) mor, (3,1) mor ve (3,2) sarı olur.',
    },
    {
      id: 'pdf15-mos-k-4',
      diff: 'kolay',
      palette: [C.red, C.sky, C.yellow, C.green],
      holeR: 2,
      holeC: 2,
      rule: (r, c) => (r % 2) * 2 + (c % 2),
      hint: 'Tüm 6×6 tablo aynı 2×2 renk bloğunun tekrarından oluşuyor!',
      explanation: 'Tekrar eden 2×2 blok: üstte kırmızı-mavi, altta sarı-yeşil biçimindedir.',
    },
    // --- 4 ZOR (3 ve 4 renkli çapraz şeritler) ---
    {
      id: 'pdf15-mos-z-1',
      diff: 'zor',
      palette: [C.orange, C.sky, C.green],
      holeR: 2,
      holeC: 2,
      rule: (r, c) => (r + c) % 3,
      hint: 'Renkler sağ üstten sol alta doğru çapraz şeritler halinde tekrarlanıyor!',
      explanation: 'Çapraz kurala göre (2,2) mavi, (2,3) yeşil, (3,2) yeşil, (3,3) turuncu gelir.',
    },
    {
      id: 'pdf15-mos-z-2',
      diff: 'zor',
      palette: [C.purple, C.amber, C.sky, C.red],
      holeR: 1,
      holeC: 3,
      rule: (r, c) => (r + c) % 4,
      hint: '4 renk çapraz olarak sırayla kayıyor. Sol ve alt komşu karelerden çaprazı takip et!',
      explanation: '4 renkli çapraz şeride göre üst sıra mor-sarı, alt sıra sarı-mavi olarak tamamlanır.',
    },
    {
      id: 'pdf15-mos-z-3',
      diff: 'zor',
      palette: [C.green, C.yellow, C.red],
      holeR: 3,
      holeC: 1,
      rule: (r, c) => ((r - c) % 3 + 3) % 3,
      hint: 'Bu kez renk şeritleri sol üstten sağ alta doğru çapraz ilerliyor!',
      explanation: 'Sol üstten sağ alta inen çapraz şerit kuralıyla eksik 2×2 parça kırmızı-sarı / yeşil-kırmızı olur.',
    },
    {
      id: 'pdf15-mos-z-4',
      diff: 'zor',
      palette: [C.sky, C.purple, C.orange, C.green],
      holeR: 2,
      holeC: 1,
      rule: (r, c) => (r % 2) * 2 + ((c + 1) % 2),
      hint: 'Her 2×2 blok yatay ve dikey olarak aynı düzende tekrar ediyor; boşluk iki bloğun sınırına denk gelmiş!',
      explanation: 'Blok sınırına dikkat edince sol sütun üstte mavi, altta turuncu; sağ sütun üstte mor, altta yeşil olur.',
    },
    // --- 4 ÇOK ZOR (İç içe çerçeve simetrisi, 2r+c çaprazı ve 3×3 periyodik mozaik) ---
    {
      id: 'pdf15-mos-cz-1',
      diff: 'cok_zor',
      palette: [C.red, C.amber, C.green, C.sky],
      holeR: 2,
      holeC: 2,
      rule: (r, c) => (2 * r + c) % 4,
      hint: 'Her satır bir üst satıra göre 2 kare kayıyor; hem satır hem sütun adımını birlikte kontrol et!',
      explanation: 'Kural (2×satır + sütun) mod 4: (2,2)=yeşil, (2,3)=mavi, (3,2)=kırmızı, (3,3)=sarı olur.',
    },
    {
      id: 'pdf15-mos-cz-2',
      diff: 'cok_zor',
      palette: [C.purple, C.sky, C.amber],
      holeR: 1,
      holeC: 2,
      rule: (r, c) => Math.min(r, 5 - r, c, 5 - c) % 3,
      hint: 'Desen dıştan içe doğru iç içe geçen renkli kare çerçevelerden oluşuyor!',
      explanation: 'Dış çerçeve mor, orta çerçeve mavi, iç çekirdek sarıdır; buna göre üst iki kare mavi, alt iki kare sarı olur.',
    },
    {
      id: 'pdf15-mos-cz-3',
      diff: 'cok_zor',
      palette: [C.red, C.yellow, C.sky, C.purple],
      holeR: 2,
      holeC: 3,
      rule: (r, c) => ((r % 3) + (c % 3)) % 4,
      hint: '6×6 mozaik aslında 3×3 boyutunda dört özdeş parçadan oluşuyor! Sol üst 3×3 bloğa bak!',
      explanation: 'Sol üst 3×3 blok ile sağ alt/sağ üst bloklar aynıdır; eksik 2×2 parça buna göre tam eşleştirilir.',
    },
    {
      id: 'pdf15-mos-cz-4',
      diff: 'cok_zor',
      palette: [C.green, C.orange, C.purple, C.sky],
      holeR: 1,
      holeC: 1,
      rule: (r, c) => ((r + 2 * c) % 4),
      hint: 'Sağa her geçişte renk 2 adım, aşağı her inişte 1 adım ilerliyor!',
      explanation: 'Kural (satır + 2×sütun) mod 4: üst sıra mavi-turuncu, alt sıra yeşil-mor olur.',
    },
  ];

  for (const s of specs) {
    const grid: string[][] = Array.from({ length: 6 }, (_, r) =>
      Array.from({ length: 6 }, (_, c) => s.palette[s.rule(r, c) % s.palette.length])
    );

    const ans: Patch2x2 = [
      [grid[s.holeR][s.holeC], grid[s.holeR][s.holeC + 1]],
      [grid[s.holeR + 1][s.holeC], grid[s.holeR + 1][s.holeC + 1]],
    ];

    const altColor = (col: string) => {
      const idx = s.palette.indexOf(col);
      return s.palette[(idx + 1) % s.palette.length];
    };

    const candidates: Patch2x2[] = [
      flipPatchH(ans),
      flipPatchV(ans),
      rotPatchCW(ans),
      rotPatchCW(rotPatchCW(ans)),
      [
        [altColor(ans[0][0]), ans[0][1]],
        [ans[1][0], ans[1][1]],
      ],
      [
        [ans[0][0], altColor(ans[0][1])],
        [ans[1][0], ans[1][1]],
      ],
      [
        [ans[0][0], ans[0][1]],
        [altColor(ans[1][0]), ans[1][1]],
      ],
      [
        [ans[0][0], ans[0][1]],
        [ans[1][0], altColor(ans[1][1])],
      ],
    ];

    const seen = new Set<string>([patchSig(ans)]);
    const wrongs: Patch2x2[] = [];
    for (const cand of candidates) {
      const k = patchSig(cand);
      if (!seen.has(k)) {
        seen.add(k);
        wrongs.push(cand);
      }
      if (wrongs.length === 3) break;
    }

    out.push({
      id: s.id,
      difficulty: s.diff,
      prompt: 'Desen kendi içinde bir kurala göre oluşturulmuştur. Boş bırakılan 2×2 parçanın yerine hangisi gelmelidir?',
      hint: s.hint,
      explanation: s.explanation,
      visualType: 'mosaic_2x2',
      visualData: { grid, holeR: s.holeR, holeC: s.holeC },
      options: [
        { id: 'a', visual: { patch: ans }, isCorrect: true },
        { id: 'b', visual: { patch: wrongs[0] }, isCorrect: false },
        { id: 'c', visual: { patch: wrongs[1] }, isCorrect: false },
        { id: 'd', visual: { patch: wrongs[2] }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 2. SOLDAKİ 3 ŞEKLİN ORTAK ÖZELLİĞİNİ BULMA (common_property)
// ============================================================================
export function generateCommonPropertyQuestions(): QuizVisualQuestion[] {
  const specs: {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    given: [CommonShapeSpec, CommonShapeSpec, CommonShapeSpec];
    answer: CommonShapeSpec;
    wrongs: [CommonShapeSpec, CommonShapeSpec, CommonShapeSpec];
    hint: string;
    explanation: string;
  }[] = [
    // --- 4 KOLAY (Aynı şekil türü: yıldız / üçgen / kare / altıgen) ---
    {
      id: 'pdf15-cprop-k-1',
      diff: 'kolay',
      given: [
        { shape: 'star', color: C.sky, filled: false },
        { shape: 'star', color: C.red, filled: true, dot: true },
        { shape: 'star', color: C.amber, filled: true, dot: true },
      ],
      answer: { shape: 'star', color: C.purple, filled: false },
      wrongs: [
        { shape: 'square', color: C.sky, filled: false, dot: true },
        { shape: 'triangle', color: C.sky, filled: false, dot: true },
        { shape: 'hexagon', color: C.amber, filled: false },
      ],
      hint: 'Renkleri ve içleri farklı olsa da soldaki üç şeklin biçimi aynı!',
      explanation: 'Soldaki üç şeklin ortak özelliği hepsinin YILDIZ olmasıdır. Seçeneklerde yalnızca mor yıldız bu özelliği taşır.',
    },
    {
      id: 'pdf15-cprop-k-2',
      diff: 'kolay',
      given: [
        { shape: 'triangle', color: C.sky, filled: false, dot: true },
        { shape: 'triangle', color: C.amber, filled: false },
        { shape: 'triangle', color: C.purple, filled: true, dot: true },
      ],
      answer: { shape: 'triangle', color: C.amber, filled: false, dot: true },
      wrongs: [
        { shape: 'square', color: C.sky, filled: true, dot: true },
        { shape: 'circle', color: C.sky, filled: true, dot: true },
        { shape: 'circle', color: C.green, filled: false, dot: true },
      ],
      hint: 'Üç şeklin kenar ve köşe sayılarına bak!',
      explanation: 'Soldaki üç şeklin ortak özelliği hepsinin ÜÇGEN olmasıdır.',
    },
    {
      id: 'pdf15-cprop-k-3',
      diff: 'kolay',
      given: [
        { shape: 'square', color: C.green, filled: false, dot: true },
        { shape: 'square', color: C.red, filled: false },
        { shape: 'square', color: C.red, filled: true },
      ],
      answer: { shape: 'square', color: C.purple, filled: true, dot: true },
      wrongs: [
        { shape: 'diamond', color: C.green, filled: false },
        { shape: 'triangle', color: C.amber, filled: true },
        { shape: 'circle', color: C.sky, filled: false },
      ],
      hint: 'Soldaki üç şekil de aynı geometrik şekildir!',
      explanation: 'Soldaki üç şeklin hepsi KARE olduğu için doğru seçenek mor karedir.',
    },
    {
      id: 'pdf15-cprop-k-4',
      diff: 'kolay',
      given: [
        { shape: 'circle', color: C.red, filled: true },
        { shape: 'circle', color: C.purple, filled: false, dot: true },
        { shape: 'circle', color: C.green, filled: false },
      ],
      answer: { shape: 'circle', color: C.amber, filled: true, dot: true },
      wrongs: [
        { shape: 'hexagon', color: C.red, filled: true },
        { shape: 'pentagon', color: C.purple, filled: false, dot: true },
        { shape: 'square', color: C.green, filled: false },
      ],
      hint: 'Soldaki üç şeklin hiç köşesi yok!',
      explanation: 'Soldaki üç şeklin ortak özelliği hepsinin DAİRE olmasıdır.',
    },
    // --- 4 ZOR (İç nokta, içi dolu/boş, kenar sayısı veya ortak renk!) ---
    {
      id: 'pdf15-cprop-z-1',
      diff: 'zor',
      given: [
        { shape: 'square', color: C.sky, filled: true },
        { shape: 'diamond', color: C.amber, filled: true, dot: true },
        { shape: 'diamond', color: C.red, filled: true },
      ],
      answer: { shape: 'hexagon', color: C.green, filled: true, dot: true },
      wrongs: [
        { shape: 'star', color: C.amber, filled: false, dot: true },
        { shape: 'star', color: C.red, filled: false },
        { shape: 'triangle', color: C.green, filled: false },
      ],
      hint: 'Şekiller ve renkler farklı! Peki şekillerin İÇİ dolu mu, boş mu?',
      explanation: 'Soldaki üç şeklin ortak özelliği hepsinin İÇİ DOLU olmasıdır; diğer üç seçenek içi boştur.',
    },
    {
      id: 'pdf15-cprop-z-2',
      diff: 'zor',
      given: [
        { shape: 'circle', color: C.purple, filled: false, dot: true },
        { shape: 'square', color: C.purple, filled: false, dot: true },
        { shape: 'circle', color: C.purple, filled: true },
      ],
      answer: { shape: 'circle', color: C.purple, filled: false },
      wrongs: [
        { shape: 'diamond', color: C.sky, filled: false },
        { shape: 'triangle', color: C.green, filled: true },
        { shape: 'circle', color: C.green, filled: false },
      ],
      hint: 'Şekillerin biçimi ve içi farklı ama RENKLERİNE bak!',
      explanation: 'Soldaki üç şeklin tamamı MOR renktedir. Seçeneklerde yalnızca mor daire bu ortak özelliğe sahiptir.',
    },
    {
      id: 'pdf15-cprop-z-3',
      diff: 'zor',
      given: [
        { shape: 'triangle', color: C.red, filled: false, dot: true },
        { shape: 'hexagon', color: C.sky, filled: true, dot: true },
        { shape: 'circle', color: C.green, filled: false, dot: true },
      ],
      answer: { shape: 'pentagon', color: C.amber, filled: true, dot: true },
      wrongs: [
        { shape: 'triangle', color: C.red, filled: true },
        { shape: 'hexagon', color: C.sky, filled: false },
        { shape: 'circle', color: C.green, filled: true },
      ],
      hint: 'Her üç şeklin tam ortasında ortak bir işaret var!',
      explanation: 'Soldaki üç şeklin hepsinin ortasında SİYAH NOKTA vardır. Doğru seçenek ortasında nokta bulunan sarı beşgendir.',
    },
    {
      id: 'pdf15-cprop-z-4',
      diff: 'zor',
      given: [
        { shape: 'pentagon', color: C.red, filled: false },
        { shape: 'star', color: C.sky, filled: false, dot: true },
        { shape: 'triangle', color: C.purple, filled: false },
      ],
      answer: { shape: 'diamond', color: C.green, filled: false, dot: true },
      wrongs: [
        { shape: 'pentagon', color: C.red, filled: true },
        { shape: 'star', color: C.sky, filled: true },
        { shape: 'triangle', color: C.purple, filled: true, dot: true },
      ],
      hint: 'Üç şeklin içi boyalı mı yoksa sadece kenar çizgisi mi var?',
      explanation: 'Soldaki üç şeklin ortak özelliği hepsinin İÇİ BOŞ (yalnızca çerçeveli) olmasıdır.',
    },
    // --- 4 ÇOK ZOR (Çift özellik kombinasyonu: hem dolu hem noktasız, hem içi boş hem noktalı, 4 kenarlı vb.) ---
    {
      id: 'pdf15-cprop-cz-1',
      diff: 'cok_zor',
      given: [
        { shape: 'triangle', color: C.sky, filled: false, dot: true },
        { shape: 'square', color: C.red, filled: false, dot: true },
        { shape: 'hexagon', color: C.green, filled: false, dot: true },
      ],
      answer: { shape: 'diamond', color: C.purple, filled: false, dot: true },
      wrongs: [
        { shape: 'diamond', color: C.purple, filled: true, dot: true },
        { shape: 'square', color: C.amber, filled: false },
        { shape: 'circle', color: C.red, filled: true },
      ],
      hint: 'Tek bir özellik yetmez! Hem şeklin içinin boş olmasına hem ortasındaki işarete dikkat et!',
      explanation: 'Soldaki üç şekil HEM içi boş HEM de ortasında siyah nokta barındırır. Yalnızca içi boş noktalı mor eşkenar dörtgen iki şartı da sağlar.',
    },
    {
      id: 'pdf15-cprop-cz-2',
      diff: 'cok_zor',
      given: [
        { shape: 'square', color: C.red, filled: true, dot: true },
        { shape: 'circle', color: C.amber, filled: true, dot: true },
        { shape: 'pentagon', color: C.sky, filled: true, dot: true },
      ],
      answer: { shape: 'triangle', color: C.green, filled: true, dot: true },
      wrongs: [
        { shape: 'triangle', color: C.green, filled: true },
        { shape: 'square', color: C.red, filled: false, dot: true },
        { shape: 'pentagon', color: C.sky, filled: false },
      ],
      hint: 'İki ortak özelliği aynı anda ara: dolgu durumu + merkezdeki işaret!',
      explanation: 'Soldaki üç şekil HEM içi dolu HEM de ortasında siyah nokta vardır.',
    },
    {
      id: 'pdf15-cprop-cz-3',
      diff: 'cok_zor',
      given: [
        { shape: 'square', color: C.sky, filled: false },
        { shape: 'diamond', color: C.green, filled: true },
        { shape: 'square', color: C.amber, filled: true, dot: true },
      ],
      answer: { shape: 'diamond', color: C.red, filled: false, dot: true },
      wrongs: [
        { shape: 'triangle', color: C.sky, filled: true },
        { shape: 'pentagon', color: C.green, filled: false },
        { shape: 'hexagon', color: C.amber, filled: true, dot: true },
      ],
      hint: 'Renk ve dolgu farklı; her şeklin KENAR SAYISINI say!',
      explanation: 'Soldaki üç şeklin hepsi 4 KENARLIDIR (kare ve eşkenar dörtgen). Seçeneklerde yalnızca eşkenar dörtgen 4 kenarlıdır.',
    },
    {
      id: 'pdf15-cprop-cz-4',
      diff: 'cok_zor',
      given: [
        { shape: 'pentagon', color: C.purple, filled: true },
        { shape: 'hexagon', color: C.sky, filled: false },
        { shape: 'star', color: C.amber, filled: true, dot: true },
      ],
      answer: { shape: 'hexagon', color: C.red, filled: true },
      wrongs: [
        { shape: 'triangle', color: C.purple, filled: true },
        { shape: 'square', color: C.sky, filled: false },
        { shape: 'circle', color: C.amber, filled: true, dot: true },
      ],
      hint: 'Her şeklin köşe sayısına dikkat et! 5 veya daha fazla köşesi olan şekiller hangileri?',
      explanation: 'Soldaki üç şeklin hepsi 5 veya daha fazla köşeli çokgenlerdir (beşgen, altıgen, yıldız). Doğru seçenek kırmızı altıgendir.',
    },
  ];

  return specs.map((s) => ({
    id: s.id,
    difficulty: s.diff,
    prompt: 'Soldaki üç şeklin ortak özelliği vardır. Aynı ortak özelliğe sahip olan şekil hangisidir?',
    hint: s.hint,
    explanation: s.explanation,
    visualType: 'common_property',
    visualData: { given: s.given },
    options: [
      { id: 'a', visual: { spec: s.answer }, isCorrect: true },
      { id: 'b', visual: { spec: s.wrongs[0] }, isCorrect: false },
      { id: 'c', visual: { spec: s.wrongs[1] }, isCorrect: false },
      { id: 'd', visual: { spec: s.wrongs[2] }, isCorrect: false },
    ],
  }));
}

// ============================================================================
// 3. KOORDİNATLI IZGARADA KOMUTLARLA YILDIZ TOPLAMA (grid_star_collect)
// ============================================================================
export function generateGridStarCollectQuestions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  interface StarGridSpec {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    rows: number;
    cols: number;
    start: [number, number];
    commands: GridStarCommand[];
    stars: [number, number][];
  }

  const specs: StarGridSpec[] = [
    // --- 4 KOLAY (4×4 ve 5×5, kısa komutlar) ---
    {
      id: 'pdf15-gstar-k-1',
      diff: 'kolay',
      rows: 4,
      cols: 4,
      start: [3, 0],
      commands: [
        { dir: 'up', steps: 2 },
        { dir: 'right', steps: 3 },
      ],
      stars: [[2, 0], [1, 0], [1, 2], [0, 3], [3, 2]],
    },
    {
      id: 'pdf15-gstar-k-2',
      diff: 'kolay',
      rows: 4,
      cols: 4,
      start: [0, 0],
      commands: [
        { dir: 'right', steps: 2 },
        { dir: 'down', steps: 3 },
      ],
      stars: [[0, 1], [1, 2], [2, 2], [3, 2], [2, 0], [0, 3]],
    },
    {
      id: 'pdf15-gstar-k-3',
      diff: 'kolay',
      rows: 5,
      cols: 5,
      start: [2, 4],
      commands: [
        { dir: 'left', steps: 3 },
        { dir: 'up', steps: 2 },
      ],
      stars: [[2, 3], [2, 1], [0, 1], [1, 4], [4, 2]],
    },
    {
      id: 'pdf15-gstar-k-4',
      diff: 'kolay',
      rows: 5,
      cols: 5,
      start: [4, 2],
      commands: [
        { dir: 'up', steps: 3 },
        { dir: 'left', steps: 2 },
        { dir: 'down', steps: 1 },
      ],
      stars: [[3, 2], [1, 2], [1, 0], [2, 0], [0, 4], [4, 4]],
    },
    // --- 4 ZOR (5×5, 4-5 komut, bol çeldirici yıldız) ---
    {
      id: 'pdf15-gstar-z-1',
      diff: 'zor',
      rows: 5,
      cols: 5,
      start: [0, 4],
      commands: [
        { dir: 'down', steps: 3 },
        { dir: 'left', steps: 3 },
        { dir: 'up', steps: 2 },
        { dir: 'right', steps: 2 },
      ],
      stars: [[1, 4], [3, 4], [3, 2], [2, 1], [1, 1], [1, 3], [0, 0], [4, 3]],
    },
    {
      id: 'pdf15-gstar-z-2',
      diff: 'zor',
      rows: 5,
      cols: 5,
      start: [4, 0],
      commands: [
        { dir: 'right', steps: 4 },
        { dir: 'up', steps: 2 },
        { dir: 'left', steps: 2 },
        { dir: 'up', steps: 2 },
      ],
      stars: [[4, 1], [4, 3], [3, 4], [2, 3], [2, 2], [0, 2], [1, 0], [0, 4]],
    },
    {
      id: 'pdf15-gstar-z-3',
      diff: 'zor',
      rows: 5,
      cols: 5,
      start: [2, 2],
      commands: [
        { dir: 'up', steps: 2 },
        { dir: 'left', steps: 2 },
        { dir: 'down', steps: 4 },
        { dir: 'right', steps: 3 },
      ],
      stars: [[0, 2], [0, 1], [2, 0], [4, 0], [4, 2], [4, 3], [2, 4], [1, 3]],
    },
    {
      id: 'pdf15-gstar-z-4',
      diff: 'zor',
      rows: 5,
      cols: 5,
      start: [1, 1],
      commands: [
        { dir: 'right', steps: 3 },
        { dir: 'down', steps: 3 },
        { dir: 'left', steps: 4 },
        { dir: 'up', steps: 2 },
      ],
      stars: [[1, 2], [1, 4], [3, 4], [4, 2], [4, 0], [2, 0], [0, 3], [2, 2]],
    },
    // --- 4 ÇOK ZOR (6×6, 6 komut — PDF 2.S/3.S seviyesi!) ---
    {
      id: 'pdf15-gstar-cz-1',
      diff: 'cok_zor',
      rows: 6,
      cols: 6,
      start: [2, 4],
      commands: [
        { dir: 'down', steps: 3 },
        { dir: 'left', steps: 3 },
        { dir: 'up', steps: 1 },
        { dir: 'right', steps: 2 },
        { dir: 'up', steps: 3 },
        { dir: 'left', steps: 3 },
      ],
      stars: [[4, 4], [5, 3], [5, 2], [5, 1], [4, 1], [4, 3], [2, 3], [1, 2], [1, 1], [0, 0], [0, 5]],
    },
    {
      id: 'pdf15-gstar-cz-2',
      diff: 'cok_zor',
      rows: 6,
      cols: 6,
      start: [2, 1],
      commands: [
        { dir: 'up', steps: 1 },
        { dir: 'right', steps: 3 },
        { dir: 'up', steps: 1 },
        { dir: 'left', steps: 3 },
        { dir: 'down', steps: 4 },
        { dir: 'right', steps: 4 },
      ],
      stars: [[1, 2], [1, 3], [1, 4], [0, 4], [0, 1], [3, 1], [4, 1], [4, 3], [4, 5], [5, 0], [2, 5]],
    },
    {
      id: 'pdf15-gstar-cz-3',
      diff: 'cok_zor',
      rows: 6,
      cols: 6,
      start: [4, 1],
      commands: [
        { dir: 'up', steps: 3 },
        { dir: 'right', steps: 4 },
        { dir: 'down', steps: 2 },
        { dir: 'left', steps: 2 },
        { dir: 'down', steps: 2 },
        { dir: 'right', steps: 2 },
      ],
      stars: [[3, 1], [1, 1], [1, 3], [1, 5], [3, 5], [3, 4], [5, 3], [5, 5], [0, 0], [5, 0]],
    },
    {
      id: 'pdf15-gstar-cz-4',
      diff: 'cok_zor',
      rows: 6,
      cols: 6,
      start: [0, 2],
      commands: [
        { dir: 'right', steps: 3 },
        { dir: 'down', steps: 2 },
        { dir: 'left', steps: 4 },
        { dir: 'down', steps: 3 },
        { dir: 'right', steps: 3 },
        { dir: 'up', steps: 2 },
      ],
      stars: [[0, 4], [0, 5], [2, 5], [2, 3], [2, 1], [4, 1], [5, 2], [5, 4], [3, 4], [0, 0], [5, 0]],
    },
  ];

  const deltas: Record<GridStarCommand['dir'], [number, number]> = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1],
  };

  for (const s of specs) {
    let [r, c] = s.start;
    const visited = new Set<string>();
    for (const cmd of s.commands) {
      const [dr, dc] = deltas[cmd.dir];
      for (let step = 0; step < cmd.steps; step++) {
        r += dr;
        c += dc;
        visited.add(`${r},${c}`);
      }
    }
    const collected = s.stars.filter(([sr, sc]) => visited.has(`${sr},${sc}`)).length;
    const wrongVals = Array.from(
      new Set([collected - 1, collected + 1, collected + 2, collected - 2, collected + 3])
    )
      .filter((v) => v >= 0 && v !== collected)
      .slice(0, 3);

    out.push({
      id: s.id,
      difficulty: s.diff,
      prompt: 'Uğur böceği komutları sırayla uygularken geçtiği tüm kareleri (durduğu kare dahil, başladığı kare hariç) gezer. Böcek yolunda kaç yıldız toplar?',
      hint: 'Parmağınla her komutu kare kare takip et; geçtiğin ve durduğun karelerdeki yıldızları tek tek say!',
      explanation: `Komutlar sırayla uygulandığında uğur böceği yolu boyunca toplam ${collected} yıldız toplar.`,
      visualType: 'grid_star_collect',
      visualData: {
        rows: s.rows,
        cols: s.cols,
        start: s.start,
        commands: s.commands,
        stars: s.stars,
      },
      options: [
        { id: 'a', label: String(collected), isCorrect: true },
        { id: 'b', label: String(wrongVals[0]), isCorrect: false },
        { id: 'c', label: String(wrongVals[1]), isCorrect: false },
        { id: 'd', label: String(wrongVals[2]), isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 4. SÖZEL SIRALAMA & KARŞILAŞTIRMA MANTIĞI (order_logic)
// ============================================================================
export function generateOrderLogicQuestions(): QuizVisualQuestion[] {
  const specs: {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    theme: 'height' | 'speed' | 'age' | 'weight';
    clues: string[];
    order: string[]; // En yüksekten en düşüğe KESİN sıralama
    askIndex: number; // 0 = en yüksek, length-1 = en düşük, 1 = 2. vb.
    extraDistractor?: string;
    prompt: string;
    explanation: string;
  }[] = [
    // --- 4 KOLAY (3 kişi, 2 doğrudan ipucu) ---
    {
      id: 'pdf15-olog-k-1',
      diff: 'kolay',
      theme: 'height',
      clues: ['Ali, Ece’den uzundur.', 'Deniz, Ali’den uzundur.'],
      order: ['Deniz', 'Ali', 'Ece'],
      askIndex: 2,
      extraDistractor: 'Beste',
      prompt: 'Yukarıdaki bilgilere göre boyu EN KISA olan kimdir?',
      explanation: 'Sıralama uzunluktan kısalığa: Deniz > Ali > Ece. En kısa olan Ece’dir.',
    },
    {
      id: 'pdf15-olog-k-2',
      diff: 'kolay',
      theme: 'height',
      clues: ['Ece, Beste’den uzundur.', 'Ali, Ece’den uzundur.'],
      order: ['Ali', 'Ece', 'Beste'],
      askIndex: 0,
      extraDistractor: 'Can',
      prompt: 'Yukarıdaki bilgilere göre boyu EN UZUN olan kimdir?',
      explanation: 'Sıralama: Ali > Ece > Beste. En uzun olan Ali’dir.',
    },
    {
      id: 'pdf15-olog-k-3',
      diff: 'kolay',
      theme: 'speed',
      clues: ['Mert, Zeynep’ten hızlı koşar.', 'Kerem, Mert’ten hızlı koşar.'],
      order: ['Kerem', 'Mert', 'Zeynep'],
      askIndex: 0,
      extraDistractor: 'Defne',
      prompt: 'Yarışı EN HIZLI bitiren kimdir?',
      explanation: 'Hız sıralaması: Kerem > Mert > Zeynep. En hızlı Kerem’dir.',
    },
    {
      id: 'pdf15-olog-k-4',
      diff: 'kolay',
      theme: 'age',
      clues: ['Elif, Kaan’dan büyüktür.', 'Kaan, Mira’dan büyüktür.'],
      order: ['Elif', 'Kaan', 'Mira'],
      askIndex: 2,
      extraDistractor: 'Ege',
      prompt: 'Yaşı EN KÜÇÜK olan kimdir?',
      explanation: 'Yaş sıralaması: Elif > Kaan > Mira. En küçük Mira’dır.',
    },
    // --- 4 ZOR (4 kişi, 3 karışık ipucu — uzundur + kısadır birlikte!) ---
    {
      id: 'pdf15-olog-z-1',
      diff: 'zor',
      theme: 'height',
      clues: ['Eda, Deniz’den kısadır.', 'Ali, Deniz’den uzundur.', 'Eda, Can’dan uzundur.'],
      order: ['Ali', 'Deniz', 'Eda', 'Can'],
      askIndex: 0,
      prompt: 'Yukarıdaki bilgilere göre boyu EN UZUN olan kimdir?',
      explanation: 'Sıralama: Ali > Deniz > Eda > Can. Boyu en uzun olan Ali’dir.',
    },
    {
      id: 'pdf15-olog-z-2',
      diff: 'zor',
      theme: 'height',
      clues: ['Eda, Mert’ten uzundur.', 'Beste, Deniz’den uzundur.', 'Beste, Mert’ten kısadır.'],
      order: ['Eda', 'Mert', 'Beste', 'Deniz'],
      askIndex: 1,
      prompt: 'Boy uzunluk sıralamasında (uzundan kısaya) 2. OLAN kimdir?',
      explanation: 'Sıralama: Eda (1.) > Mert (2.) > Beste (3.) > Deniz (4.). 2. olan Mert’tir.',
    },
    {
      id: 'pdf15-olog-z-3',
      diff: 'zor',
      theme: 'height',
      clues: ['Eda, Can’dan kısadır.', 'Beste, Can’dan uzundur.', 'Ece, Beste’den uzundur.'],
      order: ['Ece', 'Beste', 'Can', 'Eda'],
      askIndex: 1,
      prompt: 'Boy uzunluk sıralamasında (uzundan kısaya) 2. OLAN kimdir?',
      explanation: 'Sıralama: Ece (1.) > Beste (2.) > Can (3.) > Eda (4.). 2. olan Beste’dir.',
    },
    {
      id: 'pdf15-olog-z-4',
      diff: 'zor',
      theme: 'weight',
      clues: ['Kırmızı kutu mavi kutudan hafiftir.', 'Sarı kutu yeşil kutudan ağırdır.', 'Mavi kutu yeşil kutudan hafiftir.'],
      order: ['Sarı', 'Yeşil', 'Mavi', 'Kırmızı'],
      askIndex: 3,
      prompt: 'Kutulardan EN HAFİF olanı hangisidir?',
      explanation: 'Ağırlık sıralaması: Sarı > Yeşil > Mavi > Kırmızı. En hafif kutu Kırmızıdır.',
    },
    // --- 4 ÇOK ZOR (5 kişi, 4 karışık ipucu — 2. / 3. / en kısa!) ---
    {
      id: 'pdf15-olog-cz-1',
      diff: 'cok_zor',
      theme: 'height',
      clues: [
        'Ece, Eda’dan uzundur.',
        'Ali, Can’dan kısadır.',
        'Ece, Ali’den kısadır.',
        'Mert, Can’dan uzundur.',
      ],
      order: ['Mert', 'Can', 'Ali', 'Ece', 'Eda'],
      askIndex: 4,
      prompt: 'Yukarıdaki 4 bilgiye göre boyu EN KISA olan kimdir?',
      explanation: 'Tam sıralama: Mert > Can > Ali > Ece > Eda. En kısa olan Eda’dır.',
    },
    {
      id: 'pdf15-olog-cz-2',
      diff: 'cok_zor',
      theme: 'speed',
      clues: [
        'Arda, Selin’den yavaştır.',
        'Defne, Kerem’den hızlıdır.',
        'Kerem, Selin’den hızlıdır.',
        'Ege, Arda’dan yavaştır.',
      ],
      order: ['Defne', 'Kerem', 'Selin', 'Arda', 'Ege'],
      askIndex: 2,
      prompt: '5 arkadaş hızlarına göre sıralandığında TAM ORTADA (3. sırada) kim yer alır?',
      explanation: 'Hız sıralaması: Defne (1.) > Kerem (2.) > Selin (3.) > Arda (4.) > Ege (5.). Ortadaki Selin’dir.',
    },
    {
      id: 'pdf15-olog-cz-3',
      diff: 'cok_zor',
      theme: 'age',
      clues: [
        'Zeynep, Ömer’den küçüktür.',
        'Beren, Ali’den büyüktür.',
        'Ömer, Ali’den küçüktür.',
        'Kaan, Beren’den büyüktür.',
      ],
      order: ['Kaan', 'Beren', 'Ali', 'Ömer', 'Zeynep'],
      askIndex: 1,
      prompt: 'Büyükten küçüğe yaş sıralamasında 2. OLAN kimdir?',
      explanation: 'Tam sıralama: Kaan (1.) > Beren (2.) > Ali (3.) > Ömer (4.) > Zeynep (5.). 2. olan Beren’dir.',
    },
    {
      id: 'pdf15-olog-cz-4',
      diff: 'cok_zor',
      theme: 'weight',
      clues: [
        'Aslan, kurttan ağırdır.',
        'Fil, ayıdan ağırdır.',
        'Tilki, kurttan hafiftir.',
        'Ayı, aslandan ağırdır.',
      ],
      order: ['Fil', 'Ayı', 'Aslan', 'Kurt', 'Tilki'],
      askIndex: 2,
      prompt: 'Hayvanlar ağırdan hafife sıralandığında 3. SIRADA hangisi bulunur?',
      explanation: 'Sıralama: Fil (1.) > Ayı (2.) > Aslan (3.) > Kurt (4.) > Tilki (5.). 3. sıradaki Aslan’dır.',
    },
  ];

  return specs.map((s) => {
    const correct = s.order[s.askIndex];
    const pool = s.order.filter((x) => x !== correct);
    if (s.extraDistractor && !pool.includes(s.extraDistractor)) {
      pool.push(s.extraDistractor);
    }
    const wrongs = pool.slice(0, 3);

    return {
      id: s.id,
      difficulty: s.diff,
      prompt: s.prompt,
      hint: 'İpuçlarını birleştirip herkesi büyükten küçüğe sıraya diz!',
      explanation: s.explanation,
      visualType: 'order_logic',
      visualData: { theme: s.theme, clues: s.clues },
      options: [
        { id: 'a', label: correct, isCorrect: true },
        { id: 'b', label: wrongs[0], isCorrect: false },
        { id: 'c', label: wrongs[1], isCorrect: false },
        { id: 'd', label: wrongs[2], isCorrect: false },
      ],
    };
  });
}

// ============================================================================
// 5. GÖRSEL SAYI KUTULU ÖRÜNTÜ DİZİLERİ (number_pattern)
// ============================================================================
export function generateNumberPatternQuestions(): QuizVisualQuestion[] {
  const specs: {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    numbers: number[];
    answer: number;
    wrongs: [number, number, number];
    hint: string;
    explanation: string;
  }[] = [
    // --- 4 KOLAY (Sabit artış / azalış) ---
    {
      id: 'pdf15-npat-k-1',
      diff: 'kolay',
      numbers: [32, 27, 22, 17, 12],
      answer: 7,
      wrongs: [12, 6, 8],
      hint: 'Her kutudan bir sonraki kutuya giderken sayı kaç azalıyor?',
      explanation: 'Sayılar her adımda 5 azalır: 32→27→22→17→12→7.',
    },
    {
      id: 'pdf15-npat-k-2',
      diff: 'kolay',
      numbers: [5, 9, 13, 17, 21],
      answer: 25,
      wrongs: [24, 26, 23],
      hint: 'Ardışık sayılar arasındaki sabit artışı bul!',
      explanation: 'Her adımda +4 artıyor: 21 + 4 = 25.',
    },
    {
      id: 'pdf15-npat-k-3',
      diff: 'kolay',
      numbers: [40, 34, 28, 22, 16],
      answer: 10,
      wrongs: [12, 8, 11],
      hint: 'Her adımda aynı sayı çıkarılıyor!',
      explanation: 'Her adımda -6 azalıyor: 16 - 6 = 10.',
    },
    {
      id: 'pdf15-npat-k-4',
      diff: 'kolay',
      numbers: [7, 14, 21, 28, 35],
      answer: 42,
      wrongs: [40, 41, 44],
      hint: 'Sayılar yedişer ritmik artıyor!',
      explanation: 'Her adımda +7 artıyor: 35 + 7 = 42.',
    },
    // --- 4 ZOR (Artan farklar ve geometrik ×3) ---
    {
      id: 'pdf15-npat-z-1',
      diff: 'zor',
      numbers: [3, 5, 8, 12, 17, 23],
      answer: 30,
      wrongs: [28, 34, 31],
      hint: 'Sayılar arasındaki farklara bak: +2, +3, +4, +5... Fark her adımda 1 artıyor!',
      explanation: 'Farklar +2, +3, +4, +5, +6, +7 şeklinde büyür: 23 + 7 = 30.',
    },
    {
      id: 'pdf15-npat-z-2',
      diff: 'zor',
      numbers: [5, 8, 12, 17, 23, 30],
      answer: 38,
      wrongs: [37, 42, 40],
      hint: 'Artış miktarı sabit değil: +3, +4, +5, +6, +7...',
      explanation: 'Bir sonraki artış +8 olur: 30 + 8 = 38.',
    },
    {
      id: 'pdf15-npat-z-3',
      diff: 'zor',
      numbers: [2, 6, 18, 54, 162],
      answer: 486,
      wrongs: [488, 484, 490],
      hint: 'Toplama yerine ÇARPMA kuralını dene! Her sayı kaç katına çıkıyor?',
      explanation: 'Her sayı 3 ile çarpılıyor: 162 × 3 = 486.',
    },
    {
      id: 'pdf15-npat-z-4',
      diff: 'zor',
      numbers: [3, 9, 27, 81, 243],
      answer: 729,
      wrongs: [727, 731, 734],
      hint: 'Her sayı bir öncekinin kaç katı?',
      explanation: 'Her sayı 3 katına çıkar: 243 × 3 = 729.',
    },
    // --- 4 ÇOK ZOR (İç içe iki örüntü, Fibonacci, ×2+1 — PDF'in en zor soruları!) ---
    {
      id: 'pdf15-npat-cz-1',
      diff: 'cok_zor',
      numbers: [4, 34, 6, 29, 8, 24],
      answer: 10,
      wrongs: [15, 12, 8],
      hint: 'Birer kutu atlayarak bak! (1., 3., 5., 7. kutular) ayrı bir dizi oluşturuyor!',
      explanation: 'Tek sıralar 4, 6, 8, 10 (+2 artar); çift sıralar 34, 29, 24 (-5 azalır). 7. kutu 10 olur.',
    },
    {
      id: 'pdf15-npat-cz-2',
      diff: 'cok_zor',
      numbers: [3, 43, 7, 41, 11, 39],
      answer: 15,
      wrongs: [14, 37, 17],
      hint: 'İki farklı örüntü iç içe geçmiş! 1., 3., 5. sayıları takip et!',
      explanation: 'Tek sıralar 3, 7, 11 → +4 artışla 15 olur (çift sıralar 43, 41, 39 azalır).',
    },
    {
      id: 'pdf15-npat-cz-3',
      diff: 'cok_zor',
      numbers: [2, 6, 8, 14, 22, 36],
      answer: 58,
      wrongs: [62, 60, 50],
      hint: 'Her yeni sayı kendisinden önceki İKİ sayının toplamına eşit olabilir mi?',
      explanation: '2+6=8, 6+8=14, 8+14=22, 14+22=36 → 22+36 = 58 (Fibonacci kuralı).',
    },
    {
      id: 'pdf15-npat-cz-4',
      diff: 'cok_zor',
      numbers: [2, 5, 11, 23, 47],
      answer: 95,
      wrongs: [71, 94, 96],
      hint: 'Her sayının 2 katını alıp 1 eklemeyi dene!',
      explanation: 'Kural ×2 + 1: 2→5→11→23→47 → 47×2 + 1 = 95.',
    },
  ];

  return specs.map((s) => ({
    id: s.id,
    difficulty: s.diff,
    prompt: 'Sayı örüntüsündeki kuralı bul. "?" yerine hangi sayı gelmelidir?',
    hint: s.hint,
    explanation: s.explanation,
    visualType: 'number_pattern',
    visualData: { numbers: s.numbers },
    options: [
      { id: 'a', label: String(s.answer), isCorrect: true },
      { id: 'b', label: String(s.wrongs[0]), isCorrect: false },
      { id: 'c', label: String(s.wrongs[1]), isCorrect: false },
      { id: 'd', label: String(s.wrongs[2]), isCorrect: false },
    ],
  }));
}

// ============================================================================
// 6. İŞARETLİ NOKTALI ÇOKLU-KARE ZİHİNSEL DÖNDÜRME (marked_poly_rot)
// ============================================================================
function normalizeMarkedPoly(
  cells: [number, number][],
  dot?: [number, number]
): { cells: [number, number][]; dot?: [number, number] } {
  const minR = Math.min(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, c]) => c));
  const normCells = cells
    .map(([r, c]): [number, number] => [r - minR, c - minC])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const normDot: [number, number] | undefined = dot ? [dot[0] - minR, dot[1] - minC] : undefined;
  return { cells: normCells, dot: normDot };
}

function rotateMarkedCW(
  cells: [number, number][],
  dot?: [number, number],
  times = 1
): { cells: [number, number][]; dot?: [number, number] } {
  let cur = normalizeMarkedPoly(cells, dot);
  for (let t = 0; t < ((times % 4) + 4) % 4; t++) {
    const maxR = Math.max(...cur.cells.map(([r]) => r));
    const nextCells = cur.cells.map(([r, c]): [number, number] => [c, maxR - r]);
    const nextDot: [number, number] | undefined = cur.dot
      ? [cur.dot[1], maxR - cur.dot[0]]
      : undefined;
    cur = normalizeMarkedPoly(nextCells, nextDot);
  }
  return cur;
}

function flipMarkedH(
  cells: [number, number][],
  dot?: [number, number]
): { cells: [number, number][]; dot?: [number, number] } {
  const maxC = Math.max(...cells.map(([, c]) => c));
  const nextCells = cells.map(([r, c]): [number, number] => [r, maxC - c]);
  const nextDot: [number, number] | undefined = dot ? [dot[0], maxC - dot[1]] : undefined;
  return normalizeMarkedPoly(nextCells, nextDot);
}

function markedPolySig(p: { cells: [number, number][]; dot?: [number, number] }): string {
  const n = normalizeMarkedPoly(p.cells, p.dot);
  return `${n.cells.map(([r, c]) => `${r},${c}`).join(';')}|${n.dot ? `${n.dot[0]},${n.dot[1]}` : ''}`;
}

export function generateMarkedPolyRotQuestions(): QuizVisualQuestion[] {
  const out: QuizVisualQuestion[] = [];

  interface PolyRotConfig {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    cells: [number, number][];
    dot?: [number, number];
    rotSteps: 1 | 2 | 3; // 90, 180, 270 CW
    fill: string;
  }

  const configs: PolyRotConfig[] = [
    // --- 4 KOLAY (4-5 kareli belirgin asimetrik şekiller, bazılarında sarı işaret noktası) ---
    {
      id: 'pdf15-mrot-k-1',
      diff: 'kolay',
      cells: [[0, 0], [1, 0], [2, 0], [2, 1]],
      dot: [0, 0],
      rotSteps: 1,
      fill: C.purple,
    },
    {
      id: 'pdf15-mrot-k-2',
      diff: 'kolay',
      cells: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]],
      dot: [0, 0],
      rotSteps: 1,
      fill: C.sky,
    },
    {
      id: 'pdf15-mrot-k-3',
      diff: 'kolay',
      cells: [[0, 1], [1, 0], [1, 1], [2, 1], [2, 2]],
      dot: [0, 1],
      rotSteps: 3,
      fill: C.purple,
    },
    {
      id: 'pdf15-mrot-k-4',
      diff: 'kolay',
      cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1]],
      dot: [0, 2],
      rotSteps: 2,
      fill: C.emerald,
    },
    // --- 4 ZOR (5-6 kareli kiral şekiller + sarı nokta konumu tuzağı!) ---
    {
      id: 'pdf15-mrot-z-1',
      diff: 'zor',
      cells: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]],
      dot: [1, 0],
      rotSteps: 3,
      fill: C.purple,
    },
    {
      id: 'pdf15-mrot-z-2',
      diff: 'zor',
      cells: [[0, 1], [1, 1], [2, 0], [2, 1], [2, 2], [3, 2]],
      dot: [2, 0],
      rotSteps: 1,
      fill: C.violet,
    },
    {
      id: 'pdf15-mrot-z-3',
      diff: 'zor',
      cells: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 1]],
      dot: [1, 2],
      rotSteps: 2,
      fill: C.sky,
    },
    {
      id: 'pdf15-mrot-z-4',
      diff: 'zor',
      cells: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]],
      dot: [0, 0],
      rotSteps: 1,
      fill: C.purple,
    },
    // --- 4 ÇOK ZOR (6 kareli karmaşık şekiller — PDF 2.S/3.S sarı noktalı çok zorlar!) ---
    {
      id: 'pdf15-mrot-cz-1',
      diff: 'cok_zor',
      cells: [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]],
      dot: [1, 1],
      rotSteps: 3,
      fill: C.purple,
    },
    {
      id: 'pdf15-mrot-cz-2',
      diff: 'cok_zor',
      cells: [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 1]],
      dot: [0, 0],
      rotSteps: 1,
      fill: C.violet,
    },
    {
      id: 'pdf15-mrot-cz-3',
      diff: 'cok_zor',
      cells: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1], [2, 2]],
      dot: [1, 0],
      rotSteps: 2,
      fill: C.purple,
    },
    {
      id: 'pdf15-mrot-cz-4',
      diff: 'cok_zor',
      cells: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [1, 2]],
      dot: [2, 2],
      rotSteps: 3,
      fill: C.indigo ?? '#6366f1',
    },
  ];

  const ROT_DESC: Record<1 | 2 | 3, string> = {
    1: 'saat yönünde 90°',
    2: '180°',
    3: 'saat yönünün tersine 90°',
  };

  for (const cfg of configs) {
    const base = normalizeMarkedPoly(cfg.cells, cfg.dot);
    const allPureRotSigs = new Set<string>([
      markedPolySig(rotateMarkedCW(base.cells, base.dot, 0)),
      markedPolySig(rotateMarkedCW(base.cells, base.dot, 1)),
      markedPolySig(rotateMarkedCW(base.cells, base.dot, 2)),
      markedPolySig(rotateMarkedCW(base.cells, base.dot, 3)),
    ]);

    const answer = rotateMarkedCW(base.cells, base.dot, cfg.rotSteps);
    const flipped = flipMarkedH(base.cells, base.dot);

    // Çeldirici havuzu: ayna yansımaları (0, 90, 180, 270) + doğru döndürmede sarı noktanın yanlış kareye kayması
    const distractorPool: { cells: [number, number][]; dot?: [number, number] }[] = [
      rotateMarkedCW(flipped.cells, flipped.dot, 0),
      rotateMarkedCW(flipped.cells, flipped.dot, 1),
      rotateMarkedCW(flipped.cells, flipped.dot, 2),
      rotateMarkedCW(flipped.cells, flipped.dot, 3),
    ];

    // Aynı döndürülmüş şekil ama sarı nokta komşu başka bir karede!
    if (answer.dot) {
      for (const cell of answer.cells) {
        if (cell[0] !== answer.dot[0] || cell[1] !== answer.dot[1]) {
          distractorPool.push({ cells: answer.cells, dot: cell });
        }
      }
      const rotAlt = rotateMarkedCW(base.cells, base.dot, ((cfg.rotSteps + 1) % 4) as 0 | 1 | 2 | 3);
      for (const cell of rotAlt.cells) {
        if (!rotAlt.dot || cell[0] !== rotAlt.dot[0] || cell[1] !== rotAlt.dot[1]) {
          distractorPool.push({ cells: rotAlt.cells, dot: cell });
        }
      }
    }

    const seen = new Set<string>([...allPureRotSigs]);
    const wrongs: { cells: [number, number][]; dot?: [number, number] }[] = [];
    for (const cand of distractorPool) {
      const sig = markedPolySig(cand);
      if (!seen.has(sig)) {
        seen.add(sig);
        wrongs.push(cand);
      }
      if (wrongs.length === 3) break;
    }

    out.push({
      id: cfg.id,
      difficulty: cfg.diff,
      prompt: 'Üstteki şekil çevrilmeden (ters yüz edilmeden), yalnızca döndürülerek hangi konuma getirilebilir?',
      hint: 'Şekli aklında düzlem üzerinde çevir; hem çıkıntıların yönüne hem sarı noktanın hangi karede kaldığına dikkat et!',
      explanation: `Şekli ters yüz etmeden ${ROT_DESC[cfg.rotSteps]} döndürdüğümüzde doğru seçenek elde edilir; diğerleri ayna yansıması veya yanlış nokta konumudur.`,
      visualType: 'marked_poly_rot',
      visualData: { cells: base.cells, dot: base.dot, fill: cfg.fill },
      options: [
        { id: 'a', visual: { cells: answer.cells, dot: answer.dot, fill: cfg.fill }, isCorrect: true },
        { id: 'b', visual: { cells: wrongs[0].cells, dot: wrongs[0].dot, fill: cfg.fill }, isCorrect: false },
        { id: 'c', visual: { cells: wrongs[1].cells, dot: wrongs[1].dot, fill: cfg.fill }, isCorrect: false },
        { id: 'd', visual: { cells: wrongs[2].cells, dot: wrongs[2].dot, fill: cfg.fill }, isCorrect: false },
      ],
    });
  }

  return out;
}

// ============================================================================
// 7. 3×3×3 BÜYÜK KÜPE TAMAMLAMA (KAÇ KÜP EKLENMELİ? — cubes3d)
// Her sütun arkadan öne doğru azalan/eşit yükseklikte -> %100 görünür ve net!
// ============================================================================
export function generateCubesComplete3x3Questions(): QuizVisualQuestion[] {
  const specs: {
    id: string;
    diff: 'kolay' | 'zor' | 'cok_zor';
    heights: number[][];
  }[] = [
    // --- 4 KOLAY (Az eksik: 3-6 küp eksik, neredeyse tam 3×3×3 küp) ---
    {
      id: 'pdf15-cube3-k-1',
      diff: 'kolay',
      heights: [
        [3, 3, 3],
        [3, 3, 2],
        [3, 2, 1],
      ],
    },
    {
      id: 'pdf15-cube3-k-2',
      diff: 'kolay',
      heights: [
        [3, 3, 3],
        [3, 3, 3],
        [3, 2, 1],
      ],
    },
    {
      id: 'pdf15-cube3-k-3',
      diff: 'kolay',
      heights: [
        [3, 3, 3],
        [3, 2, 2],
        [3, 2, 2],
      ],
    },
    {
      id: 'pdf15-cube3-k-4',
      diff: 'kolay',
      heights: [
        [3, 3, 2],
        [3, 3, 2],
        [3, 3, 2],
      ],
    },
    // --- 4 ZOR (7-11 küp eksik, kademeli merdiven yapıları) ---
    {
      id: 'pdf15-cube3-z-1',
      diff: 'zor',
      heights: [
        [3, 3, 3],
        [3, 2, 1],
        [2, 1, 1],
      ],
    },
    {
      id: 'pdf15-cube3-z-2',
      diff: 'zor',
      heights: [
        [3, 3, 2],
        [3, 2, 2],
        [2, 1, 1],
      ],
    },
    {
      id: 'pdf15-cube3-z-3',
      diff: 'zor',
      heights: [
        [3, 3, 2],
        [2, 2, 2],
        [2, 2, 1],
      ],
    },
    {
      id: 'pdf15-cube3-z-4',
      diff: 'zor',
      heights: [
        [3, 3, 3],
        [2, 2, 1],
        [2, 1, 0],
      ],
    },
    // --- 4 ÇOK ZOR (12-16 küp eksik, derin basamaklı yapılar — PDF 3.S seviyesi!) ---
    {
      id: 'pdf15-cube3-cz-1',
      diff: 'cok_zor',
      heights: [
        [3, 3, 2],
        [3, 2, 1],
        [1, 0, 0],
      ],
    },
    {
      id: 'pdf15-cube3-cz-2',
      diff: 'cok_zor',
      heights: [
        [3, 2, 2],
        [2, 2, 1],
        [1, 1, 0],
      ],
    },
    {
      id: 'pdf15-cube3-cz-3',
      diff: 'cok_zor',
      heights: [
        [3, 3, 1],
        [2, 1, 1],
        [1, 1, 0],
      ],
    },
    {
      id: 'pdf15-cube3-cz-4',
      diff: 'cok_zor',
      heights: [
        [3, 2, 1],
        [3, 2, 1],
        [2, 1, 0],
      ],
    },
  ];

  return specs.map((s) => {
    const existing = s.heights.flat().reduce((acc, v) => acc + v, 0);
    const missing = 27 - existing;
    const wrongVals = Array.from(new Set([missing - 1, missing + 1, missing + 2, missing - 2, missing + 3]))
      .filter((v) => v > 0 && v !== missing)
      .slice(0, 3);

    return {
      id: s.id,
      difficulty: s.diff,
      prompt: 'Aşağıdaki yapıya en az kaç küp eklenirse 3×3×3’lük büyük bir küp elde edilir? (Hiçbir küp havada durmaz.)',
      hint: '3×3×3’lük büyük küpte toplam 27 birim küp vardır. Önce mevcut küpleri (görünmeyen alt katları unutma!) say, sonra 27’den çıkar!',
      explanation: `Yapıda sütun yükseklikleri toplamı ${existing} küptür. 3×3×3 büyük küp için 27 − ${existing} = ${missing} küp daha gerekir.`,
      visualType: 'cubes3d',
      visualData: { heights: s.heights },
      options: [
        { id: 'a', label: String(missing), isCorrect: true },
        { id: 'b', label: String(wrongVals[0]), isCorrect: false },
        { id: 'c', label: String(wrongVals[1]), isCorrect: false },
        { id: 'd', label: String(wrongVals[2]), isCorrect: false },
      ],
    };
  });
}

// ============================================================================
// ÖN TEST İÇİN 15-TEST PDF KARMA PAKETİ (12 Soru: 4K / 4Z / 4ÇZ)
// ============================================================================
export function generatePdf15OnTestMix(): QuizVisualQuestion[] {
  const m = generateMosaic2x2Questions();
  const cp = generateCommonPropertyQuestions();
  const gs = generateGridStarCollectQuestions();
  const ol = generateOrderLogicQuestions();
  const np = generateNumberPatternQuestions();
  const mp = generateMarkedPolyRotQuestions();
  const c3 = generateCubesComplete3x3Questions();

  const pick = (q: QuizVisualQuestion, suffix: string): QuizVisualQuestion => ({
    ...q,
    id: `pdf15-ot-${suffix}`,
  });

  return [
    // Kolay (4)
    pick(m[0], 'k-mos'),
    pick(cp[0], 'k-cprop'),
    pick(ol[0], 'k-olog'),
    pick(np[0], 'k-npat'),
    // Zor (4)
    pick(m[4], 'z-mos'),
    pick(gs[4], 'z-gstar'),
    pick(mp[4], 'z-mrot'),
    pick(c3[4], 'z-cube3'),
    // Çok Zor (4)
    pick(cp[8], 'cz-cprop'),
    pick(gs[8], 'cz-gstar'),
    pick(ol[8], 'cz-olog'),
    pick(np[8], 'cz-npat'),
  ];
}

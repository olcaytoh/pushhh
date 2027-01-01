// Cutout balık türleri ve aşamaları (Yavru -> Genç -> Yetişkin)
// Her 50 ödevde 1 ⭐ ve yeni balığa geçiş; her 3 ⭐ = 1 🏆 kupa!
export const POINTS_PER_FISH = 50;
export const STARS_PER_TROPHY = 3;

export function formatPrestigeIcons(trophies: number, stars: number): string {
  const safeTrophies = Math.max(0, Math.floor(trophies || 0));
  const safeStars = Math.max(0, Math.floor(stars || 0));
  const trophyText =
    safeTrophies <= 0
      ? ''
      : safeTrophies <= 3
      ? '🏆'.repeat(safeTrophies)
      : `🏆×${safeTrophies}`;
  const starText = safeStars > 0 ? '⭐'.repeat(safeStars) : '';
  return `${trophyText}${starText}`;
}

export interface CutoutStage {
  minHomework: number;
  stageIndex: number;
  imageSrc: string;
  stageName: string;
  badge: string;
  baseWidth: number;
}

export interface CutoutSpecies {
  id: string;
  name: string;
  stages: CutoutStage[];
}

export const CUTOUT_FISH_SPECIES: CutoutSpecies[] = [
  // 1. Balina Ailesi (Mevcut - cutouts)
  {
    id: 'balina',
    name: 'Balina Ailesi',
    stages: [
      {
        minHomework: 0,
        stageIndex: 1,
        imageSrc: '/cutouts/1_genc_hortumlu_balina.png',
        stageName: 'Yavru Hortumlu Balina',
        badge: '🐳',
        baseWidth: 49,
      },
      {
        minHomework: 10,
        stageIndex: 2,
        imageSrc: '/cutouts/2_mavi_balina.png',
        stageName: 'Genç Mavi Balina',
        badge: '🐋',
        baseWidth: 63,
      },
      {
        minHomework: 25,
        stageIndex: 3,
        imageSrc: '/cutouts/3_hortumlu_balina_yetiskin.png',
        stageName: 'Yetişkin Dev Balina',
        badge: '👑🐋',
        baseWidth: 81,
      },
    ],
  },
  // 2. İspermeçet Balinası Ailesi (Yeni - cutouts2)
  {
    id: 'ispermecet_balinasi',
    name: 'İspermeçet Balinası Ailesi',
    stages: [
      {
        minHomework: 0,
        stageIndex: 1,
        imageSrc: '/cutouts2/1_ispermecet_balinasi_genc.png',
        stageName: 'Yavru İspermeçet Balinası',
        badge: '🐋',
        baseWidth: 49,
      },
      {
        minHomework: 10,
        stageIndex: 2,
        imageSrc: '/cutouts2/2_sag_balina.png',
        stageName: 'Genç Sağ Balina',
        badge: '🐳',
        baseWidth: 63,
      },
      {
        minHomework: 25,
        stageIndex: 3,
        imageSrc: '/cutouts2/3_ispermecet_balinasi_yetiskin.png',
        stageName: 'Yetişkin Dev İspermeçet',
        badge: '👑🐋',
        baseWidth: 81,
      },
    ],
  },
  // 3. Kaplan Köpekbalığı Ailesi (Mevcut - cutouts)
  {
    id: 'kopekbaligi',
    name: 'Kaplan Köpekbalığı Ailesi',
    stages: [
      {
        minHomework: 0,
        stageIndex: 1,
        imageSrc: '/cutouts/4_kaplan_kopekbaligi_yavru.png',
        stageName: 'Yavru Kaplan Köpekbalığı',
        badge: '🦈',
        baseWidth: 47,
      },
      {
        minHomework: 10,
        stageIndex: 2,
        imageSrc: '/cutouts/5_kaplan_kopekbaligi_genc.png',
        stageName: 'Genç Kaplan Köpekbalığı',
        badge: '⚡🦈',
        baseWidth: 60,
      },
      {
        minHomework: 25,
        stageIndex: 3,
        imageSrc: '/cutouts/6_kaplan_kopekbaligi_yetiskin.png',
        stageName: 'Yetişkin Kaplan Köpekbalığı',
        badge: '👑🦈',
        baseWidth: 78,
      },
    ],
  },
  // 4. Boğa & Çekiç Başlı Köpekbalığı Ailesi (Yeni - cutouts2)
  {
    id: 'cekic_kopekbaligi',
    name: 'Çekiç Başlı Köpekbalığı Ailesi',
    stages: [
      {
        minHomework: 0,
        stageIndex: 1,
        imageSrc: '/cutouts2/4_boga_kopekbaligi.png',
        stageName: 'Yavru Boğa Köpekbalığı',
        badge: '🦈',
        baseWidth: 47,
      },
      {
        minHomework: 10,
        stageIndex: 2,
        imageSrc: '/cutouts2/5_cekic_basli_kopekbaligi_genc.png',
        stageName: 'Genç Çekiç Başlı Köpekbalığı',
        badge: '⚡🦈',
        baseWidth: 60,
      },
      {
        minHomework: 25,
        stageIndex: 3,
        imageSrc: '/cutouts2/6_cekic_basli_kopekbaligi_yetiskin.png',
        stageName: 'Yetişkin Dev Çekiç Başlı',
        badge: '👑🦈',
        baseWidth: 78,
      },
    ],
  },
  // 5. Pembe Yunus Ailesi (Mevcut - cutouts)
  {
    id: 'yunus',
    name: 'Pembe Yunus Ailesi',
    stages: [
      {
        minHomework: 0,
        stageIndex: 1,
        imageSrc: '/cutouts/7_pembe_yunus.png',
        stageName: 'Sevimli Pembe Yunus',
        badge: '🐬',
        baseWidth: 45,
      },
      {
        minHomework: 10,
        stageIndex: 2,
        imageSrc: '/cutouts/8_siset_burunlu_yunus_genc.png',
        stageName: 'Genç Şişe Burunlu Yunus',
        badge: '✨🐬',
        baseWidth: 59,
      },
      {
        minHomework: 25,
        stageIndex: 3,
        imageSrc: '/cutouts/9_siset_burunlu_yunus_yetiskin.png',
        stageName: 'Yetişkin Akrobat Yunus',
        badge: '👑🐬',
        baseWidth: 77,
      },
    ],
  },
  // 6. Şişe Burunlu Yunus Ailesi (Yeni - cutouts2)
  {
    id: 'sise_burun_yunus',
    name: 'Şişe Burunlu Okyanus Yunusu Ailesi',
    stages: [
      {
        minHomework: 0,
        stageIndex: 1,
        imageSrc: '/cutouts2/7_sise_burunlu_yunus_yavru.png',
        stageName: 'Yavru Şişe Burunlu Yunus',
        badge: '🐬',
        baseWidth: 45,
      },
      {
        minHomework: 10,
        stageIndex: 2,
        imageSrc: '/cutouts2/8_sise_burunlu_yunus_genc.png',
        stageName: 'Genç Okyanus Yunusu',
        badge: '✨🐬',
        baseWidth: 59,
      },
      {
        minHomework: 25,
        stageIndex: 3,
        imageSrc: '/cutouts2/9_sise_burunlu_yunus_yetiskin.png',
        stageName: 'Yetişkin Okyanus Yunusu',
        badge: '👑🐬',
        baseWidth: 77,
      },
    ],
  },
  // 7. Mürekkep Balığı Ailesi (Kalamar / Bioluminescent & Giant Squid)
  {
    id: 'murekkep_baligi',
    name: 'Mürekkep Balığı Ailesi',
    stages: [
      {
        minHomework: 0,
        stageIndex: 1,
        imageSrc: '/cutouts/murekkep_baligi_yavru.png',
        stageName: 'Yavru Mürekkep Balığı',
        badge: '🦑',
        baseWidth: 47,
      },
      {
        minHomework: 10,
        stageIndex: 2,
        imageSrc: '/cutouts/murekkep_baligi_genc.png',
        stageName: 'Genç Parlayan Mürekkep Balığı',
        badge: '✨🦑',
        baseWidth: 60,
      },
      {
        minHomework: 25,
        stageIndex: 3,
        imageSrc: '/cutouts/murekkep_baligi_yetiskin.png',
        stageName: 'Yetişkin Dev Mürekkep Balığı',
        badge: '👑🦑',
        baseWidth: 78,
      },
    ],
  },
];

// 23 kişilik sınıfta mürekkep balığına sahip 3 kız öğrenci (Aybüke Yaylak, Elif Su Tekin, Zeynep Koç)
export const SQUID_GIRL_STUDENT_IDS = new Set(['std_g2_1', 'std_g2_7', 'std_g2_22']);

export function isSquidGirlStudent(studentIdOrName?: string | null): boolean {
  if (!studentIdOrName) return false;
  const clean = studentIdOrName.trim().toLocaleLowerCase('tr');
  if (SQUID_GIRL_STUDENT_IDS.has(clean)) return true;
  return (
    clean === 'aybüke' || clean === 'aybuke' || clean.startsWith('aybüke ') || clean.startsWith('aybuke ') ||
    clean === 'elif su' || clean.startsWith('elif su ') || clean.startsWith('elif su') ||
    clean === 'zeynep koç' || clean === 'zeynep koc' || clean.startsWith('zeynep koç') || clean.startsWith('zeynep koc')
  );
}

// 50+ puan sonrası geçilen 5 yeni deniz canlısı (Yüklenen renkli çıkartma setinden seçilen 5 özel tür)
export const PRESTIGE_FISH_SPECIES: CutoutSpecies[] = [
  {
    id: 'palyaco_baligi',
    name: 'Palyaço Balığı',
    stages: [
      { minHomework: 0, stageIndex: 1, imageSrc: '/cutouts3/1_palyaco_baligi.png', stageName: 'Yavru Palyaço Balığı', badge: '🐠', baseWidth: 46 },
      { minHomework: 10, stageIndex: 2, imageSrc: '/cutouts3/1_palyaco_baligi.png', stageName: 'Genç Palyaço Balığı', badge: '✨🐠', baseWidth: 62 },
      { minHomework: 25, stageIndex: 3, imageSrc: '/cutouts3/1_palyaco_baligi.png', stageName: 'Yetişkin Palyaço Balığı', badge: '👑🐠', baseWidth: 80 },
    ],
  },
  {
    id: 'mavi_tang_baligi',
    name: 'Mavi Tang Balığı',
    stages: [
      { minHomework: 0, stageIndex: 1, imageSrc: '/cutouts3/2_mavi_tang_baligi.png', stageName: 'Yavru Mavi Tang', badge: '🐟', baseWidth: 46 },
      { minHomework: 10, stageIndex: 2, imageSrc: '/cutouts3/2_mavi_tang_baligi.png', stageName: 'Genç Mavi Tang', badge: '✨🐟', baseWidth: 62 },
      { minHomework: 25, stageIndex: 3, imageSrc: '/cutouts3/2_mavi_tang_baligi.png', stageName: 'Yetişkin Mavi Tang', badge: '👑🐟', baseWidth: 80 },
    ],
  },
  {
    id: 'deniz_kaplumbagasi',
    name: 'Deniz Kaplumbağası',
    stages: [
      { minHomework: 0, stageIndex: 1, imageSrc: '/cutouts3/3_deniz_kaplumbagasi.png', stageName: 'Yavru Deniz Kaplumbağası', badge: '🐢', baseWidth: 48 },
      { minHomework: 10, stageIndex: 2, imageSrc: '/cutouts3/3_deniz_kaplumbagasi.png', stageName: 'Genç Deniz Kaplumbağası', badge: '✨🐢', baseWidth: 64 },
      { minHomework: 25, stageIndex: 3, imageSrc: '/cutouts3/3_deniz_kaplumbagasi.png', stageName: 'Yetişkin Deniz Kaplumbağası', badge: '👑🐢', baseWidth: 82 },
    ],
  },
  {
    id: 'manta_vatozu',
    name: 'Manta Vatozu',
    stages: [
      { minHomework: 0, stageIndex: 1, imageSrc: '/cutouts3/4_manta_vatozu.png', stageName: 'Yavru Manta Vatozu', badge: '🌊', baseWidth: 48 },
      { minHomework: 10, stageIndex: 2, imageSrc: '/cutouts3/4_manta_vatozu.png', stageName: 'Genç Manta Vatozu', badge: '✨🌊', baseWidth: 64 },
      { minHomework: 25, stageIndex: 3, imageSrc: '/cutouts3/4_manta_vatozu.png', stageName: 'Yetişkin Manta Vatozu', badge: '👑🌊', baseWidth: 82 },
    ],
  },
  {
    id: 'beta_baligi',
    name: 'Beta Balığı',
    stages: [
      { minHomework: 0, stageIndex: 1, imageSrc: '/cutouts3/5_beta_baligi.png', stageName: 'Yavru Beta Balığı', badge: '🐡', baseWidth: 46 },
      { minHomework: 10, stageIndex: 2, imageSrc: '/cutouts3/5_beta_baligi.png', stageName: 'Genç Beta Balığı', badge: '✨🐡', baseWidth: 62 },
      { minHomework: 25, stageIndex: 3, imageSrc: '/cutouts3/5_beta_baligi.png', stageName: 'Yetişkin Beta Balığı', badge: '👑🐡', baseWidth: 80 },
    ],
  },
];

// Öğrenciye göre sabit ama rastgele görünümlü sayı üreteci (yenilemede balık değişmez)
function hashStudentSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getCutoutFishInfo(
  modelIndex: number = 0, 
  homeworkCount: number = 0,
  studentIdOrName?: string | null
) {
  const squidIdx = CUTOUT_FISH_SPECIES.findIndex(s => s.id === 'murekkep_baligi'); // 6
  // Normal balık türleri: Mürekkep balığı hariç İLK 6 TÜR (0..5)
  const regularSpeciesCount = squidIdx !== -1 ? squidIdx : 6;

  const count = Math.max(0, Math.floor(homeworkCount || 0));
  // Her 50 ödevde 1 tur (1 yıldız) tamamlanır ve yeni balığa geçilir; her 3 yıldızda 1 kupa!
  const cycleIndex = Math.floor(count / POINTS_PER_FISH);
  const cycleProgress = count % POINTS_PER_FISH; // 0..49 arası aktif balığın büyüme puanı
  const trophies = Math.floor(cycleIndex / STARS_PER_TROPHY);
  const stars = cycleIndex % STARS_PER_TROPHY;
  const neededForNextFish = POINTS_PER_FISH - cycleProgress;

  let species: CutoutSpecies;
  if (cycleIndex >= 1) {
    // 50+ puandan itibaren herkes 5 yeni balıktan rastgele (öğrenciye özel karıştırılmış) birine geçer,
    // sonraki her 50 puanda aynı balığı üst üste vermeden diğer yeni balıklara geçer.
    const seedKey = (studentIdOrName && studentIdOrName.trim()) || `idx_${modelIndex}`;
    const h = hashStudentSeed(seedKey);
    const poolLen = PRESTIGE_FISH_SPECIES.length; // 5 (asal)
    const startIdx = h % poolLen;
    const step = 1 + ((h >>> 3) % (poolLen - 1)); // 1..4 arası adım (5 ile aralarında asal -> 5 türü de gezer)
    const prestigeIdx = (startIdx + (cycleIndex - 1) * step) % poolLen;
    species = PRESTIGE_FISH_SPECIES[prestigeIdx];
  } else {
    // İlk tur (0-49 puan): Mevcut akvaryum balıkları (3 kız öğrenci için özel Mürekkep Balığı korunur)
    const isSquidStudent = isSquidGirlStudent(studentIdOrName) && squidIdx !== -1;
    const speciesIdx = isSquidStudent
      ? squidIdx
      : Math.abs(modelIndex) % regularSpeciesCount;
    species = CUTOUT_FISH_SPECIES[speciesIdx];
  }

  // Aktif 50'lik tur içindeki büyüme aşaması (0-9: Yavru, 10-24: Genç, 25-49: Yetişkin)
  let currentStage = species.stages[0];
  for (let i = species.stages.length - 1; i >= 0; i--) {
    if (cycleProgress >= species.stages[i].minHomework) {
      currentStage = species.stages[i];
      break;
    }
  }

  // Sonraki aşamaya kalan ödev (50'lik tur içinde)
  const stageIdx = species.stages.indexOf(currentStage);
  let nextStageMin: number | null = null;
  let nextStageName: string | null = null;
  let neededForNext: number = 0;

  if (stageIdx < species.stages.length - 1) {
    nextStageMin = species.stages[stageIdx + 1].minHomework;
    nextStageName = species.stages[stageIdx + 1].stageName;
    neededForNext = Math.max(1, nextStageMin - cycleProgress);
  }

  // Ekranda taşmayı önleyen 50 puanlık kompakt büyüme ölçeği:
  // 0/50 -> 44px (yavru), 49/50 -> 108px (yetişkin); 50 olunca yeni balığa geçip 44px'ten başlar!
  const BASE_WIDTH = 44;
  const MAX_WIDTH = 108;
  const calculatedWidth = Math.round(
    BASE_WIDTH + (cycleProgress / (POINTS_PER_FISH - 1)) * (MAX_WIDTH - BASE_WIDTH)
  );

  return {
    speciesId: species.id,
    speciesName: species.name,
    stageIndex: currentStage.stageIndex,
    stageName: currentStage.stageName,
    badge: currentStage.badge,
    imageSrc: currentStage.imageSrc,
    calculatedWidth,
    nextStageMin,
    nextStageName,
    neededForNext,
    isMaxStage: stageIdx === species.stages.length - 1,
    cycleIndex,
    cycleProgress,
    stars,
    trophies,
    neededForNextFish,
  };
}

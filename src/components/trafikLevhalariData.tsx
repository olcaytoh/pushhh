import React from 'react';

export type TrafficCategoryId = 'bilgi' | 'uyari' | 'yasak' | 'mecburi';

export type TrafficSignId =
  | 'yaya_gecidi_mavi'
  | 'okul_gecidi_mavi'
  | 'alt_gecit'
  | 'ust_gecit'
  | 'yaya_gecidi_ucgen'
  | 'okul_gecidi_ucgen'
  | 'isikli_isaret'
  | 'bisiklet_giremez'
  | 'yaya_giremez'
  | 'mecburi_bisiklet'
  | 'mecburi_yaya';

export interface TrafficCategoryMeta {
  id: TrafficCategoryId;
  title: string;
  shortTitle: string;
  shapeHint: string;
  summary: string;
  headerBg: string;
  borderColor: string;
  accentText: string;
  badgeBg: string;
}

export const TRAFFIC_CATEGORIES: Record<TrafficCategoryId, TrafficCategoryMeta> = {
  bilgi: {
    id: 'bilgi',
    title: 'Yayalara Bilgi Veren Levhalar',
    shortTitle: 'Yayalara Bilgi Verir',
    shapeHint: 'Mavi Kare',
    summary: 'Karşıya güvenle geçebileceğimiz yerleri gösterir.',
    headerBg: 'from-sky-600 to-blue-700',
    borderColor: 'border-sky-400',
    accentText: 'text-sky-700',
    badgeBg: 'bg-sky-600'
  },
  uyari: {
    id: 'uyari',
    title: 'Sürücüleri Uyaran Levhalar',
    shortTitle: 'Sürücüleri Uyarır',
    shapeHint: 'Kırmızı Üçgen',
    summary: 'Sürücüleri ilerideki geçit ve ışıklar için uyarır; hızlarını azaltırlar.',
    headerBg: 'from-amber-600 to-orange-700',
    borderColor: 'border-amber-400',
    accentText: 'text-amber-700',
    badgeBg: 'bg-amber-600'
  },
  yasak: {
    id: 'yasak',
    title: 'Yasakları Bildiren Levhalar',
    shortTitle: 'Yasak Bildirir',
    shapeHint: 'Kırmızı Çember',
    summary: 'Yapılması yasak olan davranışları gösterir.',
    headerBg: 'from-rose-600 to-red-700',
    borderColor: 'border-rose-400',
    accentText: 'text-rose-700',
    badgeBg: 'bg-rose-600'
  },
  mecburi: {
    id: 'mecburi',
    title: 'Kullanılacak Yolu Gösteren Levhalar',
    shortTitle: 'Kullanılacak Yol',
    shapeHint: 'Mavi Daire',
    summary: 'Yayaların ve bisikletlilerin kullanması gereken yolu gösterir.',
    headerBg: 'from-emerald-600 to-teal-700',
    borderColor: 'border-emerald-400',
    accentText: 'text-emerald-700',
    badgeBg: 'bg-emerald-600'
  }
};

export interface TrafficSignInfo {
  id: TrafficSignId;
  name: string;
  shortName: string;
  category: TrafficCategoryId;
  shapeLabel: string;
  meaning: string;
  shortHint: string;
}

export const TRAFFIC_SIGNS: Record<TrafficSignId, TrafficSignInfo> = {
  yaya_gecidi_mavi: {
    id: 'yaya_gecidi_mavi',
    name: 'Yaya Geçidi (Bilgi)',
    shortName: 'Yaya Geçidi',
    category: 'bilgi',
    shapeLabel: 'Mavi Kare',
    meaning: 'Yaya geçidinin yerini gösterir. Buradan kontrollü olarak karşıya geçebiliriz.',
    shortHint: 'Yayalara güvenli geçiş yerini gösterir'
  },
  okul_gecidi_mavi: {
    id: 'okul_gecidi_mavi',
    name: 'Okul Geçidi (Bilgi)',
    shortName: 'Okul Geçidi',
    category: 'bilgi',
    shapeLabel: 'Mavi Kare',
    meaning: 'Okul geçidinin yerini gösterir. Buradan kontrollü olarak karşıya geçebiliriz.',
    shortHint: 'Okul önündeki güvenli geçişi gösterir'
  },
  alt_gecit: {
    id: 'alt_gecit',
    name: 'Alt Geçit',
    shortName: 'Alt Geçit',
    category: 'bilgi',
    shapeLabel: 'Mavi Kare',
    meaning: 'Yayaların yolun altından güvenle karşıya geçebileceğini gösterir.',
    shortHint: 'Merdivenle yolun altından geçiş'
  },
  ust_gecit: {
    id: 'ust_gecit',
    name: 'Üst Geçit',
    shortName: 'Üst Geçit',
    category: 'bilgi',
    shapeLabel: 'Mavi Kare',
    meaning: 'Yayaların yolun üstünden güvenle karşıya geçebileceğini gösterir.',
    shortHint: 'Merdivenle yolun üstünden geçiş'
  },
  yaya_gecidi_ucgen: {
    id: 'yaya_gecidi_ucgen',
    name: 'Yaya Geçidi (Uyarı)',
    shortName: 'Yaya Geçidi Uyarısı',
    category: 'uyari',
    shapeLabel: 'Kırmızı Üçgen',
    meaning: 'Sürücüleri ileride yaya geçidi olduğu konusunda uyarır, hızlarını azaltırlar.',
    shortHint: 'Sürücüye ileride yaya geçidi olduğunu söyler'
  },
  okul_gecidi_ucgen: {
    id: 'okul_gecidi_ucgen',
    name: 'Okul Geçidi (Uyarı)',
    shortName: 'Okul Geçidi Uyarısı',
    category: 'uyari',
    shapeLabel: 'Kırmızı Üçgen',
    meaning: 'Sürücüleri ileride okul geçidi olduğu konusunda uyarır.',
    shortHint: 'Sürücüyü öğrenciler geçebilir diye uyarır'
  },
  isikli_isaret: {
    id: 'isikli_isaret',
    name: 'Işıklı İşaret Cihazı',
    shortName: 'Işıklı İşaret Cihazı',
    category: 'uyari',
    shapeLabel: 'Kırmızı Üçgen',
    meaning: 'Sürücüleri ileride trafik ışıkları (ışıklı işaret cihazı) bulunduğu konusunda uyarır.',
    shortHint: 'İleride trafik lambası olduğunu bildirir'
  },
  bisiklet_giremez: {
    id: 'bisiklet_giremez',
    name: 'Bisiklet Giremez',
    shortName: 'Bisiklet Giremez',
    category: 'yasak',
    shapeLabel: 'Kırmızı Çember',
    meaning: 'Bu yolda bisiklet sürmek yasaktır.',
    shortHint: 'Bisiklet girişinin yasak olduğu yol'
  },
  yaya_giremez: {
    id: 'yaya_giremez',
    name: 'Yaya Giremez',
    shortName: 'Yaya Giremez',
    category: 'yasak',
    shapeLabel: 'Kırmızı Çember',
    meaning: 'Bu yola yayaların girmesi yasaktır.',
    shortHint: 'Yayaların girmesinin yasak olduğu yol'
  },
  mecburi_bisiklet: {
    id: 'mecburi_bisiklet',
    name: 'Mecburi Bisiklet Yolu',
    shortName: 'Mecburi Bisiklet Yolu',
    category: 'mecburi',
    shapeLabel: 'Mavi Daire',
    meaning: 'Bisiklet sürmek için bu yol kullanılmalıdır.',
    shortHint: 'Bisikletliler bu yolu kullanmalıdır'
  },
  mecburi_yaya: {
    id: 'mecburi_yaya',
    name: 'Mecburi Yaya Yolu',
    shortName: 'Mecburi Yaya Yolu',
    category: 'mecburi',
    shapeLabel: 'Mavi Daire',
    meaning: 'Yayalar yürümek için bu yolu kullanmalıdır.',
    shortHint: 'Yayalar yürümek için bu yolu kullanır'
  }
};

export const TRAFFIC_SIGN_LIST: TrafficSignInfo[] = Object.values(TRAFFIC_SIGNS);

// ─── EXACT 11 PRIMARY-SCHOOL TRAFFIC SIGNS FROM USER'S images.png ───────────

export const TRAFFIC_SIGN_IMAGES: Record<TrafficSignId, string> = {
  yaya_gecidi_mavi: '/assets/trafik/yaya_gecidi_mavi.png',
  okul_gecidi_mavi: '/assets/trafik/okul_gecidi_mavi.png',
  alt_gecit: '/assets/trafik/alt_gecit.png',
  ust_gecit: '/assets/trafik/ust_gecit.png',
  yaya_gecidi_ucgen: '/assets/trafik/yaya_gecidi_ucgen.png',
  okul_gecidi_ucgen: '/assets/trafik/okul_gecidi_ucgen.png',
  isikli_isaret: '/assets/trafik/isikli_isaret.png',
  bisiklet_giremez: '/assets/trafik/bisiklet_giremez.png',
  yaya_giremez: '/assets/trafik/yaya_giremez.png',
  mecburi_bisiklet: '/assets/trafik/mecburi_bisiklet.png',
  mecburi_yaya: '/assets/trafik/mecburi_yaya.png'
};

export const TrafficSignSvg: React.FC<{ signId: TrafficSignId; className?: string }> = ({
  signId,
  className = 'w-20 h-20'
}) => {
  const info = TRAFFIC_SIGNS[signId];
  return (
    <img
      src={TRAFFIC_SIGN_IMAGES[signId]}
      alt={info.name}
      draggable={false}
      className={`${className} object-contain select-none pointer-events-none rounded-lg`}
    />
  );
};

// ─── SORU TİPİ: 4 LEVHA ↔ 4 LEVHA ADI (SÜRÜKLE-BIRAK) ────────────────────────

export interface TrafikQuestion {
  id: string;
  /** Soldaki 4 levha (sabit sıra). Her biri bir bırakma kutusudur. */
  signs: TrafficSignId[];
  /** Sağdaki 4 ad kartı için karıştırma tohumu. */
  shuffleSeed: number;
}

export const QUESTION_TITLE = 'Levhaları adlarıyla eşleştir!';

function randomShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Her oturumda, 11 levhadan her seferinde farklı 4'lü kümelerle
 * `totalCount` soru üretir. Levhalar sorulara dengeli dağıtılır.
 */
export function buildTrafikSessionQuestions(
  totalCount = 25,
  extraExcludeIds: string[] = []
): TrafikQuestion[] {
  const allIds = TRAFFIC_SIGN_LIST.map(s => s.id);
  const usedKeys = new Set<string>(extraExcludeIds);
  const useCount: Record<string, number> = Object.fromEntries(allIds.map(id => [id, 0]));
  const result: TrafikQuestion[] = [];

  let guard = 0;
  while (result.length < totalCount && guard < 5000) {
    guard++;
    // En az kullanılan levhalar öncelikli olsun (dengeli dağılım)
    const sorted = randomShuffle(allIds).sort((a, b) => useCount[a] - useCount[b]);
    const pool = sorted.slice(0, 7);
    const picked = randomShuffle(pool).slice(0, 4);
    const key = [...picked].sort().join('|');
    if (usedKeys.has(key)) continue;
    usedKeys.add(key);
    picked.forEach(id => (useCount[id] += 1));
    result.push({
      id: key,
      signs: picked,
      shuffleSeed: Math.floor(Math.random() * 100000)
    });
  }

  return result;
}

export const TRAFIK_QUESTIONS: TrafikQuestion[] = buildTrafikSessionQuestions(25);

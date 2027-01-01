import type { Student } from '../../types/student';

export type NewActivityId =
  | 'simetri_aynasi'
  | 'cetvel_iletki'
  | 'sayi_dogrusu'
  | 'cetele_grafik'
  | 'elektrik_devresi'
  | 'miknatis_madde'
  | 'es_zit_eslestir'
  | 'hizli_okuma'
  | 'deprem_cantasi'
  | 'turkiye_yonler'
  | 'eldeli_toplama_gorsel'
  | 'onluk_bozmali_cikarma_gorsel'
  | 'paralarla_onluk_bozma'
  | 'kar_parkuru_cikarma_yarisi'
  | 'ailenin_onemi'
  | 'nezaket_gorgu_kurallari'
  | 'kisaltmalar_yazimi';

export interface NewActivityMeta {
  id: NewActivityId;
  title: string;
  shortTitle: string;
  subject: string;
  grades: (1 | 2 | 3 | 4)[];
  emoji: string;
  summary: string;
  accentGradient: string;
}

export const NEW_ACTIVITIES_META: Record<NewActivityId, NewActivityMeta> = {
  eldeli_toplama_gorsel: {
    id: 'eldeli_toplama_gorsel',
    title: 'Eldeli Toplama (Dokunarak)',
    shortTitle: 'Eldeli Toplama',
    subject: 'Matematik',
    grades: [2],
    emoji: '✋',
    summary: 'Renkli gölgeli rakamlara ve kutulara dokunarak eldeli toplama adımlarını tamamla (toplam ≤ 99).',
    accentGradient: 'from-cyan-500 to-teal-600',
  },
  onluk_bozmali_cikarma_gorsel: {
    id: 'onluk_bozmali_cikarma_gorsel',
    title: 'Onluk Bozarak Çıkarma (Dokunarak)',
    shortTitle: 'Onluk Bozarak Çıkarma',
    subject: 'Matematik',
    grades: [2],
    emoji: '🧮',
    summary: 'Komşudan 1 onluk alıp renkli gölgeli rakamlara dokunarak çıkarma işlemini tamamla.',
    accentGradient: 'from-teal-500 to-purple-600',
  },
  paralarla_onluk_bozma: {
    id: 'paralarla_onluk_bozma',
    title: 'Paralarla Onluk Bozma',
    shortTitle: 'Paralarla Onluk Bozma',
    subject: 'Matematik',
    grades: [2],
    emoji: '💵',
    summary: '10 TL kağıt para ve 1 TL madeni paralarla komşudan onluk alarak çıkarma işlemini yap.',
    accentGradient: 'from-emerald-500 to-amber-500',
  },
  kar_parkuru_cikarma_yarisi: {
    id: 'kar_parkuru_cikarma_yarisi',
    title: 'Kar Parkuru: Çıkarma Yarışı',
    shortTitle: 'Çıkarma Yarışı',
    subject: 'Matematik',
    grades: [2],
    emoji: '⛷️',
    summary: 'Engellerden kaç, doğru sonucun kapısından geç! 1–3 kişilik kar parkuru çıkarma yarışı.',
    accentGradient: 'from-sky-500 to-blue-600',
  },
  ailenin_onemi: {
    id: 'ailenin_onemi',
    title: 'Ailenin Önemi',
    shortTitle: 'Ailenin Önemi',
    subject: 'Hayat Bilgisi',
    grades: [2],
    emoji: '❤️',
    summary: 'Boşluk doldurma ve eşleştirme ile aile bağları, sevgi, saygı ve yardımlaşmayı keşfet.',
    accentGradient: 'from-rose-500 to-amber-500',
  },
  nezaket_gorgu_kurallari: {
    id: 'nezaket_gorgu_kurallari',
    title: 'Nezaket ve Görgü Kuralları',
    shortTitle: 'Nezaket & Görgü',
    subject: 'Hayat Bilgisi',
    grades: [2],
    emoji: '🤝',
    summary: 'Boşluk doldurma, eşleştirme ve gruplama ile nezaket ve görgü kurallarını ayırt et.',
    accentGradient: 'from-sky-500 to-emerald-500',
  },
  simetri_aynasi: {
    id: 'simetri_aynasi',
    title: 'Simetri Aynası ve Desen Tamamlama',
    shortTitle: 'Simetri Aynası',
    subject: 'Matematik',
    grades: [2, 3, 4],
    emoji: '🪞',
    summary: 'Ayna doğrusuna göre şeklin diğer yarısını boya ve simetri doğrusunu bul.',
    accentGradient: 'from-violet-500 to-indigo-600',
  },
  cetvel_iletki: {
    id: 'cetvel_iletki',
    title: 'Sanal Cetvel ve İletki Atölyesi',
    shortTitle: 'Cetvel & İletki',
    subject: 'Matematik',
    grades: [2, 3, 4],
    emoji: '📏',
    summary: 'Sanal cetvelle nesneleri cm/mm ölç, iletkiyle dar·dik·geniş açıları kur.',
    accentGradient: 'from-amber-500 to-orange-600',
  },
  sayi_dogrusu: {
    id: 'sayi_dogrusu',
    title: 'Sayı Doğrusunda Zıplama',
    shortTitle: 'Sayı Doğrusu',
    subject: 'Matematik',
    grades: [1, 2, 3],
    emoji: '🐸',
    summary: 'Kurbağayla ileri-geri zıplayarak toplama, çıkarma, çarpma ve kesirleri keşfet.',
    accentGradient: 'from-emerald-500 to-teal-600',
  },
  cetele_grafik: {
    id: 'cetele_grafik',
    title: 'Çetele Tablosu ve Sütun Grafiği',
    shortTitle: 'Çetele & Grafik',
    subject: 'Matematik',
    grades: [2, 3, 4],
    emoji: '📊',
    summary: 'Verileri çeteleyle say, sütun grafiğini oluştur ve grafiği yorumla.',
    accentGradient: 'from-sky-500 to-blue-600',
  },
  elektrik_devresi: {
    id: 'elektrik_devresi',
    title: 'Basit Elektrik Devresi Laboratuvarı',
    shortTitle: 'Elektrik Devresi',
    subject: 'Fen Bilimleri',
    grades: [3, 4],
    emoji: '💡',
    summary: 'Pil, anahtar ve ampulle devreyi kur; iletken ve yalıtkan maddeleri test et.',
    accentGradient: 'from-yellow-500 to-amber-600',
  },
  miknatis_madde: {
    id: 'miknatis_madde',
    title: 'Mıknatıs ve Maddenin Halleri Deneyi',
    shortTitle: 'Mıknatıs & Madde',
    subject: 'Fen Bilimleri',
    grades: [3, 4],
    emoji: '🧲',
    summary: 'Kutupları dene, yüzen-batan cisimleri gözlemle, katı·sıvı·gazları ayır.',
    accentGradient: 'from-rose-500 to-red-600',
  },
  es_zit_eslestir: {
    id: 'es_zit_eslestir',
    title: 'Eş & Zıt Anlamlı Sürükle-Bırak',
    shortTitle: 'Eş & Zıt Anlam',
    subject: 'Türkçe',
    grades: [2, 3, 4],
    emoji: '🔤',
    summary: '4 kelimeyi karşısındaki eş veya zıt anlamlısına sürükleyip eşleştir.',
    accentGradient: 'from-fuchsia-500 to-purple-600',
  },
  hizli_okuma: {
    id: 'hizli_okuma',
    title: 'Hızlı Okuma ve Göz Egzersizi',
    shortTitle: 'Hızlı Okuma',
    subject: 'Türkçe',
    grades: [1, 2, 3, 4],
    emoji: '👀',
    summary: 'Takistoskop, kelime piramidi ve göz takip noktasıyla okuma hızını geliştir.',
    accentGradient: 'from-cyan-500 to-sky-600',
  },
  kisaltmalar_yazimi: {
    id: 'kisaltmalar_yazimi',
    title: 'Kısaltmaların Yazımı',
    shortTitle: 'Kısaltmalar',
    subject: 'Türkçe',
    grades: [2],
    emoji: '✂️',
    summary: 'Defter notu, eşleştirme, noktalı/noktasız avı ve ek getirme testiyle kısaltmaları öğren.',
    accentGradient: 'from-indigo-500 to-blue-600',
  },
  deprem_cantasi: {
    id: 'deprem_cantasi',
    title: 'Deprem Çantası ve Afet Güvenliği',
    shortTitle: 'Deprem Çantası',
    subject: 'Hayat Bilgisi',
    grades: [2, 3, 4],
    emoji: '🎒',
    summary: 'Afet çantasına gerekli eşyaları yerleştir ve güvenlik senaryolarını çöz.',
    accentGradient: 'from-orange-500 to-red-600',
  },
  turkiye_yonler: {
    id: 'turkiye_yonler',
    title: 'Türkiye Haritası ve Yön Bulma',
    shortTitle: 'Türkiye & Yönler',
    subject: 'Sosyal Bilgiler',
    grades: [3, 4],
    emoji: '🧭',
    summary: 'Pusula ve doğa ipuçlarıyla yönleri bul, Türkiye’nin 7 bölgesini yerleştir.',
    accentGradient: 'from-teal-500 to-emerald-600',
  },
};

export const NEW_ACTIVITY_IDS = Object.keys(NEW_ACTIVITIES_META) as NewActivityId[];

export function isNewActivityId(value: string): value is NewActivityId {
  return value in NEW_ACTIVITIES_META;
}

export interface NewActivityCommonProps {
  grade: number;
  onClose: () => void;
  onGoHome: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (path: string) => void;
  students?: Student[];
  selectedStudentId?: string | null;
  selectedStudentIds?: (string | null)[];
  onSelectStudent?: (id: string | null) => void;
  onSelectStudentForPlayer?: (pIdx: number, id: string | null) => void;
  onOpenRoster?: () => void;
  playerCount?: 1 | 2 | 3;
  onAnswerRecorded?: (isCorrect: boolean, playerIdx: number) => void;
  onGameCompleted?: (winnerIdx: number, playerCount: number) => void;
}

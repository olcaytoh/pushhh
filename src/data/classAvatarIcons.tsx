import React from 'react';
import { Student } from '../types/student';
import {
  CustomAvatarLibrary,
  getCustomAvatarLibrarySync,
} from '../utils/customClassAvatars';

export type AvatarGenderFit = 'female' | 'male' | 'neutral';

export interface ClassMonsterAvatar {
  id: string;
  label: string;
  genderFit: AvatarGenderFit;
  /** public/sinif2 klasöründeki şeffaf PNG veya otomatik 220×220 boyutlandırılmış özel görsel */
  imageUrl: string;
  isCustom?: boolean;
  isOverridden?: boolean;
  folderName?: string;
}

/**
 * public/sinif2 klasöründeki 25 şeffaf PNG sınıf karakteri ve cinsiyet/stil eşleştirmeleri.
 */
export const CLASS_MONSTER_AVATARS: ClassMonsterAvatar[] = [
  { id: 'tiger_cub', label: 'Yavru Kaplan', genderFit: 'neutral', imageUrl: '/sinif2/01_kaplan.png' },
  { id: 'soccer_blonde', label: 'Futbolcu #10', genderFit: 'male', imageUrl: '/sinif2/02_futbolcu_cocuk_10.png' },
  { id: 'green_dino', label: 'Minik Dinozor', genderFit: 'male', imageUrl: '/sinif2/03_dinozor.png' },
  { id: 'penguin_fire', label: 'İtfaiyeci Penguen', genderFit: 'neutral', imageUrl: '/sinif2/04_itfaiyeci_penguen.png' },
  { id: 'panda_police', label: 'Polis Panda', genderFit: 'neutral', imageUrl: '/sinif2/05_polis_panda.png' },
  { id: 'husky_puppy', label: 'Sevimli Husky', genderFit: 'female', imageUrl: '/sinif2/06_husky_kopek.png' },
  { id: 'winking_fox', label: 'Şirin Tilki', genderFit: 'female', imageUrl: '/sinif2/07_tilki.png' },
  { id: 'baby_elephant', label: 'Minik Fil', genderFit: 'female', imageUrl: '/sinif2/08_fil.png' },
  { id: 'basketball_boy', label: 'Basketbolcu #23', genderFit: 'male', imageUrl: '/sinif2/09_basketbolcu_cocuk_23.png' },
  { id: 'giraffe_scarf', label: 'Atkılı Zürafa', genderFit: 'female', imageUrl: '/sinif2/10_zurafa.png' },
  { id: 'bear_soldier', label: 'Asker Ayı', genderFit: 'male', imageUrl: '/sinif2/11_asker_ayi.png' },
  { id: 'super_kitten', label: 'Süper Kedi', genderFit: 'female', imageUrl: '/sinif2/12_super_kahraman_kedi.png' },
  { id: 'volleyball_girl', label: 'Voleybolcu Kız', genderFit: 'female', imageUrl: '/sinif2/13_voleybolcu_kiz_5.png' },
  { id: 'bunny_basketball', label: 'Basketbolcu Tavşan', genderFit: 'female', imageUrl: '/sinif2/14_basketbolcu_tavsan_23.png' },
  { id: 'wise_owl', label: 'Bilge Baykuş', genderFit: 'female', imageUrl: '/sinif2/15_mezun_baykus.png' },
  { id: 'race_car', label: 'Yarış Arabası', genderFit: 'male', imageUrl: '/sinif2/16_yaris_arabasi.png' },
  { id: 'lamb_referee', label: 'Şirin Kuzu', genderFit: 'female', imageUrl: '/sinif2/17_hakem_kuzu.png' },
  { id: 'hedgehog_hoodie', label: 'Neşeli Kirpi', genderFit: 'male', imageUrl: '/sinif2/18_kirpi.png' },
  { id: 'super_raccoon', label: 'Süper Rakun', genderFit: 'male', imageUrl: '/sinif2/19_kahraman_rakun.png' },
  { id: 'blue_dragon', label: 'Mavi Ejderha', genderFit: 'neutral', imageUrl: '/sinif2/20_mavi_ejderha.png' },
  { id: 'builder_boy', label: 'Minik Mühendis', genderFit: 'male', imageUrl: '/sinif2/21_tamirci_cocuk.png' },
  { id: 'knight_boy', label: 'Cesur Şövalye', genderFit: 'male', imageUrl: '/sinif2/22_sovalye.png' },
  { id: 'astronaut_boy', label: 'Minik Astronot', genderFit: 'male', imageUrl: '/sinif2/23_astronot.png' },
  { id: 'ninja_boy', label: 'Minik Ninja', genderFit: 'male', imageUrl: '/sinif2/24_ninja.png' },
  { id: 'soccer_brunette', label: 'Futbolcu Çocuk', genderFit: 'male', imageUrl: '/sinif2/25_futbolcu_cocuk.png' },
];

const AVATAR_BY_ID = new Map<string, ClassMonsterAvatar>(
  CLASS_MONSTER_AVATARS.map((av) => [av.id, av])
);

/** Hazır 25 karakteri varsa kullanıcının değiştirdiği görsellerle birlikte döndürür. */
export function getEffectiveBuiltInAvatars(
  library?: CustomAvatarLibrary
): ClassMonsterAvatar[] {
  const lib = library || getCustomAvatarLibrarySync();
  return CLASS_MONSTER_AVATARS.map((av) => {
    const overrideUrl = lib.builtInOverrides[av.id];
    if (!overrideUrl) return av;
    return {
      ...av,
      imageUrl: overrideUrl,
      isOverridden: true,
    };
  });
}

/** Kullanıcının klasörden/bilgisayardan eklediği tüm özel karakterleri döndürür. */
export function getCustomClassMonsterAvatars(
  library?: CustomAvatarLibrary
): ClassMonsterAvatar[] {
  const lib = library || getCustomAvatarLibrarySync();
  return lib.customAvatars.map((item) => ({
    id: item.id,
    label: item.label,
    genderFit: 'neutral' as AvatarGenderFit,
    imageUrl: item.imageUrl,
    isCustom: true,
    folderName: item.folderName,
  }));
}

/** Özel + hazır tüm sınıf karakterlerini tek listede döndürür. */
export function getAllClassAvatars(
  library?: CustomAvatarLibrary
): ClassMonsterAvatar[] {
  return [
    ...getCustomClassMonsterAvatars(library),
    ...getEffectiveBuiltInAvatars(library),
  ];
}

/** Verilen avatar ID'sini önce özel kütüphanede, sonra hazır 25 karakterde (override dahil) arar. */
export function resolveClassAvatarById(
  avatarId: string | undefined | null,
  library?: CustomAvatarLibrary
): ClassMonsterAvatar | null {
  if (!avatarId) return null;
  const lib = library || getCustomAvatarLibrarySync();

  const customMatch = lib.customAvatars.find((c) => c.id === avatarId);
  if (customMatch) {
    return {
      id: customMatch.id,
      label: customMatch.label,
      genderFit: 'neutral',
      imageUrl: customMatch.imageUrl,
      isCustom: true,
      folderName: customMatch.folderName,
    };
  }

  const builtIn = AVATAR_BY_ID.get(avatarId);
  if (builtIn) {
    const overrideUrl = lib.builtInOverrides[builtIn.id];
    if (overrideUrl) {
      return { ...builtIn, imageUrl: overrideUrl, isOverridden: true };
    }
    return builtIn;
  }

  return null;
}

// Kız isimleri için uygun (erkek insan / asker / yarış arabası içermeyen) 13 sevimli karakter
const FEMALE_AVATAR_POOL: string[] = [
  'volleyball_girl',
  'winking_fox',
  'giraffe_scarf',
  'super_kitten',
  'lamb_referee',
  'bunny_basketball',
  'baby_elephant',
  'husky_puppy',
  'wise_owl',
  'tiger_cub',
  'panda_police',
  'blue_dragon',
  'penguin_fire',
];

// Erkek isimleri için uygun (kız voleybolcu içermeyen) 15 sporcu/kahraman/sevimli karakter
const MALE_AVATAR_POOL: string[] = [
  'soccer_blonde',
  'basketball_boy',
  'soccer_brunette',
  'astronaut_boy',
  'knight_boy',
  'ninja_boy',
  'builder_boy',
  'race_car',
  'green_dino',
  'bear_soldier',
  'super_raccoon',
  'hedgehog_hoodie',
  'penguin_fire',
  'tiger_cub',
  'panda_police',
];

const NEUTRAL_AVATAR_POOL: string[] = [
  'panda_police',
  'wise_owl',
  'penguin_fire',
  'tiger_cub',
  'blue_dragon',
  'husky_puppy',
  'hedgehog_hoodie',
  'baby_elephant',
  'super_kitten',
  'bunny_basketball',
  'green_dino',
  'super_raccoon',
];

const TURKISH_FEMALE_NAMES = new Set<string>([
  'aybüke', 'betül', 'sare', 'buğlem', 'derin', 'defne', 'elif', 'su', 'eslem',
  'güneş', 'hatice', 'kübra', 'ravza', 'sudem', 'zeynep', 'zilan', 'öykü', 'liya',
  'bahar', 'azra', 'duru', 'hacer', 'mihrimah', 'yağmur', 'deren', 'almila', 'nisa',
  'almina', 'nur', 'belinay', 'busenur', 'edanur', 'feyza', 'selda', 'lina', 'masal',
  'solan', 'havsa', 'ada', 'alya', 'asya', 'ayşe', 'ayşenur', 'beren', 'beril',
  'beyza', 'buse', 'ceren', 'cemre', 'damla', 'dilara', 'ecrin', 'ece', 'eda',
  'ela', 'elifnaz', 'esma', 'esra', 'eylül', 'fatma', 'gizem', 'gökçe', 'gül',
  'havva', 'hira', 'hiranur', 'ilayda', 'ipek', 'irem', 'kardelen', 'lale', 'lara',
  'melek', 'melis', 'melisa', 'merve', 'meryem', 'mina', 'mira', 'miray', 'naz',
  'nazlı', 'nehir', 'nil', 'nilay', 'nisanur', 'nisa', 'pınar', 'rana', 'rüya',
  'selin', 'sema', 'sena', 'sevgi', 'sıla', 'simge', 'sude', 'şevval', 'tuğba',
  'tuğçe', 'yağmur', 'yasemin', 'zehra', 'zümra', 'aslı', 'aslıhan', 'aylin',
  'aysu', 'aysel', 'begüm', 'bengü', 'berna', 'berrak', 'bilge', 'burcu', 'cansu',
  'ceyda', 'ceylin', 'çağla', 'damla', 'deniz', 'didem', 'dilek', 'duygu', 'ebru',
  'efsa', 'efsanur', 'ekin', 'elisa', 'emine', 'ervasu', 'erva', 'ezgi', 'funda',
  'gamze', 'gözde', 'hande', 'hazal', 'helina', 'helin', 'hilal', 'ırmak', 'ilknur',
  'inci', 'kumsal', 'leyla', 'liva', 'maya', 'medine', 'melike', 'mine', 'neslihan',
  'nida', 'nihal', 'nuray', 'nursena', 'özge', 'özlem', 'pelin', 'peri', 'rabia',
  'reyhan', 'rojin', 'saniye', 'seda', 'selma', 'serap', 'serra', 'sevda', 'sevil',
  'simay', 'sinem', 'sümeyye', 'şule', 'tuba', 'tülay', 'ülkü', 'yaren', 'yeliz',
  'zeliha', 'zeynepnaz',
]);

const TURKISH_MALE_NAMES = new Set<string>([
  'çınar', 'eymen', 'efekan', 'harun', 'ali', 'miraç', 'muhammed', 'muhammet',
  'osman', 'emir', 'ömer', 'asaf', 'faruk', 'umut', 'timuçin', 'enes', 'sefa',
  'ahmet', 'hilmi', 'bayram', 'samet', 'emirhan', 'akif', 'halil', 'ibrahim',
  'izzet', 'mahmud', 'mahmut', 'mustafa', 'ufuk', 'yusuf', 'alperen', 'aytekin',
  'hüseyin', 'yiğit', 'raşit', 'halis', 'ertuğrul', 'mert', 'kaan', 'fedi',
  'adem', 'alper', 'alp', 'alparslan', 'altay', 'anıl', 'aras', 'arda', 'arif',
  'armagan', 'armağan', 'arslan', 'atakan', 'atilla', 'atlas', 'ayaz', 'ayberk',
  'aydın', 'ayhan', 'aziz', 'bahadır', 'barış', 'batuhan', 'batu', 'bekir', 'berat',
  'berk', 'berkay', 'berke', 'bilal', 'burak', 'burhan', 'can', 'caner', 'celal',
  'cem', 'cemal', 'cengiz', 'cihan', 'cihangir', 'çağan', 'çağatay', 'çağlar',
  'davut', 'demir', 'doğa', 'doğan', 'doğukan', 'doruk', 'efe', 'ege', 'egemen',
  'ekrem', 'emin', 'emrah', 'emre', 'ender', 'engin', 'ensar', 'eray', 'erdem',
  'eren', 'erhan', 'erkan', 'erol', 'ersin', 'esat', 'eyüp', 'fatih', 'ferhat',
  'ferit', 'fırat', 'furkan', 'gökalp', 'gökhan', 'göktuğ', 'görkem', 'güven',
  'hakan', 'halit', 'hamza', 'hasan', 'haydar', 'hayrettin', 'hikmet', 'hüsnü',
  'ilhan', 'ilker', 'ilyas', 'isa', 'ismail', 'kadir', 'kağan', 'kamil', 'kayra',
  'kemal', 'kenan', 'kerem', 'kerim', 'kıvanç', 'koray', 'kubilay', 'kuzey',
  'levent', 'lokman', 'mehmet', 'melih', 'memduh', 'mesut', 'mete', 'metehan',
  'metin', 'mikail', 'mirza', 'muammer', 'murat', 'musa', 'mücahit', 'nadir',
  'necati', 'necdet', 'nihat', 'nuri', 'oğuz', 'oğuzhan', 'okan', 'oktay', 'onur',
  'orhan', 'ozan', 'önder', 'özgür', 'poyraz', 'ramazan', 'recep', 'rıza', 'rüzgar',
  'sadık', 'saffet', 'salih', 'sami', 'sarp', 'sedat', 'selahattin', 'selçuk',
  'selim', 'semih', 'sercan', 'serdar', 'serhat', 'serkan', 'seyit', 'sinan',
  'soner', 'suat', 'süleyman', 'şahin', 'şeref', 'şükrü', 'taha', 'tahir', 'talha',
  'taner', 'tarık', 'tayfun', 'taylan', 'teoman', 'tolga', 'toprak', 'tuna',
  'tunahan', 'tuncay', 'turan', 'turgay', 'turgut', 'türker', 'uğur', 'ulaş',
  'utku', 'ümit', 'vedat', 'veli', 'veysel', 'volkan', 'yağız', 'yahya', 'yakup',
  'yalçın', 'yaman', 'yasin', 'yaşar', 'yavuz', 'yekta', 'yener', 'yılmaz', 'yunus',
  'zafer', 'zeki', 'ziya',
]);

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Öğrenci ID'si değişse bile kilitli karakterin korunması için kararlı isim anahtarı */
export function getAvatarNameKey(studentName: string): string {
  const norm = (studentName || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('tr');
  return norm ? `name:${norm}` : '';
}

function lookupSavedAvatarId(
  studentId: string,
  studentName: string,
  customAvatarMap?: Record<string, string>
): string | undefined {
  if (!customAvatarMap) return undefined;
  if (customAvatarMap[studentId]) return customAvatarMap[studentId];
  const nameKey = getAvatarNameKey(studentName);
  if (nameKey && customAvatarMap[nameKey]) return customAvatarMap[nameKey];
  return undefined;
}

/**
 * Türkçe öğrenci adından cinsiyet/stil tahmini yapar.
 * 1. adı (gerekirse 2. adı) kontrol eder; bilinmeyen isimlerde 'neutral' döner.
 */
export function inferGenderFromStudentName(fullName: string): AvatarGenderFit {
  const cleaned = (fullName || '')
    .replace(/^[\s•·\-*.,:;]+/, '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!cleaned) return 'neutral';

  const words = cleaned.split(' ').map((w) => w.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, ''));
  const first = words[0] || '';
  const second = words.length >= 2 ? words[1] : '';

  const firstIsFemale = TURKISH_FEMALE_NAMES.has(first);
  const firstIsMale = TURKISH_MALE_NAMES.has(first);

  if (firstIsFemale && !firstIsMale) return 'female';
  if (firstIsMale && !firstIsFemale) return 'male';

  // İlk isim iki cinsiyette de kullanılıyorsa veya listede yoksa 2. isme bak (3 kelimeli ya da 2 isimli)
  if (second) {
    const secondIsFemale = TURKISH_FEMALE_NAMES.has(second);
    const secondIsMale = TURKISH_MALE_NAMES.has(second);
    if (secondIsFemale && !secondIsMale) return 'female';
    if (secondIsMale && !secondIsFemale) return 'male';
  }

  // Son harf / ek ipuçları (nisa, nur, su, naz vb. ile biten bileşik kız isimleri)
  if (/(nur|nisa|naz|su|sena|gül)$/.test(first) && first.length >= 4) {
    return 'female';
  }
  if (/(han|kan|alp|can|efe|emir)$/.test(first) && first.length >= 5) {
    return 'male';
  }

  return 'neutral';
}

/**
 * Tekil öğrenci için (sınıf listesi bağlamı olmadığında) ismine uygun karakter döndürür.
 */
export function getStudentMonsterAvatar(
  studentId: string,
  studentName: string,
  customAvatarMap?: Record<string, string>,
  library?: CustomAvatarLibrary
): ClassMonsterAvatar {
  const customId = lookupSavedAvatarId(studentId, studentName, customAvatarMap);
  if (customId) {
    const found = resolveClassAvatarById(customId, library);
    if (found) return found;
  }

  const gender = inferGenderFromStudentName(studentName);
  const pool =
    gender === 'female'
      ? FEMALE_AVATAR_POOL
      : gender === 'male'
      ? MALE_AVATAR_POOL
      : NEUTRAL_AVATAR_POOL;

  const idx = hashString(`${studentId}_${studentName}`) % pool.length;
  return (
    resolveClassAvatarById(pool[idx], library) ||
    resolveClassAvatarById(CLASS_MONSTER_AVATARS[0].id, library) ||
    CLASS_MONSTER_AVATARS[0]
  );
}

/**
 * Bir sınıftaki tüm öğrencilere referans görseldeki 25 karakteri
 * isimlere uygun (kız/erkek/nötr) ve mümkün olduğunca TEKRARSIZ dağıtır.
 * Öğretmenin elle seçtiği (hazır veya bilgisayardan/klasörden yüklediği) karakterler her zaman korunur.
 */
export function buildClassAvatarAssignments(
  students: Student[],
  customAvatarMap?: Record<string, string>,
  library?: CustomAvatarLibrary
): Record<string, ClassMonsterAvatar> {
  const result: Record<string, ClassMonsterAvatar> = {};
  const usedIds = new Set<string>();

  // 1. Önce kilitli/elle seçilmiş geçerli karakterleri (ID veya isim anahtarıyla) kesin olarak koru
  for (const stu of students) {
    const customId = lookupSavedAvatarId(stu.id, stu.name, customAvatarMap);
    if (customId) {
      const found = resolveClassAvatarById(customId, library);
      if (found) {
        result[stu.id] = found;
        usedIds.add(found.id);
      }
    }
  }

  // 2. Kalan öğrencileri deterministik sırayla, isme uygun havuzdan tekrarsız dağıt
  const unassigned = students
    .filter((s) => !result[s.id])
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'tr') || a.id.localeCompare(b.id));

  let femaleCursor = 0;
  let maleCursor = 0;
  let neutralCursor = 0;

  const pickFromPool = (pool: string[], startOffset: number): ClassMonsterAvatar => {
    for (let i = 0; i < pool.length; i++) {
      const candidateId = pool[(startOffset + i) % pool.length];
      if (!usedIds.has(candidateId)) {
        usedIds.add(candidateId);
        return (
          resolveClassAvatarById(candidateId, library) ||
          CLASS_MONSTER_AVATARS[0]
        );
      }
    }
    // Havuzdaki tüm karakterler dolduysa kendi cinsiyet havuzundan dengeli tekrar et
    const fallbackId = pool[startOffset % pool.length];
    return (
      resolveClassAvatarById(fallbackId, library) ||
      CLASS_MONSTER_AVATARS[0]
    );
  };

  for (const stu of unassigned) {
    const gender = inferGenderFromStudentName(stu.name);
    if (gender === 'female') {
      result[stu.id] = pickFromPool(FEMALE_AVATAR_POOL, femaleCursor);
      femaleCursor += 1;
    } else if (gender === 'male') {
      result[stu.id] = pickFromPool(MALE_AVATAR_POOL, maleCursor);
      maleCursor += 1;
    } else {
      result[stu.id] = pickFromPool(NEUTRAL_AVATAR_POOL, neutralCursor);
      neutralCursor += 1;
    }
  }

  return result;
}

/**
 * public/sinif2 klasöründeki şeffaf PNG karakteri tüm karakterler aynı
 * size×size kare kutu içinde ve aynı taban çizgisinde duracak şekilde çizer.
 */
export const MonsterAvatarSVG: React.FC<{
  avatar: ClassMonsterAvatar;
  size?: number;
  className?: string;
}> = React.memo(({ avatar, size = 76, className = '' }) => (
  <span
    style={{ width: `${size}px`, height: `${size}px` }}
    className={`inline-flex items-end justify-center shrink-0 overflow-visible select-none pointer-events-none ${className}`}
  >
    <img
      src={avatar.imageUrl}
      alt={avatar.label}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      className="w-full h-full object-contain object-bottom select-none pointer-events-none"
    />
  </span>
));

/** Tüm Sınıf ("Sınıf") kartı için referans karakterlerden oluşan 3'lü sevimli grup ikonu */
export const ClassGroupAvatarSVG: React.FC<{ size?: number; className?: string }> = React.memo(({
  size = 76,
  className = '',
}) => {
  const left = resolveClassAvatarById('tiger_cub') || CLASS_MONSTER_AVATARS[0];
  const right = resolveClassAvatarById('astronaut_boy') || CLASS_MONSTER_AVATARS[22];
  const center = resolveClassAvatarById('volleyball_girl') || CLASS_MONSTER_AVATARS[12];
  const miniSize = Math.round(size * 0.58);
  const centerSize = Math.round(size * 0.68);

  return (
    <div
      style={{ width: `${size}px`, height: `${size}px` }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="w-full h-full overflow-visible"
      >
        <circle cx="50" cy="54" r="42" fill="#F3E8FF" />
        <circle cx="50" cy="54" r="36" fill="#FFFFFF" />
      </svg>
      <div className="absolute left-0 top-1.5 -rotate-6">
        <MonsterAvatarSVG avatar={left} size={miniSize} />
      </div>
      <div className="absolute right-0 top-1.5 rotate-6">
        <MonsterAvatarSVG avatar={right} size={miniSize} />
      </div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
        <MonsterAvatarSVG avatar={center} size={centerSize} />
      </div>
    </div>
  );
});

/** Üst çubuktaki "Sınıf" butonu için canlı, yuvarlak çoklu karakter ikonu */
export const ClassButtonBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <circle cx="32" cy="22" r="12" fill="#F472B6" />
    <circle cx="28" cy="20" r="3" fill="#FFF" />
    <circle cx="36" cy="20" r="3" fill="#FFF" />
    <circle cx="28.5" cy="20" r="1.5" fill="#0F172A" />
    <circle cx="35.5" cy="20" r="1.5" fill="#0F172A" />
    <path d="M27 26 Q32 30 37 26" stroke="#831843" strokeWidth="2.2" strokeLinecap="round" />

    <circle cx="18" cy="39" r="12" fill="#4ADE80" />
    <circle cx="18" cy="37" r="4.2" fill="#FFF" />
    <circle cx="18" cy="37" r="2.2" fill="#0F172A" />
    <path d="M13 44 Q18 48 23 44" stroke="#14532D" strokeWidth="2" strokeLinecap="round" />

    <circle cx="46" cy="39" r="12" fill="#FACC15" />
    <circle cx="42" cy="37" r="2.8" fill="#FFF" />
    <circle cx="50" cy="37" r="2.8" fill="#FFF" />
    <circle cx="42" cy="37" r="1.4" fill="#0F172A" />
    <circle cx="50" cy="37" r="1.4" fill="#0F172A" />
    <path d="M41 44 Q46 48 51 44" stroke="#713F12" strokeWidth="2" strokeLinecap="round" />

    <circle cx="32" cy="45" r="13" fill="#38BDF8" />
    <circle cx="32" cy="42" r="4.8" fill="#FFF" />
    <circle cx="32" cy="42" r="2.6" fill="#0F172A" />
    <circle cx="33.2" cy="40.8" r="1" fill="#FFF" />
    <path d="M26 50 Q32 54 38 50" stroke="#0C4A6E" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

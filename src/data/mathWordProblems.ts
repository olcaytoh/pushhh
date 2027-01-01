import { QuestionData } from '../types';
import { getAppLanguage } from '../utils/appLanguage';

const isEn = (): boolean => getAppLanguage() === 'en';

const TR_STUDENTS = [
  'Elif', 'Can', 'Zeynep', 'Mert', 'Ali', 'Ayşe', 'Deniz', 'Ece',
  'Kerem', 'Eren', 'Selin', 'Burak', 'Nil', 'Su', 'Arda', 'Aybüke',
  'Betül', 'Buğlem', 'Çınar', 'Defne', 'Eymen', 'Güneş', 'Harun',
  'Miraç', 'Emir', 'Ömer', 'Faruk', 'Ravza', 'Umut', 'İrfan',
  'Hasan', 'Yeşim', 'Cem', 'Fırat', 'Utku', 'Defne'
].filter((v, i, arr) => arr.indexOf(v) === i);

const EN_STUDENTS = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Maya', 'Lucas', 'Sophia', 'Leo',
  'Chloe', 'Ethan', 'Mia', 'Oliver', 'Ava', 'Jack', 'Ella', 'Zoe'
];

const randInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pickOne = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Her konu için karıştırılmış deste: tüm hikâye şablonları bitmeden aynı şablon tekrar gelmez
const templateDecks = new Map<string, number[]>();
const lastTemplatePicked = new Map<string, number>();

function nextTemplateIndex(deckKey: string, count: number): number {
  let deck = templateDecks.get(deckKey);
  if (!deck || deck.length === 0) {
    deck = Array.from({ length: count }, (_, i) => i);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const prev = lastTemplatePicked.get(deckKey);
    if (prev !== undefined && deck.length > 1 && deck[deck.length - 1] === prev) {
      [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }
    templateDecks.set(deckKey, deck);
  }
  const idx = deck.pop()!;
  lastTemplatePicked.set(deckKey, idx);
  return idx;
}

function getDistinctStudents(count: number): string[] {
  const pool = isEn() ? [...EN_STUDENTS] : [...TR_STUDENTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

// Türkçe Tamlayan Eki (-in, -ın, -un, -ün, -nin, -nın, -nun, -nün)
function getTamlayan(isim: string): string {
  const clean = isim.trim();
  if (!clean) return isim;

  const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
  const lastChar = clean.slice(-1).toLocaleLowerCase('tr-TR');
  const isVowel = vowels.includes(lastChar);

  let lastVowel = 'i';
  for (let i = clean.length - 1; i >= 0; i--) {
    const ch = clean[i].toLocaleLowerCase('tr-TR');
    if (vowels.includes(ch)) {
      lastVowel = ch;
      break;
    }
  }

  let suffix = 'in';
  if (lastVowel === 'a' || lastVowel === 'ı') suffix = isVowel ? 'nın' : 'ın';
  else if (lastVowel === 'e' || lastVowel === 'i') suffix = isVowel ? 'nin' : 'in';
  else if (lastVowel === 'o' || lastVowel === 'u') suffix = isVowel ? 'nun' : 'un';
  else if (lastVowel === 'ö' || lastVowel === 'ü') suffix = isVowel ? 'nün' : 'ün';

  return `${clean}'${suffix}`;
}

// Türkçe İlgi + Ayrılma Eki (Mert'inkinden, Nil'inkinden, Arda'nınkinden, Su'nunkinden)
function getIlgiAyrilma(isim: string): string {
  return `${getTamlayan(isim)}kinden`;
}

// Türkçe Ayrılma Eki (-den, -dan, -ten, -tan)
function getAyrilma(isim: string): string {
  const clean = isim.trim();
  if (!clean) return isim;

  const fistikci = ['f', 's', 't', 'k', 'ç', 'ş', 'h', 'p'];
  const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
  const lastChar = clean.slice(-1).toLocaleLowerCase('tr-TR');

  let lastVowel = 'i';
  for (let i = clean.length - 1; i >= 0; i--) {
    const ch = clean[i].toLocaleLowerCase('tr-TR');
    if (vowels.includes(ch)) {
      lastVowel = ch;
      break;
    }
  }

  const start = fistikci.includes(lastChar) ? 't' : 'd';
  const end = ['a', 'ı', 'o', 'u'].includes(lastVowel) ? 'an' : 'en';
  return `${clean}'${start}${end}`;
}

// Türkçe Sayı İyelik Eki (15'i, 26'sı, 68'i, 34'ü, 19'u, 50'si, 60'ı...)
function getSayiIyelik(n: number): string {
  const abs = Math.abs(Math.floor(n));
  const ones = abs % 10;
  if (ones === 1) return `${n}'i`;
  if (ones === 2) return `${n}'si`;
  if (ones === 3) return `${n}'ü`;
  if (ones === 4) return `${n}'ü`;
  if (ones === 5) return `${n}'i`;
  if (ones === 6) return `${n}'sı`;
  if (ones === 7) return `${n}'si`;
  if (ones === 8) return `${n}'i`;
  if (ones === 9) return `${n}'u`;

  const tens = Math.floor((abs % 100) / 10);
  if (tens === 1) return `${n}'u`;
  if (tens === 2) return `${n}'si`;
  if (tens === 3) return `${n}'u`;
  if (tens === 4) return `${n}'ı`;
  if (tens === 5) return `${n}'si`;
  if (tens === 6) return `${n}'ı`;
  if (tens === 7) return `${n}'i`;
  if (tens === 8) return `${n}'i`;
  if (tens === 9) return `${n}'ı`;
  return `${n}'ü`;
}

// Eldeli toplama sayı çifti üretici: (a % 10) + (b % 10) >= 10 ve a + b <= maxSum
function genEldeliPair(
  minA: number,
  maxA: number,
  minB: number,
  maxB: number,
  maxSum = 99
): { a: number; b: number; sum: number } {
  for (let tries = 0; tries < 250; tries++) {
    const a = randInt(minA, maxA);
    const b = randInt(minB, maxB);
    const sum = a + b;
    if (sum <= maxSum && (a % 10) + (b % 10) >= 10) {
      return { a, b, sum };
    }
  }
  const a = Math.min(maxA, Math.max(minA, 27));
  const b = Math.min(maxB, Math.max(minB, 15));
  return { a, b, sum: a + b };
}

// Onluk bozmalı çıkarma sayı çifti üretici: (a % 10) < (b % 10) ve a - b >= minDiff
function genOnlukBozmaliPair(
  minA: number,
  maxA: number,
  minB: number,
  maxB: number,
  minDiff = 8,
  allowRoundTen = true
): { a: number; b: number; diff: number } {
  for (let tries = 0; tries < 250; tries++) {
    const a = randInt(minA, maxA);
    if (!allowRoundTen && a % 10 === 0) continue;
    const b = randInt(minB, Math.min(maxB, a - minDiff));
    if (b < minB) continue;
    const o1 = a % 10;
    const o2 = b % 10;
    if (o1 < o2 && a - b >= minDiff) {
      return { a, b, diff: a - b };
    }
  }
  const a = 54;
  const b = 26;
  return { a, b, diff: a - b };
}

// Yuvarlak onluktan (50, 60, 70, 80, 90) onluk bozmalı çıkarma
function genRoundTenBorrowPair(
  minTen = 5,
  maxTen = 9,
  minB = 14,
  maxB = 59
): { a: number; b: number; diff: number } {
  for (let tries = 0; tries < 150; tries++) {
    const a = randInt(minTen, maxTen) * 10;
    const b = randInt(minB, Math.min(maxB, a - 12));
    if (b % 10 !== 0 && a - b >= 12) {
      return { a, b, diff: a - b };
    }
  }
  return { a: 60, b: 34, diff: 26 };
}

// İki adımlı çıkarma (a - b - c) için en az minRem kalanlı güvenli üçlü üretici
function genSubSubTriple(
  minA: number,
  maxA: number,
  minB: number,
  maxB: number,
  minC: number,
  maxC: number,
  minRem = 8
): { a: number; b: number; c: number; rem: number } {
  for (let tries = 0; tries < 250; tries++) {
    const a = randInt(minA, maxA);
    const b = randInt(minB, maxB);
    const c = randInt(minC, maxC);
    const rem = a - b - c;
    if (rem >= minRem) {
      return { a, b, c, rem };
    }
  }
  const a = maxA;
  const b = minB;
  const c = minC;
  return { a, b, c, rem: Math.max(minRem, a - b - c) };
}

function uniqueWrongs(correct: number, candidates: number[], minVal = 1): number[] {
  const safeMin = Math.max(0, minVal);
  const res: number[] = [];
  const seen = new Set<number>([correct]);
  for (const c of candidates) {
    if (res.length === 3) break;
    if (Number.isFinite(c) && !seen.has(c) && c >= safeMin) {
      seen.add(c);
      res.push(c);
    }
  }
  const offsets = [10, -10, 1, -1, 2, -2, 3, -3, 5, -5, 4, 6, 8];
  for (const off of offsets) {
    if (res.length === 3) break;
    const c = correct + off;
    if (!seen.has(c) && c >= safeMin) {
      seen.add(c);
      res.push(c);
    }
  }
  let step = 11;
  while (res.length < 3) {
    const c = Math.max(safeMin, correct) + step++;
    if (!seen.has(c)) {
      seen.add(c);
      res.push(c);
    }
  }
  return res;
}

// ============================================================================
// 2. SINIF — ELDELİ TOPLAMA PROBLEMLERİ (26 FARKLI GERÇEKÇİ SENARYO)
// ============================================================================

export function generateGrade2TekIslemToplama(): QuestionData {
  const en = isEn();
  const [n1, n2] = getDistinctStudents(2);
  const idx = nextTemplateIndex('g2_tek_toplama', 26);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF Eldeli #1: Boncuk + annesi aldı
      const { a, b, sum } = genEldeliPair(17, 59, 13, 38, 95);
      correct = sum;
      question = en
        ? `${n1} had ${a} beads. Mom bought ${b} more beads. How many beads does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} boncuğu vardı. Annesi ona ${b} boncuk daha aldı. ${getTamlayan(n1)} kaç boncuğu oldu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 1];
      break;
    }
    case 1: {
      // PDF Eldeli #2: Otobüste yolcu + durakta 1 basamaklı/2 basamaklı yolcu bindi
      const { a, b, sum } = genEldeliPair(24, 58, 5, 9, 75);
      correct = sum;
      question = en
        ? `There are ${a} passengers on a bus. At the stop, ${b} more passengers got on. How many passengers are on the bus now?`
        : `Bir otobüste ${a} yolcu var. Durakta ${b} yolcu daha bindi. Otobüste kaç yolcu oldu?`;
      distractors = [correct - 10, correct + 10, a - b, correct + 2];
      break;
    }
    case 2: {
      // PDF Eldeli #3: Manavda elma ve armut
      const { a, b, sum } = genEldeliPair(24, 58, 16, 39, 98);
      correct = sum;
      question = en
        ? `A greengrocer has ${a} apples and ${b} pears. How many pieces of fruit are there in total?`
        : `Manavda ${a} elma ve ${b} armut var. Manavda toplam kaç meyve vardır?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 1];
      break;
    }
    case 3: {
      // PDF Eldeli #4: Kitabın ilk gün / ikinci gün okunan sayfaları
      const { a, b, sum } = genEldeliPair(15, 48, 14, 44, 94);
      correct = sum;
      question = en
        ? `${n1} read ${a} pages of a book on the first day and ${b} pages on the second day. How many pages did ${n1} read in total?`
        : `${n1} kitabının ilk gün ${a} sayfasını, ikinci gün ${b} sayfasını okudu. ${n1} toplam kaç sayfa okudu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 2];
      break;
    }
    case 4: {
      // PDF Eldeli #5: Bahçeye kırmızı ve beyaz gül
      const { a, b, sum } = genEldeliPair(18, 56, 16, 44, 98);
      correct = sum;
      question = en
        ? `${a} red roses and ${b} white roses were planted in a garden. How many roses were planted in total?`
        : `Bahçeye ${a} kırmızı gül ve ${b} beyaz gül dikildi. Bahçeye toplam kaç gül dikildi?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 2];
      break;
    }
    case 5: {
      // PDF Eldeli #6: Lira biriktirdi + dedesi verdi
      const { a, b, sum } = genEldeliPair(26, 68, 15, 36, 99);
      correct = sum;
      question = en
        ? `${n1} saved ${a} liras. Grandpa gave ${b} more liras. How many liras does ${n1} have now?`
        : `${n1} ${a} lira biriktirdi. Dedesi ona ${b} lira daha verdi. ${getTamlayan(n1)} kaç lirası oldu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 1];
      break;
    }
    case 6: {
      // PDF Eldeli #7: Çiftlikte tavuk ve ördek
      const { a, b, sum } = genEldeliPair(24, 59, 13, 38, 96);
      correct = sum;
      question = en
        ? `There are ${a} chickens and ${b} ducks on a farm. How many animals are on the farm in total?`
        : `Bir çiftlikte ${a} tavuk ve ${b} ördek var. Çiftlikte toplam kaç hayvan vardır?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 3];
      break;
    }
    case 7: {
      // PDF Eldeli #8: Kütüphanenin bir rafında masal, diğer rafında hikâye kitabı
      const { a, b, sum } = genEldeliPair(15, 49, 18, 68, 98);
      correct = sum;
      question = en
        ? `There are ${a} fairy tale books on one shelf of a library and ${b} storybooks on another shelf. How many books are on both shelves?`
        : `Kütüphanenin bir rafında ${a} masal kitabı, diğer rafında ${b} hikâye kitabı var. İki rafta toplam kaç kitap var?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 2];
      break;
    }
    case 8: {
      // PDF Eldeli #9: Misket fazlası
      const { a, b, sum } = genEldeliPair(17, 56, 13, 37, 94);
      correct = sum;
      question = en
        ? `${n1} has ${a} marbles. ${n2} has ${b} more marbles than ${n1}. How many marbles does ${n2} have?`
        : `${getTamlayan(n1)} ${a} misketi var. ${getTamlayan(n2)} misketleri ${getIlgiAyrilma(n1)} ${b} fazla. ${getTamlayan(n2)} kaç misketi var?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 1];
      break;
    }
    case 9: {
      // PDF Eldeli #10: Okul gezisine 2/A ve 2/B sınıfları
      const { a, b, sum } = genEldeliPair(22, 39, 22, 39, 78);
      correct = sum;
      question = en
        ? `${a} students from class 2/A and ${b} students from class 2/B joined a school trip. How many students joined the trip?`
        : `Bir okulun gezisine 2/A sınıfından ${a}, 2/B sınıfından ${b} öğrenci katıldı. Geziye toplam kaç öğrenci katıldı?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 2];
      break;
    }
    case 10: {
      // Kalem + babası yeni kalem aldı
      const { a, b, sum } = genEldeliPair(16, 49, 14, 38, 89);
      correct = sum;
      question = en
        ? `${n1} had ${a} colored pencils. Dad bought ${b} more colored pencils. How many colored pencils does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} boya kalemi vardı. Babası ona ${b} boya kalemi daha aldı. ${getTamlayan(n1)} kaç boya kalemi oldu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 1];
      break;
    }
    case 11: {
      // Fırında sabah ve öğlen satılan simit
      const { a, b, sum } = genEldeliPair(24, 58, 17, 39, 98);
      correct = sum;
      question = en
        ? `A baker sold ${a} bagels in the morning and ${b} bagels at noon. How many bagels did the baker sell in total?`
        : `Fırıncı sabah ${a} simit, öğlen ${b} simit sattı. Fırıncı toplam kaç simit sattı?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 2];
      break;
    }
    case 12: {
      // Akvaryumda sarı ve mavi balık
      const { a, b, sum } = genEldeliPair(16, 48, 15, 39, 88);
      correct = sum;
      question = en
        ? `There are ${a} yellow fish and ${b} blue fish in an aquarium. How many fish are in the aquarium in total?`
        : `Bir akvaryumda ${a} sarı balık ve ${b} mavi balık var. Akvaryumda toplam kaç balık vardır?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 2];
      break;
    }
    case 13: {
      // Pastanede çilekli ve çikolatalı kurabiye
      const { a, b, sum } = genEldeliPair(19, 55, 16, 42, 97);
      correct = sum;
      question = en
        ? `A bakery made ${a} strawberry cookies and ${b} chocolate cookies. How many cookies were made in total?`
        : `Pastanede ${a} çilekli kurabiye ve ${b} çikolatalı kurabiye yapıldı. Pastanede toplam kaç kurabiye yapıldı?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 1];
      break;
    }
    case 14: {
      // Ceviz toplama (iki arkadaş)
      const { a, b, sum } = genEldeliPair(18, 54, 15, 42, 96);
      correct = sum;
      question = en
        ? `${n1} collected ${a} walnuts and ${n2} collected ${b} walnuts. How many walnuts did they collect together?`
        : `${n1} ${a} ceviz, ${n2} ise ${b} ceviz topladı. İkisi birlikte toplam kaç ceviz topladı?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 3];
      break;
    }
    case 15: {
      // Çıkartma koleksiyonu + ablası verdi
      const { a, b, sum } = genEldeliPair(23, 59, 6, 9, 72);
      correct = sum;
      question = en
        ? `${n1} had ${a} stickers. ${n1}'s older sister gave ${b} more stickers. How many stickers does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} çıkartması vardı. Ablası ona ${b} çıkartma daha verdi. ${getTamlayan(n1)} kaç çıkartması oldu?`;
      distractors = [correct - 10, correct + 10, a - b, correct + 1];
      break;
    }
    case 16: {
      // Kümese yeni tavuk ekleme
      const { a, b, sum } = genEldeliPair(24, 58, 15, 36, 95);
      correct = sum;
      question = en
        ? `There were ${a} chickens in a coop. The farmer put ${b} more chickens into the coop. How many chickens are in the coop now?`
        : `Kümeste ${a} tavuk vardı. Çiftçi kümese ${b} tavuk daha koydu. Kümeste kaç tavuk oldu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 2];
      break;
    }
    case 17: {
      // Basketbol maçında iki takımın toplam sayısı
      const { a, b, sum } = genEldeliPair(24, 56, 18, 42, 98);
      correct = sum;
      question = en
        ? `In a basketball match, the red team scored ${a} points and the blue team scored ${b} points. How many points were scored in total?`
        : `Bir basketbol maçında kırmızı takım ${a} sayı, mavi takım ${b} sayı attı. Maçta toplam kaç sayı atıldı?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 1];
      break;
    }
    case 18: {
      // Parktaki ağaçta kuşlar + yeni kuşlar kondu
      const { a, b, sum } = genEldeliPair(17, 49, 6, 19, 75);
      correct = sum;
      question = en
        ? `There were ${a} birds in a park tree. ${b} more birds landed on the tree. How many birds are in the tree now?`
        : `Parktaki ağaçta ${a} kuş vardı. Ağaca ${b} kuş daha kondu. Ağaçta toplam kaç kuş oldu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 2];
      break;
    }
    case 19: {
      // Kırtasiyede alışveriş (kitap + kalemlik)
      const { a, b, sum } = genEldeliPair(25, 58, 16, 39, 98);
      correct = sum;
      question = en
        ? `${n1} bought a storybook for ${a} liras and a pencil case for ${b} liras. How many liras did ${n1} pay in total?`
        : `${n1} kırtasiyeden ${a} liraya hikâye kitabı, ${b} liraya kalemlik aldı. ${n1} toplam kaç lira ödedi?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 2];
      break;
    }
    case 20: {
      // Otoparkta beyaz ve gri arabalar
      const { a, b, sum } = genEldeliPair(23, 57, 16, 39, 96);
      correct = sum;
      question = en
        ? `There are ${a} white cars and ${b} gray cars in a parking lot. How many cars are in the parking lot in total?`
        : `Bir otoparkta ${a} beyaz araba ve ${b} gri araba var. Otoparkta toplam kaç araba vardır?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 1];
      break;
    }
    case 21: {
      // Sınıf kitaplığına getirilen kitaplar
      const { a, b, sum } = genEldeliPair(28, 65, 14, 33, 98);
      correct = sum;
      question = en
        ? `There were ${a} books in the classroom library. Students brought ${b} more books. How many books are in the library now?`
        : `Sınıf kitaplığında ${a} kitap vardı. Öğrenciler kitaplığa ${b} kitap daha getirdi. Kitaplıkta kaç kitap oldu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 1];
      break;
    }
    case 22: {
      // Yaş fazlası (anne - baba / abla)
      const { a, b, sum } = genEldeliPair(27, 49, 5, 19, 68);
      correct = sum;
      question = en
        ? `My mom is ${a} years old. My uncle is ${b} years older than my mom. How old is my uncle?`
        : `Annem ${a} yaşında. Dayım annemden ${b} yaş büyüktür. Dayım kaç yaşındadır?`;
      distractors = [correct - 10, correct + 10, a - b, correct + 2];
      break;
    }
    case 23: {
      // Çiçekçide lale ve papatya
      const { a, b, sum } = genEldeliPair(18, 56, 15, 42, 98);
      correct = sum;
      question = en
        ? `A florist has ${a} tulips and ${b} daisies. How many flowers does the florist have in total?`
        : `Bir çiçekçide ${a} lale ve ${b} papatya var. Çiçekçide toplam kaç çiçek vardır?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 3];
      break;
    }
    case 24: {
      // Çiftlikte inek + yeni alınan inekler
      const { a, b, sum } = genEldeliPair(18, 58, 7, 29, 89);
      correct = sum;
      question = en
        ? `My grandfather had ${a} cows. He bought ${b} more cows. How many cows does my grandfather have now?`
        : `Dedemin ${a} ineği vardı. Dedem ${b} inek daha aldı. Dedemin toplam kaç ineği oldu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 2];
      break;
    }
    default: {
      // Bahçeye dikilen elma ve kiraz fidanları
      const { a, b, sum } = genEldeliPair(19, 55, 16, 43, 98);
      correct = sum;
      question = en
        ? `We planted ${a} apple saplings and ${b} cherry saplings in our orchard. How many saplings did we plant in total?`
        : `Bahçemize ${a} elma fidanı ve ${b} kiraz fidanı diktik. Bahçemize toplam kaç fidan diktik?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 1];
      break;
    }
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 1),
    isLong: true,
  };
}

// ============================================================================
// 2. SINIF — ONLUK BOZMALI ÇIKARMA PROBLEMLERİ (26 FARKLI GERÇEKÇİ SENARYO)
// ============================================================================

export function generateGrade2TekIslemCikarma(): QuestionData {
  const en = isEn();
  const [n1, n2] = getDistinctStudents(2);
  const idx = nextTemplateIndex('g2_tek_cikarma', 26);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF Çıkarma #1: Balonların bir kısmı patladı
      const { a, b, diff } = genOnlukBozmaliPair(31, 76, 14, 48, 11);
      correct = diff;
      question = en
        ? `${n1} had ${a} balloons. ${b} of the balloons popped. How many balloons are left?`
        : `${getTamlayan(n1)} ${a} balonu vardı. Balonlardan ${getSayiIyelik(b)} patladı. Kaç balonu kaldı?`;
      distractors = [correct + 10, correct - 10, a + b, correct + 2];
      break;
    }
    case 1: {
      // PDF Çıkarma #2: Fırıncı yuvarlak onluk simit pişirdi, sattı
      const { a, b, diff } = genRoundTenBorrowPair(5, 9, 17, 58);
      correct = diff;
      question = en
        ? `A baker baked ${a} bagels and sold ${b} of them. How many bagels are left?`
        : `Fırıncı ${a} simit pişirdi ve ${b} tanesini sattı. Geriye kaç simit kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 2];
      break;
    }
    case 2: {
      // PDF Çıkarma #3: Ağaçta kuş vardı, 1 basamaklı sayıda kuş uçtu
      const { a, b, diff } = genOnlukBozmaliPair(21, 64, 5, 9, 12);
      correct = diff;
      question = en
        ? `There were ${a} birds in a tree. ${b} birds flew away. How many birds are left in the tree?`
        : `Bir ağaçta ${a} kuş vardı. ${b} kuş uçup gitti. Ağaçta kaç kuş kaldı?`;
      distractors = [correct + 10, correct - 10, a + b, correct - 1];
      break;
    }
    case 3: {
      // PDF Çıkarma #4: Sayfalık kitabın bir kısmını okudu
      const { a, b, diff } = genOnlukBozmaliPair(42, 94, 16, 68, 12);
      correct = diff;
      question = en
        ? `${n1} read ${b} pages of a ${a}-page book. How many pages are left to read?`
        : `${n1} ${a} sayfalık kitabın ${b} sayfasını okudu. Okuması gereken kaç sayfa kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 1, correct - 2];
      break;
    }
    case 4: {
      // PDF Çıkarma #5: Babam yuvarlak onluk liranın bir kısmını markette harcadı
      const { a, b, diff } = genRoundTenBorrowPair(6, 9, 24, 68);
      correct = diff;
      question = en
        ? `My dad spent ${b} liras out of ${a} liras at the grocery store. How many liras does he have left?`
        : `Babam ${a} liranın ${b} lirasını markette harcadı. Babamın kaç lirası kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 1];
      break;
    }
    case 5: {
      // PDF Çıkarma #6: Sepette yumurta vardı, kullanıldı
      const { a, b, diff } = genOnlukBozmaliPair(32, 74, 15, 48, 12);
      correct = diff;
      question = en
        ? `There were ${a} eggs in a basket. ${b} of them were used. How many eggs are left in the basket?`
        : `Sepette ${a} yumurta vardı. Bunlardan ${getSayiIyelik(b)} kullanıldı. Sepette kaç yumurta kaldı?`;
      distractors = [correct + 10, correct - 10, correct - 2, correct + 3];
      break;
    }
    case 6: {
      // PDF Çıkarma #7: Dedem ile annemin yaş farkı (gerçekçi yaşlar)
      const { a, b, diff } = genOnlukBozmaliPair(61, 76, 34, 49, 20);
      correct = diff;
      question = en
        ? `My grandfather is ${a} years old and my mom is ${b} years old. How many years older is my grandfather than my mom?`
        : `Dedem ${a} yaşında, annem ${b} yaşında. Dedem annemden kaç yaş büyüktür?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 1];
      break;
    }
    case 7: {
      // PDF Çıkarma #8: İki arkadaşın çıkartma farkı
      const { a, b, diff } = genOnlukBozmaliPair(51, 95, 18, 59, 13);
      correct = diff;
      question = en
        ? `${n1} has ${a} stickers and ${n2} has ${b} stickers. How many more stickers does ${n1} have than ${n2}?`
        : `${getTamlayan(n1)} ${a} çıkartması, ${getTamlayan(n2)} ${b} çıkartması var. ${getTamlayan(n1)} ${getAyrilma(n2)} kaç fazla çıkartması var?`;
      distractors = [correct + 10, correct - 10, correct + 1, correct - 2];
      break;
    }
    case 8: {
      // PDF Çıkarma #9: Sinema salonunda dolu/boş koltuk
      const { a, b, diff } = genOnlukBozmaliPair(62, 96, 26, 69, 14);
      correct = diff;
      question = en
        ? `There are ${a} seats in a movie theater. ${b} of the seats are occupied. How many seats are empty?`
        : `Bir sinema salonunda ${a} koltuk var. Koltukların ${getSayiIyelik(b)} dolu. Kaç koltuk boştur?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 2];
      break;
    }
    case 9: {
      // PDF Çıkarma #10: Ceviz hedefi -> kaç tane daha toplamalı?
      const { a, b, diff } = genRoundTenBorrowPair(4, 8, 14, 57);
      correct = diff;
      question = en
        ? `${n1} has a goal of collecting ${a} walnuts. So far, ${n1} has collected ${b} walnuts. How many more walnuts must ${n1} collect?`
        : `${getTamlayan(n1)} ${a} cevizlik bir hedefi var. Şimdiye kadar ${b} ceviz topladı. Kaç ceviz daha toplamalı?`;
      distractors = [correct + 10, correct - 10, correct + 1, correct - 1];
      break;
    }
    case 10: {
      // Sınıfta toplam öğrenci, kız -> erkek
      const { a, b, diff } = genOnlukBozmaliPair(31, 44, 15, 29, 11);
      correct = diff;
      question = en
        ? `There are ${a} students in our class. ${b} of them are girls. How many boys are in our class?`
        : `Sınıfımızda ${a} öğrenci var. Öğrencilerin ${getSayiIyelik(b)} kız olduğuna göre sınıfta kaç erkek öğrenci vardır?`;
      distractors = [correct + 10, correct - 10, a + b, correct + 2];
      break;
    }
    case 11: {
      // Otobüs koltukları (boş -> dolu)
      const { a, b, diff } = genOnlukBozmaliPair(42, 65, 16, 39, 14);
      correct = diff;
      question = en
        ? `A ${a}-seat bus has ${b} empty seats. How many seats are occupied?`
        : `${a} kişilik bir otobüsün ${b} koltuğu boştur. Otobüste kaç koltuk doludur?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 2];
      break;
    }
    case 12: {
      // Bahçeye dikilen elma ve armut fidanları
      const { a, b, diff } = genOnlukBozmaliPair(42, 85, 17, 58, 13);
      correct = diff;
      question = en
        ? `Dad planted ${a} saplings in our garden. ${b} of them are apple saplings and the rest are pear saplings. How many pear saplings are there?`
        : `Babam bahçemize ${a} fidan dikti. Bunların ${getSayiIyelik(b)} elma fidanı, geriye kalanı armut fidanıdır. Kaç tane armut fidanı dikilmiştir?`;
      distractors = [correct + 10, correct - 10, correct + 1, correct - 3];
      break;
    }
    case 13: {
      // Cebimde para vardı, oyuncak aldım
      const { a, b, diff } = genOnlukBozmaliPair(42, 86, 17, 59, 12);
      correct = diff;
      question = en
        ? `${n1} had ${a} liras and bought a toy for ${b} liras. How many liras does ${n1} have left?`
        : `${getTamlayan(n1)} ${a} lirası vardı. ${b} lirasına oyuncak aldı. ${getTamlayan(n1)} kaç lirası kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 1];
      break;
    }
    case 14: {
      // Basketbol maçında iki takım
      const { a, b, diff } = genOnlukBozmaliPair(61, 95, 25, 68, 14);
      correct = diff;
      question = en
        ? `A total of ${a} points were scored in a basketball game. The first team scored ${b} points. How many points did the second team score?`
        : `Bir basketbol maçında toplam ${a} sayı atıldı. Birinci takım ${b} sayı attığına göre ikinci takım kaç sayı atmıştır?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 2];
      break;
    }
    case 15: {
      // Manavda kasadaki portakalların satılanı
      const { a, b, diff } = genOnlukBozmaliPair(51, 93, 18, 67, 13);
      correct = diff;
      question = en
        ? `A greengrocer had ${a} oranges in a crate and sold ${b} of them. How many oranges are left?`
        : `Manavın kasasında ${a} portakal vardı. Manav bunların ${b} tanesini sattı. Kasada kaç portakal kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 1, correct - 2];
      break;
    }
    case 16: {
      // Pastanede kurabiyelerin satılanı
      const { a, b, diff } = genOnlukBozmaliPair(41, 84, 16, 58, 11);
      correct = diff;
      question = en
        ? `A bakery made ${a} cookies and sold ${b} of them before noon. How many cookies are left?`
        : `Pastanede ${a} kurabiye yapıldı. Öğlene kadar ${b} kurabiye satıldı. Pastanede kaç kurabiye kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 3, correct - 1];
      break;
    }
    case 17: {
      // Kütüphaneden ödünç verilen kitaplar
      const { a, b, diff } = genOnlukBozmaliPair(52, 94, 17, 59, 15);
      correct = diff;
      question = en
        ? `There were ${a} books in the classroom library. ${b} books were borrowed by students. How many books remain on the shelves?`
        : `Sınıf kitaplığında ${a} kitap vardı. Öğrenciler ${b} kitabı okumak için ödünç aldı. Kitaplıkta kaç kitap kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 2];
      break;
    }
    case 18: {
      // Otoparktan ayrılan arabalar
      const { a, b, diff } = genOnlukBozmaliPair(41, 83, 15, 57, 12);
      correct = diff;
      question = en
        ? `There were ${a} cars in a parking lot. ${b} cars drove out. How many cars are left in the parking lot?`
        : `Bir otoparkta ${a} araba vardı. Bu arabalardan ${getSayiIyelik(b)} otoparktan çıktı. Otoparkta kaç araba kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 1, correct - 2];
      break;
    }
    case 19: {
      // İki arkadaşın bilye sayısı karşılaştırması (kaç eksik)
      const { a, b, diff } = genOnlukBozmaliPair(42, 85, 16, 58, 12);
      correct = diff;
      question = en
        ? `${n1} has ${a} marbles. ${n2} has ${b} marbles. How many fewer marbles does ${n2} have than ${n1}?`
        : `${getTamlayan(n1)} ${a} misketi, ${getTamlayan(n2)} ${b} misketi var. ${getTamlayan(n2)} misketleri ${getIlgiAyrilma(n1)} kaç eksiktir?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 1];
      break;
    }
    case 20: {
      // Çiçekçide güllerden satılanlar
      const { a, b, diff } = genOnlukBozmaliPair(42, 85, 17, 59, 12);
      correct = diff;
      question = en
        ? `A florist had ${a} roses and sold ${b} of them. How many roses does the florist have left?`
        : `Çiçekçide ${a} gül vardı. Çiçekçi ${b} gülü sattı. Çiçekçide geriye kaç gül kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 3];
      break;
    }
    case 21: {
      // Annem ile teyzemin yaş farkı (teyzem daha küçük)
      const { a, b, diff } = genOnlukBozmaliPair(34, 54, 7, 19, 18);
      correct = diff;
      question = en
        ? `My mom is ${a} years old. My aunt is ${b} years younger than my mom. How old is my aunt?`
        : `Annem ${a} yaşında. Teyzem annemden ${b} yaş küçüktür. Teyzem kaç yaşındadır?`;
      distractors = [a + b, correct + 10, correct - 10, correct + 1];
      break;
    }
    case 22: {
      // Terzinin kumaşından kullanılan metre
      const { a, b, diff } = genOnlukBozmaliPair(52, 94, 17, 68, 13);
      correct = diff;
      question = en
        ? `A tailor had ${a} meters of fabric and used ${b} meters to sew curtains. How many meters of fabric are left?`
        : `Bir terzinin ${a} metre kumaşı vardı. ${b} metresi ile perde dikti. Terzinin kaç metre kumaşı kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 2];
      break;
    }
    case 23: {
      // Kırtasiyede defterlerden satılanlar (yuvarlak onluk)
      const { a, b, diff } = genRoundTenBorrowPair(5, 9, 16, 67);
      correct = diff;
      question = en
        ? `A stationery shop had ${a} notebooks and sold ${b} of them. How many notebooks are left?`
        : `Kırtasiyede ${a} defter vardı. Bunlardan ${getSayiIyelik(b)} satıldı. Kırtasiyede kaç defter kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 1, correct - 2];
      break;
    }
    case 24: {
      // Eksilen - çıkan = fark
      const { a, b, diff } = genOnlukBozmaliPair(51, 95, 16, 68, 12);
      correct = diff;
      question = en
        ? `In a subtraction problem, the minuend is ${a} and the subtrahend is ${b}. What is the difference?`
        : `Bir çıkarma işleminde eksilen ${a}, çıkan ${b} ise fark kaçtır?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 2];
      break;
    }
    default: {
      // Kumbara hedefi (kaç lira daha biriktirmeli)
      const { a, b, diff } = genRoundTenBorrowPair(5, 9, 18, 66);
      correct = diff;
      question = en
        ? `${n1} wants to buy a ${a}-lira board game. ${n1} has saved ${b} liras so far. How many more liras does ${n1} need?`
        : `${n1} ${a} liralık bir kutu oyunu almak istiyor. Şimdiye kadar ${b} lira biriktirdi. ${getTamlayan(n1)} kaç liraya daha ihtiyacı var?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 1];
      break;
    }
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 1),
    isLong: true,
  };
}

// ============================================================================
// 2. SINIF — İKİ İŞLEMLİ TOPLAMA PROBLEMLERİ (20 FARKLI DOĞAL SENARYO)
// ("1. rafta / 1. durakta" gibi kalıplar çıkarıldı, PDF tarzı doğal problemler)
// ============================================================================

export function generateGrade2IkiIslemToplama(): QuestionData {
  const en = isEn();
  const [n1, n2, n3] = getDistinctStudents(3);
  const idx = nextTemplateIndex('g2_iki_toplama', 20);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF İki İşlemli #3: Kümeste tavuk + civciv fazlası -> toplam hayvan
      const a = randInt(16, 36);
      const extra = randInt(7, 19);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `There are ${a} chickens in a coop. The number of chicks is ${extra} more than the chickens. How many animals are in the coop in total?`
        : `Bir kümeste ${a} tavuk var. Civciv sayısı tavuk sayısından ${extra} fazla. Kümeste toplam kaç hayvan var?`;
      distractors = [b, correct - 10, correct + 10, a + extra + 4];
      break;
    }
    case 1: {
      // PDF İki İşlemli #9: İlk gün şınav, ikinci gün ilk günden fazla -> iki günde toplam
      const a = randInt(12, 29);
      const extra = randInt(5, 16);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} did ${a} push-ups on the first day. On the second day, ${n1} did ${extra} more push-ups than the first day. How many push-ups did ${n1} do in two days?`
        : `${n1} ilk gün ${a} şınav çekti. İkinci gün ilk günden ${extra} fazla çekti. ${n1} iki günde toplam kaç şınav çekti?`;
      distractors = [b, correct - 10, correct + 10, a + extra + 2];
      break;
    }
    case 2: {
      // İki arkadaşın parası: fazlası + toplam
      const a = randInt(18, 38);
      const extra = randInt(8, 19);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} has ${a} liras. ${n2} has ${extra} more liras than ${n1}. How many liras do they have in total?`
        : `${getTamlayan(n1)} ${a} lirası var. ${getTamlayan(n2)} parası ${getIlgiAyrilma(n1)} ${extra} lira fazla. İkisinin toplam kaç lirası var?`;
      distractors = [b, correct - 10, correct + 10, a + extra - 2];
      break;
    }
    case 3: {
      // İlk gün kitap okuma, ikinci gün ilk günden fazla -> iki günde toplam
      const a = randInt(15, 34);
      const extra = randInt(6, 18);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} read ${a} pages on the first day and ${extra} more pages on the second day than on the first day. How many pages did ${n1} read in total?`
        : `${n1} ilk gün ${a} sayfa kitap okudu. İkinci gün ilk günden ${extra} sayfa fazla okudu. ${n1} iki günde toplam kaç sayfa okudu?`;
      distractors = [b, correct - 10, correct + 10, correct + 2];
      break;
    }
    case 4: {
      // İki arkadaşın boncukları: fazlası + toplam
      const a = randInt(16, 35);
      const extra = randInt(7, 19);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} has ${a} beads. ${n2} has ${extra} more beads than ${n1}. How many beads do they have altogether?`
        : `${getTamlayan(n1)} ${a} boncuğu var. ${getTamlayan(n2)} boncukları ${getIlgiAyrilma(n1)} ${extra} fazla. İkisinin toplam kaç boncuğu var?`;
      distractors = [b, correct - 10, correct + 10, correct - 2];
      break;
    }
    case 5: {
      // Bahçede papatya + güller papatyalardan fazla -> toplam çiçek
      const a = randInt(17, 36);
      const extra = randInt(6, 17);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `There are ${a} daisies in a garden. There are ${extra} more roses than daisies. How many flowers are in the garden in total?`
        : `Bahçede ${a} papatya var. Güllerin sayısı papatyalardan ${extra} fazla. Bahçede toplam kaç çiçek var?`;
      distractors = [b, correct - 10, correct + 10, correct + 3];
      break;
    }
    case 6: {
      // Yaş fazlası + toplam (gerçekçi kardeş yaşları)
      const a = randInt(8, 19);
      const extra = randInt(4, 11);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} is ${a} years old. ${n1}'s older sister is ${extra} years older than ${n1}. What is the sum of their ages?`
        : `${n1} ${a} yaşında. Ablası ${getAyrilma(n1)} ${extra} yaş büyüktür. İkisinin yaşlarının toplamı kaçtır?`;
      distractors = [b, correct - 10, correct + 10, a + extra + 2];
      break;
    }
    case 7: {
      // Manavda elma + armut (elmadan fazla) -> toplam meyve
      const a = randInt(18, 36);
      const extra = randInt(7, 18);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `A greengrocer has ${a} apples. There are ${extra} more pears than apples. How many pieces of fruit does the greengrocer have in total?`
        : `Manavda ${a} elma var. Armutların sayısı elmalardan ${extra} fazla. Manavda toplam kaç meyve var?`;
      distractors = [b, correct - 10, correct + 10, correct - 1];
      break;
    }
    case 8: {
      // 3 arkadaşın misketleri / cevizleri / kalemleri
      const item = pickOne([
        { tr: 'misketi', en: 'marbles' },
        { tr: 'cevizi', en: 'walnuts' },
        { tr: 'kalemi', en: 'pencils' },
      ]);
      const a = randInt(14, 29);
      const b = randInt(13, 28);
      const c = randInt(11, 26);
      correct = a + b + c;
      question = en
        ? `${n1} has ${a} ${item.en}, ${n2} has ${b} ${item.en}, and ${n3} has ${c} ${item.en}. How many ${item.en} do they have altogether?`
        : `${getTamlayan(n1)} ${a}, ${getTamlayan(n2)} ${b} ve ${getTamlayan(n3)} ${c} ${item.tr} var. Üçünün toplam kaç ${item.tr} var?`;
      distractors = [a + b, b + c, correct + 10, correct - 10];
      break;
    }
    case 9: {
      // Okul gezisine 2/A, 2/B ve 2/C sınıfları
      const a = randInt(18, 28);
      const b = randInt(18, 28);
      const c = randInt(17, 27);
      correct = a + b + c;
      question = en
        ? `${a} students from 2/A, ${b} students from 2/B, and ${c} students from 2/C joined the school trip. How many students joined in total?`
        : `Okul gezisine 2/A sınıfından ${a}, 2/B sınıfından ${b} ve 2/C sınıfından ${c} öğrenci katıldı. Geziye toplam kaç öğrenci katıldı?`;
      distractors = [a + b, b + c, correct - 10, correct + 10];
      break;
    }
    case 10: {
      // Üç günde okunan hikâye sayfaları (pazartesi, salı, çarşamba)
      const a = randInt(14, 28);
      const b = randInt(15, 29);
      const c = randInt(12, 26);
      correct = a + b + c;
      question = en
        ? `${n1} read ${a} pages on Monday, ${b} pages on Tuesday, and ${c} pages on Wednesday. How many pages did ${n1} read in total?`
        : `${n1} pazartesi ${a}, salı ${b} ve çarşamba ${c} sayfa kitap okudu. ${n1} üç günde toplam kaç sayfa okudu?`;
      distractors = [a + b, correct - 10, correct + 10, correct + 2];
      break;
    }
    case 11: {
      // Çiftlikte tavuk, ördek ve kaz
      const a = randInt(16, 33);
      const b = randInt(14, 29);
      const c = randInt(9, 24);
      correct = a + b + c;
      question = en
        ? `A farm has ${a} chickens, ${b} ducks, and ${c} geese. How many birds are on the farm in total?`
        : `Dedemin çiftliğinde ${a} tavuk, ${b} ördek ve ${c} kaz var. Çiftlikte toplam kaç kümes hayvanı vardır?`;
      distractors = [a + b, correct + 10, correct - 10, correct - 2];
      break;
    }
    case 12: {
      // Bahçeye dikilen elma, armut ve kiraz fidanları
      const a = randInt(15, 31);
      const b = randInt(14, 29);
      const c = randInt(11, 25);
      correct = a + b + c;
      question = en
        ? `We planted ${a} apple saplings, ${b} pear saplings, and ${c} cherry saplings in our garden. How many saplings were planted in total?`
        : `Babam bahçemize ${a} elma, ${b} armut ve ${c} kiraz fidanı dikti. Bahçeye toplam kaç fidan dikildi?`;
      distractors = [a + b, a + c, correct + 10, correct - 10];
      break;
    }
    case 13: {
      // Kırtasiye alışverişi (çanta, kalemlik, defter)
      const a = randInt(28, 45);
      const b = randInt(16, 28);
      const c = randInt(9, 19);
      correct = a + b + c;
      question = en
        ? `${n1} bought a bag for ${a} liras, a pencil case for ${b} liras, and a notebook for ${c} liras. How many liras did ${n1} spend in total?`
        : `${n1} kırtasiyeden ${a} liraya çanta, ${b} liraya kalemlik ve ${c} liraya defter aldı. ${n1} toplam kaç lira ödedi?`;
      distractors = [a + b, correct - 10, correct + 10, correct + 4];
      break;
    }
    case 14: {
      // İp atlama: dün + bugün dünden fazla -> iki günde toplam
      const a = randInt(18, 36);
      const extra = randInt(7, 17);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} jumped rope ${a} times yesterday and ${extra} more times today than yesterday. How many times did ${n1} jump rope in two days?`
        : `${n1} dün ${a} kez ip atladı. Bugün dünden ${extra} fazla ip atladı. ${n1} iki günde toplam kaç kez ip atladı?`;
      distractors = [b, correct - 10, correct + 10, correct - 2];
      break;
    }
    case 15: {
      // Pastanede çilekli, çikolatalı ve limonlu kurabiye
      const a = randInt(15, 29);
      const b = randInt(16, 31);
      const c = randInt(12, 24);
      correct = a + b + c;
      question = en
        ? `A bakery baked ${a} strawberry, ${b} chocolate, and ${c} lemon cookies. How many cookies did the bakery make in total?`
        : `Pastanede ${a} çilekli, ${b} çikolatalı ve ${c} limonlu kurabiye yapıldı. Pastanede toplam kaç kurabiye yapıldı?`;
      distractors = [a + b, b + c, correct - 10, correct + 10];
      break;
    }
    case 16: {
      // Kütüphanede masal, hikâye ve şiir kitapları
      const a = randInt(17, 32);
      const b = randInt(16, 32);
      const c = randInt(11, 24);
      correct = a + b + c;
      question = en
        ? `The classroom library has ${a} fairy tale books, ${b} storybooks, and ${c} poetry books. How many books are in the library in total?`
        : `Sınıf kitaplığında ${a} masal kitabı, ${b} hikâye kitabı ve ${c} şiir kitabı var. Kitaplıkta toplam kaç kitap vardır?`;
      distractors = [a + b, correct - 10, correct + 10, correct + 3];
      break;
    }
    case 17: {
      // Kumbaradaki para + annesi verdi + babası verdi
      const a = randInt(18, 36);
      const b = randInt(14, 28);
      const c = randInt(12, 26);
      correct = a + b + c;
      question = en
        ? `${n1} had ${a} liras in a piggy bank. Mom gave ${b} liras and Dad gave ${c} liras. How many liras does ${n1} have now?`
        : `${getTamlayan(n1)} kumbarasında ${a} lirası vardı. Annesi ${b} lira, babası ${c} lira daha verdi. ${getTamlayan(n1)} kaç lirası oldu?`;
      distractors = [a + b, a + c, correct - 10, correct + 10];
      break;
    }
    case 18: {
      // Akvaryumda kırmızı balık + sarı balık (kırmızıdan fazla) -> toplam
      const a = randInt(14, 34);
      const extra = randInt(7, 18);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `There are ${a} red fish in an aquarium. There are ${extra} more yellow fish than red fish. How many fish are in the aquarium in total?`
        : `Akvaryumda ${a} kırmızı balık var. Sarı balıkların sayısı kırmızı balıklardan ${extra} fazla. Akvaryumda toplam kaç balık var?`;
      distractors = [b, correct - 10, correct + 10, correct + 2];
      break;
    }
    default: {
      // Çiçekçide kırmızı, beyaz ve sarı güller
      const a = randInt(16, 32);
      const b = randInt(15, 30);
      const c = randInt(12, 25);
      correct = a + b + c;
      question = en
        ? `A florist arranged ${a} red roses, ${b} white roses, and ${c} yellow roses. How many roses did the florist arrange in total?`
        : `Çiçekçi vazoya ${a} kırmızı gül, ${b} beyaz gül ve ${c} sarı gül koydu. Vazoda toplam kaç gül oldu?`;
      distractors = [a + b, b + c, correct - 10, correct + 10];
      break;
    }
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 1),
    isLong: true,
  };
}

// ============================================================================
// 2. SINIF — İKİ İŞLEMLİ ÇIKARMA PROBLEMLERİ (20 FARKLI DOĞAL SENARYO)
// ("1. durakta, 2. durakta" kalıbı çıkarıldı, PDF tarzı doğal problemler)
// ============================================================================

export function generateGrade2IkiIslemCikarma(): QuestionData {
  const en = isEn();
  const [n1] = getDistinctStudents(1);
  const idx = nextTemplateIndex('g2_iki_cikarma', 20);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF İki İşlemli #4: Burak'ın parası -> kitap + defter aldı
      const { a, b, c, rem } = genSubSubTriple(64, 95, 18, 34, 14, 28, 10);
      correct = rem;
      question = en
        ? `${n1} had ${a} liras. ${n1} bought a book for ${b} liras and a notebook for ${c} liras. How many liras does ${n1} have left?`
        : `${getTamlayan(n1)} ${a} lirası vardı. ${b} liraya kitap, ${c} liraya defter aldı. Kaç lirası kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 1: {
      // PDF İki İşlemli #8: Manav portakalın sabah + öğleden sonra sattığı
      const a = pickOne([70, 80, 90, 75, 85, 84, 92]);
      const b = randInt(19, Math.min(36, a - 32));
      const c = randInt(16, Math.min(29, a - b - 10));
      correct = a - b - c;
      question = en
        ? `A greengrocer had ${a} oranges. He sold ${b} in the morning and ${c} in the afternoon. How many oranges are left?`
        : `Bir manav ${a} portakalın sabah ${b}, öğleden sonra ${c} tanesini sattı. Geriye kaç portakal kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 2: {
      // Dolapta yumurta -> kek + poğaça
      const { a, b, c, rem } = genSubSubTriple(54, 86, 14, 26, 12, 24, 9);
      correct = rem;
      question = en
        ? `There were ${a} eggs in the kitchen. We used ${b} eggs for a cake and ${c} eggs for pastries. How many eggs are left?`
        : `Mutfakta ${a} yumurta vardı. ${b} tanesi ile kek, ${c} tanesi ile poğaça yaptık. Geriye kaç yumurta kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 3: {
      // Fırıncı simit -> sabah + öğlen sattı
      const a = pickOne([70, 80, 90, 82, 86, 94]);
      const b = randInt(19, Math.min(34, a - 32));
      const c = randInt(17, Math.min(29, a - b - 10));
      correct = a - b - c;
      question = en
        ? `A baker baked ${a} bagels. He sold ${b} in the morning and ${c} at noon. How many bagels are left?`
        : `Fırıncının ${a} simiti vardı. Sabah ${b}, öğlen ${c} simit sattı. Fırıncının geriye kaç simiti kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 4: {
      // Kitap -> dün + bugün okudu
      const { a, b, c, rem } = genSubSubTriple(66, 96, 17, 33, 16, 31, 10);
      correct = rem;
      question = en
        ? `${n1} read ${b} pages of a ${a}-page book yesterday and ${c} pages today. How many pages are left to read?`
        : `${n1} ${a} sayfalık kitabın dün ${b}, bugün ${c} sayfasını okudu. Geriye okuması gereken kaç sayfa kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 5: {
      // Çiftlikte koyun -> eksik kuzu -> eksik keçi
      const { a, b, c, rem } = genSubSubTriple(64, 96, 16, 29, 13, 25, 10);
      correct = rem;
      question = en
        ? `There are ${a} sheep on a farm. There are ${b} fewer lambs than sheep, and ${c} fewer goats than lambs. How many goats are on the farm?`
        : `Bir çiftlikte ${a} koyun var. Kuzu sayısı koyunlardan ${b} eksik, keçi sayısı ise kuzulardan ${c} eksiktir. Çiftlikte kaç keçi var?`;
      distractors = [a - b, a - c, correct + 10, correct - 10];
      break;
    }
    case 6: {
      // Terzi kumaş -> pantolon + etek dikti
      const { a, b, c, rem } = genSubSubTriple(62, 94, 15, 29, 14, 28, 10);
      correct = rem;
      question = en
        ? `A tailor had ${a} meters of fabric. He used ${b} meters for trousers and ${c} meters for a skirt. How many meters of fabric are left?`
        : `Terzi ${a} metrelik kumaşın ${b} metresi ile pantolon, ${c} metresi ile etek dikti. Geriye kaç metre kumaşı kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 7: {
      // Ağaçta kuş -> önce + sonra uçtu
      const { a, b, c, rem } = genSubSubTriple(54, 85, 15, 28, 12, 24, 9);
      correct = rem;
      question = en
        ? `There were ${a} birds in a tree. First ${b} birds flew away, then ${c} more flew away. How many birds are left in the tree?`
        : `Ağaçta ${a} kuş vardı. Önce ${b} kuş, sonra ${c} kuş daha uçup gitti. Ağaçta geriye kaç kuş kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 8: {
      // Kırtasiyede defter -> pazartesi + salı satıldı
      const { a, b, c, rem } = genSubSubTriple(58, 92, 16, 29, 14, 27, 9);
      correct = rem;
      question = en
        ? `A stationery shop had ${a} notebooks. ${b} were sold on Monday and ${c} were sold on Tuesday. How many notebooks are left?`
        : `Kırtasiyede ${a} defter vardı. Pazartesi ${b}, salı günü ${c} defter satıldı. Kırtasiyede kaç defter kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 9: {
      // Pastanede kurabiye -> öğleden önce + öğleden sonra satıldı
      const { a, b, c, rem } = genSubSubTriple(62, 94, 18, 32, 15, 28, 9);
      correct = rem;
      question = en
        ? `A bakery made ${a} cookies. ${b} were sold before noon and ${c} were sold in the afternoon. How many cookies are left?`
        : `Pastanede ${a} kurabiye yapıldı. Öğleden önce ${b}, öğleden sonra ${c} kurabiye satıldı. Geriye kaç kurabiye kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 10: {
      // Sınıf kitaplığı -> 2/A ve 2/B öğrencileri ödünç aldı
      const { a, b, c, rem } = genSubSubTriple(66, 96, 17, 31, 15, 29, 10);
      correct = rem;
      question = en
        ? `There were ${a} books in the library. Class 2/A borrowed ${b} books and Class 2/B borrowed ${c} books. How many books are left?`
        : `Okul kitaplığında ${a} kitap vardı. 2/A sınıfı ${b}, 2/B sınıfı ${c} kitap ödünç aldı. Kitaplıkta kaç kitap kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 11: {
      // Çiçekçide gül -> sabah + akşam satıldı
      const { a, b, c, rem } = genSubSubTriple(58, 89, 16, 29, 14, 26, 9);
      correct = rem;
      question = en
        ? `A florist had ${a} roses. ${b} roses were sold in the morning and ${c} in the evening. How many roses are left?`
        : `Çiçekçide ${a} gül vardı. Sabah ${b} gül, akşam ${c} gül satıldı. Çiçekçide kaç gül kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 12: {
      // Sinema salonu -> öğrenciler + veliler oturdu -> boş koltuk
      const { a, b, c, rem } = genSubSubTriple(74, 98, 24, 38, 16, 29, 10);
      correct = rem;
      question = en
        ? `A cinema has ${a} seats. ${b} students and ${c} parents took seats. How many seats are still empty?`
        : `Bir sinema salonunda ${a} koltuk var. Salona ${b} öğrenci ve ${c} veli oturdu. Kaç koltuk boş kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 13: {
      // Çıkartma / boncuk -> arkadaşına + kardeşine verdi
      const { a, b, c, rem } = genSubSubTriple(54, 85, 14, 27, 12, 24, 9);
      correct = rem;
      question = en
        ? `${n1} had ${a} stickers. ${n1} gave ${b} to a friend and ${c} to a sibling. How many stickers does ${n1} have left?`
        : `${getTamlayan(n1)} ${a} çıkartması vardı. ${b} tanesini arkadaşına, ${c} tanesini kardeşine verdi. ${getTamlayan(n1)} kaç çıkartması kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 14: {
      // Bahçedeki ceviz -> komşuya + teyzesine verdi
      const { a, b, c, rem } = genSubSubTriple(60, 92, 16, 29, 15, 27, 9);
      correct = rem;
      question = en
        ? `We collected ${a} walnuts from our garden. We gave ${b} to our neighbor and ${c} to my aunt. How many walnuts are left?`
        : `Bahçemizden ${a} ceviz topladık. ${b} cevizi komşumuza, ${c} cevizi teyzeme verdik. Geriye kaç cevizimiz kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 15: {
      // Babam pazardan harcama (meyve + sebze)
      const a = pickOne([70, 80, 90, 85, 95]);
      const b = randInt(22, Math.min(36, a - 32));
      const c = randInt(16, Math.min(29, a - b - 10));
      correct = a - b - c;
      question = en
        ? `My dad went to the market with ${a} liras. He spent ${b} liras on fruit and ${c} liras on vegetables. How many liras does he have left?`
        : `Babam pazara ${a} lira ile gitti. ${b} liraya meyve, ${c} liraya sebze aldı. Babamın geriye kaç lirası kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 16: {
      // Kümeste tavuk -> önce + sonra satıldı
      const { a, b, c, rem } = genSubSubTriple(56, 88, 15, 28, 13, 25, 9);
      correct = rem;
      question = en
        ? `There were ${a} chickens in a coop. First ${b} were sold, then ${c} more were sold. How many chickens remain in the coop?`
        : `Bir kümeste ${a} tavuk vardı. Önce ${b} tavuk, sonra ${c} tavuk daha satıldı. Kümeste kaç tavuk kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 17: {
      // Oyuncakçıdaki balonlar -> patladı + satıldı
      const { a, b, c, rem } = genSubSubTriple(58, 90, 14, 27, 15, 28, 9);
      correct = rem;
      question = en
        ? `A balloon seller had ${a} balloons. ${b} balloons popped and ${c} balloons were sold. How many balloons are left?`
        : `Baloncunun ${a} balonu vardı. Balonlardan ${getSayiIyelik(b)} patladı, ${getSayiIyelik(c)} ise satıldı. Baloncunun kaç balonu kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 18: {
      // Otoparkta arabalar -> sabah + öğleden sonra çıktı
      const { a, b, c, rem } = genSubSubTriple(60, 92, 16, 29, 14, 27, 9);
      correct = rem;
      question = en
        ? `There were ${a} cars in a parking lot. ${b} cars left in the morning and ${c} cars left in the afternoon. How many cars remain?`
        : `Otoparkta ${a} araba vardı. Sabah ${b} araba, öğleden sonra ${c} araba çıktı. Otoparkta kaç araba kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    default: {
      // Boya kalemi -> dün + bugün dağıttı
      const { a, b, c, rem } = genSubSubTriple(56, 86, 14, 26, 12, 24, 9);
      correct = rem;
      question = en
        ? `Our teacher had ${a} pencils in a box. She handed out ${b} pencils yesterday and ${c} pencils today. How many pencils are left in the box?`
        : `Öğretmenimizin kutusunda ${a} kalem vardı. Dün ${b}, bugün ${c} kalemi öğrencilere dağıttı. Kutuda kaç kalem kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 1),
    isLong: true,
  };
}

// ============================================================================
// 2. SINIF — İKİ İŞLEMLİ KARMA PROBLEMLER (28 FARKLI DOĞAL SENARYO)
// (PDF İki İşlemli 10 örneğin tamamı + 18 benzer doğal günlük yaşam problemi)
// ============================================================================

export function generateGrade2ToplamaCikarma(): QuestionData {
  const en = isEn();
  const [n1, n2] = getDistinctStudents(2);
  const idx = nextTemplateIndex('g2_karisik', 28);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF İki İşlemli #1: Kalem vardı + daha aldı - kardeşine verdi (a + b - c)
      const { a, b, sum } = genEldeliPair(22, 49, 13, 29, 78);
      const c = randInt(7, Math.min(24, sum - 12));
      correct = sum - c;
      question = en
        ? `${n1} had ${a} pencils. ${n1} bought ${b} more pencils, then gave ${c} pencils to a sibling. How many pencils are left?`
        : `${getTamlayan(n1)} ${a} kalemi vardı. ${b} kalem daha aldı, sonra ${c} kalemini kardeşine verdi. Kaç kalemi kaldı?`;
      distractors = [sum, a - c, correct + 10, correct - 10];
      break;
    }
    case 1: {
      // PDF İki İşlemli #2 (1. durak/2. durak kalıbı olmadan tek durakta inme-binme): a - b + c
      const { a, b, diff } = genOnlukBozmaliPair(32, 62, 13, 28, 12);
      const c = randInt(6, 22);
      correct = diff + c;
      question = en
        ? `There were ${a} passengers on a bus. At the stop, ${b} passengers got off and ${c} passengers got on. How many passengers are on the bus now?`
        : `Otobüste ${a} yolcu vardı. Durakta ${b} yolcu indi, ${c} yolcu bindi. Otobüste kaç yolcu oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    case 2: {
      // PDF İki İşlemli #3: Kümeste tavuk + civciv fazlası -> toplam
      const a = randInt(17, 36);
      const extra = randInt(7, 19);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `There are ${a} chickens in a coop. The number of chicks is ${extra} more than the chickens. How many animals are in the coop in total?`
        : `Bir kümeste ${a} tavuk var. Civciv sayısı tavuk sayısından ${extra} fazla. Kümeste toplam kaç hayvan var?`;
      distractors = [b, correct - 10, correct + 10, a + extra + 3];
      break;
    }
    case 3: {
      // PDF İki İşlemli #4: Parası vardı -> kitap + defter aldı (a - b - c)
      const { a, b, c, rem } = genSubSubTriple(64, 95, 18, 34, 14, 28, 10);
      correct = rem;
      question = en
        ? `${n1} had ${a} liras. ${n1} bought a book for ${b} liras and a notebook for ${c} liras. How many liras are left?`
        : `${getTamlayan(n1)} ${a} lirası vardı. ${b} liraya kitap, ${c} liraya defter aldı. Kaç lirası kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 4: {
      // PDF İki İşlemli #5: Pastanede çilekli + çikolatalı kurabiye - satılan (a + b - c)
      const { a, b, sum } = genEldeliPair(22, 46, 18, 42, 88);
      const c = randInt(22, sum - 12);
      correct = sum - c;
      question = en
        ? `A bakery made ${a} strawberry cookies and ${b} chocolate cookies. ${c} cookies were sold. How many cookies are left?`
        : `Pastanede ${a} çilekli, ${b} çikolatalı kurabiye yapıldı. ${c} kurabiye satıldı. Kaç kurabiye kaldı?`;
      distractors = [sum, correct + 10, correct - 10, Math.abs(a - c) + b];
      break;
    }
    case 5: {
      // PDF İki İşlemli #6: Bahçede lale vardı - soldu + yeni dikildi (a - b + c)
      const { a, b, diff } = genOnlukBozmaliPair(38, 72, 15, 34, 13);
      const c = randInt(12, 26);
      correct = diff + c;
      question = en
        ? `There were ${a} tulips in a garden. ${b} tulips wilted. Then ${c} new tulips were planted. How many tulips are in the garden now?`
        : `Bahçede ${a} lale vardı. ${b} lale soldu. Sonra ${c} yeni lale dikildi. Bahçede kaç lale oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    case 6: {
      // PDF İki İşlemli #7: İki arkadaşın boncukları (eksik + toplam)
      const { a, b: less, diff: secondCount } = genOnlukBozmaliPair(26, 48, 7, 19, 12);
      correct = a + secondCount;
      question = en
        ? `${n1} has ${a} beads. ${n2} has ${less} fewer beads than ${n1}. How many beads do they have together?`
        : `${getTamlayan(n1)} ${a} boncuğu var. ${getTamlayan(n2)} boncukları ${getIlgiAyrilma(n1)} ${less} az. İkisinin toplam kaç boncuğu var?`;
      distractors = [secondCount, a + less, correct + 10, correct - 10];
      break;
    }
    case 7: {
      // PDF İki İşlemli #8: Manav portakal -> sabah + öğleden sonra sattı (a - b - c)
      const a = pickOne([70, 80, 90, 76, 84, 92]);
      const b = randInt(21, 37);
      const c = randInt(16, 29);
      correct = a - b - c;
      question = en
        ? `A greengrocer had ${a} oranges. He sold ${b} in the morning and ${c} in the afternoon. How many oranges are left?`
        : `Bir manav ${a} portakalın sabah ${b}, öğleden sonra ${c} tanesini sattı. Geriye kaç portakal kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 8: {
      // PDF İki İşlemli #9: İlk gün şınav + ikinci gün fazla -> iki günde toplam
      const a = randInt(13, 32);
      const extra = randInt(5, 16);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} did ${a} push-ups on the first day. On the second day, ${n1} did ${extra} more push-ups than the first day. How many push-ups did ${n1} do in two days?`
        : `${n1} ilk gün ${a} şınav çekti. İkinci gün ilk günden ${extra} fazla çekti. ${n1} iki günde kaç şınav çekti?`;
      distractors = [b, correct - 10, correct + 10, a + extra + 4];
      break;
    }
    case 9: {
      // PDF İki İşlemli #10: Sınıf kitaplığında kitap + getirildi - ödünç verildi (a + b - c)
      const { a, b, sum } = genEldeliPair(28, 56, 15, 34, 90);
      const c = randInt(12, Math.min(32, sum - 15));
      correct = sum - c;
      question = en
        ? `There were ${a} books in the classroom library. Students brought ${b} more books, and ${c} books were borrowed. How many books are left in the library?`
        : `Sınıf kitaplığında ${a} kitap vardı. Öğrenciler ${b} kitap daha getirdi. ${c} kitap ödünç verildi. Kitaplıkta kaç kitap kaldı?`;
      distractors = [sum, a - c, correct + 10, correct - 10];
      break;
    }
    case 10: {
      // Ağaçta kuş önce uçtu, sonra kondu (a - b + c)
      const { a, b, diff } = genOnlukBozmaliPair(32, 64, 14, 29, 12);
      const c = randInt(11, 25);
      correct = diff + c;
      question = en
        ? `There were ${a} birds in a tree. First ${b} birds flew away, then ${c} more birds landed on the tree. How many birds are in the tree now?`
        : `Ağaçta ${a} kuş vardı. Önce ${b} kuş uçtu, sonra ağaca ${c} kuş daha kondu. Ağaçta kaç kuş oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    case 11: {
      // Kumbaradan harcadı + babası harçlık verdi (a - b + c)
      const { a, b, diff } = genOnlukBozmaliPair(36, 68, 15, 32, 12);
      const c = randInt(12, 27);
      correct = diff + c;
      question = en
        ? `${n1} had ${a} liras in a piggy bank. ${n1} spent ${b} liras on a book, then Dad gave ${c} liras. How many liras does ${n1} have now?`
        : `${getTamlayan(n1)} kumbarasında ${a} lirası vardı. ${b} lirasına hikâye kitabı aldı, sonra babası ${c} lira harçlık verdi. ${getTamlayan(n1)} kaç lirası oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    case 12: {
      // Manavda elma + armut, gün sonunda satılan (a + b - c)
      const { a, b, sum } = genEldeliPair(24, 48, 17, 38, 88);
      const c = randInt(18, sum - 14);
      correct = sum - c;
      question = en
        ? `A greengrocer had ${a} apples and ${b} pears. By evening, ${c} pieces of fruit were sold. How many pieces of fruit are left?`
        : `Manavda ${a} elma ve ${b} armut vardı. Akşama kadar toplam ${c} meyve satıldı. Manavda kaç meyve kaldı?`;
      distractors = [sum, correct + 10, correct - 10, a - c + b + 2];
      break;
    }
    case 13: {
      // Yaş eksiği + toplam (Betül X yaşında, ben Y yaş küçüğüm -> toplam)
      const { a: age, b: diff, diff: myAge } = genOnlukBozmaliPair(24, 45, 7, 18, 12);
      correct = age + myAge;
      question = en
        ? `${n1} is ${age} years old. I am ${diff} years younger than ${n1}. What is the sum of our ages?`
        : `${n1} ${age} yaşındadır. Ben ${getAyrilma(n1)} ${diff} yaş küçüğüm. ${n1} ile benim yaşımızın toplamı kaçtır?`;
      distractors = [myAge, age + diff, correct + 10, correct - 10];
      break;
    }
    case 14: {
      // Para eksiği + toplam
      const { a: money, b: diff, diff: myMoney } = genOnlukBozmaliPair(28, 49, 9, 19, 13);
      correct = money + myMoney;
      question = en
        ? `${n1} has ${money} liras. My money is ${diff} liras less than ${n1}'s. How many liras do we have altogether?`
        : `${getTamlayan(n1)} ${money} lirası var. Benim param ${getIlgiAyrilma(n1)} ${diff} lira eksik. İkimizin toplam kaç lirası var?`;
      distractors = [myMoney, money + diff, correct + 10, correct - 10];
      break;
    }
    case 15: {
      // Annem + teyzem kek yaptı, yedik (a + b - c)
      const { a, b, sum } = genEldeliPair(22, 44, 17, 38, 84);
      const eaten = randInt(14, sum - 14);
      correct = sum - eaten;
      question = en
        ? `My mom baked ${a} cupcakes and my aunt baked ${b} cupcakes. We ate ${eaten} of them. How many cupcakes are left?`
        : `Annem ${a}, teyzem ${b} tane kek yaptı. Misafirlerle birlikte ${eaten} tanesini yedik. Geriye kaç kek kaldı?`;
      distractors = [sum, correct + 10, correct - 10, a - eaten + b + 2];
      break;
    }
    case 16: {
      // Kümeste tavuk aldık + sattık (a + b - c)
      const { a, b, sum } = genEldeliPair(24, 48, 15, 34, 84);
      const sold = randInt(16, sum - 14);
      correct = sum - sold;
      question = en
        ? `There were ${a} chickens in a coop. We bought ${b} more chickens, then sold ${sold} of them. How many chickens are left?`
        : `Kümeste ${a} tavuk vardı. Kümese ${b} tavuk daha aldık, sonra ${sold} tanesini sattık. Kümeste kaç tavuk kaldı?`;
      distractors = [sum, a - sold, correct + 10, correct - 10];
      break;
    }
    case 17: {
      // Otoparkta araba vardı -> çıktı + yeni geldi (a - b + c)
      const { a, b, diff } = genOnlukBozmaliPair(35, 68, 15, 32, 12);
      const c = randInt(11, 26);
      correct = diff + c;
      question = en
        ? `There were ${a} cars in a parking lot. ${b} cars drove out and ${c} new cars arrived. How many cars are in the parking lot now?`
        : `Otoparkta ${a} araba vardı. ${b} araba otoparktan çıktı, sonra ${c} yeni araba geldi. Otoparkta kaç araba oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    case 18: {
      // Bahçeye babam + abim fidan dikti, kuruyanlar (a + b - c)
      const { a, b, sum } = genEldeliPair(23, 46, 17, 36, 84);
      const dried = randInt(12, Math.min(28, sum - 15));
      correct = sum - dried;
      question = en
        ? `My dad planted ${a} saplings and my brother planted ${b} saplings. ${dried} saplings dried out. How many saplings are left?`
        : `Bahçemize babam ${a}, abim ${b} fidan dikti. ${dried} fidan kuruduğuna göre geriye kaç fidan kaldı?`;
      distractors = [sum, correct + 10, correct - 10, a - dried];
      break;
    }
    case 19: {
      // Akvaryumda sarı + mavi balık -> bir kısmı hediye edildi (a + b - c)
      const { a, b, sum } = genEldeliPair(18, 44, 15, 36, 82);
      const gifted = randInt(11, Math.min(26, sum - 12));
      correct = sum - gifted;
      question = en
        ? `There were ${a} yellow fish and ${b} blue fish in an aquarium. We gave ${gifted} fish to our neighbor. How many fish are left?`
        : `Akvaryumda ${a} sarı balık ve ${b} mavi balık vardı. ${gifted} balığı komşumuza hediye ettik. Akvaryumda kaç balık kaldı?`;
      distractors = [sum, correct + 10, correct - 10, a + b - gifted + 2];
      break;
    }
    case 20: {
      // Çiçekçide kırmızı + beyaz gül -> satılan (a + b - c)
      const { a, b, sum } = genEldeliPair(24, 48, 17, 37, 88);
      const sold = randInt(19, sum - 14);
      correct = sum - sold;
      question = en
        ? `A florist had ${a} red roses and ${b} white roses. ${sold} roses were sold during the day. How many roses are left?`
        : `Çiçekçide ${a} kırmızı gül ve ${b} beyaz gül vardı. Gün içinde ${sold} gül satıldı. Çiçekçide kaç gül kaldı?`;
      distractors = [sum, correct + 10, correct - 10, correct + 3];
      break;
    }
    case 21: {
      // Fırıncı simit sattı + yeni tepsi pişirdi (a - b + c)
      const { a, b, diff } = genOnlukBozmaliPair(42, 74, 16, 38, 12);
      const c = randInt(15, 29);
      correct = diff + c;
      question = en
        ? `A baker had ${a} bagels. After selling ${b} bagels, he baked ${c} fresh bagels. How many bagels does the baker have now?`
        : `Fırında ${a} simit vardı. ${b} simit satıldıktan sonra fırıncı ${c} sıcak simit daha pişirdi. Fırında kaç simit oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    case 22: {
      // İki sınıfta öğrenci sayısı (2/B, 2/A'dan eksik -> toplam)
      const { a, b: less, diff: classB } = genOnlukBozmaliPair(26, 38, 6, 13, 18);
      correct = a + classB;
      question = en
        ? `Class 2/A has ${a} students. Class 2/B has ${less} fewer students than Class 2/A. How many students are in both classes in total?`
        : `2/A sınıfında ${a} öğrenci var. 2/B sınıfının mevcudu 2/A'dan ${less} eksiktir. İki sınıfta toplam kaç öğrenci vardır?`;
      distractors = [classB, a + less, correct + 10, correct - 10];
      break;
    }
    case 23: {
      // İki arkadaşın çıkartmaları (fazlası + toplam)
      const a = randInt(17, 36);
      const extra = randInt(7, 18);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} has ${a} stickers. ${n2} has ${extra} more stickers than ${n1}. How many stickers do they have together?`
        : `${getTamlayan(n1)} ${a} çıkartması var. ${getTamlayan(n2)} çıkartmaları ${getIlgiAyrilma(n1)} ${extra} fazla. İkisinin toplam kaç çıkartması var?`;
      distractors = [b, correct + 10, correct - 10, a + extra - 2];
      break;
    }
    case 24: {
      // Sepette yumurta kullanıldı + marketten yeni alındı (a - b + c)
      const { a, b, diff } = genOnlukBozmaliPair(31, 62, 14, 28, 11);
      const c = randInt(12, 24);
      correct = diff + c;
      question = en
        ? `There were ${a} eggs in the basket. ${b} eggs were used, then ${c} new eggs were bought. How many eggs are in the basket now?`
        : `Sepette ${a} yumurta vardı. ${b} yumurta kullanıldı, sonra marketten ${c} yumurta daha alındı. Sepette kaç yumurta oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    case 25: {
      // Parkta çocuk vardı -> eve gitti + yeni geldi (a - b + c)
      const { a, b, diff } = genOnlukBozmaliPair(32, 61, 14, 29, 12);
      const c = randInt(9, 24);
      correct = diff + c;
      question = en
        ? `There were ${a} children playing in the park. ${b} children went home and ${c} new children came to play. How many children are in the park now?`
        : `Parkta ${a} çocuk oyun oynuyordu. ${b} çocuk evine gitti, sonra parka ${c} çocuk daha geldi. Parkta kaç çocuk oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    case 26: {
      // Balon vardı -> patladı + babası yeni aldı (a - b + c)
      const { a, b, diff } = genOnlukBozmaliPair(31, 58, 13, 27, 11);
      const c = randInt(12, 26);
      correct = diff + c;
      question = en
        ? `${n1} had ${a} balloons. ${b} balloons popped, then Dad bought ${c} more balloons. How many balloons does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} balonu vardı. ${b} balonu patladı, sonra babası ${c} balon daha aldı. ${getTamlayan(n1)} kaç balonu oldu?`;
      distractors = [diff, a + c, correct + 10, correct - 10];
      break;
    }
    default: {
      // Kitap dün okudu, bugün dünden az okudu -> iki günde toplam
      const { a, b: less, diff: today } = genOnlukBozmaliPair(24, 46, 7, 18, 11);
      correct = a + today;
      question = en
        ? `${n1} read ${a} pages yesterday and ${less} fewer pages today than yesterday. How many pages did ${n1} read in two days?`
        : `${n1} dün ${a} sayfa kitap okudu. Bugün dünden ${less} sayfa az okudu. ${n1} iki günde toplam kaç sayfa okudu?`;
      distractors = [today, a + less, correct + 10, correct - 10];
      break;
    }
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 1),
    isLong: true,
  };
}

// ============================================================================
// 1. SINIF PROBLEMLERİ (20 İÇİNDE, ÇEŞİTLİ VE YAŞA UYGUN)
// ============================================================================

export function generateGrade1TekIslemToplama(): QuestionData {
  const [n1, n2] = getDistinctStudents(2);
  const idx = nextTemplateIndex('g1_tek_toplama', 10);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      const a = randInt(5, 11);
      const b = randInt(3, 8);
      correct = a + b;
      question = `${getTamlayan(n1)} ${a} boncuğu vardı. Annesi ona ${b} boncuk daha aldı. ${getTamlayan(n1)} kaç boncuğu oldu?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
    case 1: {
      const a = randInt(4, 11);
      const b = randInt(3, 8);
      correct = a + b;
      question = `${getTamlayan(n1)} ${a} misketi vardı. ${b} tane de arkadaşı ${n2} verdi. ${getTamlayan(n1)} kaç misketi oldu?`;
      distractors = [correct + 1, correct - 1, correct + 2, Math.abs(a - b)];
      break;
    }
    case 2: {
      const a = randInt(6, 12);
      const b = randInt(2, 7);
      correct = a + b;
      question = `Kümeste ${a} tavuk ve ${b} ördek var. Kümeste toplam kaç hayvan var?`;
      distractors = [correct + 1, correct - 1, correct - 2, a];
      break;
    }
    case 3: {
      const a = randInt(5, 11);
      const b = randInt(3, 8);
      correct = a + b;
      question = `${n1} ilk gün ${a} sayfa, ikinci gün ${b} sayfa hikâye okudu. ${n1} toplam kaç sayfa okudu?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    case 4: {
      const a = randInt(6, 12);
      const b = randInt(3, 7);
      correct = a + b;
      question = `${n1} ${a} lira biriktirdi. Dedesi ona ${b} lira daha verdi. ${getTamlayan(n1)} kaç lirası oldu?`;
      distractors = [correct + 1, correct - 1, a - b, correct + 2];
      break;
    }
    case 5: {
      const a = randInt(5, 12);
      const b = randInt(2, 7);
      correct = a + b;
      question = `Bahçeye ${a} kırmızı gül ve ${b} beyaz gül dikildi. Bahçeye toplam kaç gül dikildi?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
    case 6: {
      const a = randInt(6, 12);
      const b = randInt(3, 7);
      correct = a + b;
      question = `Manavda ${a} elma ve ${b} armut var. Manavda toplam kaç meyve var?`;
      distractors = [correct + 1, correct - 1, a - b, correct + 2];
      break;
    }
    case 7: {
      const a = randInt(6, 12);
      const b = randInt(2, 7);
      correct = a + b;
      question = `Bir otobüste ${a} yolcu var. Durakta ${b} yolcu daha bindi. Otobüste kaç yolcu oldu?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
    case 8: {
      const a = randInt(5, 11);
      const b = randInt(3, 8);
      correct = a + b;
      question = `${getTamlayan(n1)} ${a} kalemi vardı. Babası ona ${b} kalem daha aldı. ${getTamlayan(n1)} kaç kalemi oldu?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    default: {
      const a = randInt(4, 10);
      const b = randInt(3, 8);
      correct = a + b;
      question = `Akvaryumda ${a} sarı balık ve ${b} mavi balık var. Akvaryumda toplam kaç balık var?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 1),
    isLong: true,
  };
}

export function generateGrade1IkiIslemToplama(): QuestionData {
  const [n1, n2, n3] = getDistinctStudents(3);
  const idx = nextTemplateIndex('g1_iki_toplama', 6);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  const a = randInt(3, 7);
  const b = randInt(2, 6);
  const c = randInt(2, 6);
  correct = a + b + c;
  distractors = [a + b, b + c, correct + 1, correct - 1];

  switch (idx) {
    case 0:
      question = `${getTamlayan(n1)} ${a} cevizi, ${getTamlayan(n2)} ${b} cevizi, ${getTamlayan(n3)} ise ${c} cevizi vardır. Üçünün toplam kaç cevizi vardır?`;
      break;
    case 1:
      question = `Sınıf kitaplığında ${a} masal kitabı, ${b} hikâye kitabı ve ${c} boyama kitabı vardır. Kitaplıkta toplam kaç kitap vardır?`;
      break;
    case 2:
      question = `Bahçemize ${a} elma, ${b} armut ve ${c} kiraz fidanı diktik. Toplam kaç fidan diktik?`;
      break;
    case 3:
      question = `Sepette ${a} elma, ${b} muz ve ${c} portakal vardır. Sepette toplam kaç meyve vardır?`;
      break;
    case 4:
      question = `Kümeste ${a} tavuk, ${b} ördek ve ${c} civciv vardır. Kümeste toplam kaç hayvan vardır?`;
      break;
    default:
      question = `${n1} pazartesi ${a}, salı ${b}, çarşamba ${c} sayfa kitap okudu. Toplam kaç sayfa okudu?`;
      break;
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 1),
    isLong: true,
  };
}

export function generateGrade1TekIslemCikarma(): QuestionData {
  const [n1] = getDistinctStudents(1);
  const idx = nextTemplateIndex('g1_tek_cikarma', 8);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      const a = randInt(11, 19);
      const b = randInt(3, a - 3);
      correct = a - b;
      question = `${getTamlayan(n1)} ${a} balonu vardı. Balonlardan ${getSayiIyelik(b)} patladı. Kaç balonu kaldı?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    case 1: {
      const food = pickOne([
        { trFrom: 'çilekten', trBase: 'çilek' },
        { trFrom: 'fındıktan', trBase: 'fındık' },
        { trFrom: 'kurabiyeden', trBase: 'kurabiye' },
        { trFrom: 'kirazdan', trBase: 'kiraz' },
      ]);
      const a = randInt(10, 18);
      const b = randInt(2, a - 3);
      correct = a - b;
      question = `Tabaktaki ${a} tane ${food.trFrom} ${b} tanesini ${n1} yedi. Tabakta kaç tane ${food.trBase} kaldı?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
    case 2: {
      const a = randInt(12, 19);
      const b = randInt(4, a - 3);
      correct = a - b;
      question = `Cebimde ${a} liram vardı. ${b} lirası ile oyuncak aldım. Geriye kaç liram kaldı?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    case 3: {
      const a = randInt(11, 19);
      const b = randInt(3, a - 3);
      correct = a - b;
      question = `Bir ağaçta ${a} kuş vardı. ${b} kuş uçup gitti. Ağaçta kaç kuş kaldı?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
    case 4: {
      const a = randInt(12, 20);
      const b = randInt(4, a - 3);
      correct = a - b;
      question = `Sınıfımızda ${a} öğrenci var. ${b} tanesi kız öğrenci olduğuna göre erkek öğrenciler kaç tanedir?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    case 5: {
      const a = randInt(12, 20);
      const b = randInt(3, a - 3);
      correct = a - b;
      question = `Fırıncı ${a} simit pişirdi ve ${b} tanesini sattı. Geriye kaç simit kaldı?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    case 6: {
      const a = randInt(12, 19);
      const b = randInt(3, a - 3);
      correct = a - b;
      question = `${a} kişilik bir servisin ${b} koltuğu doludur. Serviste kaç koltuk boştur?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    default: {
      const a = randInt(11, 19);
      const b = randInt(3, a - 3);
      correct = a - b;
      question = `Sepette ${a} yumurta vardı. Bunlardan ${getSayiIyelik(b)} kullanıldı. Sepette kaç yumurta kaldı?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 0),
    isLong: true,
  };
}

export function generateGrade1IkiIslemCikarma(): QuestionData {
  const [n1] = getDistinctStudents(1);
  const idx = nextTemplateIndex('g1_iki_cikarma', 6);

  const a = randInt(14, 20);
  const b = randInt(2, 5);
  const c = randInt(2, 5);
  const correct = a - b - c;
  const distractors = [a - b, a - c, correct + 1, correct - 1];

  let question = '';
  switch (idx) {
    case 0:
      question = `${getTamlayan(n1)} ${a} lirası vardı. ${b} liraya kalem, ${c} liraya silgi aldı. Geriye kaç lirası kaldı?`;
      break;
    case 1:
      question = `Sepette ${a} yumurta vardı. ${b} tanesi ile kek, ${c} tanesi ile poğaça yaptık. Geriye kaç yumurta kaldı?`;
      break;
    case 2:
      question = `Manav ${a} portakalın sabah ${b}, öğleden sonra ${c} tanesini sattı. Geriye kaç portakal kaldı?`;
      break;
    case 3:
      question = `Ağaçta ${a} kuş vardı. Önce ${b} kuş, sonra ${c} kuş daha uçup gitti. Ağaçta kaç kuş kaldı?`;
      break;
    case 4:
      question = `Fırıncının ${a} simiti vardı. Sabah ${b}, öğlen ${c} simit sattı. Geriye kaç simiti kaldı?`;
      break;
    default:
      question = `${a} sayfalık kitabımın dün ${b}, bugün ${c} sayfasını okudum. Geriye kaç sayfam kaldı?`;
      break;
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 0),
    isLong: true,
  };
}

export function generateGrade1ToplamaCikarma(): QuestionData {
  const [n1] = getDistinctStudents(1);
  const idx = nextTemplateIndex('g1_karisik', 6);

  const a = randInt(7, 12);
  const b = randInt(3, 6);
  const c = randInt(2, 5);
  const correct = a + b - c;
  const distractors = [a + b, correct + 1, correct - 1, correct + 2];

  let question = '';
  switch (idx) {
    case 0:
      question = `Ağaçta ${a} kuş vardı. Ağaca ${b} kuş daha kondu. Daha sonra ${c} kuş uçup gitti. Ağaçta kaç kuş kaldı?`;
      break;
    case 1:
      question = `Otobüste ${a} yolcu vardı. Durakta ${b} yolcu bindi, ${c} yolcu indi. Otobüste kaç yolcu oldu?`;
      break;
    case 2:
      question = `Pastanede ${a} çilekli, ${b} çikolatalı kurabiye yapıldı. ${c} kurabiye satıldı. Kaç kurabiye kaldı?`;
      break;
    case 3:
      question = `${getTamlayan(n1)} ${a} kalemi vardı. ${b} kalem daha aldı, sonra ${c} kalemini kardeşine verdi. Kaç kalemi kaldı?`;
      break;
    case 4:
      question = `Sınıf kitaplığında ${a} kitap vardı. Öğrenciler ${b} kitap daha getirdi. ${c} kitap ödünç verildi. Kitaplıkta kaç kitap kaldı?`;
      break;
    default:
      question = `Sepette ${a} elma ve ${b} armut vardı. ${c} meyveyi yedik. Sepette kaç meyve kaldı?`;
      break;
  }

  return {
    question,
    correct,
    wrong: uniqueWrongs(correct, distractors, 0),
    isLong: true,
  };
}

// ============================================================================
// 3. SINIF PROBLEMLERİ (3 BASAMAKLI SAYILARLA ZENGİN SENARYOLAR)
// ============================================================================

export function generateGrade3ToplamaCikarma(): QuestionData {
  const [n1, n2] = getDistinctStudents(2);
  const idx = nextTemplateIndex('g3_karisik', 8);

  const buildCard = (badge: string, promptHtml: string, borderClass = 'border-amber-400 text-amber-200') => `
    <div class="flex flex-col items-center justify-center w-full h-full my-auto gap-2 sm:gap-3 py-1 text-center">
      <div class="px-4 py-2 bg-slate-900/90 rounded-2xl border ${borderClass} font-bold text-xs sm:text-sm md:text-base max-w-lg shadow-md">
        ${badge}
      </div>
      <div class="text-base sm:text-lg md:text-xl font-black text-white text-center leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] max-w-lg px-2">
        ${promptHtml}
      </div>
    </div>
  `;

  switch (idx) {
    case 0: {
      const s1 = randInt(120, 240);
      const s2 = randInt(100, 210);
      const total = s1 + s2 + randInt(45, 130);
      const correct = total - (s1 + s2);
      return {
        question: `${total} sayfalık kitabın dün ${s1}, bugün ${s2} sayfasını okuyan ${getTamlayan(n1)} okuması gereken kaç sayfası kalmıştır?`,
        questionHTML: buildCard(
          `📖 Kitap: ${total} sayfa | Dün: ${s1} | Bugün: ${s2}`,
          `${getTamlayan(n1)} geriye okuması gereken <span class="text-amber-300 underline decoration-amber-400 font-black">kaç sayfası kalmıştır?</span>`
        ),
        correct,
        wrong: uniqueWrongs(correct, [correct + 10, correct - 10, correct + 20, total - s1], 1),
        isLong: true,
      };
    }
    case 1: {
      const s1 = randInt(150, 320);
      const extra = randInt(35, 95);
      const s2 = s1 + extra;
      const correct = s1 + s2;
      return {
        question: `${getTamlayan(n1)} ${s1} misketi vardır. ${getTamlayan(n2)} misketleri ${getIlgiAyrilma(n1)} ${extra} fazladır. İkisinin toplam kaç misketi vardır?`,
        questionHTML: buildCard(
          `🔵 ${n1}: ${s1} misket | ${n2}: ${getAyrilma(n1)} ${extra} fazla`,
          `İki arkadaşın <span class="text-amber-300 underline decoration-amber-400 font-black">toplam</span> kaç misketi vardır?`,
          'border-blue-400 text-blue-200'
        ),
        correct,
        wrong: uniqueWrongs(correct, [s2, correct + 10, correct - 20, correct + 100], 1),
        isLong: true,
      };
    }
    case 2: {
      const total = randInt(420, 780);
      const sabah = randInt(130, 240);
      const oglen = randInt(120, 220);
      const correct = total - sabah - oglen;
      return {
        question: `Fırında ${total} simit vardı. Sabah ${sabah}, öğlen ${oglen} simit satıldı. Fırında geriye kaç simit kaldı?`,
        questionHTML: buildCard(
          `🥨 Toplam: ${total} simit | Sabah: ${sabah} | Öğlen: ${oglen} satıldı`,
          `Fırında geriye <span class="text-amber-300 underline decoration-amber-400 font-black">kaç simit kalmıştır?</span>`
        ),
        correct,
        wrong: uniqueWrongs(correct, [total - sabah, correct + 10, correct - 10, sabah + oglen], 1),
        isLong: true,
      };
    }
    case 3: {
      const koyun = randInt(420, 680);
      const e1 = randInt(85, 165);
      const e2 = randInt(65, 145);
      const correct = koyun - e1 - e2;
      return {
        question: `Bir çiftlikte ${koyun} koyun vardır. Kuzular koyunlardan ${e1} eksik, keçiler ise kuzulardan ${e2} eksiktir. Çiftlikte kaç keçi vardır?`,
        questionHTML: buildCard(
          `🐑 Koyun: ${koyun} | Kuzu: ${e1} eksik | Keçi: kuzulardan ${e2} eksik`,
          `Çiftlikte toplam <span class="text-amber-300 underline decoration-amber-400 font-black">kaç keçi vardır?</span>`,
          'border-emerald-400 text-emerald-200'
        ),
        correct,
        wrong: uniqueWrongs(correct, [koyun - e1, correct + 10, correct - 10, koyun - e2], 1),
        isLong: true,
      };
    }
    case 4: {
      const p1 = randInt(240, 440);
      const less = randInt(55, 135);
      const p2 = p1 - less;
      const correct = p1 + p2;
      return {
        question: `${getTamlayan(n1)} ${p1} lirası vardır. ${getTamlayan(n2)} parası ${getIlgiAyrilma(n1)} ${less} lira eksiktir. İkisinin toplam kaç lirası vardır?`,
        questionHTML: buildCard(
          `💰 ${n1}: ${p1} TL | ${n2}: ${getAyrilma(n1)} ${less} TL eksik`,
          `İkisinin <span class="text-amber-300 underline decoration-amber-400 font-black">toplam kaç lirası</span> vardır?`,
          'border-yellow-400 text-yellow-200'
        ),
        correct,
        wrong: uniqueWrongs(correct, [p2, p1 + less, correct + 10, correct - 10], 1),
        isLong: true,
      };
    }
    case 5: {
      const bas = randInt(180, 360);
      const inen = randInt(75, 165);
      const binen = randInt(85, 190);
      const correct = bas - inen + binen;
      return {
        question: `Bir trende ${bas} yolcu vardı. İstasyonda ${inen} yolcu indi, ${binen} yolcu bindi. Trende kaç yolcu oldu?`,
        questionHTML: buildCard(
          `🚆 Başlangıç: ${bas} yolcu | İnen: -${inen} | Binen: +${binen}`,
          `Trende son durumda <span class="text-amber-300 underline decoration-amber-400 font-black">kaç yolcu olmuştur?</span>`,
          'border-sky-400 text-sky-200'
        ),
        correct,
        wrong: uniqueWrongs(correct, [bas - inen, bas + binen, correct + 10, correct - 10], 1),
        isLong: true,
      };
    }
    case 6: {
      const total = randInt(480, 860);
      const p1 = randInt(145, 290);
      const p2 = randInt(125, 250);
      const correct = total - p1 - p2;
      return {
        question: `Bir terzi ${total} metre kumaşın ${p1} metresi ile pantolon, ${p2} metresi ile ceket dikti. Terzinin geriye kaç metre kumaşı kaldı?`,
        questionHTML: buildCard(
          `🧵 Kumaş: ${total} m | Pantolon: ${p1} m | Ceket: ${p2} m`,
          `Terzinin geriye <span class="text-amber-300 underline decoration-amber-400 font-black">kaç metre kumaşı</span> kaldı?`,
          'border-purple-400 text-purple-200'
        ),
        correct,
        wrong: uniqueWrongs(correct, [total - p1, p1 + p2, correct + 10, correct - 10], 1),
        isLong: true,
      };
    }
    default: {
      const a = randInt(165, 320);
      const b = randInt(145, 290);
      const used = randInt(95, 210);
      const correct = a + b - used;
      return {
        question: `Pastanede ${a} çilekli, ${b} çikolatalı kurabiye yapıldı. Gün sonunda ${used} kurabiye satıldı. Pastanede kaç kurabiye kaldı?`,
        questionHTML: buildCard(
          `🍪 Çilekli: ${a} | Çikolatalı: ${b} | Satılan: ${used}`,
          `Pastanede geriye <span class="text-amber-300 underline decoration-amber-400 font-black">kaç kurabiye kaldı?</span>`,
          'border-emerald-400 text-emerald-200'
        ),
        correct,
        wrong: uniqueWrongs(correct, [a + b, correct + 10, correct - 10, a - used], 1),
        isLong: true,
      };
    }
  }
}

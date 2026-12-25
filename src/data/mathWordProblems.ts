import { QuestionData } from '../types';
import { getAppLanguage } from '../utils/appLanguage';

const isEn = (): boolean => getAppLanguage() === 'en';

const TR_STUDENTS = [
  'Aybüke', 'Betül', 'Buğlem', 'Çınar', 'Defne', 'Efekan',
  'Elif Su', 'Eslem', 'Eymen', 'Güneş', 'Harun', 'Miraç',
  'Emir', 'Ömer', 'Faruk', 'Ravza', 'Sudem', 'Umut', 'Zeynep',
  'Zilan', 'İrfan', 'Hasan', 'Yeşim', 'Cem', 'Fırat', 'Ali',
  'Namık', 'Sevcan', 'Utku', 'Kerem', 'Mert', 'Selin'
];

const EN_STUDENTS = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Maya', 'Lucas', 'Sophia', 'Leo',
  'Chloe', 'Ethan', 'Mia', 'Oliver', 'Ava', 'Jack', 'Ella', 'Zoe'
];

const randInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pickOne = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Shuffled deck per topic so consecutive questions never repeat the same story template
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
  if (clean.endsWith('Su')) return `${clean}'yun`;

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

// Türkçe Ayrılma Eki (-den, -dan, -ten, -tan)
function getAyrilma(isim: string): string {
  const clean = isim.trim();
  if (!clean) return isim;
  if (clean.endsWith('Su')) return `${clean}'dan`;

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
  const offsets = [1, -1, 2, -2, 3, -3, 5, -5, 10, -10, 4, 6, 8];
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
// 2. SINIF PROBLEMLERİ (PDF 1 & PDF 2 ÖRNEKLERİNDEN ZENGİNLEŞTİRİLMİŞ)
// ============================================================================

export function generateGrade2TekIslemToplama(): QuestionData {
  const en = isEn();
  const [n1, n2] = getDistinctStudents(2);
  const idx = nextTemplateIndex('g2_tek_toplama', 12);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF 1 #1: Kalem + annesi aldı
      const a = randInt(18, 49);
      const b = randInt(7, 29);
      correct = a + b;
      question = en
        ? `${n1} had ${a} pencils. Mom bought ${b} more pencils. How many pencils does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} kalemi vardı. Annesi ${b} tane daha kalem aldı. ${getTamlayan(n1)} kaç kalemi oldu?`;
      distractors = [correct - 10, correct + 10, a - b, correct + 2];
      break;
    }
    case 1: {
      // PDF 1 #6: Bilye + arkadaşı verdi
      const a = randInt(19, 48);
      const b = randInt(12, 35);
      correct = a + b;
      question = en
        ? `${n1} had ${a} marbles. ${n2} gave ${b} more marbles. How many marbles does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} bilyesi vardı. ${b} tane de arkadaşı ${n2} verdi. ${getTamlayan(n1)} kaç bilyesi oldu?`;
      distractors = [correct - 10, correct + 5, Math.abs(a - b), correct - 2];
      break;
    }
    case 2: {
      // PDF 1 #2: Ceviz / fındık + arkadaşı verdi
      const item = pickOne([
        { tr: 'cevizi', en: 'walnuts' },
        { tr: 'fındığı', en: 'hazelnuts' },
      ]);
      const a = randInt(14, 46);
      const b = randInt(5, 28);
      correct = a + b;
      question = en
        ? `${n1} had ${a} ${item.en}. ${n2} gave ${b} more. How many ${item.en} does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} ${item.tr} vardı. ${b} tane de ${n2} verdi. ${getTamlayan(n1)} kaç ${item.tr} oldu?`;
      distractors = [correct + 10, correct - 5, correct + 1, a - b];
      break;
    }
    case 3: {
      // PDF 1 #3 & #4: Lira + abisi / ablası verdi
      const rel = pickOne([
        { tr: 'abisi', en: 'older brother' },
        { tr: 'ablası', en: 'older sister' },
      ]);
      const a = randInt(25, 64);
      const b = randInt(5, 28);
      correct = a + b;
      question = en
        ? `${n1} had ${a} liras. ${n1}'s ${rel.en} gave ${b} more liras. How many liras does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} lirası vardı. ${b} lira da ${rel.tr} verdi. ${getTamlayan(n1)} kaç lirası oldu?`;
      distractors = [correct - 10, correct + 10, a - b, correct - 3];
      break;
    }
    case 4: {
      // PDF 1 #5: Sayıya ekleme
      const a = randInt(16, 58);
      const b = randInt(11, 34);
      correct = a + b;
      question = en
        ? `What number do we get if we add ${b} to ${a}?`
        : `${a} sayısına ${b} eklersek kaç olur?`;
      distractors = [correct + 10, correct - 10, a - b, correct + 1];
      break;
    }
    case 5: {
      // PDF 1 #7: Kümeste tavuk + daha koyduk
      const a = randInt(22, 54);
      const b = randInt(11, 29);
      correct = a + b;
      question = en
        ? `There were ${a} chickens in the coop. We added ${b} more chickens. How many chickens are in the coop now?`
        : `Kümeste ${a} tavuk vardı. Kümese ${b} tavuk daha koyduk. Kümeste kaç tavuk oldu?`;
      distractors = [correct - 10, correct + 5, a - b, correct + 10];
      break;
    }
    case 6: {
      // PDF 1 #8: Dedemin inekleri / koyunları
      const animal = pickOne([
        { tr: 'ineği', trBase: 'inek', en: 'cows' },
        { tr: 'koyunu', trBase: 'koyun', en: 'sheep' },
      ]);
      const a = randInt(16, 48);
      const b = randInt(6, 27);
      correct = a + b;
      question = en
        ? `My grandfather had ${a} ${animal.en}. He bought ${b} more ${animal.en}. How many ${animal.en} does he have now?`
        : `Dedemin ${a} ${animal.tr} vardı. Dedem ${b} ${animal.trBase} daha aldı. Dedemin kaç ${animal.tr} oldu?`;
      distractors = [correct + 5, correct - 5, correct + 10, a - b];
      break;
    }
    case 7: {
      // PDF 1 #9: Dün + bugün hikâye sayfası
      const a = randInt(14, 39);
      const b = randInt(12, 36);
      correct = a + b;
      question = en
        ? `${n1} read ${a} pages of a storybook yesterday and ${b} pages today. How many pages did ${n1} read in total?`
        : `${n1} dün ${a} sayfa hikâye okudu. Bugün ise ${b} sayfa hikâye okudu. ${n1} toplam kaç sayfa hikâye okudu?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct + 2];
      break;
    }
    case 8: {
      // PDF 1 #10: Toka / çıkartma + annesi aldı
      const item = pickOne([
        { trPoss: 'tokası', trBase: 'toka', en: 'hair clips' },
        { trPoss: 'çıkartması', trBase: 'çıkartma', en: 'stickers' },
      ]);
      const a = randInt(15, 47);
      const b = randInt(4, 26);
      correct = a + b;
      question = en
        ? `${n1} had ${a} ${item.en}. Mom bought ${b} more. How many ${item.en} does ${n1} have now?`
        : `${getTamlayan(n1)} ${a} ${item.trPoss} vardı. Annesi ${b} ${item.trBase} daha aldı. ${getTamlayan(n1)} kaç ${item.trPoss} oldu?`;
      distractors = [correct + 10, correct - 10, a - b, correct + 3];
      break;
    }
    case 9: {
      // Onluk-birlik toplama
      const t1 = randInt(2, 5);
      const o1 = randInt(1, 8);
      const t2 = randInt(1, 3);
      const o2 = randInt(1, 8);
      const a = t1 * 10 + o1;
      const b = t2 * 10 + o2;
      correct = a + b;
      question = en
        ? `What is ${t2} tens and ${o2} ones more than the number made of ${t1} tens and ${o1} ones?`
        : `${t1} onluk ${o1} birlikten oluşan sayının ${t2} onluk ${o2} birlik fazlası kaçtır?`;
      distractors = [correct - 10, correct + 10, a - b, (t1 + t2) * 10 + Math.abs(o1 - o2)];
      break;
    }
    case 10: {
      // Otobüse binen yolcular
      const a = randInt(18, 45);
      const b = randInt(9, 28);
      correct = a + b;
      question = en
        ? `There were ${a} passengers on a bus. At the next stop, ${b} more passengers got on. How many passengers are on the bus now?`
        : `Bir otobüste ${a} yolcu vardı. Durakta otobüse ${b} yolcu daha bindi. Otobüste toplam kaç yolcu oldu?`;
      distractors = [correct - 10, correct + 5, a - b, correct + 10];
      break;
    }
    default: {
      // Fırında sabah + öğlen satılan simit
      const a = randInt(21, 49);
      const b = randInt(15, 39);
      correct = a + b;
      question = en
        ? `A baker sold ${a} bagels in the morning and ${b} bagels at noon. How many bagels did the baker sell in total?`
        : `Simitçi sabah ${a} simit, öğlen ${b} simit sattı. Simitçi toplam kaç simit satmıştır?`;
      distractors = [correct - 10, correct + 10, Math.abs(a - b), correct - 2];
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

export function generateGrade2IkiIslemToplama(): QuestionData {
  const en = isEn();
  const [n1, n2, n3] = getDistinctStudents(3);
  const idx = nextTemplateIndex('g2_iki_toplama', 10);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // Kütüphane 3 raf
      const a = randInt(12, 28);
      const b = randInt(11, 26);
      const c = randInt(9, 25);
      correct = a + b + c;
      question = en
        ? `In a library, there are ${a} books on the 1st shelf, ${b} on the 2nd shelf, and ${c} on the 3rd shelf. How many books are there in total?`
        : `Bir kütüphanede 1. rafta ${a}, 2. rafta ${b} ve 3. rafta ${c} kitap vardır. Kütüphanede toplam kaç kitap vardır?`;
      distractors = [a + b, correct + 10, correct - 10, correct + 5];
      break;
    }
    case 1: {
      // Fazlası + toplam (para)
      const a = randInt(16, 36);
      const extra = randInt(7, 19);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} has ${a} liras. ${n2} has ${extra} more liras than ${n1}. How many liras do they have together?`
        : `${getTamlayan(n1)} ${a} lirası var. ${getTamlayan(n2)} parası ${getAyrilma(n1)} ${extra} lira fazladır. İkisinin toplam kaç lirası vardır?`;
      distractors = [b, a + extra + 10, correct - 10, correct + 10];
      break;
    }
    case 2: {
      // Yaş fazlası + toplam
      const a = randInt(14, 34);
      const extra = randInt(5, 16);
      const b = a + extra;
      correct = a + b;
      question = en
        ? `${n1} is ${a} years old. ${n1}'s older sister is ${extra} years older than ${n1}. What is the sum of their ages?`
        : `${n1} ${a} yaşındadır. Ablası ${getAyrilma(n1)} ${extra} yaş büyüktür. İkisinin yaşlarının toplamı kaçtır?`;
      distractors = [b, correct - 10, correct + 5, a + extra - 2];
      break;
    }
    case 3: {
      // 3 arkadaşın bilyeleri / cevizleri
      const item = pickOne([
        { tr: 'bilyesi', en: 'marbles' },
        { tr: 'cevizi', en: 'walnuts' },
        { tr: 'kalemi', en: 'pencils' },
      ]);
      const a = randInt(11, 26);
      const b = randInt(12, 26);
      const c = randInt(10, 24);
      correct = a + b + c;
      question = en
        ? `${n1} has ${a} ${item.en}, ${n2} has ${b} ${item.en}, and ${n3} has ${c} ${item.en}. How many ${item.en} do they have altogether?`
        : `${getTamlayan(n1)} ${a}, ${getTamlayan(n2)} ${b} ve ${getTamlayan(n3)} ${c} ${item.tr} vardır. Üçünün toplam kaç ${item.tr} vardır?`;
      distractors = [a + b, b + c, correct + 10, correct - 5];
      break;
    }
    case 4: {
      // 3 günde okunan hikâye sayfaları
      const a = randInt(14, 28);
      const b = randInt(12, 26);
      const c = randInt(11, 24);
      correct = a + b + c;
      question = en
        ? `${n1} read ${a} pages on Monday, ${b} pages on Tuesday, and ${c} pages on Wednesday. How many pages did ${n1} read in total?`
        : `${n1} pazartesi ${a}, salı ${b}, çarşamba ${c} sayfa hikâye okudu. ${n1} üç günde toplam kaç sayfa okudu?`;
      distractors = [a + b, correct - 10, correct + 10, correct + 2];
      break;
    }
    case 5: {
      // Çiftlikte tavuk, ördek, kaz
      const a = randInt(15, 32);
      const b = randInt(12, 27);
      const c = randInt(8, 22);
      correct = a + b + c;
      question = en
        ? `A farm has ${a} chickens, ${b} ducks, and ${c} geese. How many poultry animals are on the farm in total?`
        : `Dedemin çiftliğinde ${a} tavuk, ${b} ördek ve ${c} kaz vardır. Çiftlikte toplam kaç kümes hayvanı vardır?`;
      distractors = [a + b, correct + 10, correct - 10, correct - 3];
      break;
    }
    case 6: {
      // Bahçeye dikilen elma, armut, kiraz fidanları
      const a = randInt(14, 30);
      const b = randInt(12, 28);
      const c = randInt(9, 22);
      correct = a + b + c;
      question = en
        ? `Dad planted ${a} apple saplings, ${b} pear saplings, and ${c} cherry saplings in our garden. How many saplings were planted in total?`
        : `Babam bahçemize ${a} elma, ${b} armut ve ${c} kiraz fidanı dikti. Bahçeye toplam kaç fidan dikilmiştir?`;
      distractors = [a + b, a + c, correct + 10, correct - 5];
      break;
    }
    case 7: {
      // Kırtasiye alışverişi (çanta + kalemlik + defter)
      const a = randInt(25, 42);
      const b = randInt(14, 26);
      const c = randInt(8, 18);
      correct = a + b + c;
      question = en
        ? `${n1} bought a bag for ${a} liras, a pencil case for ${b} liras, and a notebook for ${c} liras. How many liras did ${n1} spend in total?`
        : `${n1} kırtasiyeden ${a} liraya çanta, ${b} liraya kalemlik ve ${c} liraya defter aldı. ${n1} toplam kaç lira ödedi?`;
      distractors = [a + b, correct - 10, correct + 10, correct + 5];
      break;
    }
    case 8: {
      // Otobüse 3 durakta binen yolcular
      const a = randInt(14, 29);
      const b = randInt(11, 25);
      const c = randInt(10, 24);
      correct = a + b + c;
      question = en
        ? `${a} passengers got on an empty bus at the 1st stop, ${b} at the 2nd stop, and ${c} at the 3rd stop. How many passengers are on the bus now?`
        : `Boş bir otobüse 1. durakta ${a}, 2. durakta ${b} ve 3. durakta ${c} yolcu bindi. Otobüste toplam kaç yolcu oldu?`;
      distractors = [a + b, b + c, correct + 10, correct - 10];
      break;
    }
    default: {
      // Zincirleme fazlası: Kümeste ördek, ördekten fazla tavuk -> toplam
      const a = randInt(16, 34);
      const diff = randInt(6, 18);
      const b = a + diff;
      correct = a + b;
      question = en
        ? `There are ${a} ducks in a coop. There are ${diff} more chickens than ducks. How many ducks and chickens are there in total?`
        : `Bir kümeste ${a} ördek vardır. Tavukların sayısı ördeklerden ${diff} fazladır. Kümeste toplam kaç hayvan vardır?`;
      distractors = [b, correct - 10, correct + 10, a + diff + 5];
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

export function generateGrade2TekIslemCikarma(): QuestionData {
  const en = isEn();
  const [n1] = getDistinctStudents(1);
  const idx = nextTemplateIndex('g2_tek_cikarma', 14);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF 2 p1 #1: Sınıfta toplam öğrenci, kız -> erkek
      const total = randInt(32, 68);
      const girls = randInt(14, total - 11);
      correct = total - girls;
      question = en
        ? `There are ${total} students in our class. If ${girls} of them are girls, how many boys are there?`
        : `Sınıfımızda ${total} öğrenci var. ${girls} tane kız öğrenci olduğuna göre erkek öğrenciler kaç tanedir?`;
      distractors = [correct + 10, correct - 10, total + girls, correct + 2];
      break;
    }
    case 1: {
      // PDF 2 p1 #3: Annem X yaşında, teyzem Y yaş küçük
      const mom = randInt(32, 54);
      const diff = randInt(6, 19);
      correct = mom - diff;
      question = en
        ? `My mom is ${mom} years old. My aunt is ${diff} years younger than my mom. How old is my aunt?`
        : `Annem ${mom} yaşında. Teyzem ise annemden ${diff} yaş küçüktür. Teyzem kaç yaşındadır?`;
      distractors = [mom + diff, correct + 10, correct - 10, correct + 1];
      break;
    }
    case 2: {
      // PDF 2 p1 #8: Bahçeye fidan (elma -> armut)
      const total = randInt(44, 88);
      const apple = randInt(16, total - 15);
      correct = total - apple;
      question = en
        ? `Dad planted ${total} saplings in our garden. ${apple} of them are apple saplings and the rest are pear saplings. How many pear saplings were planted?`
        : `Babam bahçemize ${total} fidan dikti. ${apple} tanesi elma ağacı fidanıdır. Geriye kalanı ise armut fidanıdır. Kaç tane armut fidanı dikilmiştir?`;
      distractors = [correct + 10, correct - 10, correct + 5, correct - 2];
      break;
    }
    case 3: {
      // PDF 2 p1 #10: Onluk bozmadan onluk-birlik eksiği
      const t1 = randInt(4, 9);
      const o1 = randInt(4, 9);
      const t2 = randInt(1, t1 - 2);
      const o2 = randInt(1, o1 - 1);
      const a = t1 * 10 + o1;
      const b = t2 * 10 + o2;
      correct = a - b;
      question = en
        ? `What is ${t2} tens and ${o2} ones less than the number made of ${t1} tens and ${o1} ones?`
        : `${t1} onluk ${o1} birlikten oluşan sayının ${t2} onluk ${o2} birlik eksiği kaçtır?`;
      distractors = [correct + 10, correct - 10, a + b, correct + 2];
      break;
    }
    case 4: {
      // PDF 2 p2 #10: Onluk bozarak onluk-birlik eksiği
      const t1 = randInt(5, 9);
      const o1 = randInt(1, 6);
      const t2 = randInt(1, t1 - 2);
      const o2 = randInt(o1 + 1, 9);
      const a = t1 * 10 + o1;
      const b = t2 * 10 + o2;
      correct = a - b;
      question = en
        ? `What is ${t2} tens and ${o2} ones less than the number made of ${t1} tens and ${o1} ones?`
        : `${t1} onluk ${o1} birlikten oluşan sayının ${t2} onluk ${o2} birlik eksiği kaçtır?`;
      distractors = [correct + 10, (t1 - t2) * 10 + (o2 - o1), correct - 10, correct + 2];
      break;
    }
    case 5: {
      // PDF 2 p2 #2: Basketbol maçı (onluk bozarak)
      const t1 = randInt(6, 9);
      const o1 = randInt(1, 5);
      const total = t1 * 10 + o1;
      const t2 = randInt(2, t1 - 2);
      const o2 = randInt(o1 + 1, 9);
      const team1 = t2 * 10 + o2;
      correct = total - team1;
      question = en
        ? `A total of ${total} points were scored in a basketball game. If the first team scored ${team1} points, how many points did the second team score?`
        : `Basketbol maçında ${total} sayı atıldı. Birinci takım ${team1} sayı attığına göre ikinci takım kaç sayı atmıştır?`;
      distractors = [correct + 10, correct - 10, correct + 2, (t1 - t2) * 10 + (o2 - o1)];
      break;
    }
    case 6: {
      // PDF 2 p2 #3: Otobüs koltukları (boş -> dolu)
      const total = randInt(42, 74);
      const empty = randInt(14, total - 15);
      correct = total - empty;
      question = en
        ? `A ${total}-seat bus has ${empty} empty seats. How many seats are occupied?`
        : `${total} kişilik bir otobüsün ${empty} koltuğu boştur. Otobüste kaç koltuk doludur?`;
      distractors = [correct + 10, correct - 10, total + empty, correct + 3];
      break;
    }
    case 7: {
      // PDF 2 p2 #5: Cebimde para vardı, oyuncak aldım
      const t1 = randInt(5, 8);
      const o1 = randInt(1, 5);
      const money = t1 * 10 + o1;
      const t2 = randInt(2, t1 - 1);
      const o2 = randInt(o1 + 1, 9);
      const toy = t2 * 10 + o2;
      correct = money - toy;
      question = en
        ? `I had ${money} liras in my pocket. I bought a toy for ${toy} liras. How many liras do I have left?`
        : `Cebimde ${money} liram vardı. ${toy} lirası ile oyuncak aldım. Geriye kaç liram kaldı?`;
      distractors = [correct + 10, correct - 10, (t1 - t2) * 10 + (o2 - o1), correct + 1];
      break;
    }
    case 8: {
      // PDF 2 p2 #9: Eksilen - çıkan = fark
      const t1 = randInt(5, 9);
      const o1 = randInt(1, 6);
      const minuend = t1 * 10 + o1;
      const t2 = randInt(2, t1 - 2);
      const o2 = randInt(o1 + 1, 9);
      const subtrahend = t2 * 10 + o2;
      correct = minuend - subtrahend;
      question = en
        ? `In a subtraction, if the minuend is ${minuend} and the subtrahend is ${subtrahend}, what is the difference?`
        : `Bir çıkarma işleminde eksilen ${minuend}, çıkan ${subtrahend} ise fark kaçtır?`;
      distractors = [correct + 10, correct - 10, (t1 - t2) * 10 + (o2 - o1), correct - 2];
      break;
    }
    case 9: {
      // Arkadaşlarına dağıtma (çeşitli nesneler)
      const item = pickOne([
        { tr: 'bilyesi', en: 'marbles' },
        { tr: 'kalemi', en: 'pencils' },
        { tr: 'çıkartması', en: 'stickers' },
        { tr: 'fındığı', en: 'hazelnuts' },
        { tr: 'cevizi', en: 'walnuts' },
      ]);
      const a = randInt(32, 74);
      const b = randInt(12, a - 12);
      correct = a - b;
      question = en
        ? `${n1} had ${a} ${item.en} and gave ${b} of them to friends. How many ${item.en} does ${n1} have left?`
        : `${getTamlayan(n1)} ${a} ${item.tr} vardı. ${b} tanesini arkadaşlarına dağıttı. ${getTamlayan(n1)} kaç ${item.tr} kaldı?`;
      distractors = [a + b, correct + 10, correct - 10, correct + 4];
      break;
    }
    case 10: {
      // Kitap sayfası kalan
      const total = randInt(48, 92);
      const read = randInt(16, total - 14);
      correct = total - read;
      question = en
        ? `${n1} read ${read} pages of a ${total}-page storybook. How many pages are left to read?`
        : `${n1} ${total} sayfalık hikâye kitabının ${read} sayfasını okudu. Geriye okuması gereken kaç sayfa kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 5, correct - 2];
      break;
    }
    case 11: {
      // Simitçinin kalan simitleri
      const total = randInt(45, 89);
      const sold = randInt(17, total - 14);
      correct = total - sold;
      question = en
        ? `A bagel seller had ${total} bagels and sold ${sold} of them. How many bagels are left?`
        : `Simitçinin ${total} simiti vardı. ${sold} tanesini sattı. Geriye kaç simiti kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 2, correct - 5];
      break;
    }
    case 12: {
      // Ağaçtaki kuşların bir kısmı uçtu
      const total = randInt(31, 68);
      const flew = randInt(13, total - 11);
      correct = total - flew;
      question = en
        ? `There were ${total} birds in a tree. ${flew} of them flew away. How many birds are left in the tree?`
        : `Ağaçta ${total} kuş vardı. ${flew} tanesi uçtu. Ağaçta geriye kaç kuş kaldı?`;
      distractors = [total + flew, correct + 10, correct - 10, correct + 3];
      break;
    }
    default: {
      // Dolapta yumurta vardı, kek yaptık
      const total = randInt(34, 65);
      const used = randInt(12, total - 12);
      correct = total - used;
      question = en
        ? `There were ${total} eggs in the fridge. We used ${used} eggs to bake a cake. How many eggs are left?`
        : `Dolapta ${total} yumurta vardı. ${used} tanesi ile kek yaptık. Dolapta kaç yumurta kaldı?`;
      distractors = [correct + 10, correct - 10, correct + 5, total + used];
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

export function generateGrade2IkiIslemCikarma(): QuestionData {
  const en = isEn();
  const idx = nextTemplateIndex('g2_iki_cikarma', 10);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF 2 p1 #2: Dolapta yumurta -> kek + poğaça
      const a = randInt(48, 86);
      const b = randInt(11, 24);
      const c = randInt(11, 24);
      correct = a - b - c;
      question = en
        ? `There were ${a} eggs in the fridge. We used ${b} for a cake and ${c} for pastries. How many eggs are left?`
        : `Dolapta ${a} yumurta vardı. ${b} tanesi ile kek yaptık. ${c} tanesi ile poğaça yaptık. Geriye kaç yumurta kaldı?`;
      distractors = [a - b, a - c, correct + 10, correct - 5];
      break;
    }
    case 1: {
      // PDF 2 p1 #4: Cebimde para -> çanta + cüzdan
      const a = randInt(58, 95);
      const b = randInt(18, 32);
      const c = randInt(14, 28);
      correct = a - b - c;
      question = en
        ? `I had ${a} liras in my pocket. I bought a bag for ${b} liras and a wallet for ${c} liras. How many liras do I have left?`
        : `Cebimde ${a} liram vardı. ${b} lirası ile çanta, ${c} lirası ile cüzdan aldım. Geriye kaç liram kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 2: {
      // PDF 2 p1 #5: Çiftlikte koyun -> eksik kuzu -> eksik keçi
      const a = randInt(62, 96);
      const b = randInt(15, 29);
      const c = randInt(12, 25);
      correct = a - b - c;
      question = en
        ? `There are ${a} sheep on a farm. There are ${b} fewer lambs than sheep, and ${c} fewer goats than lambs. How many goats are on the farm?`
        : `Çiftlikte ${a} koyun var. Koyunlardan ${b} eksik kuzu var. Kuzulardan ${c} eksik keçi var. Çiftlikte kaç keçi var?`;
      distractors = [a - b, correct + 10, correct - 10, a - c];
      break;
    }
    case 3: {
      // PDF 2 p1 #6: Otobüste yolcu -> 1. durak + 2. durak indi
      const a = randInt(46, 84);
      const b = randInt(12, 24);
      const c = randInt(12, 24);
      correct = a - b - c;
      question = en
        ? `There were ${a} passengers on a bus. ${b} passengers got off at the first stop and ${c} got off at the second stop. How many passengers are left?`
        : `Otobüste ${a} yolcu vardı. İlk durakta ${b}, ikinci durakta ${c} yolcu indi. Geriye kaç yolcu kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 5];
      break;
    }
    case 4: {
      // PDF 2 p1 #7: Simitçi -> sabah + öğlen sattı
      const a = randInt(64, 96);
      const b = randInt(18, 32);
      const c = randInt(16, 29);
      correct = a - b - c;
      question = en
        ? `A bagel seller had ${a} bagels. He sold ${b} in the morning and ${c} at noon. How many bagels are left?`
        : `Simitçinin ${a} simiti vardı. ${b} tanesini sabah, ${c} tanesini öğlen sattı. Geriye kaç simiti kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 5: {
      // PDF 2 p1 #9: Kitap -> dün + bugün okudum
      const a = randInt(62, 95);
      const b = randInt(16, 32);
      const c = randInt(15, 29);
      correct = a - b - c;
      question = en
        ? `I read ${b} pages of my ${a}-page book yesterday and ${c} pages today. How many pages do I have left to read?`
        : `${a} sayfalık kitabımın dün ${b}, bugün ${c} sayfasını okudum. Geriye okumam gereken kaç sayfam kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 5];
      break;
    }
    case 6: {
      // PDF 2 p2 #4: Terzi kumaş -> pantolon + etek
      const a = randInt(58, 94);
      const b = randInt(12, 28);
      const c = randInt(14, 28);
      correct = a - b - c;
      question = en
        ? `A tailor had ${a} meters of fabric. He used ${b} meters for trousers and ${c} meters for a skirt. How many meters of fabric are left?`
        : `Terzi ${a} metrelik kumaşın ${b} metresi ile pantolon, ${c} metresi ile etek dikti. Geriye kaç metre kumaşı kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 10];
      break;
    }
    case 7: {
      // PDF 2 p2 #6: Ağaçta kuş -> önce + sonra uçtu
      const a = randInt(48, 84);
      const b = randInt(15, 29);
      const c = randInt(11, 24);
      correct = a - b - c;
      question = en
        ? `There were ${a} birds in a tree. First ${b} birds flew away, then ${c} more flew away. How many birds are left?`
        : `Ağaçta ${a} kuş vardı. Önce ${b} tanesi, sonra ${c} tanesi uçtu. Geriye kaç kuş kaldı?`;
      distractors = [a - b, a - c, correct + 10, correct - 5];
      break;
    }
    case 8: {
      // Kümeste tavuk -> önce + sonra satıldı
      const a = randInt(48, 85);
      const b = randInt(12, 26);
      const c = randInt(12, 24);
      correct = a - b - c;
      question = en
        ? `There were ${a} chickens in a coop. First ${b} chickens were sold, then ${c} more were sold. How many chickens are left?`
        : `Bir kümeste ${a} tavuk vardı. Önce ${b} tavuk, sonra ${c} tavuk satıldı. Kümeste kaç tavuk kaldı?`;
      distractors = [a - b, a - c, correct + 5, correct - 5];
      break;
    }
    default: {
      // Kırtasiyede defter -> pazartesi + salı satıldı
      const a = randInt(56, 92);
      const b = randInt(14, 28);
      const c = randInt(13, 27);
      correct = a - b - c;
      question = en
        ? `A stationery shop had ${a} notebooks. ${b} were sold on Monday and ${c} were sold on Tuesday. How many notebooks are left?`
        : `Kırtasiyede ${a} defter vardı. Pazartesi ${b}, salı günü ${c} defter satıldı. Geriye kaç defter kaldı?`;
      distractors = [a - b, b + c, correct + 10, correct - 5];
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

export function generateGrade2ToplamaCikarma(): QuestionData {
  const en = isEn();
  const [n1, n2] = getDistinctStudents(2);
  const idx = nextTemplateIndex('g2_karisik', 10);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      // PDF 2 p2 #1: Betül X yaşındadır. Ben Betül'den Y yaş küçüğüm. Yaşlarımızın toplamı?
      const age = randInt(24, 46);
      const diff = randInt(7, 16);
      const myAge = age - diff;
      correct = age + myAge;
      question = en
        ? `${n1} is ${age} years old. I am ${diff} years younger than ${n1}. What is the sum of our ages?`
        : `${n1} ${age} yaşındadır. Ben ${getAyrilma(n1)} ${diff} yaş küçüğüm. ${n1} ile benim yaşımızın toplamı kaçtır?`;
      distractors = [myAge, age + diff, correct + 10, correct - 10];
      break;
    }
    case 1: {
      // PDF 2 p2 #7: Utku'nun X lirası var. Benim param Utku'dan Y lira eksiktir. İkimizin toplam?
      const money = randInt(28, 49);
      const diff = randInt(9, 19);
      const myMoney = money - diff;
      correct = money + myMoney;
      question = en
        ? `${n1} has ${money} liras. I have ${diff} fewer liras than ${n1}. How many liras do we have altogether?`
        : `${getTamlayan(n1)} ${money} lirası var. Benim param ${getAyrilma(n1)} ${diff} lira eksiktir. İkimizin toplam kaç lirası var?`;
      distractors = [myMoney, money + diff, correct + 10, correct - 10];
      break;
    }
    case 2: {
      // PDF 2 p2 #8: Annem X, teyzem Y tane kek yaptı. Z tanesini yedik. Geriye kaç kek kaldı?
      const a = randInt(22, 42);
      const b = randInt(19, 38);
      const eaten = randInt(14, 29);
      correct = a + b - eaten;
      question = en
        ? `My mom baked ${a} cupcakes and my aunt baked ${b} cupcakes. We ate ${eaten} of them. How many cupcakes are left?`
        : `Annem ${a}, teyzem ${b} tane kek yaptı. ${eaten} tanesini yedik. Geriye kaç kek kaldı?`;
      distractors = [a + b, correct + 10, correct - 10, a - eaten + b + 2];
      break;
    }
    case 3: {
      // Otobüste yolcu bindi + indi
      const a = randInt(22, 46);
      const on = randInt(12, 26);
      const off = randInt(11, 24);
      correct = a + on - off;
      question = en
        ? `A bus had ${a} passengers. At the first stop ${on} passengers got on, and at the second stop ${off} passengers got off. How many passengers are left on the bus?`
        : `Bir otobüste ${a} yolcu vardı. İlk durakta ${on} yolcu bindi, 2. durakta ${off} yolcu indi. Otobüste kaç yolcu kaldı?`;
      distractors = [a + on, a - off, correct + 10, correct - 5];
      break;
    }
    case 4: {
      // Kümeste tavuk aldık + sattık
      const a = randInt(26, 48);
      const bought = randInt(12, 26);
      const sold = randInt(14, 28);
      correct = a + bought - sold;
      question = en
        ? `There were ${a} chickens in a coop. We bought ${bought} more chickens, then sold ${sold} of them. How many chickens are left?`
        : `Kümeste ${a} tavuk vardı. Kümese ${bought} tavuk daha aldık, sonra ${sold} tanesini sattık. Kümeste kaç tavuk kaldı?`;
      distractors = [a + bought, a - sold, correct + 10, correct - 10];
      break;
    }
    case 5: {
      // Ağaçta kuş önce uçtu, sonra kondu
      const a = randInt(32, 58);
      const flew = randInt(12, 24);
      const landed = randInt(11, 25);
      correct = a - flew + landed;
      question = en
        ? `There were ${a} birds in a tree. First ${flew} birds flew away, then ${landed} more birds landed. How many birds are in the tree now?`
        : `Ağaçta ${a} kuş vardı. Önce ${flew} kuş uçtu, sonra ağaca ${landed} kuş daha kondu. Ağaçta kaç kuş oldu?`;
      distractors = [a - flew, a + landed, correct + 10, correct - 5];
      break;
    }
    case 6: {
      // Kumbara harcadı + babası harçlık verdi
      const a = randInt(34, 62);
      const spent = randInt(14, 26);
      const gift = randInt(12, 28);
      correct = a - spent + gift;
      question = en
        ? `${n1} had ${a} liras in a piggy bank. ${n1} spent ${spent} liras on a book, then Dad gave ${gift} liras. How many liras does ${n1} have now?`
        : `${getTamlayan(n1)} kumbarasında ${a} lirası vardı. ${spent} lirası ile kitap aldı, sonra babası ${gift} lira harçlık verdi. ${getTamlayan(n1)} kaç lirası oldu?`;
      distractors = [a - spent, a + gift, correct + 10, correct - 10];
      break;
    }
    case 7: {
      // Manavda elma + armut, bir kısmı satıldı
      const a = randInt(24, 44);
      const b = randInt(18, 36);
      const sold = randInt(15, 32);
      correct = a + b - sold;
      question = en
        ? `A grocer had ${a} kg of apples and ${b} kg of pears. At the end of the day, ${sold} kg of fruit was sold. How many kg of fruit is left?`
        : `Manavda ${a} kg elma ve ${b} kg armut vardı. Gün sonunda ${sold} kg meyve satıldı. Geriye kaç kg meyve kaldı?`;
      distractors = [a + b, correct + 10, correct - 10, correct + 4];
      break;
    }
    case 8: {
      // Bahçeye babam + abim fidan dikti, bir kısmı kurudu
      const a = randInt(25, 45);
      const b = randInt(18, 35);
      const dried = randInt(11, 24);
      correct = a + b - dried;
      question = en
        ? `My dad planted ${a} saplings and my brother planted ${b} saplings. If ${dried} saplings dried out, how many saplings are left?`
        : `Bahçemize babam ${a}, abim ${b} fidan dikti. ${dried} fidan kuruduğuna göre geriye kaç fidan kaldı?`;
      distractors = [a + b, correct + 10, correct - 10, a - dried];
      break;
    }
    default: {
      // İki arkadaşın bilyeleri: eksik + toplam
      const a = randInt(26, 48);
      const diff = randInt(8, 18);
      const b = a - diff;
      correct = a + b;
      question = en
        ? `${n1} has ${a} marbles. ${n2} has ${diff} fewer marbles than ${n1}. How many marbles do they have in total?`
        : `${getTamlayan(n1)} ${a} bilyesi vardır. ${getTamlayan(n2)} bilyeleri ${getAyrilma(n1)} ${diff} eksiktir. İkisinin toplam kaç bilyesi vardır?`;
      distractors = [b, a + diff, correct + 10, correct - 10];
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
  const idx = nextTemplateIndex('g1_tek_toplama', 8);

  let question = '';
  let correct = 0;
  let distractors: number[] = [];

  switch (idx) {
    case 0: {
      const a = randInt(5, 11);
      const b = randInt(3, 8);
      correct = a + b;
      question = `${getTamlayan(n1)} ${a} kalemi vardı. Annesi ${b} tane daha kalem aldı. ${getTamlayan(n1)} kaç kalemi oldu?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
    case 1: {
      const a = randInt(4, 11);
      const b = randInt(3, 8);
      correct = a + b;
      question = `${getTamlayan(n1)} ${a} bilyesi vardı. ${b} tane de arkadaşı ${n2} verdi. ${getTamlayan(n1)} kaç bilyesi oldu?`;
      distractors = [correct + 1, correct - 1, correct + 2, Math.abs(a - b)];
      break;
    }
    case 2: {
      const a = randInt(6, 12);
      const b = randInt(2, 7);
      correct = a + b;
      question = `Kümeste ${a} tavuk vardı. Kümese ${b} tavuk daha koyduk. Kümeste kaç tavuk oldu?`;
      distractors = [correct + 1, correct - 1, correct - 2, a];
      break;
    }
    case 3: {
      const a = randInt(5, 11);
      const b = randInt(3, 8);
      correct = a + b;
      question = `${n1} dün ${a} sayfa, bugün ${b} sayfa hikâye okudu. ${n1} toplam kaç sayfa hikâye okudu?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    case 4: {
      const a = randInt(6, 12);
      const b = randInt(3, 7);
      correct = a + b;
      question = `${getTamlayan(n1)} ${a} lirası vardı. ${b} lira da ablası verdi. ${getTamlayan(n1)} kaç lirası oldu?`;
      distractors = [correct + 1, correct - 1, a - b, correct + 2];
      break;
    }
    case 5: {
      const a = randInt(5, 12);
      const b = randInt(2, 7);
      correct = a + b;
      question = `${getTamlayan(n1)} ${a} tokası vardı. Annesi ${b} toka daha aldı. ${getTamlayan(n1)} kaç tokası oldu?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
    case 6: {
      const a = randInt(6, 12);
      const b = randInt(3, 7);
      correct = a + b;
      question = `${a} sayısına ${b} eklersek kaç olur?`;
      distractors = [correct + 1, correct - 1, a - b, correct + 2];
      break;
    }
    default: {
      const a = randInt(4, 10);
      const b = randInt(3, 8);
      correct = a + b;
      question = `Dedemin ${a} ineği vardı. Dedem ${b} inek daha aldı. Dedemin kaç ineği oldu?`;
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
      question = `Kitaplığın 1. rafında ${a}, 2. rafında ${b}, 3. rafında ${c} kitap vardır. Kitaplıkta toplam kaç kitap vardır?`;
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
      question = `Sınıfımızda ${a} öğrenci var. ${b} tanesi kız öğrenci olduğuna göre erkek öğrenciler kaç tanedir?`;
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
      question = `Ağaçta ${a} kuş vardı. ${b} tanesi uçtu. Ağaçta geriye kaç kuş kaldı?`;
      distractors = [correct + 1, correct - 1, correct + 2, a];
      break;
    }
    case 4: {
      const a = randInt(12, 20);
      const b = randInt(4, a - 3);
      correct = a - b;
      question = `Babam bahçemize ${a} fidan dikti. ${b} tanesi elma fidanı, geriye kalanı armut fidanıdır. Kaç armut fidanı dikilmiştir?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    case 5: {
      const a = randInt(12, 20);
      const b = randInt(3, a - 3);
      correct = a - b;
      question = `Simitçinin ${a} simiti vardı. ${b} tanesini sattı. Geriye kaç simiti kaldı?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    case 6: {
      const a = randInt(12, 19);
      const b = randInt(3, a - 3);
      correct = a - b;
      question = `${a} kişilik bir servisin ${b} koltuğu boştur. Serviste kaç koltuk doludur?`;
      distractors = [correct + 1, correct - 1, correct + 2, b];
      break;
    }
    default: {
      const a = randInt(11, 19);
      const b = randInt(3, a - 3);
      correct = a - b;
      question = `Dolapta ${a} yumurta vardı. ${b} tanesi ile kek yaptık. Geriye kaç yumurta kaldı?`;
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
      question = `${getTamlayan(n1)} ${a} tane boya kalemi vardı. 1. arkadaşına ${b} tane, 2. arkadaşına ${c} tane verdi. Geriye kaç kalemi kaldı?`;
      break;
    case 1:
      question = `Dolapta ${a} yumurta vardı. ${b} tanesi ile kek, ${c} tanesi ile poğaça yaptık. Geriye kaç yumurta kaldı?`;
      break;
    case 2:
      question = `Otobüste ${a} yolcu vardı. İlk durakta ${b}, ikinci durakta ${c} yolcu indi. Geriye kaç yolcu kaldı?`;
      break;
    case 3:
      question = `Ağaçta ${a} kuş vardı. Önce ${b} tanesi, sonra ${c} tanesi uçtu. Geriye kaç kuş kaldı?`;
      break;
    case 4:
      question = `Simitçinin ${a} simiti vardı. Sabah ${b}, öğlen ${c} simit sattı. Geriye kaç simiti kaldı?`;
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
      question = `Otobüste ${a} yolcu vardı. Durakta ${b} yolcu bindi, sonra ${c} yolcu indi. Otobüste kaç yolcu kaldı?`;
      break;
    case 2:
      question = `Annem ${a}, teyzem ${b} tane kek yaptı. ${c} tanesini yedik. Geriye kaç kek kaldı?`;
      break;
    case 3:
      question = `Kümeste ${a} tavuk vardı. ${b} tavuk daha aldık, sonra ${c} tanesini sattık. Kümeste kaç tavuk kaldı?`;
      break;
    case 4:
      question = `${getTamlayan(n1)} kumbarasında ${a} lirası vardı. Babası ${b} lira daha verdi. ${c} lirası ile kalem aldı. Kaç lirası kaldı?`;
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
        question: `${getTamlayan(n1)} ${s1} bilyesi vardır. ${getTamlayan(n2)} bilyeleri ${getAyrilma(n1)} ${extra} fazladır. İkisinin toplam kaç bilyesi vardır?`,
        questionHTML: buildCard(
          `🔵 ${n1}: ${s1} bilye | ${n2}: ${getAyrilma(n1)} ${extra} fazla`,
          `İki arkadaşın <span class="text-amber-300 underline decoration-amber-400 font-black">toplam</span> kaç bilyesi vardır?`,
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
        question: `${getTamlayan(n1)} ${p1} lirası vardır. ${getTamlayan(n2)} parası ${getAyrilma(n1)} ${less} lira eksiktir. İkisinin toplam kaç lirası vardır?`,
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
      const binen = randInt(85, 190);
      const inen = randInt(75, 175);
      const correct = bas + binen - inen;
      return {
        question: `Bir trende ${bas} yolcu vardı. İlk istasyonda ${binen} yolcu bindi, ikinci istasyonda ${inen} yolcu indi. Trende kaç yolcu kaldı?`,
        questionHTML: buildCard(
          `🚆 Başlangıç: ${bas} yolcu | Binen: +${binen} | İnen: -${inen}`,
          `Trende son durumda <span class="text-amber-300 underline decoration-amber-400 font-black">kaç yolcu kalmıştır?</span>`,
          'border-sky-400 text-sky-200'
        ),
        correct,
        wrong: uniqueWrongs(correct, [bas + binen, bas - inen, correct + 10, correct - 10], 1),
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
        question: `Bahçeye 1. gün ${a}, 2. gün ${b} fidan dikildi. ${used} fidan kuruduğuna göre sağlam kalan kaç fidan vardır?`,
        questionHTML: buildCard(
          `🌱 1. Gün: ${a} | 2. Gün: ${b} | Kuruyan: ${used} fidan`,
          `Bahçede sağlam kalan <span class="text-amber-300 underline decoration-amber-400 font-black">kaç fidan vardır?</span>`,
          'border-emerald-400 text-emerald-200'
        ),
        correct,
        wrong: uniqueWrongs(correct, [a + b, correct + 10, correct - 10, a - used], 1),
        isLong: true,
      };
    }
  }
}

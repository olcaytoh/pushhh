import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles, CheckCircle2, XCircle, RotateCcw, Volume2,
  Trophy, Star, Award, ChevronLeft, ChevronRight, Home,
  Swords, User, Users, BookOpen, Lightbulb, Zap, VolumeX
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { BasketballRaceTrack, SingleBasketballTrack } from './BasketballRaceTrack';
import { ActivityBackground } from './ActivityBackground';
import { speakTurkish } from '../utils/turkishSpeech';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';
import { SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';

export interface HeceSayisiActivityProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
  playerCountMode?: 1 | 2 | 3;
  onSwitchPlayerCountMode?: (mode: 1 | 2 | 3) => void;
  soundEnabled?: boolean;
  students?: Student[];
  selectedStudentId?: string | null;
  selectedStudentIds?: (string | null)[];
  onSelectStudent?: (id: string | null) => void;
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
}

export interface WordSyllableItem {
  id: string;
  word: string;
  syllables: string[];
  count: number;
  emoji: string;
  vowels: string[];
  hint: string;
  category: string;
}

const VOWELS = new Set(['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü', 'A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü', 'â', 'î']);

export const HECE_WORDS_POOL: WordSyllableItem[] = [
  // 1 HECELİ KELİMELER
  { id: 'h1_1', word: 'Türk', syllables: ['Türk'], count: 1, emoji: '🇹🇷', vowels: ['ü'], hint: '1 ünlü harf (ü) vardır.', category: 'Ülkemiz' },
  { id: 'h1_2', word: 'yurt', syllables: ['yurt'], count: 1, emoji: '🏡', vowels: ['u'], hint: '1 ünlü harf (u) vardır.', category: 'Vatan' },
  { id: 'h1_3', word: 'kurt', syllables: ['kurt'], count: 1, emoji: '🐺', vowels: ['u'], hint: '1 ünlü harf (u) vardır.', category: 'Hayvanlar' },
  { id: 'h1_4', word: 'tren', syllables: ['tren'], count: 1, emoji: '🚂', vowels: ['e'], hint: '1 ünlü harf (e) vardır. Tek hecedir!', category: 'Ulaşım' },
  { id: 'h1_5', word: 'spor', syllables: ['spor'], count: 1, emoji: '⚽', vowels: ['o'], hint: '1 ünlü harf (o) vardır. Tek hecedir!', category: 'Spor' },
  { id: 'h1_6', word: 'kuş', syllables: ['kuş'], count: 1, emoji: '🐦', vowels: ['u'], hint: '1 ünlü harf (u) vardır.', category: 'Hayvanlar' },
  { id: 'h1_7', word: 'ev', syllables: ['ev'], count: 1, emoji: '🏠', vowels: ['e'], hint: '1 ünlü harf (e) vardır.', category: 'Yaşam' },
  { id: 'h1_8', word: 'göz', syllables: ['göz'], count: 1, emoji: '👀', vowels: ['ö'], hint: '1 ünlü harf (ö) vardır.', category: 'Vücudumuz' },
  { id: 'h1_9', word: 'park', syllables: ['park'], count: 1, emoji: '🛝', vowels: ['a'], hint: '1 ünlü harf (a) vardır.', category: 'Çevre' },
  { id: 'h1_10', word: 'renk', syllables: ['renk'], count: 1, emoji: '🎨', vowels: ['e'], hint: '1 ünlü harf (e) vardır.', category: 'Sanat' },
  { id: 'h1_11', word: 'bal', syllables: ['bal'], count: 1, emoji: '🍯', vowels: ['a'], hint: '1 ünlü harf (a) vardır.', category: 'Besinler' },
  { id: 'h1_12', word: 'kalp', syllables: ['kalp'], count: 1, emoji: '❤️', vowels: ['a'], hint: '1 ünlü harf (a) vardır.', category: 'Vücudumuz' },
  { id: 'h1_13', word: 'gül', syllables: ['gül'], count: 1, emoji: '🌹', vowels: ['ü'], hint: '1 ünlü harf (ü) vardır.', category: 'Bitkiler' },
  { id: 'h1_14', word: 'çan', syllables: ['çan'], count: 1, emoji: '🔔', vowels: ['a'], hint: '1 ünlü harf (a) vardır.', category: 'Eşyalar' },

  // 2 HECELİ KELİMELER
  { id: 'h2_1', word: 'kitap', syllables: ['ki', 'tap'], count: 2, emoji: '📖', vowels: ['i', 'a'], hint: '2 ünlü harf (i, a) -> ki - tap', category: 'Okul' },
  { id: 'h2_2', word: 'okul', syllables: ['o', 'kul'], count: 2, emoji: '🏫', vowels: ['o', 'u'], hint: '2 ünlü harf (o, u) -> o - kul', category: 'Okul' },
  { id: 'h2_3', word: 'kalem', syllables: ['ka', 'lem'], count: 2, emoji: '✏️', vowels: ['a', 'e'], hint: '2 ünlü harf (a, e) -> ka - lem', category: 'Okul' },
  { id: 'h2_4', word: 'çiçek', syllables: ['çi', 'çek'], count: 2, emoji: '🌸', vowels: ['i', 'e'], hint: '2 ünlü harf (i, e) -> çi - çek', category: 'Doğa' },
  { id: 'h2_5', word: 'orman', syllables: ['or', 'man'], count: 2, emoji: '🌲', vowels: ['o', 'a'], hint: '2 ünlü harf (o, a) -> or - man', category: 'Doğa' },
  { id: 'h2_6', word: 'elma', syllables: ['el', 'ma'], count: 2, emoji: '🍎', vowels: ['e', 'a'], hint: '2 ünlü harf (e, a) -> el - ma', category: 'Meyveler' },
  { id: 'h2_7', word: 'deniz', syllables: ['de', 'niz'], count: 2, emoji: '🌊', vowels: ['e', 'i'], hint: '2 ünlü harf (e, i) -> de - niz', category: 'Doğa' },
  { id: 'h2_8', word: 'güneş', syllables: ['gü', 'neş'], count: 2, emoji: '☀️', vowels: ['ü', 'e'], hint: '2 ünlü harf (ü, e) -> gü - neş', category: 'Gökyüzü' },
  { id: 'h2_9', word: 'balık', syllables: ['ba', 'lık'], count: 2, emoji: '🐟', vowels: ['a', 'ı'], hint: '2 ünlü harf (a, ı) -> ba - lık', category: 'Hayvanlar' },
  { id: 'h2_10', word: 'dünya', syllables: ['dün', 'ya'], count: 2, emoji: '🌍', vowels: ['ü', 'a'], hint: '2 ünlü harf (ü, a) -> dün - ya', category: 'Uzay' },
  { id: 'h2_11', word: 'bayrak', syllables: ['bay', 'rak'], count: 2, emoji: '🚩', vowels: ['a', 'a'], hint: '2 ünlü harf (a, a) -> bay - rak', category: 'Ülkemiz' },
  { id: 'h2_12', word: 'aslan', syllables: ['as', 'lan'], count: 2, emoji: '🦁', vowels: ['a', 'a'], hint: '2 ünlü harf (a, a) -> as - lan', category: 'Hayvanlar' },
  { id: 'h2_13', word: 'köpek', syllables: ['kö', 'pek'], count: 2, emoji: '🐶', vowels: ['ö', 'e'], hint: '2 ünlü harf (ö, e) -> kö - pek', category: 'Hayvanlar' },
  { id: 'h2_14', word: 'yağmur', syllables: ['yağ', 'mur'], count: 2, emoji: '🌧️', vowels: ['a', 'u'], hint: '2 ünlü harf (a, u) -> yağ - mur', category: 'Hava' },
  { id: 'h2_15', word: 'çanta', syllables: ['çan', 'ta'], count: 2, emoji: '🎒', vowels: ['a', 'a'], hint: '2 ünlü harf (a, a) -> çan - ta', category: 'Okul' },

  // 3 HECELİ KELİMELER
  { id: 'h3_1', word: 'öğrenci', syllables: ['öğ', 'ren', 'ci'], count: 3, emoji: '🧑‍🎓', vowels: ['ö', 'e', 'i'], hint: '3 ünlü harf (ö, e, i) -> öğ - ren - ci', category: 'Okul' },
  { id: 'h3_2', word: 'öğretmen', syllables: ['öğ', 'ret', 'men'], count: 3, emoji: '👩‍🏫', vowels: ['ö', 'e', 'e'], hint: '3 ünlü harf (ö, e, e) -> öğ - ret - men', category: 'Okul' },
  { id: 'h3_3', word: 'kelebek', syllables: ['ke', 'le', 'bek'], count: 3, emoji: '🦋', vowels: ['e', 'e', 'e'], hint: '3 ünlü harf (e, e, e) -> ke - le - bek', category: 'Hayvanlar' },
  { id: 'h3_4', word: 'arkadaş', syllables: ['ar', 'ka', 'daş'], count: 3, emoji: '🤝', vowels: ['a', 'a', 'a'], hint: '3 ünlü harf (a, a, a) -> ar - ka - daş', category: 'Sosyal' },
  { id: 'h3_5', word: 'papatya', syllables: ['pa', 'pat', 'ya'], count: 3, emoji: '🌼', vowels: ['a', 'a', 'a'], hint: '3 ünlü harf (a, a, a) -> pa - pat - ya', category: 'Çiçekler' },
  { id: 'h3_6', word: 'sandalye', syllables: ['san', 'dal', 'ye'], count: 3, emoji: '🪑', vowels: ['a', 'a', 'e'], hint: '3 ünlü harf (a, a, e) -> san - dal - ye', category: 'Eşyalar' },
  { id: 'h3_7', word: 'pencere', syllables: ['pen', 'ce', 're'], count: 3, emoji: '🪟', vowels: ['e', 'e', 'e'], hint: '3 ünlü harf (e, e, e) -> pen - ce - re', category: 'Ev' },
  { id: 'h3_8', word: 'portakal', syllables: ['por', 'ta', 'kal'], count: 3, emoji: '🍊', vowels: ['o', 'a', 'a'], hint: '3 ünlü harf (o, a, a) -> por - ta - kal', category: 'Meyveler' },
  { id: 'h3_9', word: 'yumurta', syllables: ['yu', 'mur', 'ta'], count: 3, emoji: '🥚', vowels: ['u', 'u', 'a'], hint: '3 ünlü harf (u, u, a) -> yu - mur - ta', category: 'Besinler' },
  { id: 'h3_10', word: 'merdiven', syllables: ['mer', 'di', 'ven'], count: 3, emoji: '🪜', vowels: ['e', 'i', 'e'], hint: '3 ünlü harf (e, i, e) -> mer - di - ven', category: 'Yapılar' },
  { id: 'h3_12', word: 'uçurtma', syllables: ['u', 'çurt', 'ma'], count: 3, emoji: '🪁', vowels: ['u', 'u', 'a'], hint: '3 ünlü harf (u, u, a) -> u - çurt - ma', category: 'Oyunlar' },
  { id: 'h3_13', word: 'tiyatro', syllables: ['ti', 'yat', 'ro'], count: 3, emoji: '🎭', vowels: ['i', 'a', 'o'], hint: '3 ünlü harf (i, a, o) -> ti - yat - ro', category: 'Sanat' },
  { id: 'h3_14', word: 'otobüs', syllables: ['o', 'to', 'büs'], count: 3, emoji: '🚌', vowels: ['o', 'o', 'ü'], hint: '3 ünlü harf (o, o, ü) -> o - to - büs', category: 'Ulaşım' },

  // 4 HECELİ KELİMELER
  { id: 'h4_1', word: 'televizyon', syllables: ['te', 'le', 'viz', 'yon'], count: 4, emoji: '📺', vowels: ['e', 'e', 'i', 'o'], hint: '4 ünlü harf (e, e, i, o) -> te - le - viz - yon', category: 'Teknoloji' },
  { id: 'h4_2', word: 'helikopter', syllables: ['he', 'li', 'kop', 'ter'], count: 4, emoji: '🚁', vowels: ['e', 'i', 'o', 'e'], hint: '4 ünlü harf (e, i, o, e) -> he - li - kop - ter', category: 'Havacılık' },
  { id: 'h4_3', word: 'cumhuriyet', syllables: ['cum', 'hu', 'ri', 'yet'], count: 4, emoji: '🇹🇷', vowels: ['u', 'u', 'i', 'e'], hint: '4 ünlü harf (u, u, i, e) -> cum - hu - ri - yet', category: 'Tarih' },
  { id: 'h4_4', word: 'kitaplıklar', syllables: ['ki', 'tap', 'lık', 'lar'], count: 4, emoji: '📚', vowels: ['i', 'a', 'ı', 'a'], hint: '4 ünlü harf -> ki - tap - lık - lar', category: 'Okul' },
  { id: 'h4_5', word: 'matematik', syllables: ['ma', 'te', 'ma', 'tik'], count: 4, emoji: '📐', vowels: ['a', 'e', 'a', 'i'], hint: '4 ünlü harf (a, e, a, i) -> ma - te - ma - tik', category: 'Dersler' },
  { id: 'h4_6', word: 'kalemtıraş', syllables: ['ka', 'lem', 'tı', 'raş'], count: 4, emoji: '✏️', vowels: ['a', 'e', 'ı', 'a'], hint: '4 ünlü harf -> ka - lem - tı - raş', category: 'Kırtasiye' },
  { id: 'h4_7', word: 'kaplumbağa', syllables: ['kap', 'lum', 'ba', 'ğa'], count: 4, emoji: '🐢', vowels: ['a', 'u', 'a', 'a'], hint: '4 ünlü harf -> kap - lum - ba - ğa', category: 'Hayvanlar' },
  { id: 'h4_8', word: 'denizaltı', syllables: ['de', 'niz', 'al', 'tı'], count: 4, emoji: '🤿', vowels: ['e', 'i', 'a', 'ı'], hint: '4 ünlü harf -> de - niz - al - tı', category: 'Taşıtlar' },
  { id: 'h4_9', word: 'çikolata', syllables: ['çi', 'ko', 'la', 'ta'], count: 4, emoji: '🍫', vowels: ['i', 'o', 'a', 'a'], hint: '4 ünlü harf -> çi - ko - la - ta', category: 'Tatlılar' },
  { id: 'h4_12', word: 'fotoğrafçı', syllables: ['fo', 'toğ', 'raf', 'çı'], count: 4, emoji: '📷', vowels: ['o', 'o', 'a', 'ı'], hint: '4 ünlü harf -> fo - toğ - raf - çı', category: 'Sanat' },
  { id: 'h4_13', word: 'kelebekler', syllables: ['ke', 'le', 'bek', 'ler'], count: 4, emoji: '🦋', vowels: ['e', 'e', 'e', 'e'], hint: '4 ünlü harf -> ke - le - bek - ler', category: 'Doğa' },
  { id: 'h4_14', word: 'karıncalar', syllables: ['ka', 'rın', 'ca', 'lar'], count: 4, emoji: '🐜', vowels: ['a', 'ı', 'a', 'a'], hint: '4 ünlü harf -> ka - rın - ca - lar', category: 'Doğa' },
  { id: 'h4_15', word: 'akvaryumcu', syllables: ['ak', 'var', 'yum', 'cu'], count: 4, emoji: '🐠', vowels: ['a', 'a', 'u', 'u'], hint: '4 ünlü harf -> ak - var - yum - cu', category: 'Meslekler' },
  { id: 'h4_16', word: 'bilgisayar', syllables: ['bil', 'gi', 'sa', 'yar'], count: 4, emoji: '💻', vowels: ['i', 'i', 'a', 'a'], hint: '4 ünlü harf -> bil - gi - sa - yar', category: 'Teknoloji' },
  { id: 'h4_17', word: 'kütüphane', syllables: ['kü', 'tüp', 'ha', 'ne'], count: 4, emoji: '🏛️', vowels: ['ü', 'ü', 'a', 'e'], hint: '4 ünlü harf -> kü - tüp - ha - ne', category: 'Okul' },
  { id: 'h4_18', word: 'gökkuşağı', syllables: ['gök', 'ku', 'şa', 'ğı'], count: 4, emoji: '🌈', vowels: ['ö', 'u', 'a', 'ı'], hint: '4 ünlü harf -> gök - ku - şa - ğı', category: 'Doğa' },

  // 5 HECELİ KELİMELER
  { id: 'h5_1', word: 'öğrencileri', syllables: ['öğ', 'ren', 'ci', 'le', 'ri'], count: 5, emoji: '🎒', vowels: ['ö', 'e', 'i', 'e', 'i'], hint: '5 ünlü harf -> öğ - ren - ci - le - ri', category: 'Okul' },
  { id: 'h5_2', word: 'cumhuriyetçi', syllables: ['cum', 'hu', 'ri', 'yet', 'çi'], count: 5, emoji: '✨', vowels: ['u', 'u', 'i', 'e', 'i'], hint: '5 ünlü harf -> cum - hu - ri - yet - çi', category: 'Kavramlar' },
  { id: 'h5_3', word: 'kütüphaneci', syllables: ['kü', 'tüp', 'ha', 'ne', 'ci'], count: 5, emoji: '🏛️', vowels: ['ü', 'ü', 'a', 'e', 'i'], hint: '5 ünlü harf -> kü - tüp - ha - ne - ci', category: 'Meslekler' },
  { id: 'h5_4', word: 'laboratuvar', syllables: ['la', 'bo', 'ra', 'tu', 'var'], count: 5, emoji: '🔬', vowels: ['a', 'o', 'a', 'u', 'a'], hint: '5 ünlü harf -> la - bo - ra - tu - var', category: 'Bilim' },
  { id: 'h5_5', word: 'kütüphaneler', syllables: ['kü', 'tüp', 'ha', 'ne', 'ler'], count: 5, emoji: '📚', vowels: ['ü', 'ü', 'a', 'e', 'e'], hint: '5 ünlü harf -> kü - tüp - ha - ne - ler', category: 'Kültür' },
  { id: 'h5_6', word: 'bilgisayarlar', syllables: ['bil', 'gi', 'sa', 'yar', 'lar'], count: 5, emoji: '💻', vowels: ['i', 'i', 'a', 'a', 'a'], hint: '5 ünlü harf -> bil - gi - sa - yar - lar', category: 'Teknoloji' },
  { id: 'h5_7', word: 'çikolatalar', syllables: ['çi', 'ko', 'la', 'ta', 'lar'], count: 5, emoji: '🍫', vowels: ['i', 'o', 'a', 'a', 'a'], hint: '5 ünlü harf -> çi - ko - la - ta - lar', category: 'Tatlılar' },
  { id: 'h5_8', word: 'helikopterler', syllables: ['he', 'li', 'kop', 'ter', 'ler'], count: 5, emoji: '🚁', vowels: ['e', 'i', 'o', 'e', 'e'], hint: '5 ünlü harf -> he - li - kop - ter - ler', category: 'Havacılık' },
  { id: 'h5_9', word: 'televizyonlar', syllables: ['te', 'le', 'viz', 'yon', 'lar'], count: 5, emoji: '📺', vowels: ['e', 'e', 'i', 'o', 'a'], hint: '5 ünlü harf -> te - le - viz - yon - lar', category: 'Teknoloji' },

  // 6 HECELİ KELİMELER
  { id: 'h6_1', word: 'cumhuriyetimiz', syllables: ['cum', 'hu', 'ri', 'ye', 'ti', 'miz'], count: 6, emoji: '🇹🇷', vowels: ['u', 'u', 'i', 'e', 'i', 'i'], hint: '6 ünlü harf -> cum - hu - ri - ye - ti - miz', category: 'Tarih' },
  { id: 'h6_2', word: 'öğretmenlerimiz', syllables: ['öğ', 'ret', 'men', 'le', 'ri', 'miz'], count: 6, emoji: '👩‍🏫', vowels: ['ö', 'e', 'e', 'e', 'i', 'i'], hint: '6 ünlü harf -> öğ - ret - men - le - ri - miz', category: 'Okul' },
  { id: 'h6_3', word: 'arkadaşlarımız', syllables: ['ar', 'ka', 'daş', 'la', 'rı', 'mız'], count: 6, emoji: '🤝', vowels: ['a', 'a', 'a', 'a', 'ı', 'ı'], hint: '6 ünlü harf -> ar - ka - daş - la - rı - mız', category: 'Sosyal' },
  { id: 'h6_4', word: 'bilgisayarımız', syllables: ['bil', 'gi', 'sa', 'ya', 'rı', 'mız'], count: 6, emoji: '💻', vowels: ['i', 'i', 'a', 'a', 'ı', 'ı'], hint: '6 ünlü harf -> bil - gi - sa - ya - rı - mız', category: 'Teknoloji' },
  { id: 'h6_5', word: 'kelebeklerimiz', syllables: ['ke', 'le', 'bek', 'le', 'ri', 'miz'], count: 6, emoji: '🦋', vowels: ['e', 'e', 'e', 'e', 'i', 'i'], hint: '6 ünlü harf -> ke - le - bek - le - ri - miz', category: 'Doğa' },
  { id: 'h6_6', word: 'televizyonumuz', syllables: ['te', 'le', 'viz', 'yo', 'nu', 'muz'], count: 6, emoji: '📺', vowels: ['e', 'e', 'i', 'o', 'u', 'u'], hint: '6 ünlü harf -> te - le - viz - yo - nu - muz', category: 'Teknoloji' },
  { id: 'h6_7', word: 'helikopterimiz', syllables: ['he', 'li', 'kop', 'te', 'ri', 'miz'], count: 6, emoji: '🚁', vowels: ['e', 'i', 'o', 'e', 'i', 'i'], hint: '6 ünlü harf -> he - li - kop - te - ri - miz', category: 'Havacılık' },
  { id: 'h6_8', word: 'matematikçiler', syllables: ['ma', 'te', 'ma', 'tik', 'çi', 'ler'], count: 6, emoji: '📐', vowels: ['a', 'e', 'a', 'i', 'i', 'e'], hint: '6 ünlü harf -> ma - te - ma - tik - çi - ler', category: 'Dersler' }
];

export interface HeceDuelQuestion {
  item: WordSyllableItem;
  correct: number;
  options: number[];
}

export interface HeceDuelPlayer {
  id: number;
  name: string;
  avatar: string;
  img: string;
  score: number;
  lives: number;
  currentQuestion: HeceDuelQuestion | null;
  selectedOption: number | null;
  feedback: 'none' | 'correct' | 'wrong';
  isEliminated: boolean;
}

const PLAYER_THEMES = [
  {
    name: '1. GRUP',
    avatar: 'KAPLAN',
    img: '/kap.webp',
    border: 'border-sky-400',
    headerTitleColor: 'text-sky-900',
    headerAccentBorder: 'border-l-4 border-l-sky-500',
    containerBorder: 'border-sky-300/90 shadow-[0_10px_28px_rgba(15,23,42,0.18)]',
    avatarBg: 'bg-sky-600 text-white',
    avatarBorder: 'border-2 border-sky-300',
    buttonDefault: 'bg-gradient-to-b from-white via-sky-50 to-sky-100/90 hover:from-sky-50 hover:to-sky-200/80 text-slate-900 border-2 border-sky-300 hover:border-sky-500 shadow-[0_3px_0_rgba(14,165,233,0.32),0_4px_10px_rgba(15,23,42,0.08)]',
    buttonGlare: 'from-white/60 to-transparent',
    subLabelColor: 'text-sky-700'
  },
  {
    name: '2. GRUP',
    avatar: 'EJDERHA',
    img: '/ejd.webp',
    border: 'border-rose-400',
    headerTitleColor: 'text-rose-900',
    headerAccentBorder: 'border-l-4 border-l-rose-500',
    containerBorder: 'border-rose-300/90 shadow-[0_10px_28px_rgba(15,23,42,0.18)]',
    avatarBg: 'bg-rose-600 text-white',
    avatarBorder: 'border-2 border-rose-300',
    buttonDefault: 'bg-gradient-to-b from-white via-rose-50 to-rose-100/90 hover:from-rose-50 hover:to-rose-200/80 text-slate-900 border-2 border-rose-300 hover:border-rose-500 shadow-[0_3px_0_rgba(244,63,94,0.32),0_4px_10px_rgba(15,23,42,0.08)]',
    buttonGlare: 'from-white/60 to-transparent',
    subLabelColor: 'text-rose-700'
  },
  {
    name: '3. GRUP',
    avatar: 'SAVAŞÇI',
    img: '/balta.webp',
    border: 'border-emerald-400',
    headerTitleColor: 'text-emerald-900',
    headerAccentBorder: 'border-l-4 border-l-emerald-500',
    containerBorder: 'border-emerald-300/90 shadow-[0_10px_28px_rgba(15,23,42,0.18)]',
    avatarBg: 'bg-emerald-600 text-white',
    avatarBorder: 'border-2 border-emerald-300',
    buttonDefault: 'bg-gradient-to-b from-white via-emerald-50 to-emerald-100/90 hover:from-emerald-50 hover:to-emerald-200/80 text-slate-900 border-2 border-emerald-300 hover:border-emerald-500 shadow-[0_3px_0_rgba(16,185,129,0.32),0_4px_10px_rgba(15,23,42,0.08)]',
    buttonGlare: 'from-white/60 to-transparent',
    subLabelColor: 'text-emerald-700'
  }
];

function generateDuelQuestion(pool: WordSyllableItem[], excludeId?: string): HeceDuelQuestion {
  const filtered = pool.filter(w => w.id !== excludeId);
  const selected = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
  const correct = selected.count;

  let options: number[];
  if (correct >= 6) {
    options = [3, 4, 5, 6];
  } else if (correct === 5) {
    options = Math.random() < 0.5 ? [2, 3, 4, 5] : [3, 4, 5, 6];
  } else if (correct === 4) {
    options = [2, 3, 4, 5];
  } else {
    options = [1, 2, 3, 4];
  }

  return {
    item: selected,
    correct,
    options
  };
}

const SINGLE_HECE_CHOICES = [
  {
    count: 1,
    label: '1 HECE',
    bg: 'from-sky-500 via-blue-600 to-indigo-700',
    border: 'border-sky-300',
    badge: 'bg-white text-sky-900',
    shadow: 'shadow-[0_4px_0_#1e40af,0_8px_16px_rgba(15,23,42,0.16)]',
    hoverRing: 'hover:ring-4 hover:ring-sky-400/50'
  },
  {
    count: 2,
    label: '2 HECE',
    bg: 'from-emerald-500 via-teal-600 to-emerald-700',
    border: 'border-emerald-300',
    badge: 'bg-white text-emerald-900',
    shadow: 'shadow-[0_4px_0_#065f46,0_8px_16px_rgba(15,23,42,0.16)]',
    hoverRing: 'hover:ring-4 hover:ring-emerald-400/50'
  },
  {
    count: 3,
    label: '3 HECE',
    bg: 'from-amber-500 via-orange-500 to-orange-600',
    border: 'border-amber-200',
    badge: 'bg-white text-amber-900',
    shadow: 'shadow-[0_4px_0_#9a3412,0_8px_16px_rgba(15,23,42,0.16)]',
    hoverRing: 'hover:ring-4 hover:ring-amber-400/50'
  },
  {
    count: 4,
    label: '4 HECE',
    bg: 'from-violet-500 via-purple-600 to-purple-700',
    border: 'border-violet-300',
    badge: 'bg-white text-violet-900',
    shadow: 'shadow-[0_4px_0_#5b21b6,0_8px_16px_rgba(15,23,42,0.16)]',
    hoverRing: 'hover:ring-4 hover:ring-violet-400/50'
  },
  {
    count: 5,
    label: '5 HECE',
    bg: 'from-rose-500 via-rose-600 to-red-700',
    border: 'border-rose-300',
    badge: 'bg-white text-rose-900',
    shadow: 'shadow-[0_4px_0_#9f1239,0_8px_16px_rgba(15,23,42,0.16)]',
    hoverRing: 'hover:ring-4 hover:ring-rose-400/50'
  },
  {
    count: 6,
    label: '6 HECE',
    bg: 'from-cyan-500 via-teal-600 to-cyan-700',
    border: 'border-cyan-200',
    badge: 'bg-white text-cyan-900',
    shadow: 'shadow-[0_4px_0_#155e75,0_8px_16px_rgba(15,23,42,0.16)]',
    hoverRing: 'hover:ring-4 hover:ring-cyan-400/50'
  }
];

export const HeceSayisiActivity: React.FC<HeceSayisiActivityProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  onQuestionAnswered,
  onGameCompleted,
  playerCountMode = 1,
  onSwitchPlayerCountMode,
  soundEnabled = true,
  students,
  selectedStudentId,
  selectedStudentIds: propSelectedStudentIds,
  onSelectStudent,
  onSelectStudentForPlayer,
  onOpenRosterModal
}) => {
  // Current active mode (1: Single Quiz, 2: 2-Player duel, 3: 3-Player duel)
  const [activeMode, setActiveMode] = useState<'quiz1' | 'duel2' | 'duel3'>(
    playerCountMode === 2 ? 'duel2' : playerCountMode === 3 ? 'duel3' : 'quiz1'
  );

  // Sync mode with playerCountMode prop if provided
  useEffect(() => {
    if (playerCountMode === 1 && activeMode !== 'quiz1') {
      setActiveMode('quiz1');
    } else if (playerCountMode === 2 && activeMode !== 'duel2') {
      setActiveMode('duel2');
      setDuelPlayers(prev => (prev && prev.length >= 3) ? prev : createInitialDuelPlayers(3));
    } else if (playerCountMode === 3 && activeMode !== 'duel3') {
      setActiveMode('duel3');
      setDuelPlayers(prev => (prev && prev.length >= 3) ? prev : createInitialDuelPlayers(3));
    }
  }, [playerCountMode]);

  const handleModeChange = (newCount: 1 | 2 | 3) => {
    if (newCount === 1) {
      setActiveMode('quiz1');
    } else if (newCount === 2) {
      setActiveMode('duel2');
      setDuelPlayers(prev => (prev && prev.length >= 3) ? prev : createInitialDuelPlayers(3));
    } else if (newCount === 3) {
      setActiveMode('duel3');
      setDuelPlayers(prev => (prev && prev.length >= 3) ? prev : createInitialDuelPlayers(3));
    }

    if (onSwitchPlayerCountMode) {
      onSwitchPlayerCountMode(newCount);
    }
  };

  const assignedStudent = useMemo(() => students?.find(s => s.id === selectedStudentId), [students, selectedStudentId]);

  const [selectedStudentIds, setSelectedStudentIds] = useState<(string | null)[]>([
    selectedStudentId || null,
    null,
    null
  ]);

  const effectiveSelectedStudentIds = useMemo(() => {
    if (propSelectedStudentIds && propSelectedStudentIds.length >= 3) {
      return propSelectedStudentIds;
    }
    return selectedStudentIds;
  }, [propSelectedStudentIds, selectedStudentIds]);

  useEffect(() => {
    if (selectedStudentId !== undefined) {
      setSelectedStudentIds(prev => [selectedStudentId || null, prev[1] || null, prev[2] || null]);
    }
  }, [selectedStudentId]);

  // Audio helper
  const triggerSound = useCallback((src: string) => {
    if (playMp3 && soundEnabled) {
      playMp3(src);
    }
  }, [playMp3, soundEnabled]);

  // Doğal Türkçe öğretmen seslendirmesi
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const speakWord = useCallback((word: string) => {
    if (!speechEnabled || typeof window === 'undefined') return;
    speakTurkish(word, { kind: 'kelime' });
  }, [speechEnabled]);

  // =========================================================================
  // 1. SINGLE PLAYER QUIZ STATE & LOGIC
  // =========================================================================
  const [questionIndex, setQuestionIndex] = useState(0);
  const [shuffledList, setShuffledList] = useState<WordSyllableItem[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showRuleCard, setShowRuleCard] = useState(false);
  const [roundCompleted, setRoundCompleted] = useState(false);
  const singleAutoNextTimerRef = useRef<NodeJS.Timeout | null>(null);

  const initSingleGame = useCallback(() => {
    if (singleAutoNextTimerRef.current) {
      clearTimeout(singleAutoNextTimerRef.current);
      singleAutoNextTimerRef.current = null;
    }
    const shuffled = [...HECE_WORDS_POOL].sort(() => Math.random() - 0.5);
    setShuffledList(shuffled);
    setQuestionIndex(0);
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setWrongCount(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowExplanation(false);
    setRoundCompleted(false);
  }, []);

  useEffect(() => {
    return () => {
      if (singleAutoNextTimerRef.current) {
        clearTimeout(singleAutoNextTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (activeMode === 'quiz1') {
      initSingleGame();
    }
  }, [activeMode, initSingleGame]);

  const currentWord = shuffledList[questionIndex] || HECE_WORDS_POOL[0];

  const handleNextQuestion = useCallback(() => {
    if (singleAutoNextTimerRef.current) {
      clearTimeout(singleAutoNextTimerRef.current);
      singleAutoNextTimerRef.current = null;
    }
    if (questionIndex + 1 >= 10 || questionIndex + 1 >= shuffledList.length) {
      setRoundCompleted(true);
      triggerSound('/alkis.mp3');
      onGameCompleted?.(0, 1);
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 }
      });
      return;
    }
    setQuestionIndex(idx => idx + 1);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowExplanation(false);
  }, [questionIndex, shuffledList.length, triggerSound, onGameCompleted]);

  const handleSelectOption = (chosenCount: number) => {
    if (isAnswered || roundCompleted) return;

    setSelectedOption(chosenCount);
    setIsAnswered(true);
    setShowExplanation(true);

    const isCorrect = chosenCount === currentWord.count;
    onQuestionAnswered?.(isCorrect, 0);

    if (isCorrect) {
      triggerSound('/coin.mp3');
      setScore(s => s + 10 + streak * 2);
      setStreak(st => st + 1);
      const nextCorrect = correctCount + 1;
      setCorrectCount(nextCorrect);
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.7 }
      });

      // Onuncu doğru yapıldığında etkinliği tamamla
      if (nextCorrect >= 10) {
        if (singleAutoNextTimerRef.current) {
          clearTimeout(singleAutoNextTimerRef.current);
          singleAutoNextTimerRef.current = null;
        }
        singleAutoNextTimerRef.current = setTimeout(() => {
          setRoundCompleted(true);
          triggerSound('/alkis.mp3');
          onGameCompleted?.(0, 1);
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.5 }
          });
        }, 800);
        return;
      }
    } else {
      triggerSound('/hata.mp3');
      setStreak(0);
      setWrongCount(w => w + 1);
    }

    // Kullanıcı cevabı verdikten sonra otomatik bir sonraki soruya geç
    if (singleAutoNextTimerRef.current) {
      clearTimeout(singleAutoNextTimerRef.current);
    }
    singleAutoNextTimerRef.current = setTimeout(() => {
      handleNextQuestion();
    }, 1100);
  };

  // =========================================================================
  // 2. MULTIPLAYER DUEL (2 & 3 PLAYERS) STATE & LOGIC
  // =========================================================================
  const duelTargetScore = 10;

  const createInitialDuelPlayers = useCallback((num: number = 3): HeceDuelPlayer[] => {
    const count = Math.max(3, num);
    const list: HeceDuelPlayer[] = [];
    for (let i = 0; i < count; i++) {
      list.push({
        id: i,
        name: PLAYER_THEMES[i].name,
        avatar: PLAYER_THEMES[i].avatar,
        img: PLAYER_THEMES[i].img,
        score: 0,
        lives: 3,
        currentQuestion: generateDuelQuestion(HECE_WORDS_POOL),
        selectedOption: null,
        feedback: 'none',
        isEliminated: false
      });
    }
    return list;
  }, []);

  const [duelPlayers, setDuelPlayers] = useState<HeceDuelPlayer[]>(() => createInitialDuelPlayers(3));
  const [duelWinnerIndex, setDuelWinnerIndex] = useState<number | null>(null);
  const [trackVictoryVideoActive, setTrackVictoryVideoActive] = useState(false);
  const [isDuelFinished, setIsDuelFinished] = useState(false);

  const initDuelGame = useCallback(() => {
    setDuelPlayers(createInitialDuelPlayers(3));
    setDuelWinnerIndex(null);
    setTrackVictoryVideoActive(false);
    setIsDuelFinished(false);
  }, [createInitialDuelPlayers]);

  useEffect(() => {
    if (activeMode === 'duel2' || activeMode === 'duel3') {
      initDuelGame();
    }
  }, [activeMode, initDuelGame]);

  const handleDuelAnswer = (pIdx: number, chosenOption: number) => {
    const player = duelPlayers[pIdx];
    if (!player || player.feedback !== 'none' || player.isEliminated || player.lives <= 0 || isDuelFinished) {
      return;
    }

    const question = player.currentQuestion;
    if (!question) return;

    const isCorrect = chosenOption === question.correct;
    onQuestionAnswered?.(isCorrect, pIdx);

    if (isCorrect) {
      triggerSound('/coin.mp3');
      const newScore = player.score + 1;

      setDuelPlayers(prev => prev.map((p, idx) => {
        if (idx !== pIdx) return p;
        return {
          ...p,
          score: newScore,
          selectedOption: chosenOption,
          feedback: 'correct'
        };
      }));

      // Check for winner
      if (newScore >= duelTargetScore) {
        setDuelWinnerIndex(pIdx);
        setTrackVictoryVideoActive(true);
        triggerSound('/alkis.mp3');
        onGameCompleted?.(pIdx, activeMode === 'duel3' ? 3 : 2);
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 }
        });
        return;
      }

      setTimeout(() => {
        setDuelPlayers(prev => prev.map((p, idx) => {
          if (idx !== pIdx) return p;
          return {
            ...p,
            selectedOption: null,
            feedback: 'none',
            currentQuestion: generateDuelQuestion(HECE_WORDS_POOL, p.currentQuestion?.item.id)
          };
        }));
      }, 600);
    } else {
      triggerSound('/hata.mp3');
      const nextLives = player.lives - 1;

      setDuelPlayers(prev => prev.map((p, idx) => {
        if (idx !== pIdx) return p;
        return {
          ...p,
          lives: nextLives,
          selectedOption: chosenOption,
          feedback: 'wrong',
          isEliminated: nextLives <= 0
        };
      }));

      // Check if all players but one eliminated
      setTimeout(() => {
        setDuelPlayers(prev => {
          const active = prev.filter(p => !p.isEliminated && p.lives > 0);
          if (active.length === 1 && prev.length > 1) {
            setDuelWinnerIndex(active[0].id);
            setTrackVictoryVideoActive(true);
            triggerSound('/alkis.mp3');
            onGameCompleted?.(active[0].id, activeMode === 'duel3' ? 3 : 2);
          }
          return prev.map((p, idx) => {
            if (idx !== pIdx) return p;
            return {
              ...p,
              selectedOption: null,
              feedback: 'none',
              currentQuestion: generateDuelQuestion(HECE_WORDS_POOL, p.currentQuestion?.item.id)
            };
          });
        });
      }, 800);
    }
  };

  const getWinnerConfig = (winnerIdx: number | null) => {
    if (winnerIdx === 0) {
      return {
        videoSrc: '/kap.mp4',
        title: '1. GRUP KAZANDI! 🏆',
        img: '/p1.webp',
        badgeBg: 'bg-blue-600',
        borderColor: 'border-blue-400',
        glowColor: 'rgba(59, 130, 246, 0.6)'
      };
    } else if (winnerIdx === 1) {
      return {
        videoSrc: '/kap.mp4',
        title: '2. GRUP KAZANDI! 🏆',
        img: '/p2.webp',
        badgeBg: 'bg-rose-600',
        borderColor: 'border-rose-400',
        glowColor: 'rgba(244, 63, 94, 0.6)'
      };
    } else if (winnerIdx === 2) {
      return {
        videoSrc: '/kap.mp4',
        title: '3. GRUP KAZANDI! 🏆',
        img: '/p3.webp',
        badgeBg: 'bg-emerald-600',
        borderColor: 'border-emerald-400',
        glowColor: 'rgba(16, 185, 129, 0.6)'
      };
    }
    return {
      videoSrc: '/kap.mp4',
      title: 'ŞAMPİYON! 🏆',
      img: '/p1.webp',
      badgeBg: 'bg-amber-600',
      borderColor: 'border-amber-400',
      glowColor: 'rgba(245, 158, 11, 0.6)'
    };
  };

  // Helper to render duel player card
  const renderDuelPlayerCard = (p: HeceDuelPlayer | undefined, pIdx: number) => {
    if (!p) return null;
    const theme = PLAYER_THEMES[pIdx] || PLAYER_THEMES[0];
    const isWinnerGroup = trackVictoryVideoActive && duelWinnerIndex === pIdx;
    const isOtherGroup = trackVictoryVideoActive && duelWinnerIndex !== null && duelWinnerIndex !== pIdx;
    const winCfg = getWinnerConfig(duelWinnerIndex);

    if (isWinnerGroup) {
      return (
        <div
          key={p.id}
          className={`relative flex-1 flex flex-col justify-between p-2 sm:p-3 rounded-2xl sm:rounded-3xl border-4 border-yellow-400 bg-[#0a0f1d] shadow-[0_0_35px_rgba(250,204,21,0.85)] ring-4 ring-yellow-400/50 overflow-hidden min-h-0 z-30 scale-[1.02] transition-all w-full ${activeMode === 'duel2' ? 'max-w-[540px]' : 'max-w-none'} mx-auto h-full`}
        >
          <div className="flex items-center justify-between z-10 shrink-0 w-full mb-1">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-yellow-400 via-amber-300 to-yellow-600 border-2 border-white text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shrink-0 animate-bounce">
              🏆
            </div>
            <div className="flex-1 ml-2 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-2 border-white rounded-xl px-2.5 py-1 flex items-center justify-between shadow-lg">
              <span className="font-black text-xs text-slate-950 uppercase tracking-wide truncate flex items-center gap-1.5">
                <img src={winCfg.img} alt={winCfg.title} className="w-4 h-4 sm:w-5 sm:h-5 object-contain inline-block" />
                <span>{pIdx + 1}. GRUP KAZANDI!</span>
              </span>
              <span className="bg-slate-950 text-yellow-300 font-black text-[11px] px-2 py-0.5 rounded-lg">
                {p.score} / {duelTargetScore}
              </span>
            </div>
          </div>

          <div className="relative flex-1 rounded-2xl bg-black border-2 border-yellow-400/80 overflow-hidden flex flex-col items-center justify-center min-h-0 w-full my-1">
            <video
              key={winCfg.videoSrc}
              src={winCfg.videoSrc}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
              onEnded={() => {
                setTrackVictoryVideoActive(false);
                setIsDuelFinished(true);
              }}
              onError={() => {
                setTrackVictoryVideoActive(false);
                setIsDuelFinished(true);
              }}
            />
            <div className={`absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap ${winCfg.badgeBg} text-white font-black text-xs px-3 py-1 rounded-full border border-white shadow-xl flex items-center gap-1.5 z-20 pointer-events-none drop-shadow-md animate-pulse`}>
              <img src={winCfg.img} alt="Şampiyon" className="w-4 h-4 object-contain" />
              <span>{winCfg.title}</span>
            </div>
          </div>
        </div>
      );
    }

    if (isOtherGroup) {
      return (
        <div
          key={p.id}
          className={`relative flex-1 flex flex-col justify-between p-2 rounded-2xl border-2 border-slate-700 bg-[#0a0f1d] opacity-60 shadow-xl overflow-hidden min-h-0 z-10 transition-all w-full ${activeMode === 'duel2' ? 'max-w-[500px]' : 'max-w-none'} mx-auto h-full`}
        >
          <div className="flex items-center justify-between z-10 shrink-0 w-full mb-1">
            <div className={`w-8 h-8 rounded-full ${theme.avatarBg} ${theme.avatarBorder} font-black text-xs flex items-center justify-center shrink-0`}>
              {pIdx + 1}
            </div>
            <div className="flex-1 ml-2 bg-slate-900 border border-slate-700 rounded-xl px-2 py-1 flex items-center justify-between">
              <span className="font-black text-xs text-slate-400 uppercase tracking-wide truncate">
                {pIdx + 1}. GRUP
              </span>
              <span className="bg-white/10 text-white font-black text-xs px-1.5 py-0.5 rounded-lg">
                {p.score} / {duelTargetScore}
              </span>
            </div>
          </div>
          <div className="relative flex-1 rounded-2xl bg-[#0f172a] border border-white/20 flex flex-col items-center justify-center text-center p-3 my-1 min-h-0 w-full">
            <div className="text-2xl mb-1 filter drop-shadow">🏁</div>
            <div className="text-xs font-black text-slate-300 uppercase tracking-wide">
              YARIŞMA TAMAMLANDI
            </div>
            <div className="text-xs text-amber-300 font-bold mt-1">
              Final Skoru: {p.score} / {duelTargetScore}
            </div>
          </div>
        </div>
      );
    }

    const assignedPlayerStudent = selectedStudentIds[pIdx]
      ? (students?.find(s => s.id === selectedStudentIds[pIdx]) || null)
      : (pIdx === 0 ? assignedStudent : null);

    const optHeightClasses = activeMode === 'duel3' ? 'h-12 sm:h-14 md:h-16' : 'h-14 sm:h-16 md:h-20';

    const cleanTheme = getCleanArithmeticTheme(pIdx);

    return (
      <div
        key={p.id}
        className={`relative flex-1 flex flex-col justify-between rounded-2xl sm:rounded-3xl border-[2.5px] ${cleanTheme.panelBorder} ${cleanTheme.panelBg} shadow-[0_10px_28px_rgba(15,23,42,0.16)] overflow-hidden min-h-0 z-10 transition-all w-full ${activeMode === 'duel2' ? 'max-w-[520px] lg:max-w-[580px]' : 'max-w-none'} mx-auto h-full`}
      >
        {/* BEYAZ ÜST ŞERİT (Zihinden Toplama standardı) */}
        <div className={`flex items-center justify-between px-3 sm:px-4 py-1.5 sm:py-2 bg-white border-b-2 ${cleanTheme.headerBorder} shrink-0 gap-1.5`}>
          <div className="flex items-center gap-1.5 min-w-0">
            {assignedPlayerStudent ? (
              <span className="text-base sm:text-lg leading-none shrink-0" title={`Aktif Öğrenci: ${assignedPlayerStudent.name}`}>
                {assignedPlayerStudent.avatar}
              </span>
            ) : (
              <User size={16} className={`${cleanTheme.headerText} shrink-0`} />
            )}
            <span className={`font-black text-xs sm:text-sm ${cleanTheme.headerText} truncate`}>
              {assignedPlayerStudent ? assignedPlayerStudent.name : `${pIdx + 1}. Öğrenci`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <span key={i} className={`text-xs sm:text-sm transition-all ${i < p.lives ? 'text-rose-500 scale-100' : 'text-slate-300 opacity-40 grayscale'}`}>
                  ❤️
                </span>
              ))}
            </div>
            <div className={`bg-white border-2 ${cleanTheme.scoreBorder} rounded-lg px-2 py-0.5 flex flex-col items-center justify-center min-w-[42px] shadow-xs`}>
              <span className="text-[8px] font-black uppercase tracking-wider text-slate-500 leading-none">PUAN</span>
              <span className={`text-xs sm:text-sm font-black leading-tight ${cleanTheme.scoreText} tabular-nums`}>
                {p.score}/{duelTargetScore}
              </span>
            </div>
          </div>
        </div>

        {/* MERKEZ SORU ALANI */}
        <div className={`relative flex-1 ${activeMode === 'duel3' ? 'px-2 py-2' : 'px-3 py-3 sm:px-4'} flex flex-col items-center justify-center text-center z-10 overflow-hidden min-h-0 w-full`}>
          {p.isEliminated || p.lives <= 0 ? (
            <div className="relative z-20 flex flex-col items-center justify-center gap-1 p-2">
              <div className="text-2xl sm:text-3xl animate-bounce">💔</div>
              <div className="text-xl xs:text-2xl sm:text-3xl font-black text-rose-600 uppercase tracking-widest animate-pulse">
                ELENDİ!
              </div>
              <div className="text-slate-600 text-xs sm:text-sm font-bold">
                Diğer oyuncular yarışıyor...
              </div>
            </div>
          ) : p.currentQuestion ? (
            <div className="relative z-10 flex flex-col items-center justify-center text-center px-1.5 sm:px-3 w-full max-h-full overflow-hidden my-auto gap-2.5">
              <div className="text-xs sm:text-sm md:text-base font-black uppercase text-[#1D4ED8] tracking-wider">
                BU KELİME KAÇ HECE?
              </div>

              {/* TARGET WORD DISPLAY */}
              <div className="px-4 py-2.5 sm:px-6 sm:py-3.5 rounded-2xl bg-white text-[#14213D] font-black font-reading text-2xl sm:text-3xl md:text-4xl tracking-wide uppercase shadow-sm border-2 border-[#BFDBFE] flex items-center justify-center gap-2 max-w-full">
                <span className="text-2xl sm:text-3xl shrink-0">{p.currentQuestion.item.emoji}</span>
                <span className="truncate">{p.currentQuestion.item.word}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakWord(p.currentQuestion!.item.word);
                  }}
                  className="p-1.5 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] transition active:scale-90 ml-1 cursor-pointer"
                  title="Seslendir"
                >
                  <Volume2 size={18} />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* ALT ŞIKLAR ŞERİDİ (Beyaz zemin + canlı mavi/turuncu/yeşil butonlar) */}
        {!p.isEliminated && p.lives > 0 && p.currentQuestion && (
          <div className={`grid grid-cols-2 gap-2 sm:gap-2.5 w-full shrink-0 z-10 bg-white border-t ${cleanTheme.divider} p-2 sm:p-3`}>
            {p.currentQuestion.options.map((opt, oIdx) => {
              const isSelected = p.selectedOption === opt;
              const isCorrectOpt = opt === p.currentQuestion?.correct;

              let btnClass = cleanTheme.btnDefault;
              if (p.feedback !== 'none') {
                if (isCorrectOpt) {
                  btnClass = "bg-emerald-500 border-emerald-600 text-white shadow-[0_3px_0_rgba(5,150,105,0.55)] ring-2 ring-emerald-300";
                } else if (isSelected) {
                  btnClass = "bg-rose-500 border-rose-600 text-white shadow-[0_3px_0_rgba(225,29,72,0.55)] ring-2 ring-rose-300";
                } else {
                  btnClass = "opacity-40 border-slate-200 bg-slate-200 text-slate-500 shadow-none";
                }
              }

              return (
                <button
                  key={oIdx}
                  disabled={p.feedback !== 'none' || p.isEliminated || p.lives <= 0}
                  onClick={() => handleDuelAnswer(pIdx, opt)}
                  className={`fast-quiz-btn relative w-full ${optHeightClasses} rounded-xl sm:rounded-2xl border-2 transition-all duration-100 flex items-center justify-center text-center cursor-pointer uppercase tracking-wide overflow-hidden active:scale-[0.98] ${btnClass}`}
                >
                  <div className="relative z-10 flex items-center justify-center gap-2 px-2">
                    <span className="text-2xl sm:text-3xl md:text-4xl font-black leading-none">
                      {opt}
                    </span>
                    <span className="text-xs sm:text-sm font-black uppercase tracking-wider opacity-90">
                      HECE
                    </span>
                  </div>
                  {p.feedback !== 'none' && isCorrectOpt && (
                    <CheckCircle2 size={20} className="absolute right-2 text-white shrink-0" />
                  )}
                  {p.feedback !== 'none' && isSelected && !isCorrectOpt && (
                    <XCircle size={20} className="absolute right-2 text-white shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-slate-900 text-white"
    >
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ ETKİNLİK ARKA PLANI (DOĞA GÖRSELİMİZ) */}
      <ActivityBackground theme="doga" />

      {/* MAIN CONTENT AREA */}
      <div className={`flex-1 flex flex-row items-center justify-center ${
        activeMode === 'quiz1' 
          ? 'max-w-5xl' 
          : activeMode === 'duel2'
          ? 'max-w-[1550px]'
          : 'max-w-[1850px]'
      } mx-auto w-full min-h-0 overflow-hidden px-1 sm:px-2 md:px-3 py-0.5 sm:py-1`}>
        {/* CENTER ACTIVITY CONTENT */}
        <div className="flex-1 flex flex-col items-center justify-center h-full min-h-0 min-w-0 max-w-full overflow-hidden">
          {activeMode === 'quiz1' ? (() => {
            const cleanTheme = getCleanArithmeticTheme(0);
            return (
            /* 1 PLAYER QUIZ MODE - AKILLI TAHTA STANDART ÇERÇEVESİ */
            <div className={`max-w-4xl lg:max-w-5xl ${SMARTBOARD_1P_CARD_HEIGHT} ${cleanTheme.panelBg} border-[2.5px] ${cleanTheme.panelBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl flex flex-col items-center justify-between overflow-hidden relative`}>
              {roundCompleted ? (
                /* COMPLETION CELEBRATION */
                <div className="w-full text-center py-6 px-4 animate-fadeIn">
                  <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center text-4xl shadow-lg border-2 border-amber-200 mb-3 animate-bounce">
                    🏆
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#14213D] mb-1">
                    Tebrikler, Turu Tamamladın!
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 font-semibold mb-5">
                    10 soruluk hece bilgisi alıştırmasını bitirdin.
                  </p>

                  <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto mb-5">
                    <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-2.5 text-center">
                      <div className="text-xs text-emerald-800 font-bold">Doğru</div>
                      <div className="text-2xl font-black text-emerald-700">{correctCount}</div>
                    </div>
                    <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-2.5 text-center">
                      <div className="text-xs text-rose-800 font-bold">Yanlış</div>
                      <div className="text-2xl font-black text-rose-700">{wrongCount}</div>
                    </div>
                    <div className="bg-white border-2 border-[#3B82F6] rounded-2xl p-2.5 text-center">
                      <div className="text-xs text-[#1D4ED8] font-bold">Puan</div>
                      <div className="text-2xl font-black text-[#1D4ED8]">{score}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2.5">
                    <button
                      onClick={initSingleGame}
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm shadow-[0_3px_0_rgba(29,78,216,0.55)] transition active:scale-95 cursor-pointer"
                    >
                      <RotateCcw size={16} />
                      <span>Tekrar Oyna</span>
                    </button>
                    <button
                      onClick={onClose}
                      className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-sm border-2 border-slate-300 transition active:scale-95 cursor-pointer"
                    >
                      Türkçe Menüsü
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* BEYAZ ÜST ŞERİT (Zihinden Toplama standardı) */}
                  <div className={`w-full flex items-center justify-between gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-white border-b-2 ${cleanTheme.headerBorder} shrink-0`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {assignedStudent ? (
                        <span className="text-lg sm:text-xl leading-none shrink-0">{assignedStudent.avatar}</span>
                      ) : (
                        <User size={18} className={`${cleanTheme.headerText} shrink-0`} />
                      )}
                      <span className={`text-sm sm:text-base font-black ${cleanTheme.headerText} truncate`}>
                        {assignedStudent ? assignedStudent.name : '1. Öğrenci'} · {questionIndex + 1}/10
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {streak > 1 && (
                        <span className="px-2 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 font-black text-xs flex items-center gap-0.5">
                          <Zap size={12} fill="currentColor" />
                          <span>{streak}x</span>
                        </span>
                      )}
                      <button
                        onClick={() => setShowRuleCard(!showRuleCard)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] text-xs font-black flex items-center gap-1 hover:bg-[#DBEAFE] transition cursor-pointer"
                        title="Kuralı Gör"
                      >
                        <Lightbulb size={13} />
                        <span>Kural</span>
                      </button>
                      <div className={`bg-white border-2 ${cleanTheme.scoreBorder} rounded-lg px-2.5 py-0.5 flex flex-col items-center justify-center min-w-[46px] shadow-xs`}>
                        <span className="text-[8px] font-black uppercase tracking-wider text-slate-500 leading-none">PUAN</span>
                        <span className={`text-sm sm:text-base font-black leading-tight ${cleanTheme.scoreText} tabular-nums`}>{score}</span>
                      </div>
                    </div>
                  </div>

                  {/* RULE POPUP BANNER */}
                  {showRuleCard && (
                    <div className="w-full px-4 pt-2 animate-fadeIn shrink-0">
                      <div className="p-3 rounded-2xl bg-white border-2 border-[#93C5FD] text-[#14213D] text-xs sm:text-sm shadow-xs">
                        <div className="font-black text-[#1D4ED8] flex items-center gap-1 mb-0.5">
                          <Lightbulb size={15} />
                          <span>Altın Kural:</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#14213D] leading-snug font-semibold">
                          Türkçede bir kelimede <b>kaç sesli (ünlü) harf</b> varsa, o kelimede tam o kadar <b>hece</b> vardır!
                        </p>
                        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap text-xs">
                          <span className="text-[#1D4ED8] font-black">Ünlüler:</span>
                          {['A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü'].map(v => (
                            <span key={v} className="px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] font-black border border-[#93C5FD]">
                              {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* MERKEZ SORU ALANI — FERAH AÇIK ZEMİN */}
                  <div className="w-full flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 py-4 sm:py-6 overflow-y-auto">
                    <span className="text-sm sm:text-base font-black text-[#1D4ED8] uppercase tracking-wider mb-3">
                      BU KELİME KAÇ HECEDEN OLUŞUR?
                    </span>

                    <div className="w-full max-w-xl py-4 sm:py-6 px-5 sm:px-8 rounded-2xl sm:rounded-3xl bg-white text-[#14213D] shadow-sm border-2 border-[#BFDBFE] flex items-center justify-center gap-3.5 my-1">
                      <span className="text-4xl sm:text-5xl shrink-0">
                        {currentWord.emoji}
                      </span>
                      <div className="flex items-center justify-center gap-0.5 text-3xl sm:text-5xl md:text-6xl font-black font-reading tracking-wider text-[#14213D] max-w-full overflow-hidden">
                        {currentWord.word.split('').map((char, idx) => {
                          const isVowel = VOWELS.has(char);
                          return (
                            <span
                              key={idx}
                              className={`transition-all duration-300 ${
                                isAnswered && showExplanation && isVowel
                                  ? 'text-rose-600 underline decoration-rose-500 decoration-wavy decoration-3 font-black scale-105'
                                  : 'text-[#14213D]'
                              }`}
                            >
                              {char}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* AUDIO VOICE BUTTON */}
                    <button
                      onClick={() => speakWord(currentWord.word)}
                      className="mt-3 flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] text-xs sm:text-sm font-black transition active:scale-95 cursor-pointer"
                      title="Kelimeyi Dinle"
                    >
                      <Volume2 size={16} />
                      <span>Seslendir</span>
                    </button>

                    {/* SYLLABLE BREAKDOWN DISPLAY AFTER ANSWER */}
                    {isAnswered && (
                      <div className="mt-3 flex flex-col items-center animate-fadeIn">
                        <div className="text-xs sm:text-sm text-slate-600 font-black mb-1">
                          Hecelerine Ayrılışı:
                        </div>
                        <div className="flex items-center gap-2 flex-wrap justify-center">
                          {currentWord.syllables.map((syl, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-3.5 py-1 rounded-xl bg-[#1A73F8] text-white font-black font-reading text-base sm:text-xl shadow-xs"
                            >
                              {syl}
                            </span>
                          ))}
                        </div>
                        <div className="mt-1.5 text-xs sm:text-sm font-black text-[#1D4ED8] bg-white px-3 py-0.5 rounded-lg border border-[#BFDBFE]">
                          {currentWord.hint}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 6 SYLLABLE OPTION BUTTONS — BEYAZ ALT ŞERİT + CANLI MAVİ BUTONLAR */}
                  <div className={`w-full shrink-0 bg-white border-t ${cleanTheme.divider} p-3 sm:p-4`}>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5 w-full">
                      {SINGLE_HECE_CHOICES.map(opt => {
                        const isSelected = selectedOption === opt.count;
                        const isCorrectChoice = opt.count === currentWord.count;

                        if (!isAnswered) {
                          return (
                            <button
                              key={opt.count}
                              onClick={() => handleSelectOption(opt.count)}
                              className={`relative min-h-[68px] sm:min-h-[82px] py-2 px-1 rounded-xl sm:rounded-2xl font-black border-2 transition-all active:scale-95 flex flex-col items-center justify-center gap-1 cursor-pointer ${cleanTheme.btnDefault}`}
                            >
                              <span className="text-3xl sm:text-4xl font-black text-white leading-none">
                                {opt.count}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white/20 text-white font-black text-[10px] sm:text-xs uppercase tracking-wider">
                                {opt.label}
                              </span>
                            </button>
                          );
                        }

                        if (isCorrectChoice) {
                          return (
                            <button
                              key={opt.count}
                              disabled={true}
                              className="relative min-h-[68px] sm:min-h-[82px] py-2 px-1 rounded-xl sm:rounded-2xl font-black border-2 border-emerald-600 bg-emerald-500 text-white shadow-[0_3px_0_rgba(5,150,105,0.55)] ring-2 ring-emerald-300 scale-105 flex flex-col items-center justify-center gap-1 cursor-default"
                            >
                              <span className="text-3xl sm:text-4xl font-black text-white leading-none">
                                {opt.count}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white text-emerald-900 font-black text-[10px] sm:text-xs uppercase tracking-wider flex items-center gap-1">
                                <CheckCircle2 size={12} className="text-emerald-600" />
                                <span>DOĞRU</span>
                              </span>
                            </button>
                          );
                        }

                        if (isSelected && !isCorrectChoice) {
                          return (
                            <button
                              key={opt.count}
                              disabled={true}
                              className="relative min-h-[68px] sm:min-h-[82px] py-2 px-1 rounded-xl sm:rounded-2xl font-black border-2 border-rose-600 bg-rose-500 text-white shadow-[0_3px_0_rgba(225,29,72,0.55)] ring-2 ring-rose-300 flex flex-col items-center justify-center gap-1 cursor-default"
                            >
                              <span className="text-3xl sm:text-4xl font-black text-white leading-none">
                                {opt.count}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white text-rose-900 font-black text-[10px] sm:text-xs uppercase tracking-wider flex items-center gap-1">
                                <XCircle size={12} className="text-rose-600" />
                                <span>YANLIŞ</span>
                              </span>
                            </button>
                          );
                        }

                        return (
                          <button
                            key={opt.count}
                            disabled={true}
                            className="relative min-h-[68px] sm:min-h-[82px] py-2 px-1 rounded-xl sm:rounded-2xl font-black border-2 border-slate-200 bg-slate-200 text-slate-400 opacity-50 flex flex-col items-center justify-center gap-1 cursor-default"
                          >
                            <span className="text-2xl sm:text-3xl font-black text-slate-400 leading-none">
                              {opt.count}
                            </span>
                            <span className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-bold">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* FEEDBACK & NEXT BUTTON */}
                    {isAnswered && (
                      <div className="w-full mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-[#DBEAFE] animate-fadeIn">
                        <div className="flex items-center gap-1.5 text-sm sm:text-base font-black">
                          {selectedOption === currentWord.count ? (
                            <div className="flex items-center gap-1.5 text-emerald-700">
                              <CheckCircle2 size={20} />
                              <span>Tebrikler! {currentWord.count} Hece.</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-rose-700">
                              <XCircle size={20} />
                              <span>Cevap: {currentWord.count} hece.</span>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={handleNextQuestion}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs sm:text-sm shadow-[0_3px_0_rgba(29,78,216,0.55)] transition active:scale-95 cursor-pointer ml-auto"
                        >
                          <span>{questionIndex + 1 >= 10 ? 'Sonuçlar' : 'Sıradaki'}</span>
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            );
          })() : (
            /* MULTIPLAYER DUEL: 2 & 3 PLAYERS */
            <div className={`flex-1 flex flex-col p-1 sm:p-2 w-full h-full overflow-hidden min-h-0 relative z-10 ${
              activeMode === 'duel2' 
                ? 'max-w-[1500px]' 
                : 'max-w-[1850px] w-full'
            } mx-auto`}>
              {/* COMMON TOP BAR: FERAH SINIF KAPSÜLLERİ */}
              <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-1.5 shrink-0 h-8 sm:h-9 w-full">
                <span className="h-full px-3 flex items-center bg-white/95 border border-sky-200 text-sky-900 font-black text-xs sm:text-sm rounded-xl shadow-xs uppercase tracking-wider shrink-0">
                  ⚔️ {activeMode === 'duel2' ? '2' : '3'} OYUNCU DÜELLO
                </span>
                <div className="flex-1 min-w-0 text-center px-1 flex items-center justify-center gap-1.5 h-full">
                  <span className="px-3 py-1 rounded-xl bg-white/90 border border-amber-300 text-xs sm:text-sm font-black text-amber-800 uppercase tracking-wider shadow-xs">
                    ⚡ HIZLI VE DİKKATLİ OLAN KAZANIR ⚡
                  </span>
                </div>
                <span className="h-full px-3 flex items-center bg-white/95 border border-sky-200 text-sky-900 font-black text-xs sm:text-sm rounded-xl shadow-xs uppercase tracking-wider shrink-0">
                  🎯 HEDEF: {duelTargetScore} PUAN
                </span>
              </div>

              {activeMode === 'duel2' ? (
                /* 2 PLAYERS DUEL: 1. GRUP (SOL) - DİKEY BASKETBOL PARKURU (ORTA) - 2. GRUP (SAĞ) */
                <div className="flex-1 flex flex-row items-stretch justify-between gap-2 sm:gap-3 lg:gap-4 w-full min-h-0 overflow-hidden">
                  {/* 1. GRUP */}
                  <div className="flex-1 flex items-center justify-start h-full min-h-0 min-w-0">
                    {renderDuelPlayerCard(duelPlayers[0], 0)}
                  </div>

                  {/* DİKEY BASKETBOL PARKURU (TAM ORTADA) */}
                  <div className="h-full flex items-center justify-center shrink-0 px-1">
                    {(() => {
                      const winCfg = getWinnerConfig(duelWinnerIndex);
                      return (
                        <BasketballRaceTrack
                          players={duelPlayers}
                          playerCountMode={2}
                          targetScore={duelTargetScore}
                          orientation="vertical"
                          showVictoryVideo={trackVictoryVideoActive}
                          victoryVideoSrc={winCfg.videoSrc}
                          winnerTitle={winCfg.title}
                          winnerImg={winCfg.img}
                          winnerBadgeBg={winCfg.badgeBg}
                          winnerBorderColor={winCfg.borderColor}
                          winnerGlowColor={winCfg.glowColor}
                          onVictoryVideoEnd={() => {
                            setTrackVictoryVideoActive(false);
                            setIsDuelFinished(true);
                          }}
                          soundEnabled={soundEnabled}
                        />
                      );
                    })()}
                  </div>

                  {/* 2. GRUP */}
                  <div className="flex-1 flex items-center justify-end h-full min-h-0 min-w-0">
                    {renderDuelPlayerCard(duelPlayers[1], 1)}
                  </div>
                </div>
              ) : (
                /* 3 PLAYERS DUEL: 3 COLUMNS SIDE BY SIDE WITH BASKETBALL TRACKS */
                <div className="flex-1 flex flex-row items-stretch min-h-0 h-full w-full gap-2 sm:gap-2.5 md:gap-3 overflow-hidden">
                  {/* 1. GRUP */}
                  <div className="flex-1 flex flex-row items-stretch h-full min-h-0 min-w-0 gap-1.5 sm:gap-2">
                    <div className="h-full flex items-center justify-center shrink-0">
                      <SingleBasketballTrack
                        playerIndex={0}
                        score={duelPlayers[0]?.score || 0}
                        targetScore={duelTargetScore}
                        isWinner={duelWinnerIndex === 0}
                      />
                    </div>
                    <div className="flex-1 h-full min-h-0 min-w-0">
                      {renderDuelPlayerCard(duelPlayers[0], 0)}
                    </div>
                  </div>

                  {/* 2. GRUP */}
                  <div className="flex-1 flex flex-row items-stretch h-full min-h-0 min-w-0 gap-1.5 sm:gap-2">
                    <div className="h-full flex items-center justify-center shrink-0">
                      <SingleBasketballTrack
                        playerIndex={1}
                        score={duelPlayers[1]?.score || 0}
                        targetScore={duelTargetScore}
                        isWinner={duelWinnerIndex === 1}
                      />
                    </div>
                    <div className="flex-1 h-full min-h-0 min-w-0">
                      {renderDuelPlayerCard(duelPlayers[1], 1)}
                    </div>
                  </div>

                  {/* 3. GRUP */}
                  <div className="flex-1 flex flex-row items-stretch h-full min-h-0 min-w-0 gap-1.5 sm:gap-2">
                    <div className="h-full flex items-center justify-center shrink-0">
                      <SingleBasketballTrack
                        playerIndex={2}
                        score={duelPlayers[2]?.score || 0}
                        targetScore={duelTargetScore}
                        isWinner={duelWinnerIndex === 2}
                      />
                    </div>
                    <div className="flex-1 h-full min-h-0 min-w-0">
                      {renderDuelPlayerCard(duelPlayers[2], 2)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4. EN ALTA YASLANMIŞ ÖĞRENCİ LİSTESİ DOCKU - TÜM MODLARDA (1, 2 VE 3 KİŞİLİK) EN ALTTA TEK SIRA */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
          <StudentAvatarDock
            students={students}
            currentGrade={2}
            playerCount={activeMode === 'duel3' ? 3 : activeMode === 'duel2' ? 2 : 1}
            selectedStudentIds={activeMode === 'quiz1' ? [selectedStudentId || null] : effectiveSelectedStudentIds}
            onSelectStudentForPlayer={(pIdx, studentId) => {
              if (activeMode === 'quiz1') {
                if (onSelectStudentForPlayer) {
                  onSelectStudentForPlayer(0, studentId);
                } else if (onSelectStudent) {
                  onSelectStudent(studentId);
                }
                setSelectedStudentIds(prev => {
                  const updated = [...prev];
                  updated[0] = studentId;
                  return updated;
                });
              } else {
                if (onSelectStudentForPlayer) {
                  onSelectStudentForPlayer(pIdx, studentId);
                }
                setSelectedStudentIds(prev => {
                  const updated = [...prev];
                  updated[pIdx] = studentId;
                  return updated;
                });
              }
              triggerSound('/coin.mp3');
            }}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={playMp3}
          />
        </div>
      )}

      {/* FOOTER TIP BAR */}
      <div className="w-full bg-white/95 border-t border-sky-200 px-3 py-1 flex items-center justify-center text-xs sm:text-sm text-slate-700 font-bold gap-1.5 shrink-0">
        <span>💡</span>
        <span>İpucu: Bir sözcükte kaç ünlü (sesli) harf varsa, o kadar hece vardır. (Örn: ke-le-bek = 3 hece)</span>
      </div>
    </div>
  );
};

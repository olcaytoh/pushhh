import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Home,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Shuffle,
  BookOpen,
  X,
  Trophy,
  Heart,
} from 'lucide-react';
import { ActivityBackground } from '../ActivityBackground';
import { StudentAvatarDock } from '../StudentAvatarDock';
import { useAppLanguage } from '../../utils/appLanguage';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type ActivityMode = 'karisik' | 'degerler' | 'bosluk' | 'eslestirme' | 'ayirt' | 'durum';
type RoundType = 'degerler' | 'bosluk' | 'eslestirme' | 'ayirt' | 'durum';
type BehaviorPolarity = 'olumlu' | 'olumsuz';

interface ValueCardItem {
  id: string;
  title: string;
  titleEn: string;
  image: string;
  desc: string;
  descEn: string;
  accent: string;
  dashedBorder: string;
  softBg: string;
}

interface FillItem {
  id: string;
  before: string;
  after: string;
  answer: string;
  icon: string;
  distractors: string[];
}

interface MatchPair {
  id: string;
  leftIcon: string;
  leftLabel: string;
  rightLabel: string;
}

interface SortItem {
  id: string;
  icon: string;
  label: string;
  kind: BehaviorPolarity;
}

interface ScenarioItem {
  id: string;
  icon: string;
  category: string;
  story?: string;
  question: string;
  options: { text: string; correct: boolean }[];
}

interface ActiveDrag {
  pointerId: number;
  value: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

// Ekran görüntüsündeki 6 kes-yapıştır aile değeri kartı (gerçek görsellerle!)
const VALUE_CARDS: ValueCardItem[] = [
  {
    id: 'v_sevgi',
    title: 'Sevgi',
    titleEn: 'Love',
    image: '/assets/aistudio/aile_sevgi.png',
    desc: 'Aile bireylerinin birbirine değer vermesidir.',
    descEn: 'Family members caring deeply for one another.',
    accent: 'from-[#FB7185] to-[#E11D48] border-[#FECDD3]',
    dashedBorder: '#F43F5E',
    softBg: '#FFF1F2',
  },
  {
    id: 'v_saygi',
    title: 'Saygı',
    titleEn: 'Respect',
    image: '/assets/aistudio/aile_saygi.png',
    desc: 'Birbirimizin düşüncelerine ve kişisel alanlarına özen göstermektir.',
    descEn: 'Valuing each other’s thoughts and personal space.',
    accent: 'from-[#38BDF8] to-[#0284C7] border-[#BAE6FD]',
    dashedBorder: '#0EA5E9',
    softBg: '#F0F9FF',
  },
  {
    id: 'v_guven',
    title: 'Güven',
    titleEn: 'Trust',
    image: '/assets/aistudio/aile_guven.png',
    desc: 'Ailemizin yanında kendimizi güvende hissetmektir.',
    descEn: 'Feeling safe and protected beside our family.',
    accent: 'from-[#FBBF24] to-[#D97706] border-[#FDE68A]',
    dashedBorder: '#F59E0B',
    softBg: '#FFFBEB',
  },
  {
    id: 'v_yardimlasma',
    title: 'Yardımlaşma',
    titleEn: 'Helping',
    image: '/assets/aistudio/aile_yardimlasma.png',
    desc: 'İhtiyaç duyduğumuzda birbirimize destek olmaktır.',
    descEn: 'Supporting one another whenever help is needed.',
    accent: 'from-[#A78BFA] to-[#7C3AED] border-[#DDD6FE]',
    dashedBorder: '#8B5CF6',
    softBg: '#F5F3FF',
  },
  {
    id: 'v_dayanisma',
    title: 'Dayanışma',
    titleEn: 'Solidarity',
    image: '/assets/aistudio/aile_dayanisma.png',
    desc: 'Zor zamanlarda birlik ve beraberlik içinde hareket etmektir.',
    descEn: 'Standing united together during difficult times.',
    accent: 'from-[#34D399] to-[#059669] border-[#A7F3D0]',
    dashedBorder: '#10B981',
    softBg: '#ECFDF5',
  },
  {
    id: 'v_iletisim',
    title: 'İletişim',
    titleEn: 'Communication',
    image: '/assets/aistudio/aile_iletisim.png',
    desc: 'Birbirimizi dinlemek, duygu ve düşüncelerimizi açıkça paylaşmaktır.',
    descEn: 'Listening carefully and sharing feelings openly.',
    accent: 'from-[#22D3EE] to-[#0891B2] border-[#A5F3FC]',
    dashedBorder: '#06B6D4',
    softBg: '#ECFEFF',
  },
];

// Boşluk doldurma havuzu (1. görsel + yeni 6 değer görseli + 6 sayfalık PDF)
const FILL_POOL_TR: FillItem[] = [
  { id: 'f1', before: 'Hayata ilişkin ilk bilgi ve becerilerimizi', after: 'öğreniriz.', answer: 'ailemizden', icon: '👨‍👩‍👧‍👦', distractors: ['televizyondan', 'sokaktan'] },
  { id: 'f2', before: 'Ailemizde birbirimize gösterdiğimiz ilgi ve sevgi bizlere', after: 'verir.', answer: 'güç', icon: '💪', distractors: ['korku', 'öfke'] },
  { id: 'f3', before: 'Ailemizin yanında kendimizi', after: 'hissederiz.', answer: 'güvende', icon: '🛡️', distractors: ['yalnız', 'tedirgin'] },
  { id: 'f4', before: '', after: 'günlerde ailece bir araya geliriz.', answer: 'Özel', icon: '🎂', distractors: ['Kızgın', 'Sıradan'] },
  { id: 'f5', before: 'Birbirimizin düşüncelerine ve kişisel alanlarına', after: 'gösteririz.', answer: 'saygı', icon: '🚪', distractors: ['öfke', 'ihmal'] },
  { id: 'f6', before: 'İhtiyaç duyduğumuzda birbirimize destek olmak', after: 'demektir.', answer: 'yardımlaşma', icon: '🧹', distractors: ['tartışma', 'küslük'] },
  { id: 'f7', before: 'Zor zamanlarda birlik ve beraberlik içinde hareket etmeye', after: 'denir.', answer: 'dayanışma', icon: '🌱', distractors: ['bencillik', 'ayrılık'] },
  { id: 'f8', before: 'Bayramlarda aile', after: 'ziyaret ederiz.', answer: 'büyüklerimizi', icon: '👴', distractors: ['yabancıları', 'dükkanları'] },
  { id: 'f9', before: 'Birbirimizi dinlemek ve duygularımızı açıkça paylaşmak', after: 'kurmaktır.', answer: 'iletişim', icon: '💬', distractors: ['gürültü', 'mesafe'] },
  { id: 'f10', before: 'Aile birliğinin korunmasında sevgi ve', after: 'çok önemlidir.', answer: 'saygı', icon: '❤️', distractors: ['inat', 'korku'] },
  { id: 'f11', before: 'Bir işi öğrenirken yeniden denemek', after: 'göstermektir.', answer: 'sabır', icon: '⏳', distractors: ['acele', 'öfke'] },
  { id: 'f12', before: 'Yaşımıza uygun görevimizi zamanında yapmak', after: 'sahibi olmaktır.', answer: 'sorumluluk', icon: '📋', distractors: ['korku', 'bahane'] },
  { id: 'f13', before: 'Aile bireyleri birbirine', after: 'olduğunda işler kolaylaşır.', answer: 'destek', icon: '🫶', distractors: ['engel', 'küs'] },
  { id: 'f14', before: 'Güvendiğimiz bir aile bireyinden destek aldığımızda kendimizi', after: 'hissederiz.', answer: 'değerli', icon: '⭐', distractors: ['değersiz', 'unutulmuş'] },
  { id: 'f15', before: 'Bir aile bireyi konuşurken onu dikkatle', after: 'gerekir.', answer: 'dinlemek', icon: '👂', distractors: ['susturmak', 'bölmemek'] },
];

const FILL_POOL_EN: FillItem[] = [
  { id: 'f1', before: 'We learn our first life skills from our', after: '.', answer: 'family', icon: '👨‍👩‍👧‍👦', distractors: ['strangers', 'traffic'] },
  { id: 'f2', before: 'Love and care in our family give us', after: '.', answer: 'strength', icon: '💪', distractors: ['fear', 'anger'] },
  { id: 'f3', before: 'Beside our family we feel', after: '.', answer: 'safe', icon: '🛡️', distractors: ['lonely', 'worried'] },
  { id: 'f4', before: 'We gather together on', after: 'days.', answer: 'special', icon: '🎂', distractors: ['angry', 'cloudy'] },
  { id: 'f5', before: 'We show', after: 'for each other’s personal space.', answer: 'respect', icon: '🚪', distractors: ['anger', 'neglect'] },
  { id: 'f6', before: 'Supporting one another when needed is called', after: '.', answer: 'helping', icon: '🧹', distractors: ['ignoring', 'arguing'] },
  { id: 'f7', before: 'Acting united in hard times is called', after: '.', answer: 'solidarity', icon: '🌱', distractors: ['distance', 'conflict'] },
  { id: 'f8', before: 'We visit our', after: 'during holidays.', answer: 'elders', icon: '👴', distractors: ['stores', 'strangers'] },
  { id: 'f9', before: 'Listening and sharing feelings openly builds', after: '.', answer: 'communication', icon: '💬', distractors: ['silence', 'anger'] },
  { id: 'f10', before: 'Doing age-appropriate chores on time shows', after: '.', answer: 'responsibility', icon: '📋', distractors: ['excuse', 'rush'] },
];

// Eşleştirme havuzu (PDF Sayfa 2 Değerler↔Davranışlar + Sayfa 4 Durum↔Cümle + 1. Görsel)
const MATCH_POOL_TR: MatchPair[] = [
  { id: 'm1', leftIcon: '👂', leftLabel: 'Saygı', rightLabel: 'Konuşan kişiyi dikkatle dinlemek' },
  { id: 'm2', leftIcon: '🤝', leftLabel: 'Yardımlaşma', rightLabel: 'Ortak bir işi birlikte tamamlamak' },
  { id: 'm3', leftIcon: '⏳', leftLabel: 'Sabır', rightLabel: 'Bir işi öğrenirken yeniden denemek' },
  { id: 'm4', leftIcon: '📋', leftLabel: 'Sorumluluk', rightLabel: 'Yaşımıza uygun görevi zamanında yapmak' },
  { id: 'm5', leftIcon: '📚', leftLabel: 'Okul çalışmasında zorlanınca', rightLabel: '“Birlikte inceleyebilir miyiz?”' },
  { id: 'm6', leftIcon: '😔', leftLabel: 'Kendini üzgün hissedince', rightLabel: '“Kendimi üzgün hissediyorum, dinler misin?”' },
  { id: 'm7', leftIcon: '🤔', leftLabel: 'Karar verirken kararsız kalınca', rightLabel: '“Seçenekleri birlikte değerlendirebilir miyiz?”' },
  { id: 'm8', leftIcon: '🎂', leftLabel: 'Özel günler ve kutlamalar', rightLabel: 'Ailece bir araya geliriz' },
  { id: 'm9', leftIcon: '👴', leftLabel: 'Bayram ziyaretleri', rightLabel: 'Büyüklerimizi ziyaret ederiz' },
  { id: 'm10', leftIcon: '🛡️', leftLabel: 'Güçlü aile bağları', rightLabel: 'Kendimizi güvende hissederiz' },
  { id: 'm11', leftIcon: '❤️', leftLabel: 'Sevgi', rightLabel: 'Aile bireylerinin birbirine değer vermesi' },
  { id: 'm12', leftIcon: '💬', leftLabel: 'İletişim', rightLabel: 'Duygu ve düşünceleri açıkça paylaşmak' },
];

const MATCH_POOL_EN: MatchPair[] = [
  { id: 'm1', leftIcon: '👂', leftLabel: 'Respect', rightLabel: 'Listening carefully to others' },
  { id: 'm2', leftIcon: '🤝', leftLabel: 'Helping', rightLabel: 'Completing a shared task together' },
  { id: 'm3', leftIcon: '⏳', leftLabel: 'Patience', rightLabel: 'Trying again while learning' },
  { id: 'm4', leftIcon: '📋', leftLabel: 'Responsibility', rightLabel: 'Doing chores on time' },
  { id: 'm5', leftIcon: '📚', leftLabel: 'Struggling with homework', rightLabel: '“Can we review it together?”' },
  { id: 'm6', leftIcon: '😔', leftLabel: 'Feeling sad', rightLabel: '“I feel sad, can you listen?”' },
  { id: 'm7', leftIcon: '🤔', leftLabel: 'Undecided about a choice', rightLabel: '“Can we weigh the options together?”' },
  { id: 'm8', leftIcon: '🎂', leftLabel: 'Special days', rightLabel: 'Gathering together as a family' },
];

// PDF Sayfa 2, 3, 4, 5'ten "Olumlu mu, Olumsuz mu?" gruplama havuzu
const SORT_POOL_TR: SortItem[] = [
  { id: 'p1', icon: '🙏', label: 'Teşekkür etmek', kind: 'olumlu' },
  { id: 'p2', icon: '⏳', label: 'Söz sırasını beklemek', kind: 'olumlu' },
  { id: 'p3', icon: '🤞', label: 'Verilen sözü tutmak', kind: 'olumlu' },
  { id: 'p4', icon: '🙋', label: 'Gerektiğinde yardım istemek', kind: 'olumlu' },
  { id: 'p5', icon: '👀', label: 'Konuşan kişiye yönelip dinlemek', kind: 'olumlu' },
  { id: 'p6', icon: '❓', label: 'Anlamadığımda nazikçe sormak', kind: 'olumlu' },
  { id: 'p7', icon: '🤝', label: 'Ortak işi birlikte düzenlemek', kind: 'olumlu' },
  { id: 'p8', icon: '💬', label: '“Birlikte düşünebilir miyiz?” demek', kind: 'olumlu' },
  { id: 'p9', icon: '✨', label: 'Güvende ve değerli hissettirmek', kind: 'olumlu' },
  { id: 'n1', icon: '👜', label: 'Başkalarının eşyasını izinsiz almak', kind: 'olumsuz' },
  { id: 'n2', icon: '😝', label: 'Hata yapan kişiyle alay etmek', kind: 'olumsuz' },
  { id: 'n3', icon: '📱', label: 'Konuşurken başka bir işle ilgilenmek', kind: 'olumsuz' },
  { id: 'n4', icon: '🙈', label: 'Yardım gerekse de kimseye söylememek', kind: 'olumsuz' },
  { id: 'n5', icon: '😤', label: '“Yalnız benim düşüncem doğrudur” demek', kind: 'olumsuz' },
  { id: 'n6', icon: '🛋️', label: 'Bütün işi yalnız bir kişiye bırakmak', kind: 'olumsuz' },
  { id: 'n7', icon: '🚶', label: 'Üzgün aile bireyinin yanından uzaklaşmak', kind: 'olumsuz' },
  { id: 'n8', icon: '🚫', label: '“Anlattıklarınla ilgilenmiyorum” demek', kind: 'olumsuz' },
];

const SORT_POOL_EN: SortItem[] = [
  { id: 'p1', icon: '🙏', label: 'Saying thank you', kind: 'olumlu' },
  { id: 'p2', icon: '⏳', label: 'Waiting for my turn to speak', kind: 'olumlu' },
  { id: 'p3', icon: '🤞', label: 'Keeping promises', kind: 'olumlu' },
  { id: 'p4', icon: '🙋', label: 'Asking politely for help', kind: 'olumlu' },
  { id: 'p5', icon: '👀', label: 'Facing the speaker attentively', kind: 'olumlu' },
  { id: 'p6', icon: '❓', label: 'Asking kindly when unsure', kind: 'olumlu' },
  { id: 'n1', icon: '👜', label: 'Taking others’ items without asking', kind: 'olumsuz' },
  { id: 'n2', icon: '😝', label: 'Teasing someone who makes a mistake', kind: 'olumsuz' },
  { id: 'n3', icon: '📱', label: 'Looking at a phone while talking', kind: 'olumsuz' },
  { id: 'n4', icon: '🙈', label: 'Refusing to ask anyone for help', kind: 'olumsuz' },
  { id: 'n5', icon: '😤', label: 'Saying “Only I am right”', kind: 'olumsuz' },
  { id: 'n6', icon: '🛋️', label: 'Leaving all chores to one person', kind: 'olumsuz' },
];

// PDF Sayfa 1, 3, 5 ve Sayfa 6 ("Birlikte Başarmak" - Arda metni) durum soruları
const SCENARIO_POOL_TR: ScenarioItem[] = [
  {
    id: 'sc1',
    icon: '😢',
    category: 'Ailemin Önemi',
    question: 'Bir aile bireyi üzgün olduğunda nasıl davranmak daha uygundur?',
    options: [
      { text: 'Onu dikkatle dinlemek', correct: true },
      { text: 'Onunla alay etmek', correct: false },
      { text: 'Yanından hemen uzaklaşmak', correct: false },
    ],
  },
  {
    id: 'sc2',
    icon: '🍽️',
    category: 'Yardımlaşma',
    question: 'Evde ortak bir iş yapılırken nasıl davranabiliriz?',
    options: [
      { text: 'Yapabileceğimiz bir görev alabiliriz.', correct: true },
      { text: 'Her işi başkasına bırakabiliriz.', correct: false },
      { text: 'Yapılan işi bozabiliriz.', correct: false },
    ],
  },
  {
    id: 'sc3',
    icon: '👴',
    category: 'Güven ve Sevgi',
    question: 'Aile bireyleri birbirine destek olduğunda ne olur?',
    options: [
      { text: 'Evde güven ve sevgi artar.', correct: true },
      { text: 'Kimse konuşmak istemez.', correct: false },
      { text: 'Herkes yalnız kalır.', correct: false },
    ],
  },
  {
    id: 'sc4',
    icon: '👂',
    category: 'Birbirimizi Dinliyoruz',
    question: 'Bir aile bireyi farklı bir düşünce söylüyor. Ne demeliyiz?',
    options: [
      { text: '“Fikrini dinlemek istiyorum.”', correct: true },
      { text: '“Yalnız benim düşüncem doğrudur.”', correct: false },
    ],
  },
  {
    id: 'sc5',
    icon: '📚',
    category: 'Ailemle Yardımlaşıyorum',
    question: 'Ortak kullanılan kitaplar dağınık kaldı. Ne yapmalıyız?',
    options: [
      { text: 'Kitapları birlikte düzenleriz.', correct: true },
      { text: 'Bütün işi yalnız bir kişiye bırakırız.', correct: false },
    ],
  },
  {
    id: 'sc6',
    icon: '🔍',
    category: 'Ailemle Yardımlaşıyorum',
    question: 'Bir aile bireyi eşyasını arıyor. Nasıl destek oluruz?',
    options: [
      { text: 'Nerede olabileceğini birlikte düşünürüz.', correct: true },
      { text: 'Bulamayınca onunla alay ederiz.', correct: false },
    ],
  },
  {
    id: 'sc7',
    icon: '🎨',
    category: 'Birlikte Başarmak (Arda)',
    story: 'Arda okul sunumunda resimleri sıralarken zorlandı. Bir aile bireyi onu dikkatle dinledi ve plan kurmasına yardım etti. Arda görevini tamamladı.',
    question: 'Arda hangi konuda zorlandı?',
    options: [
      { text: 'Resimleri sıralarken', correct: true },
      { text: 'Çalışmak istemediği için', correct: false },
    ],
  },
  {
    id: 'sc8',
    icon: '📝',
    category: 'Birlikte Başarmak (Arda)',
    story: 'Arda zorlandığında ailesi işi onun yerine yapmak yerine bir plan kurmasına yardım etti. Başka bir aile bireyi de çalışma alanını düzenledi.',
    question: 'Aile bireyi Arda’ya nasıl yardım etti?',
    options: [
      { text: 'Bir plan kurmasına yardımcı oldu.', correct: true },
      { text: 'Bütün işi onun yerine yaptı.', correct: false },
    ],
  },
  {
    id: 'sc9',
    icon: '🌟',
    category: 'Birlikte Başarmak (Arda)',
    story: 'Yardım alan Arda kendi görevini tamamladı. Ailede birbirini dinlemenin ve destek olmanın işleri kolaylaştırdığını düşündü.',
    question: 'Arda yardım aldıktan sonra nasıl hissetti?',
    options: [
      { text: 'Kendine daha çok güvendi.', correct: true },
      { text: 'Çalışmayı bırakmak istedi.', correct: false },
    ],
  },
];

const SCENARIO_POOL_EN: ScenarioItem[] = [
  {
    id: 'sc1',
    icon: '😢',
    category: 'Importance of Family',
    question: 'How should we act when a family member feels sad?',
    options: [
      { text: 'Listen to them carefully', correct: true },
      { text: 'Tease them', correct: false },
      { text: 'Walk away immediately', correct: false },
    ],
  },
  {
    id: 'sc2',
    icon: '🍽️',
    category: 'Helping',
    question: 'What can we do during shared chores at home?',
    options: [
      { text: 'Take a task we can do', correct: true },
      { text: 'Leave all work to someone else', correct: false },
    ],
  },
  {
    id: 'sc3',
    icon: '📚',
    category: 'Helping Each Other',
    question: 'Shared books are left messy. What should we do?',
    options: [
      { text: 'Organize the books together', correct: true },
      { text: 'Leave them for one person', correct: false },
    ],
  },
  {
    id: 'sc4',
    icon: '🌟',
    category: 'Succeeding Together',
    story: 'Arda struggled to order pictures for his school presentation. His family listened carefully and helped him make a plan instead of doing it for him.',
    question: 'How did Arda feel after getting support?',
    options: [
      { text: 'More confident in himself', correct: true },
      { text: 'Wanted to give up', correct: false },
    ],
  },
];

const TOTAL_ROUNDS = 6;

const CHIP_COLORS = [
  'from-[#FB7185] to-[#E11D48] border-[#FECDD3]',
  'from-[#38BDF8] to-[#0284C7] border-[#BAE6FD]',
  'from-[#FBBF24] to-[#D97706] border-[#FDE68A]',
  'from-[#A78BFA] to-[#7C3AED] border-[#DDD6FE]',
  'from-[#34D399] to-[#059669] border-[#A7F3D0]',
  'from-[#22D3EE] to-[#0891B2] border-[#A5F3FC]',
];

const SLOT_PALETTE = [
  { border: '#F43F5E', bg: '#FFF1F2', activeBg: '#FFE4E6' },
  { border: '#0EA5E9', bg: '#F0F9FF', activeBg: '#E0F2FE' },
  { border: '#F59E0B', bg: '#FFFBEB', activeBg: '#FEF3C7' },
  { border: '#8B5CF6', bg: '#F5F3FF', activeBg: '#EDE9FE' },
  { border: '#10B981', bg: '#ECFDF5', activeBg: '#D1FAE5' },
  { border: '#06B6D4', bg: '#ECFEFF', activeBg: '#CFFAFE' },
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface RoundData {
  type: RoundType;
  valueCards: ValueCardItem[];
  valueBank: string[];
  fillItems: FillItem[];
  fillBank: string[];
  matchPairs: MatchPair[];
  matchBank: string[];
  sortItems: SortItem[];
  scenarios: ScenarioItem[];
}

function generateSessionRounds(mode: ActivityMode, isEn: boolean): RoundData[] {
  const valuePool = shuffleArray(VALUE_CARDS);
  const fillPool = shuffleArray(isEn ? FILL_POOL_EN : FILL_POOL_TR);
  const matchPool = shuffleArray(isEn ? MATCH_POOL_EN : MATCH_POOL_TR);
  const sortSrc = isEn ? SORT_POOL_EN : SORT_POOL_TR;
  const posPool = shuffleArray(sortSrc.filter((s) => s.kind === 'olumlu'));
  const negPool = shuffleArray(sortSrc.filter((s) => s.kind === 'olumsuz'));
  const scenPool = shuffleArray(isEn ? SCENARIO_POOL_EN : SCENARIO_POOL_TR);

  const mixOrder: RoundType[] = ['degerler', 'bosluk', 'eslestirme', 'ayirt', 'durum', 'degerler'];
  const rounds: RoundData[] = [];
  let fC = 0;
  let mC = 0;
  let sC = 0;
  let scC = 0;

  for (let r = 0; r < TOTAL_ROUNDS; r++) {
    const type: RoundType = mode === 'karisik' ? mixOrder[r % mixOrder.length] : mode;

    if (type === 'degerler') {
      const picked = shuffleArray(valuePool).slice(0, 6);
      rounds.push({
        type: 'degerler',
        valueCards: picked,
        valueBank: shuffleArray(picked.map((v) => (isEn ? v.titleEn : v.title))),
        fillItems: [],
        fillBank: [],
        matchPairs: [],
        matchBank: [],
        sortItems: [],
        scenarios: [],
      });
    } else if (type === 'bosluk') {
      const picked: FillItem[] = [];
      const usedAnswers = new Set<string>();
      let guard = 0;
      while (picked.length < 4 && guard < 60) {
        guard++;
        const cand = fillPool[fC % fillPool.length];
        fC++;
        if (!usedAnswers.has(cand.answer.toLowerCase())) {
          usedAnswers.add(cand.answer.toLowerCase());
          picked.push(cand);
        }
      }
      const distPool = shuffleArray(
        picked.flatMap((p) => p.distractors).filter((d) => !usedAnswers.has(d.toLowerCase()))
      );
      const uniqueDists: string[] = [];
      for (const d of distPool) {
        if (uniqueDists.length >= 2) break;
        if (!uniqueDists.some((u) => u.toLowerCase() === d.toLowerCase())) uniqueDists.push(d);
      }
      rounds.push({
        type: 'bosluk',
        valueCards: [],
        valueBank: [],
        fillItems: picked,
        fillBank: shuffleArray([...picked.map((p) => p.answer), ...uniqueDists]),
        matchPairs: [],
        matchBank: [],
        sortItems: [],
        scenarios: [],
      });
    } else if (type === 'eslestirme') {
      const picked: MatchPair[] = [];
      for (let i = 0; i < 4; i++) {
        picked.push(matchPool[mC % matchPool.length]);
        mC++;
      }
      rounds.push({
        type: 'eslestirme',
        valueCards: [],
        valueBank: [],
        fillItems: [],
        fillBank: [],
        matchPairs: picked,
        matchBank: shuffleArray(picked.map((p) => p.rightLabel)),
        sortItems: [],
        scenarios: [],
      });
    } else if (type === 'ayirt') {
      const picked: SortItem[] = [];
      for (let i = 0; i < 3; i++) {
        picked.push(posPool[(sC + i) % posPool.length]);
        picked.push(negPool[(sC + i) % negPool.length]);
      }
      sC += 3;
      rounds.push({
        type: 'ayirt',
        valueCards: [],
        valueBank: [],
        fillItems: [],
        fillBank: [],
        matchPairs: [],
        matchBank: [],
        sortItems: shuffleArray(picked),
        scenarios: [],
      });
    } else {
      const picked: ScenarioItem[] = [];
      for (let i = 0; i < 2; i++) {
        const sc = scenPool[(scC + i) % scenPool.length];
        picked.push({ ...sc, options: shuffleArray(sc.options) });
      }
      scC += 2;
      rounds.push({
        type: 'durum',
        valueCards: [],
        valueBank: [],
        fillItems: [],
        fillBank: [],
        matchPairs: [],
        matchBank: [],
        sortItems: [],
        scenarios: picked,
      });
    }
  }
  return rounds;
}

export const AileninOnemiGame: React.FC<NewActivityCommonProps> = ({
  grade = 2,
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students = [],
  selectedStudentIds = [null, null, null],
  onSelectStudentForPlayer,
  onOpenRoster,
  onAnswerRecorded,
  onGameCompleted,
}) => {
  const { effectiveLang } = useAppLanguage();
  const isEn = effectiveLang === 'en';

  const [mode, setMode] = useState<ActivityMode>('karisik');
  const [sessionId, setSessionId] = useState(1);
  const [roundIdx, setRoundIdx] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [sortedItems, setSortedItems] = useState<Record<string, BehaviorPolarity>>({});
  const [scenarioAnswered, setScenarioAnswered] = useState<Record<string, string>>({});
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [shakingSlot, setShakingSlot] = useState<string | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [showNotes, setShowNotes] = useState(false);
  const [finished, setFinished] = useState(false);

  const slotRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const activeDragRef = useRef<ActiveDrag | null>(null);
  activeDragRef.current = activeDrag;
  const placedRef = useRef(placed);
  placedRef.current = placed;
  const sortedRef = useRef(sortedItems);
  sortedRef.current = sortedItems;
  const selectedSlotRef = useRef(selectedSlotId);
  selectedSlotRef.current = selectedSlotId;

  const rounds = useMemo(() => generateSessionRounds(mode, isEn), [mode, sessionId, isEn]);
  const currentRound = rounds[roundIdx] || rounds[0];
  const isSortRound = currentRound.type === 'ayirt';

  const roundTotalCount =
    currentRound.type === 'degerler'
      ? currentRound.valueCards.length
      : currentRound.type === 'bosluk'
        ? currentRound.fillItems.length
        : currentRound.type === 'eslestirme'
          ? currentRound.matchPairs.length
          : currentRound.type === 'ayirt'
            ? currentRound.sortItems.length
            : currentRound.scenarios.length;

  const isRoundComplete =
    currentRound.type === 'ayirt'
      ? Object.keys(sortedItems).length >= roundTotalCount
      : currentRound.type === 'durum'
        ? Object.keys(scenarioAnswered).length >= roundTotalCount
        : Object.keys(placed).length >= roundTotalCount;

  const usedValues = useMemo(() => new Set(Object.values(placed)), [placed]);

  const playSfx = useCallback(
    (path: string) => {
      try {
        playMp3?.(path);
      } catch {
        // sessiz devam et
      }
    },
    [playMp3]
  );

  const resetRoundState = useCallback(() => {
    setPlaced({});
    setSortedItems({});
    setScenarioAnswered({});
    setSelectedChip(null);
    setSelectedSlotId(null);
    setShakingSlot(null);
    setHoveredSlot(null);
    setActiveDrag(null);
    setFeedback(null);
  }, []);

  const handleRestart = useCallback(
    (nextMode?: ActivityMode) => {
      playSfx('/op.mp3');
      if (nextMode) setMode(nextMode);
      setSessionId((s) => s + 1);
      setRoundIdx(0);
      setScore(0);
      setCorrectCount(0);
      setMistakeCount(0);
      setFinished(false);
      resetRoundState();
    },
    [playSfx, resetRoundState]
  );

  const handleNextRound = useCallback(() => {
    playSfx('/op.mp3');
    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      setFinished(true);
      onGameCompleted?.(0, 1);
      confetti({ particleCount: 100, spread: 85, origin: { y: 0.5 } });
    } else {
      setRoundIdx((r) => r + 1);
      resetRoundState();
    }
  }, [roundIdx, playSfx, onGameCompleted, resetRoundState]);

  const attemptSortDrop = useCallback(
    (basket: BehaviorPolarity, itemId: string) => {
      if (sortedRef.current[itemId]) return;
      const item = currentRound.sortItems.find((s) => s.id === itemId);
      if (!item) return;

      if (item.kind === basket) {
        const nextSorted = { ...sortedRef.current, [itemId]: basket };
        setSortedItems(nextSorted);
        setSelectedChip(null);
        setSelectedSlotId(null);
        setScore((s) => s + 10);
        setCorrectCount((c) => c + 1);
        onAnswerRecorded?.(true, 0);

        if (Object.keys(nextSorted).length >= currentRound.sortItems.length) {
          playSfx('/para.mp3');
          confetti({ particleCount: 65, spread: 70, origin: { y: 0.56 } });
          setFeedback({
            text: isEn ? 'All sorted accurately!' : 'Harika! Hepsini doğru ayırdın!',
            tone: 'ok',
          });
        } else {
          playSfx('/coin.mp3');
          setFeedback({
            text: isEn
              ? basket === 'olumlu' ? 'Positive behavior!' : 'Negative behavior!'
              : basket === 'olumlu' ? 'Doğru! Olumlu davranış!' : 'Doğru! Olumsuz davranış!',
            tone: 'ok',
          });
        }
      } else {
        playSfx('/hata.mp3');
        setMistakeCount((m) => m + 1);
        onAnswerRecorded?.(false, 0);
        setShakingSlot(basket);
        setFeedback({
          text: isEn ? 'Try the other box!' : 'Diğer kutuyu dene!',
          tone: 'err',
        });
        window.setTimeout(() => setShakingSlot(null), 460);
      }
    },
    [currentRound, isEn, playSfx, onAnswerRecorded]
  );

  const attemptPlace = useCallback(
    (slotId: string, value: string) => {
      if (isSortRound) {
        if (slotId === 'olumlu' || slotId === 'olumsuz') attemptSortDrop(slotId, value);
        return;
      }
      if (placedRef.current[slotId]) return;

      const expected =
        currentRound.type === 'degerler'
          ? (() => {
              const vc = currentRound.valueCards.find((v) => v.id === slotId);
              return vc ? (isEn ? vc.titleEn : vc.title) : undefined;
            })()
          : currentRound.type === 'bosluk'
            ? currentRound.fillItems.find((i) => i.id === slotId)?.answer
            : currentRound.matchPairs.find((p) => p.id === slotId)?.rightLabel;

      if (!expected) return;

      if (value === expected) {
        const nextPlaced = { ...placedRef.current, [slotId]: value };
        setPlaced(nextPlaced);
        setSelectedChip(null);
        setSelectedSlotId(null);
        setScore((s) => s + 10);
        setCorrectCount((c) => c + 1);
        onAnswerRecorded?.(true, 0);

        if (Object.keys(nextPlaced).length >= roundTotalCount) {
          playSfx('/para.mp3');
          confetti({ particleCount: 65, spread: 70, origin: { y: 0.56 } });
          setFeedback({
            text: isEn ? 'Awesome! Round complete!' : 'Harika! Tümünü doğru tamamladın!',
            tone: 'ok',
          });
        } else {
          playSfx('/coin.mp3');
          setFeedback({
            text: isEn ? 'Correct match!' : 'Doğru! Tebrikler!',
            tone: 'ok',
          });
        }
      } else {
        playSfx('/hata.mp3');
        setMistakeCount((m) => m + 1);
        onAnswerRecorded?.(false, 0);
        setShakingSlot(slotId);
        setFeedback({
          text: isEn ? 'Try another box!' : 'Tekrar dene!',
          tone: 'err',
        });
        window.setTimeout(() => setShakingSlot(null), 460);
      }
    },
    [isSortRound, currentRound, isEn, roundTotalCount, playSfx, onAnswerRecorded, attemptSortDrop]
  );

  const handleScenarioPick = useCallback(
    (scenarioId: string, text: string, correct: boolean) => {
      if (scenarioAnswered[scenarioId]) return;
      if (correct) {
        const nextAns = { ...scenarioAnswered, [scenarioId]: text };
        setScenarioAnswered(nextAns);
        setScore((s) => s + 15);
        setCorrectCount((c) => c + 1);
        onAnswerRecorded?.(true, 0);
        if (Object.keys(nextAns).length >= currentRound.scenarios.length) {
          playSfx('/para.mp3');
          confetti({ particleCount: 65, spread: 70, origin: { y: 0.56 } });
          setFeedback({ text: isEn ? 'Great thinking!' : 'Harika! Hepsini doğru yanıtladın!', tone: 'ok' });
        } else {
          playSfx('/coin.mp3');
          setFeedback({ text: isEn ? 'Correct!' : 'Doğru seçim!', tone: 'ok' });
        }
      } else {
        playSfx('/hata.mp3');
        setMistakeCount((m) => m + 1);
        onAnswerRecorded?.(false, 0);
        setShakingSlot(scenarioId);
        setFeedback({ text: isEn ? 'Think again!' : 'Tekrar düşün!', tone: 'err' });
        window.setTimeout(() => setShakingSlot(null), 460);
      }
    },
    [scenarioAnswered, currentRound.scenarios.length, isEn, playSfx, onAnswerRecorded]
  );

  const findHitSlot = useCallback(
    (clientX: number, clientY: number): string | null => {
      const PAD = 16;
      let best: { id: string; dist: number } | null = null;
      for (const [id, el] of Object.entries(slotRefs.current)) {
        if (!el) continue;
        if (!isSortRound && placedRef.current[id]) continue;
        const r = el.getBoundingClientRect();
        if (
          clientX >= r.left - PAD &&
          clientX <= r.right + PAD &&
          clientY >= r.top - PAD &&
          clientY <= r.bottom + PAD
        ) {
          const d = Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2));
          if (!best || d < best.dist) best = { id, dist: d };
        }
      }
      return best ? best.id : null;
    },
    [isSortRound]
  );

  const handleChipPointerDown = useCallback(
    (value: string, e: React.PointerEvent) => {
      if (isRoundComplete || finished) return;
      if (!isSortRound && usedValues.has(value)) return;
      if (isSortRound && sortedRef.current[value]) return;
      e.preventDefault();
      playSfx('/op.mp3');
      setActiveDrag({
        pointerId: e.pointerId,
        value,
        x: e.clientX,
        y: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
      });
    },
    [isRoundComplete, finished, isSortRound, usedValues, playSfx]
  );

  useEffect(() => {
    if (!activeDrag) return;
    const onMove = (e: PointerEvent) => {
      const drag = activeDragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;
      const moved = drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) >= 8;
      setActiveDrag((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY, moved } : null));
      if (moved) setHoveredSlot(findHitSlot(e.clientX, e.clientY));
    };
    const finish = (e: PointerEvent, cancelled: boolean) => {
      const drag = activeDragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      const isTap = !cancelled && !drag.moved && dist < 8;
      if (isTap) {
        if (selectedSlotRef.current && (isSortRound || !placedRef.current[selectedSlotRef.current])) {
          attemptPlace(selectedSlotRef.current, drag.value);
        } else {
          setSelectedChip((prev) => (prev === drag.value ? null : drag.value));
        }
      } else if (!cancelled) {
        const hit = findHitSlot(e.clientX, e.clientY);
        if (hit) attemptPlace(hit, drag.value);
      }
      setHoveredSlot(null);
      setActiveDrag(null);
    };
    const onUp = (e: PointerEvent) => finish(e, false);
    const onCancel = (e: PointerEvent) => finish(e, true);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [activeDrag, findHitSlot, attemptPlace, isSortRound]);

  const handleSlotClick = useCallback(
    (slotId: string) => {
      if (isRoundComplete || finished) return;
      if (!isSortRound && placedRef.current[slotId]) return;
      if (selectedChip) {
        attemptPlace(slotId, selectedChip);
        return;
      }
      playSfx('/op.mp3');
      setSelectedSlotId((prev) => (prev === slotId ? null : slotId));
    },
    [isRoundComplete, finished, isSortRound, selectedChip, attemptPlace, playSfx]
  );

  const bankWords =
    currentRound.type === 'degerler'
      ? currentRound.valueBank
      : currentRound.type === 'bosluk'
        ? currentRound.fillBank
        : currentRound.matchBank;

  const dragPreviewLabel = useMemo(() => {
    if (!activeDrag) return '';
    if (!isSortRound) return activeDrag.value;
    const found = currentRound.sortItems.find((s) => s.id === activeDrag.value);
    return found ? `${found.icon} ${found.label}` : '';
  }, [activeDrag, isSortRound, currentRound]);

  return (
    <div
      style={{ top: 'var(--app-header-height, 68px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] md:top-[68px] z-30 flex flex-col overflow-hidden select-none"
    >
      <ActivityBackground theme="defter" />

      {/* Üst Kontrol Çubuğu */}
      <header className="relative z-20 shrink-0 px-2 sm:px-3 pt-1.5 pb-1">
        <div className="w-full max-w-[1800px] mx-auto bg-white/95 backdrop-blur-md border-2 border-rose-200 rounded-2xl px-2.5 sm:px-3.5 py-1.5 shadow-[0_4px_14px_rgba(225,29,72,0.14)] flex items-center justify-between gap-2 flex-wrap lg:flex-nowrap">
          <div className="flex items-center gap-1.5 min-w-0">
            {onPrevActivity && (
              <button
                type="button"
                onClick={onPrevActivity}
                className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 border border-slate-200 cursor-pointer shrink-0"
                title={isEn ? 'Previous Activity' : 'Önceki Etkinlik'}
                aria-label={isEn ? 'Previous Activity' : 'Önceki Etkinlik'}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-sm sm:text-base flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
              <span className="hidden sm:inline">{isEn ? 'Back' : 'Geri'}</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="p-2 rounded-xl bg-slate-100 hover:bg-amber-50 text-amber-600 border border-slate-200 cursor-pointer shrink-0"
              title={isEn ? 'Home' : 'Ana Sayfa'}
              aria-label={isEn ? 'Home' : 'Ana Sayfa'}
            >
              <Home className="w-5 h-5" />
            </button>
            {onNextActivity && (
              <button
                type="button"
                onClick={onNextActivity}
                className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 border border-slate-200 cursor-pointer shrink-0"
                title={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
                aria-label={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            <h1 className="hidden xl:flex items-center gap-1.5 pl-2.5 ml-0.5 border-l border-slate-200 text-base lg:text-lg font-black text-rose-700 whitespace-nowrap">
              <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
              {isEn ? 'Importance of Family' : 'Ailenin Önemi'}
            </h1>
          </div>

          {/* Mod Seçici (5 çeşit + Karışık) */}
          <div className="inline-flex items-center bg-rose-50 p-1 rounded-xl border border-rose-200 shrink-0 overflow-x-auto max-w-full">
            {(
              [
                { id: 'karisik', tr: 'Karışık', en: 'Mixed' },
                { id: 'degerler', tr: 'Görseller', en: 'Values' },
                { id: 'bosluk', tr: 'Boşluk', en: 'Blanks' },
                { id: 'eslestirme', tr: 'Eşleştir', en: 'Match' },
                { id: 'ayirt', tr: 'Ayırt Et', en: 'Sort' },
                { id: 'durum', tr: 'Durumlar', en: 'Stories' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleRestart(tab.id)}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg font-black text-xs sm:text-sm lg:text-base transition cursor-pointer whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'text-rose-800 hover:bg-rose-100'
                }`}
              >
                {isEn ? tab.en : tab.tr}
              </button>
            ))}
          </div>

          {/* Skor, Konu Notu & Yeni Sorular */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-black text-sm sm:text-base tabular-nums">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
              {score}
            </span>
            <button
              type="button"
              onClick={() => setShowNotes(true)}
              className="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden lg:inline">{isEn ? 'Notes' : 'Konu Notu'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleRestart()}
              className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title={isEn ? 'New Random Questions' : 'Yeni Sorular'}
            >
              <Shuffle className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden lg:inline">{isEn ? 'Shuffle' : 'Yeni Sorular'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Ana Oyun Alanı */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-[1800px] mx-auto px-2 sm:px-3 pb-2 pt-0.5 flex flex-col gap-2 overflow-hidden">
        <div
          className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 rounded-[26px] p-3 sm:p-4 bg-gradient-to-b from-[#FFF5F7] via-[#FFFBF2] to-[#FEF3C7] overflow-hidden"
          style={{
            border: '3px solid #FDA4AF',
            boxShadow: '0 8px 0 #E11D48, 0 18px 34px rgba(15,23,42,0.22)',
          }}
        >
          {/* Tur Bilgisi ve Dönüt */}
          <div className="shrink-0 flex items-center justify-between gap-2.5 flex-wrap">
            <div className="flex items-center gap-3">
              <span className="px-3.5 py-1.5 rounded-xl bg-rose-500 text-white font-black text-lg sm:text-xl md:text-2xl shadow-sm">
                {`${roundIdx + 1}/${TOTAL_ROUNDS}`}
              </span>
              <span className="text-xl sm:text-2xl md:text-[28px] lg:text-[32px] font-black text-rose-900 leading-tight">
                {currentRound.type === 'degerler'
                  ? isEn
                    ? 'Match each family value badge to its picture!'
                    : 'Görsel ve açıklamaya uygun aile değerini kutuya yerleştir!'
                  : currentRound.type === 'bosluk'
                    ? isEn
                      ? 'Complete the sentences with the right words!'
                      : 'Cümlelerdeki boşlukları uygun kelimelerle tamamla!'
                    : currentRound.type === 'eslestirme'
                      ? isEn
                        ? 'Match each value or situation with the right response!'
                        : 'Değerleri ve durumları uygun davranışla eşleştir!'
                      : currentRound.type === 'ayirt'
                        ? isEn
                          ? 'Sort into Positive or Negative family behaviors!'
                          : 'Davranışları Olumlu ve Olumsuz kutularına ayır!'
                        : isEn
                          ? 'Read and choose the best family response!'
                          : 'Durumları ve hikâyeyi okuyup uygun seçeneği işaretle!'}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {feedback && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-black text-base sm:text-lg lg:text-xl ${
                    feedback.tone === 'ok'
                      ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300'
                      : 'bg-rose-100 text-rose-700 border-2 border-rose-300'
                  }`}
                >
                  {feedback.tone === 'ok' && <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />}
                  {feedback.text}
                </span>
              )}
              {isRoundComplete && (
                <button
                  type="button"
                  onClick={handleNextRound}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-500 hover:to-emerald-700 text-white font-black text-lg sm:text-xl lg:text-2xl shadow-[0_4px_0_#047857] cursor-pointer animate-bounce"
                >
                  <span>
                    {roundIdx + 1 >= TOTAL_ROUNDS
                      ? isEn ? 'Finish' : 'Bitir'
                      : isEn ? 'Next Round' : 'Sonraki Tur'}
                  </span>
                  <ArrowRight className="w-6 h-6" />
                </button>
              )}
            </div>
          </div>

          {/* Orta Alan: 5 Zengin Etkinlik Tipi */}
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3 pr-1">
            {/* 1. GÖRSEL & AİLE DEĞERLERİ (Kullanıcının yüklediği 6 gerçek görsel!) */}
            {currentRound.type === 'degerler' && (
              <div className="my-auto grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {currentRound.valueCards.map((vc) => {
                  const val = placed[vc.id];
                  const isHovered = hoveredSlot === vc.id;
                  const isSelected = selectedSlotId === vc.id && !val;
                  const isShaking = shakingSlot === vc.id;

                  return (
                    <div
                      key={vc.id}
                      className={`rounded-2xl bg-white p-3.5 sm:p-4 border-[3px] border-dashed flex items-center gap-4 transition-all ${
                        val ? 'border-emerald-400 bg-emerald-50/60 border-solid' : ''
                      } ${isShaking ? 'animate-shake' : ''}`}
                      style={
                        val
                          ? { boxShadow: '0 4px 0 rgba(16,185,129,0.2)' }
                          : { borderColor: vc.dashedBorder, boxShadow: '0 4px 0 rgba(15,23,42,0.06)' }
                      }
                    >
                      <div className="shrink-0 w-28 h-24 sm:w-32 sm:h-28 xl:w-36 xl:h-32 rounded-xl overflow-hidden bg-white border border-slate-200/80 flex items-center justify-center">
                        <img
                          src={vc.image}
                          alt={isEn ? vc.titleEn : vc.title}
                          className="w-full h-full object-contain"
                          draggable={false}
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                        <div
                          ref={(el) => {
                            slotRefs.current[vc.id] = el;
                          }}
                          onClick={() => handleSlotClick(vc.id)}
                          role="button"
                          tabIndex={val ? -1 : 0}
                          aria-label={isEn ? vc.titleEn : vc.title}
                          className={`w-full min-h-[54px] sm:min-h-[60px] px-4 rounded-xl flex items-center justify-center font-black text-2xl sm:text-[26px] lg:text-[30px] transition-all cursor-pointer ${
                            val
                              ? `bg-gradient-to-b ${vc.accent} text-white border-2 shadow-[0_3px_0_rgba(15,23,42,0.22)]`
                              : isSelected || isHovered
                                ? 'scale-[1.03]'
                                : 'hover:scale-[1.02]'
                          }`}
                          style={
                            val
                              ? undefined
                              : {
                                  backgroundColor: isSelected || isHovered ? '#FEF3C7' : vc.softBg,
                                  border: `3px dashed ${isSelected || isHovered ? '#F59E0B' : vc.dashedBorder}`,
                                  boxShadow: isSelected || isHovered ? '0 0 0 4px rgba(245,158,11,0.25)' : 'inset 0 2px 4px rgba(15,23,42,0.06)',
                                }
                          }
                        >
                          {val ?? ''}
                        </div>
                        <p className="text-lg sm:text-xl lg:text-[24px] xl:text-[27px] font-bold text-slate-900 leading-snug">
                          {isEn ? vc.descEn : vc.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 2. BOŞLUK DOLDURMA (Renkli, kesik çizgili boş dikdörtgen — yazı YOK!) */}
            {currentRound.type === 'bosluk' && (
              <div className="my-auto grid grid-cols-1 gap-3 sm:gap-4">
                {currentRound.fillItems.map((item, idx) => {
                  const val = placed[item.id];
                  const isHovered = hoveredSlot === item.id;
                  const isSelected = selectedSlotId === item.id && !val;
                  const isShaking = shakingSlot === item.id;
                  const pal = SLOT_PALETTE[idx % SLOT_PALETTE.length];

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl bg-white/95 px-3 sm:px-5 py-3 sm:py-3.5 border-2 flex items-center gap-3 transition-all ${
                        val ? 'border-emerald-400 bg-emerald-50/70' : 'border-rose-200'
                      } ${isShaking ? 'animate-shake' : ''}`}
                      style={{ boxShadow: '0 4px 0 rgba(225,29,72,0.12)' }}
                    >
                      <span className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-3xl sm:text-4xl">
                        {item.icon}
                      </span>
                      <div className="flex-1 text-2xl sm:text-[26px] md:text-[30px] lg:text-[34px] xl:text-[38px] font-black text-slate-900 leading-snug flex flex-wrap items-center gap-x-3 gap-y-2.5">
                        {item.before && <span>{item.before}</span>}
                        <div
                          ref={(el) => {
                            slotRefs.current[item.id] = el;
                          }}
                          onClick={() => handleSlotClick(item.id)}
                          role="button"
                          tabIndex={val ? -1 : 0}
                          aria-label={`blank-${idx + 1}`}
                          className={`inline-flex items-center justify-center min-w-[168px] sm:min-w-[210px] lg:min-w-[240px] min-h-[54px] sm:min-h-[62px] lg:min-h-[68px] px-5 rounded-2xl font-black text-2xl sm:text-[26px] md:text-[30px] lg:text-[34px] transition-all cursor-pointer ${
                            val
                              ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-2 border-emerald-200 shadow-[0_3px_0_#047857]'
                              : isSelected || isHovered
                                ? 'scale-105'
                                : 'hover:scale-[1.03]'
                          }`}
                          style={
                            val
                              ? undefined
                              : {
                                  backgroundColor: isSelected || isHovered ? pal.activeBg : pal.bg,
                                  border: `3.5px dashed ${isSelected || isHovered ? '#F59E0B' : pal.border}`,
                                  boxShadow: isSelected || isHovered ? '0 0 0 4px rgba(245,158,11,0.28)' : 'inset 0 2px 4px rgba(15,23,42,0.06)',
                                }
                          }
                        >
                          {val ?? ''}
                        </div>
                        {item.after && <span>{item.after}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 3. EŞLEŞTİRME (Renkli, kesik çizgili boş dikdörtgen — yazı YOK!) */}
            {currentRound.type === 'eslestirme' && (
              <div className="my-auto grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {currentRound.matchPairs.map((pair, idx) => {
                  const val = placed[pair.id];
                  const isHovered = hoveredSlot === pair.id;
                  const isSelected = selectedSlotId === pair.id && !val;
                  const isShaking = shakingSlot === pair.id;
                  const pal = SLOT_PALETTE[idx % SLOT_PALETTE.length];

                  return (
                    <div
                      key={pair.id}
                      className={`rounded-2xl bg-white/95 p-3 sm:p-3.5 border-2 flex flex-col gap-2.5 transition-all ${
                        val ? 'border-emerald-400 bg-emerald-50/70' : 'border-rose-200'
                      } ${isShaking ? 'animate-shake' : ''}`}
                      style={{ boxShadow: '0 4px 0 rgba(225,29,72,0.12)' }}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl sm:text-4xl">
                          {pair.leftIcon}
                        </span>
                        <span className="text-xl sm:text-2xl lg:text-[28px] xl:text-[32px] font-black text-slate-900 leading-snug">
                          {pair.leftLabel}
                        </span>
                      </div>
                      <div
                        ref={(el) => {
                          slotRefs.current[pair.id] = el;
                        }}
                        onClick={() => handleSlotClick(pair.id)}
                        role="button"
                        tabIndex={val ? -1 : 0}
                        aria-label={pair.leftLabel}
                        className={`w-full min-h-[68px] sm:min-h-[78px] px-5 py-3 rounded-2xl flex items-center justify-center text-center font-black text-xl sm:text-2xl lg:text-[26px] xl:text-[30px] leading-snug transition-all cursor-pointer ${
                          val
                            ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-2 border-emerald-200 shadow-[0_3px_0_#047857]'
                            : isSelected || isHovered
                              ? 'scale-[1.02]'
                              : 'hover:scale-[1.01]'
                        }`}
                        style={
                          val
                            ? undefined
                            : {
                                backgroundColor: isSelected || isHovered ? pal.activeBg : pal.bg,
                                border: `3.5px dashed ${isSelected || isHovered ? '#F59E0B' : pal.border}`,
                                boxShadow: isSelected || isHovered ? '0 0 0 4px rgba(245,158,11,0.25)' : 'inset 0 2px 4px rgba(15,23,42,0.06)',
                              }
                        }
                      >
                        {val ?? ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 4. OLUMLU / OLUMSUZ GRUPLAMA (PDF Sayfa 2, 3, 4, 5!) */}
            {currentRound.type === 'ayirt' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 h-full min-h-[240px]">
                {(
                  [
                    {
                      id: 'olumlu' as BehaviorPolarity,
                      title: isEn ? 'Positive Behavior' : 'Olumlu Davranış',
                      emoji: '✅',
                      headerClass: 'bg-emerald-600 text-white',
                      dashed: '#10B981',
                      bg: '#ECFDF5',
                    },
                    {
                      id: 'olumsuz' as BehaviorPolarity,
                      title: isEn ? 'Negative Behavior' : 'Olumsuz Davranış',
                      emoji: '❌',
                      headerClass: 'bg-rose-600 text-white',
                      dashed: '#F43F5E',
                      bg: '#FFF1F2',
                    },
                  ] as const
                ).map((basket) => {
                  const isHovered = hoveredSlot === basket.id;
                  const isSelected = selectedSlotId === basket.id;
                  const isShaking = shakingSlot === basket.id;
                  const itemsHere = currentRound.sortItems.filter((s) => sortedItems[s.id] === basket.id);

                  return (
                    <div
                      key={basket.id}
                      ref={(el) => {
                        slotRefs.current[basket.id] = el;
                      }}
                      onClick={() => handleSlotClick(basket.id)}
                      role="button"
                      tabIndex={0}
                      className={`rounded-3xl p-3 flex flex-col gap-2 transition-all cursor-pointer ${
                        isHovered || isSelected ? 'scale-[1.01] ring-4 ring-amber-400' : ''
                      } ${isShaking ? 'animate-shake' : ''}`}
                      style={{
                        backgroundColor: basket.bg,
                        border: `3px dashed ${isHovered || isSelected ? '#F59E0B' : basket.dashed}`,
                      }}
                    >
                      <div className={`rounded-2xl px-4 py-3 flex items-center gap-3 ${basket.headerClass} shadow-sm`}>
                        <span className="text-3xl">{basket.emoji}</span>
                        <span className="font-black text-2xl sm:text-[26px] lg:text-[32px] xl:text-[34px] leading-tight">{basket.title}</span>
                      </div>
                      <div className="flex-1 flex flex-col gap-2.5 min-h-[120px]">
                        {itemsHere.length === 0 ? (
                          <div
                            className="flex-1 rounded-2xl min-h-[110px]"
                            style={{
                              border: `3.5px dashed ${basket.dashed}80`,
                              backgroundColor: 'rgba(255,255,255,0.55)',
                            }}
                          />
                        ) : (
                          itemsHere.map((s) => (
                            <div
                              key={s.id}
                              className="rounded-xl bg-white border-2 border-slate-200 px-4 py-3 font-extrabold text-xl sm:text-2xl lg:text-[26px] xl:text-[28px] text-slate-900 flex items-center gap-3 shadow-sm leading-snug"
                            >
                              <span className="text-3xl shrink-0">{s.icon}</span>
                              <span>{s.label}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 5. DURUM & MİNİ HİKÂYE SORULARI (PDF Sayfa 1, 3, 5, 6 "Arda"!) */}
            {currentRound.type === 'durum' && (
              <div className="my-auto grid grid-cols-1 xl:grid-cols-2 gap-4">
                {currentRound.scenarios.map((sc) => {
                  const chosen = scenarioAnswered[sc.id];
                  const isShaking = shakingSlot === sc.id;
                  return (
                    <div
                      key={sc.id}
                      className={`rounded-3xl bg-white/95 p-4 border-[3px] flex flex-col gap-2.5 transition-all ${
                        chosen ? 'border-emerald-400 bg-emerald-50/50' : 'border-rose-200'
                      } ${isShaking ? 'animate-shake' : ''}`}
                      style={{ boxShadow: '0 5px 0 rgba(225,29,72,0.12)' }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-3xl sm:text-4xl">{sc.icon}</span>
                        <span className="px-3 py-1 rounded-lg bg-rose-100 text-rose-800 font-black text-sm sm:text-base uppercase">
                          {sc.category}
                        </span>
                      </div>
                      {sc.story && (
                        <p className="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 leading-relaxed">
                          {sc.story}
                        </p>
                      )}
                      <h3 className="text-2xl sm:text-[26px] lg:text-[30px] font-black text-slate-900 leading-snug">
                        {sc.question}
                      </h3>
                      <div className="flex flex-col gap-3 mt-1">
                        {sc.options.map((opt) => {
                          const isPicked = chosen === opt.text;
                          return (
                            <button
                              key={opt.text}
                              type="button"
                              disabled={Boolean(chosen)}
                              onClick={() => handleScenarioPick(sc.id, opt.text, opt.correct)}
                              className={`w-full text-left px-5 py-3.5 sm:py-4 rounded-2xl font-extrabold text-xl sm:text-2xl lg:text-[26px] leading-snug border-2 transition-all cursor-pointer ${
                                isPicked
                                  ? 'bg-emerald-500 text-white border-emerald-600 shadow-[0_3px_0_#047857]'
                                  : chosen
                                    ? 'bg-slate-50 text-slate-400 border-slate-200'
                                    : 'bg-rose-50/60 hover:bg-amber-50 text-slate-900 border-rose-200 hover:border-amber-400'
                              }`}
                            >
                              {opt.text}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Alt Sürükle-Bırak Bankası (Durum soruları hariç) */}
          {currentRound.type !== 'durum' && (
            <div
              className="shrink-0 rounded-2xl bg-gradient-to-b from-[#FFE4E6] via-[#FFF1F2] to-[#FFFFFF] p-2 sm:p-2.5 border-2 border-rose-200 flex flex-wrap items-center justify-center gap-2"
              style={{ boxShadow: 'inset 0 3px 6px rgba(225,29,72,0.12)' }}
            >
              {isSortRound
                ? currentRound.sortItems.map((item, idx) => {
                    const used = Boolean(sortedItems[item.id]);
                    const isSelected = selectedChip === item.id;
                    const isDragging = activeDrag?.moved && activeDrag.value === item.id;
                    const colorClass = CHIP_COLORS[idx % CHIP_COLORS.length];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={used}
                        onPointerDown={(e) => handleChipPointerDown(item.id, e)}
                        className={`select-none touch-none px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl font-black text-lg sm:text-xl lg:text-[24px] xl:text-[26px] text-white bg-gradient-to-b border-2 flex items-center gap-2.5 transition-all ${colorClass} ${
                          used
                            ? 'opacity-20 scale-90 cursor-default shadow-none'
                            : isDragging
                              ? 'opacity-35 scale-95 cursor-grabbing'
                              : isSelected
                                ? 'scale-105 -translate-y-1 ring-4 ring-amber-300 cursor-pointer'
                                : 'hover:-translate-y-0.5 cursor-grab'
                        }`}
                      >
                        <span className="text-2xl sm:text-3xl">{item.icon}</span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })
                : bankWords.map((word, idx) => {
                    const used = usedValues.has(word);
                    const isSelected = selectedChip === word;
                    const isDragging = activeDrag?.moved && activeDrag.value === word;
                    const colorClass = CHIP_COLORS[idx % CHIP_COLORS.length];
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={used}
                        onPointerDown={(e) => handleChipPointerDown(word, e)}
                        className={`select-none touch-none px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-2xl font-black text-2xl sm:text-[26px] lg:text-[30px] xl:text-[34px] text-white bg-gradient-to-b border-2 transition-all ${colorClass} ${
                          used
                            ? 'opacity-25 scale-90 cursor-default shadow-none'
                            : isDragging
                              ? 'opacity-35 scale-95 cursor-grabbing'
                              : isSelected
                                ? 'scale-105 -translate-y-1 ring-4 ring-amber-300 cursor-pointer'
                                : 'hover:-translate-y-0.5 cursor-grab'
                        }`}
                        style={
                          used
                            ? undefined
                            : {
                                boxShadow:
                                  'inset 0 2px 2px rgba(255,255,255,0.45), 0 4px 0 rgba(15,23,42,0.22), 0 6px 12px rgba(15,23,42,0.14)',
                              }
                        }
                      >
                        {word}
                      </button>
                    );
                  })}
            </div>
          )}
        </div>
      </main>

      {/* Sınıf Öğrenci Seçici */}
      {students.length > 0 && onSelectStudentForPlayer && (
        <div className="relative z-20 shrink-0 px-2 pb-1 hidden xl:flex justify-center">
          <StudentAvatarDock
            students={students}
            currentGrade={grade}
            selectedStudentIds={selectedStudentIds}
            onSelectStudentForPlayer={onSelectStudentForPlayer}
            onOpenRosterModal={() => onOpenRoster?.()}
            playerCount={1}
          />
        </div>
      )}

      {/* Sürüklenen Kart Önizlemesi */}
      {activeDrag?.moved && (
        <div
          className="fixed pointer-events-none z-[9999] px-6 py-3.5 rounded-2xl bg-gradient-to-b from-[#FB7185] to-[#E11D48] text-white font-black text-2xl sm:text-3xl lg:text-[32px] border-2 border-[#FECDD3] shadow-2xl max-w-[460px] text-center"
          style={{
            left: activeDrag.x,
            top: activeDrag.y,
            transform: 'translate(-50%, -50%) scale(1.08) rotate(-2deg)',
          }}
        >
          {dragPreviewLabel}
        </div>
      )}

      {/* Konu Özeti Modalı (Görsellerle!) */}
      {showNotes && (
        <div className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl rounded-3xl bg-white border-4 border-rose-300 shadow-2xl p-6 sm:p-7 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl sm:text-3xl font-black text-rose-600 flex items-center gap-2.5">
                <Heart className="w-7 h-7 fill-rose-500 text-rose-500" />
                {isEn ? 'Importance of Family' : 'Ailenin Önemi'}
              </h2>
              <button
                type="button"
                onClick={() => setShowNotes(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
              {VALUE_CARDS.map((vc) => (
                <div
                  key={vc.id}
                  className="rounded-2xl p-3.5 border-2 border-dashed flex items-center gap-3.5"
                  style={{ borderColor: vc.dashedBorder, backgroundColor: vc.softBg }}
                >
                  <img
                    src={vc.image}
                    alt={isEn ? vc.titleEn : vc.title}
                    className="w-20 h-16 object-contain rounded-lg bg-white border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-black text-xl sm:text-2xl text-slate-900">
                      {isEn ? vc.titleEn : vc.title}
                    </div>
                    <div className="text-base sm:text-lg font-bold text-slate-800 leading-snug">
                      {isEn ? vc.descEn : vc.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-lg sm:text-xl font-bold text-slate-800 bg-amber-50 p-4 rounded-2xl border-2 border-amber-200 leading-relaxed">
              Hayata ilişkin ilk bilgi ve becerilerimizi <strong>ailemizden</strong> öğreniriz. Aile birliğinin korunmasında <strong>sevgi, saygı, güven, yardımlaşma, dayanışma ve iletişim</strong> çok önemlidir.
            </p>
          </div>
        </div>
      )}

      {/* Bitiş Modalı */}
      {finished && (
        <div className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 text-center border-4 border-rose-300"
            style={{ boxShadow: '0 12px 0 #E11D48, 0 24px 48px rgba(0,0,0,0.32)' }}
          >
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-rose-400 to-amber-400 flex items-center justify-center shadow-[0_5px_0_#BE123C]">
              <Sparkles className="w-9 h-9 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-1">
              {isEn ? 'Wonderful Job!' : 'Tebrikler!'}
            </h2>
            <p className="text-sm font-semibold text-slate-600 mb-4">
              {isEn
                ? 'You completed the Importance of Family activity!'
                : 'Ailenin Önemi etkinliğini başarıyla tamamladın!'}
            </p>
            <div className="grid grid-cols-3 gap-2.5 mb-5">
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-2.5">
                <div className="text-[11px] font-bold text-amber-700 uppercase">{isEn ? 'Score' : 'Puan'}</div>
                <div className="text-2xl font-black text-amber-600 tabular-nums">{score}</div>
              </div>
              <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-2.5">
                <div className="text-[11px] font-bold text-emerald-700 uppercase">{isEn ? 'Correct' : 'Doğru'}</div>
                <div className="text-2xl font-black text-emerald-600 tabular-nums">{correctCount}</div>
              </div>
              <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 p-2.5">
                <div className="text-[11px] font-bold text-rose-700 uppercase">{isEn ? 'Tries' : 'Hata'}</div>
                <div className="text-2xl font-black text-rose-600 tabular-nums">{mistakeCount}</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleRestart()}
                className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-b from-rose-400 to-rose-600 hover:from-rose-500 hover:to-rose-700 text-white font-black text-sm shadow-[0_4px_0_#BE123C] cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                {isEn ? 'New Questions' : 'Yeni Sorularla Oyna'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-sm border-2 border-slate-200 cursor-pointer"
              >
                {isEn ? 'Menu' : 'Menüye Dön'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

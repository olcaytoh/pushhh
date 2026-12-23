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
  Handshake,
} from 'lucide-react';
import { ActivityBackground } from '../ActivityBackground';
import { StudentAvatarDock } from '../StudentAvatarDock';
import { useAppLanguage } from '../../utils/appLanguage';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type ActivityMode = 'karisik' | 'bosluk' | 'eslestirme' | 'ayirt';
type RoundType = 'bosluk' | 'eslestirme' | 'ayirt';
type RuleKind = 'nezaket' | 'gorgu';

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
  kind: RuleKind;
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

// 2. ve 3. görseldeki tüm cümle ve kavramları kapsayan boşluk doldurma havuzu
const FILL_POOL_TR: FillItem[] = [
  {
    id: 'n1',
    before: 'Hata yaptığımda',
    after: 'dilerim.',
    answer: 'özür',
    icon: '😔',
    distractors: ['teşekkür', 'günaydın', 'izin'],
  },
  {
    id: 'n2',
    before: 'Sabah uyandığımda aileme',
    after: 'derim.',
    answer: 'günaydın',
    icon: '🌅',
    distractors: ['iyi geceler', 'geçmiş olsun', 'güle güle'],
  },
  {
    id: 'n3',
    before: 'Eve gelen misafirlere',
    after: 'derim.',
    answer: 'hoş geldiniz',
    icon: '🚪',
    distractors: ['tebrik ederim', 'özür dilerim', 'günaydın'],
  },
  {
    id: 'n4',
    before: 'Bana yardım eden birine',
    after: 'ederim.',
    answer: 'teşekkür',
    icon: '🙏',
    distractors: ['şikâyet', 'rica', 'özür'],
  },
  {
    id: 'n5',
    before: 'Yemekten sonra anneme',
    after: 'derim.',
    answer: 'elinize sağlık',
    icon: '🍽️',
    distractors: ['geçmiş olsun', 'kolay gelsin', 'güle güle'],
  },
  {
    id: 'n6',
    before: 'Maçı kazanan arkadaşlarımı',
    after: 'ederim.',
    answer: 'tebrik',
    icon: '🏆',
    distractors: ['özür', 'rahatsız', 'tartışma'],
  },
  {
    id: 'n7',
    before: 'Konuşan kişinin',
    after: 'kesmemeliyiz.',
    answer: 'sözünü',
    icon: '🗣️',
    distractors: ['kalemini', 'oyununu', 'yolunu'],
  },
  {
    id: 'n8',
    before: 'Bir yerde',
    after: 'bize gelmesini beklemeliyiz.',
    answer: 'sıranın',
    icon: '⏳',
    distractors: ['yağmurun', 'sesin', 'rüzgârın'],
  },
  {
    id: 'n9',
    before: 'Ağzımızda',
    after: 'varken konuşmamalıyız.',
    answer: 'yiyecek',
    icon: '🍲',
    distractors: ['kalem', 'kitap', 'defter'],
  },
  {
    id: 'n10',
    before: 'Yemek yerken çatal, kaşık ve',
    after: 'kullanmalıyız.',
    answer: 'peçete',
    icon: '🍴',
    distractors: ['makas', 'silgi', 'fırça'],
  },
  {
    id: 'n11',
    before: 'Nezaket, insanlara karşı',
    after: 've saygılı davranmaktır.',
    answer: 'kibar',
    icon: '😊',
    distractors: ['kaba', 'kızgın', 'ilgisiz'],
  },
  {
    id: 'n12',
    before: 'Toplu yaşam alanlarında temiz ve',
    after: 'olmalıyız.',
    answer: 'düzenli',
    icon: '🧹',
    distractors: ['dağınık', 'gürültülü', 'dikkatsiz'],
  },
  {
    id: 'n13',
    before: 'Sesimizi',
    after: 'saygılı bir şekilde iletişim kurmalıyız.',
    answer: 'yükseltmeden',
    icon: '🤫',
    distractors: ['bağırarak', 'kısarak', 'gülerek'],
  },
  {
    id: 'n14',
    before: 'Nezaket ve görgü kurallarına uyduğumuzda',
    after: 'içinde yaşarız.',
    answer: 'huzur',
    icon: '🕊️',
    distractors: ['korku', 'kavga', 'telaş'],
  },
  {
    id: 'n15',
    before: 'Sofraya beraber oturup yemek bitince',
    after: 'kalkmalıyız.',
    answer: 'beraber',
    icon: '👨‍👩‍👧‍👦',
    distractors: ['erken', 'tek başına', 'koşarak'],
  },
];

const FILL_POOL_EN: FillItem[] = [
  {
    id: 'n1',
    before: 'When I make a mistake, I say',
    after: '.',
    answer: 'sorry',
    icon: '😔',
    distractors: ['good morning', 'welcome', 'congratulations'],
  },
  {
    id: 'n2',
    before: 'When I wake up, I say',
    after: 'to my family.',
    answer: 'good morning',
    icon: '🌅',
    distractors: ['good night', 'goodbye', 'sorry'],
  },
  {
    id: 'n3',
    before: 'To guests arriving at home, I say',
    after: '.',
    answer: 'welcome',
    icon: '🚪',
    distractors: ['excuse me', 'good night', 'goodbye'],
  },
  {
    id: 'n4',
    before: 'To someone who helps me, I say',
    after: '.',
    answer: 'thank you',
    icon: '🙏',
    distractors: ['sorry', 'good morning', 'wait'],
  },
  {
    id: 'n5',
    before: 'After dinner, I thank my mom for the',
    after: '.',
    answer: 'delicious meal',
    icon: '🍽️',
    distractors: ['loud noise', 'long wait', 'messy room'],
  },
  {
    id: 'n6',
    before: 'I say',
    after: 'to friends who win the game.',
    answer: 'congratulations',
    icon: '🏆',
    distractors: ['sorry', 'goodbye', 'quiet'],
  },
  {
    id: 'n7',
    before: 'We should not',
    after: 'someone who is speaking.',
    answer: 'interrupt',
    icon: '🗣️',
    distractors: ['listen to', 'help', 'respect'],
  },
  {
    id: 'n8',
    before: 'In public places, we wait for our',
    after: '.',
    answer: 'turn',
    icon: '⏳',
    distractors: ['bell', 'toy', 'bag'],
  },
  {
    id: 'n9',
    before: 'We should not talk with',
    after: 'in our mouth.',
    answer: 'food',
    icon: '🍲',
    distractors: ['water', 'words', 'smile'],
  },
  {
    id: 'n10',
    before: 'While eating, we use a fork, spoon, and',
    after: '.',
    answer: 'napkin',
    icon: '🍴',
    distractors: ['eraser', 'pencil', 'ruler'],
  },
];

// Eşleştirme havuzu (14 çift)
const MATCH_POOL_TR: MatchPair[] = [
  { id: 'm1', leftIcon: '😔', leftLabel: 'Hata yaptığımda', rightLabel: 'Özür dilerim' },
  { id: 'm2', leftIcon: '🌅', leftLabel: 'Sabah uyandığımda', rightLabel: 'Günaydın derim' },
  { id: 'm3', leftIcon: '🚪', leftLabel: 'Eve misafir geldiğinde', rightLabel: 'Hoş geldiniz derim' },
  { id: 'm4', leftIcon: '🙏', leftLabel: 'Biri bana yardım ettiğinde', rightLabel: 'Teşekkür ederim' },
  { id: 'm5', leftIcon: '🍽️', leftLabel: 'Yemekten kalktığımda', rightLabel: 'Elinize sağlık derim' },
  { id: 'm6', leftIcon: '🏆', leftLabel: 'Arkadaşım maçı kazandığında', rightLabel: 'Tebrik ederim' },
  { id: 'm7', leftIcon: '🗣️', leftLabel: 'Birisi konuşurken', rightLabel: 'Sözünü kesmeden dinlerim' },
  { id: 'm8', leftIcon: '⏳', leftLabel: 'Kantin veya otobüs sırasında', rightLabel: 'Sıramı beklerim' },
  { id: 'm9', leftIcon: '🍲', leftLabel: 'Ağzımda yiyecek varken', rightLabel: 'Konuşmamaya dikkat ederim' },
  { id: 'm10', leftIcon: '🍴', leftLabel: 'Sofrada yemek yerken', rightLabel: 'Çatal, kaşık, peçete kullanırım' },
  { id: 'm11', leftIcon: '🤫', leftLabel: 'Birisiyle konuşurken', rightLabel: 'Sesimi yükseltmem' },
  { id: 'm12', leftIcon: '🧹', leftLabel: 'Toplu yaşam alanlarında', rightLabel: 'Temiz ve düzenli olurum' },
  { id: 'm13', leftIcon: '👨‍👩‍👧‍👦', leftLabel: 'Aile sofrasında', rightLabel: 'Birlikte oturup birlikte kalkarım' },
  { id: 'm14', leftIcon: '😊', leftLabel: 'Çevremdeki insanlara', rightLabel: 'Duyarlı ve anlayışlı olurum' },
];

const MATCH_POOL_EN: MatchPair[] = [
  { id: 'm1', leftIcon: '😔', leftLabel: 'When I make a mistake', rightLabel: 'I apologize' },
  { id: 'm2', leftIcon: '🌅', leftLabel: 'In the morning', rightLabel: 'I say good morning' },
  { id: 'm3', leftIcon: '🚪', leftLabel: 'When guests arrive', rightLabel: 'I say welcome' },
  { id: 'm4', leftIcon: '🙏', leftLabel: 'When someone helps me', rightLabel: 'I say thank you' },
  { id: 'm5', leftIcon: '🍽️', leftLabel: 'After eating a meal', rightLabel: 'I thank the cook' },
  { id: 'm6', leftIcon: '🏆', leftLabel: 'When a friend wins', rightLabel: 'I congratulate them' },
  { id: 'm7', leftIcon: '🗣️', leftLabel: 'While someone speaks', rightLabel: 'I listen without interrupting' },
  { id: 'm8', leftIcon: '⏳', leftLabel: 'Waiting in a line', rightLabel: 'I wait my turn' },
  { id: 'm9', leftIcon: '🍲', leftLabel: 'With food in my mouth', rightLabel: 'I do not talk' },
  { id: 'm10', leftIcon: '🍴', leftLabel: 'At the dinner table', rightLabel: 'I use utensils and a napkin' },
];

// 3. görseldeki "Nezaket ve Görgü Kurallarını Ayırt Edelim" sınıflandırma havuzu
const SORT_POOL_TR: SortItem[] = [
  { id: 's1', icon: '🗣️', label: 'Konuşan kişinin sözünü kesmemek', kind: 'nezaket' },
  { id: 's2', icon: '🤫', label: 'Sesimizi yükseltmeden konuşmak', kind: 'nezaket' },
  { id: 's3', icon: '😔', label: 'Gerektiğinde özür dilemek', kind: 'nezaket' },
  { id: 's4', icon: '🙏', label: 'Hoş davranışa teşekkür etmek', kind: 'nezaket' },
  { id: 's5', icon: '⏳', label: 'Bir yerde sıramızı beklemek', kind: 'nezaket' },
  { id: 's6', icon: '😊', label: 'Çevremize duyarlı ve anlayışlı olmak', kind: 'nezaket' },
  { id: 's7', icon: '🍲', label: 'Ağzımızda yiyecek varken konuşmamak', kind: 'gorgu' },
  { id: 's8', icon: '🍴', label: 'Çatal, kaşık ve peçete kullanmak', kind: 'gorgu' },
  { id: 's9', icon: '👨‍👩‍👧‍👦', label: 'Sofraya birlikte oturup birlikte kalkmak', kind: 'gorgu' },
  { id: 's10', icon: '🧼', label: 'Yemek yerken temizlik kurallarına uymak', kind: 'gorgu' },
  { id: 's11', icon: '🧹', label: 'Toplu alanlarda temiz ve düzenli olmak', kind: 'gorgu' },
  { id: 's12', icon: '🍽️', label: 'Sofrada gereksiz yere konuşmamak', kind: 'gorgu' },
];

const SORT_POOL_EN: SortItem[] = [
  { id: 's1', icon: '🗣️', label: 'Not interrupting when others speak', kind: 'nezaket' },
  { id: 's2', icon: '🤫', label: 'Speaking without raising our voice', kind: 'nezaket' },
  { id: 's3', icon: '😔', label: 'Apologizing when needed', kind: 'nezaket' },
  { id: 's4', icon: '🙏', label: 'Saying thank you politely', kind: 'nezaket' },
  { id: 's5', icon: '⏳', label: 'Waiting patiently for our turn', kind: 'nezaket' },
  { id: 's6', icon: '😊', label: 'Being kind and understanding', kind: 'nezaket' },
  { id: 's7', icon: '🍲', label: 'Not talking with food in mouth', kind: 'gorgu' },
  { id: 's8', icon: '🍴', label: 'Using fork, spoon, and napkin', kind: 'gorgu' },
  { id: 's9', icon: '👨‍👩‍👧‍👦', label: 'Sitting and leaving table together', kind: 'gorgu' },
  { id: 's10', icon: '🧼', label: 'Keeping clean while eating', kind: 'gorgu' },
  { id: 's11', icon: '🧹', label: 'Keeping public places tidy', kind: 'gorgu' },
  { id: 's12', icon: '🍽️', label: 'Avoiding unnecessary talk at table', kind: 'gorgu' },
];

const TOTAL_ROUNDS = 6;

const CHIP_COLORS = [
  'from-[#38BDF8] to-[#0284C7] border-[#BAE6FD] shadow-[#075985]',
  'from-[#34D399] to-[#059669] border-[#A7F3D0] shadow-[#065F46]',
  'from-[#A78BFA] to-[#7C3AED] border-[#DDD6FE] shadow-[#5B21B6]',
  'from-[#FBBF24] to-[#D97706] border-[#FDE68A] shadow-[#92400E]',
  'from-[#FB7185] to-[#E11D48] border-[#FECDD3] shadow-[#9F1239]',
  'from-[#2DD4BF] to-[#0D9488] border-[#99F6E4] shadow-[#115E59]',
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
  fillItems: FillItem[];
  fillBank: string[];
  matchPairs: MatchPair[];
  matchBank: string[];
  sortItems: SortItem[];
}

function generateSessionRounds(mode: ActivityMode, isEn: boolean): RoundData[] {
  const fillPool = shuffleArray(isEn ? FILL_POOL_EN : FILL_POOL_TR);
  const matchPool = shuffleArray(isEn ? MATCH_POOL_EN : MATCH_POOL_TR);
  const sortSource = isEn ? SORT_POOL_EN : SORT_POOL_TR;
  const nezaketPool = shuffleArray(sortSource.filter((s) => s.kind === 'nezaket'));
  const gorguPool = shuffleArray(sortSource.filter((s) => s.kind === 'gorgu'));

  const rounds: RoundData[] = [];
  let fCursor = 0;
  let mCursor = 0;
  let sCursor = 0;

  for (let r = 0; r < TOTAL_ROUNDS; r++) {
    const type: RoundType =
      mode === 'karisik'
        ? r % 3 === 0
          ? 'bosluk'
          : r % 3 === 1
            ? 'eslestirme'
            : 'ayirt'
        : mode;

    if (type === 'bosluk') {
      const picked: FillItem[] = [];
      const usedAnswers = new Set<string>();
      let safety = 0;
      while (picked.length < 4 && safety < 60) {
        safety++;
        const cand = fillPool[fCursor % fillPool.length];
        fCursor++;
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
        fillItems: picked,
        fillBank: shuffleArray([...picked.map((p) => p.answer), ...uniqueDists]),
        matchPairs: [],
        matchBank: [],
        sortItems: [],
      });
    } else if (type === 'eslestirme') {
      const picked: MatchPair[] = [];
      for (let i = 0; i < 4; i++) {
        picked.push(matchPool[mCursor % matchPool.length]);
        mCursor++;
      }
      rounds.push({
        type: 'eslestirme',
        fillItems: [],
        fillBank: [],
        matchPairs: picked,
        matchBank: shuffleArray(picked.map((p) => p.rightLabel)),
        sortItems: [],
      });
    } else {
      // 3 Nezaket + 3 Görgü dengeli karışık havuz
      const picked: SortItem[] = [];
      for (let i = 0; i < 3; i++) {
        picked.push(nezaketPool[(sCursor + i) % nezaketPool.length]);
        picked.push(gorguPool[(sCursor + i) % gorguPool.length]);
      }
      sCursor += 3;
      rounds.push({
        type: 'ayirt',
        fillItems: [],
        fillBank: [],
        matchPairs: [],
        matchBank: [],
        sortItems: shuffleArray(picked),
      });
    }
  }
  return rounds;
}

export const NezaketGorguGame: React.FC<NewActivityCommonProps> = ({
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
  const [sortedItems, setSortedItems] = useState<Record<string, RuleKind>>({});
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

  const rounds = useMemo(
    () => generateSessionRounds(mode, isEn),
    [mode, sessionId, isEn]
  );

  const currentRound = rounds[roundIdx] || rounds[0];
  const isSortRound = currentRound.type === 'ayirt';

  const isRoundComplete = isSortRound
    ? Object.keys(sortedItems).length >= currentRound.sortItems.length
    : Object.keys(placed).length >=
      (currentRound.type === 'bosluk' ? currentRound.fillItems.length : currentRound.matchPairs.length);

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
    (basket: RuleKind, itemId: string) => {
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
              ? basket === 'nezaket' ? 'Yes, a courtesy rule!' : 'Yes, an etiquette rule!'
              : basket === 'nezaket' ? 'Doğru! Nezaket kuralı!' : 'Doğru! Görgü kuralı!',
            tone: 'ok',
          });
        }
      } else {
        playSfx('/hata.mp3');
        setMistakeCount((m) => m + 1);
        onAnswerRecorded?.(false, 0);
        setShakingSlot(basket);
        setFeedback({
          text: isEn ? 'Try the other basket!' : 'Diğer kutuyu dene!',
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
        if (slotId === 'nezaket' || slotId === 'gorgu') {
          attemptSortDrop(slotId, value);
        }
        return;
      }
      if (placedRef.current[slotId]) return;

      const expected =
        currentRound.type === 'bosluk'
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

        const totalTarget =
          currentRound.type === 'bosluk'
            ? currentRound.fillItems.length
            : currentRound.matchPairs.length;

        if (Object.keys(nextPlaced).length >= totalTarget) {
          playSfx('/para.mp3');
          confetti({ particleCount: 65, spread: 70, origin: { y: 0.56 } });
          setFeedback({
            text: isEn ? 'Awesome! Round complete!' : 'Harika! Tümünü doğru tamamladın!',
            tone: 'ok',
          });
        } else {
          playSfx('/coin.mp3');
          setFeedback({
            text: isEn ? 'Correct!' : 'Doğru! Tebrikler!',
            tone: 'ok',
          });
        }
      } else {
        playSfx('/hata.mp3');
        setMistakeCount((m) => m + 1);
        onAnswerRecorded?.(false, 0);
        setShakingSlot(slotId);
        setFeedback({
          text: isEn ? 'Try another spot!' : 'Tekrar dene, başka bir yer olmalı!',
          tone: 'err',
        });
        window.setTimeout(() => setShakingSlot(null), 460);
      }
    },
    [isSortRound, currentRound, isEn, playSfx, onAnswerRecorded, attemptSortDrop]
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
    currentRound.type === 'bosluk' ? currentRound.fillBank : currentRound.matchBank;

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
      <ActivityBackground theme="sinif" />

      {/* Üst Kontrol Çubuğu */}
      <header className="relative z-20 shrink-0 px-2 sm:px-3 pt-1.5 pb-1">
        <div className="w-full max-w-[1800px] mx-auto bg-white/95 backdrop-blur-md border-2 border-sky-200 rounded-2xl px-2.5 sm:px-3.5 py-1.5 shadow-[0_4px_14px_rgba(37,99,235,0.14)] flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-1.5 min-w-0">
            {onPrevActivity && (
              <button
                type="button"
                onClick={onPrevActivity}
                className="p-2 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-700 border border-slate-200 cursor-pointer shrink-0"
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
                className="p-2 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-700 border border-slate-200 cursor-pointer shrink-0"
                title={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
                aria-label={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            <h1 className="hidden lg:flex items-center gap-1.5 pl-2.5 ml-0.5 border-l border-slate-200 text-base lg:text-lg font-black text-sky-800 whitespace-nowrap">
              <Handshake className="w-5 h-5 text-sky-600" />
              {isEn ? 'Courtesy & Etiquette Rules' : 'Nezaket ve Görgü Kuralları'}
            </h1>
          </div>

          {/* Mod Seçici */}
          <div className="inline-flex items-center bg-sky-50 p-1 rounded-xl border border-sky-200 shrink-0 overflow-x-auto max-w-full">
            {(
              [
                { id: 'karisik', tr: 'Karışık', en: 'Mixed' },
                { id: 'bosluk', tr: 'Boşluk', en: 'Blanks' },
                { id: 'eslestirme', tr: 'Eşleştir', en: 'Match' },
                { id: 'ayirt', tr: 'Ayırt Et', en: 'Sort' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleRestart(tab.id)}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg font-black text-xs sm:text-sm lg:text-base transition cursor-pointer whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-sky-900 hover:bg-sky-100'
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
              className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden lg:inline">{isEn ? 'Notes' : 'Konu Notu'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleRestart()}
              className="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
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
          className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 rounded-[26px] p-3 sm:p-4 bg-gradient-to-b from-[#F0F9FF] via-[#F8FAFC] to-[#EEF2FF] overflow-hidden"
          style={{
            border: '3px solid #7DD3FC',
            boxShadow: '0 8px 0 #0284C7, 0 18px 34px rgba(15,23,42,0.22)',
          }}
        >
          {/* Tur Bilgisi ve Dönüt */}
          <div className="shrink-0 flex items-center justify-between gap-2.5 flex-wrap">
            <div className="flex items-center gap-3">
              <span className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white font-black text-lg sm:text-xl md:text-2xl shadow-sm">
                {`${roundIdx + 1}/${TOTAL_ROUNDS}`}
              </span>
              <span className="text-xl sm:text-2xl md:text-[28px] lg:text-[32px] font-black text-slate-900 leading-tight">
                {currentRound.type === 'bosluk'
                  ? isEn
                    ? 'Fill in the blanks with polite expressions!'
                    : 'Cümleleri nezaket ve görgü ifadeleriyle tamamla!'
                  : currentRound.type === 'eslestirme'
                    ? isEn
                      ? 'Match each situation with the polite response!'
                      : 'Her durumu uygun nezaket veya görgü ifadesiyle eşleştir!'
                    : isEn
                      ? 'Sort each behavior into Courtesy or Etiquette!'
                      : 'Davranışları doğru kutuya sürükle: Nezaket mi, Görgü mü?'}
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

          {/* Orta Alan: 3 Oyun Mekanizması */}
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3 pr-1">
            {currentRound.type === 'bosluk' && (
              <div className="my-auto grid grid-cols-1 gap-3 sm:gap-4">
                {currentRound.fillItems.map((item, idx) => {
                  const val = placed[item.id];
                  const isHovered = hoveredSlot === item.id;
                  const isSelected = selectedSlotId === item.id && !val;
                  const isShaking = shakingSlot === item.id;
                  const pal = [
                    { border: '#0EA5E9', bg: '#F0F9FF', activeBg: '#E0F2FE' },
                    { border: '#10B981', bg: '#ECFDF5', activeBg: '#D1FAE5' },
                    { border: '#8B5CF6', bg: '#F5F3FF', activeBg: '#EDE9FE' },
                    { border: '#F59E0B', bg: '#FFFBEB', activeBg: '#FEF3C7' },
                  ][idx % 4];

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl bg-white/95 px-3 sm:px-5 py-3 sm:py-3.5 border-2 flex items-center gap-3 transition-all ${
                        val ? 'border-emerald-400 bg-emerald-50/70' : 'border-sky-200'
                      } ${isShaking ? 'animate-shake' : ''}`}
                      style={{ boxShadow: '0 4px 0 rgba(2,132,199,0.12)' }}
                    >
                      <span className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-3xl sm:text-4xl">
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

            {currentRound.type === 'eslestirme' && (
              <div className="my-auto grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {currentRound.matchPairs.map((pair, idx) => {
                  const val = placed[pair.id];
                  const isHovered = hoveredSlot === pair.id;
                  const isSelected = selectedSlotId === pair.id && !val;
                  const isShaking = shakingSlot === pair.id;
                  const pal = [
                    { border: '#0EA5E9', bg: '#F0F9FF', activeBg: '#E0F2FE' },
                    { border: '#10B981', bg: '#ECFDF5', activeBg: '#D1FAE5' },
                    { border: '#8B5CF6', bg: '#F5F3FF', activeBg: '#EDE9FE' },
                    { border: '#F59E0B', bg: '#FFFBEB', activeBg: '#FEF3C7' },
                  ][idx % 4];

                  return (
                    <div
                      key={pair.id}
                      className={`rounded-2xl bg-white/95 p-3 sm:p-3.5 border-2 flex flex-col gap-2.5 transition-all ${
                        val ? 'border-emerald-400 bg-emerald-50/70' : 'border-sky-200'
                      } ${isShaking ? 'animate-shake' : ''}`}
                      style={{ boxShadow: '0 4px 0 rgba(2,132,199,0.12)' }}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-3xl sm:text-4xl">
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

            {currentRound.type === 'ayirt' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 h-full min-h-[240px]">
                {(
                  [
                    {
                      id: 'nezaket' as RuleKind,
                      title: isEn ? 'Courtesy Rules' : 'Nezaket Kuralları',
                      sub: isEn
                        ? 'Polite daily communication (saying thanks, sorry, waiting turn)'
                        : 'Günlük iletişimde kibar ve saygılı davranışlar',
                      emoji: '💬',
                      wrapClass: 'from-sky-50 to-blue-50 border-sky-400',
                      headerClass: 'bg-sky-600 text-white',
                    },
                    {
                      id: 'gorgu' as RuleKind,
                      title: isEn ? 'Etiquette Rules' : 'Görgü Kuralları',
                      sub: isEn
                        ? 'Table manners & clean public behavior'
                        : 'Yemek adabı ve toplu yaşam alanı kuralları',
                      emoji: '🍽️',
                      wrapClass: 'from-emerald-50 to-teal-50 border-emerald-400',
                      headerClass: 'bg-emerald-600 text-white',
                    },
                  ] as const
                ).map((basket) => {
                  const isHovered = hoveredSlot === basket.id;
                  const isSelected = selectedSlotId === basket.id;
                  const isShaking = shakingSlot === basket.id;
                  const placedHere = currentRound.sortItems.filter(
                    (s) => sortedItems[s.id] === basket.id
                  );

                  return (
                    <div
                      key={basket.id}
                      ref={(el) => {
                        slotRefs.current[basket.id] = el;
                      }}
                      onClick={() => handleSlotClick(basket.id)}
                      role="button"
                      tabIndex={0}
                      className={`rounded-3xl bg-gradient-to-b ${basket.wrapClass} border-[3px] p-3 flex flex-col gap-2 transition-all cursor-pointer ${
                        isHovered || isSelected ? 'ring-4 ring-amber-400 scale-[1.01]' : ''
                      } ${isShaking ? 'animate-shake' : ''}`}
                    >
                      <div className={`rounded-2xl px-4 py-3 flex items-center gap-3 ${basket.headerClass} shadow-sm`}>
                        <span className="text-3xl sm:text-4xl shrink-0">{basket.emoji}</span>
                        <div className="min-w-0">
                          <div className="font-black text-2xl sm:text-[26px] lg:text-[32px] xl:text-[34px] leading-tight">
                            {basket.title}
                          </div>
                          <div className="text-sm sm:text-base lg:text-lg font-semibold opacity-95 leading-snug">
                            {basket.sub}
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 flex flex-col gap-2.5 min-h-[120px]">
                        {placedHere.length === 0 ? (
                          <div
                            className={`flex-1 rounded-2xl min-h-[110px] ${
                              basket.id === 'nezaket'
                                ? 'border-[3.5px] border-dashed border-sky-400 bg-white/55'
                                : 'border-[3.5px] border-dashed border-emerald-400 bg-white/55'
                            }`}
                          />
                        ) : (
                          placedHere.map((s) => (
                            <div
                              key={s.id}
                              className="rounded-xl bg-white border-2 border-emerald-300 px-4 py-3 font-extrabold text-xl sm:text-2xl lg:text-[26px] xl:text-[28px] text-slate-900 flex items-center gap-3 shadow-sm leading-snug"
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
          </div>

          {/* Alt Sürükle-Bırak Bankası */}
          <div
            className="shrink-0 rounded-2xl bg-gradient-to-b from-[#DBEAFE] via-[#EFF6FF] to-[#FFFFFF] p-2 sm:p-2.5 border-2 border-sky-200 flex flex-wrap items-center justify-center gap-2"
            style={{ boxShadow: 'inset 0 3px 6px rgba(2,132,199,0.12)' }}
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
          className="fixed pointer-events-none z-[9999] px-6 py-3.5 rounded-2xl bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white font-black text-2xl sm:text-3xl lg:text-[32px] border-2 border-[#BAE6FD] shadow-2xl max-w-[460px] text-center"
          style={{
            left: activeDrag.x,
            top: activeDrag.y,
            transform: 'translate(-50%, -50%) scale(1.08) rotate(-2deg)',
          }}
        >
          {dragPreviewLabel}
        </div>
      )}

      {/* Konu Özeti Modalı (2. ve 3. görselden) */}
      {showNotes && (
        <div className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl rounded-3xl bg-white border-4 border-sky-300 shadow-2xl p-6 sm:p-7 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl sm:text-3xl font-black text-sky-700 flex items-center gap-2.5">
                <Handshake className="w-7 h-7 text-sky-600" />
                {isEn ? 'Courtesy & Etiquette Rules' : 'Nezaket ve Görgü Kuralları'}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-5">
                <h3 className="font-black text-xl sm:text-2xl text-sky-800 mb-1.5">💬 Nezaket Kuralları</h3>
                <p className="text-base sm:text-lg font-semibold text-slate-700 mb-3 leading-snug">
                  Günlük yaşamda insanlara karşı saygılı, duyarlı ve kibar davranma biçimidir.
                </p>
                <ul className="space-y-2 text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                  <li>• Konuşan kişinin sözünü kesmemek</li>
                  <li>• Sesimizi yükseltmeden konuşmak</li>
                  <li>• Gerektiğinde özür dilemek</li>
                  <li>• Hoş davranışa teşekkür etmek</li>
                  <li>• Sıranın bize gelmesini beklemek</li>
                </ul>
              </div>
              <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-5">
                <h3 className="font-black text-xl sm:text-2xl text-emerald-800 mb-1.5">🍽️ Görgü Kuralları</h3>
                <p className="text-base sm:text-lg font-semibold text-slate-700 mb-3 leading-snug">
                  İnsanların toplum içinde birbirleriyle olan davranışlarını düzenleyen kurallardır.
                </p>
                <ul className="space-y-2 text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                  <li>• Ağzımızda yiyecek varken konuşmamak</li>
                  <li>• Çatal, kaşık ve peçete kullanmak</li>
                  <li>• Sofraya beraber oturup kalkmak</li>
                  <li>• Yemek yerken temizliğe dikkat etmek</li>
                  <li>• Toplu alanlarda temiz ve düzenli olmak</li>
                </ul>
              </div>
            </div>
            <p className="text-lg sm:text-xl font-bold text-slate-800 bg-amber-50 p-4 rounded-2xl border-2 border-amber-200 text-center leading-relaxed">
              Nezaket ve görgü kurallarına uyduğumuzda toplumsal yaşama uygun hareket eder, <strong>huzur içinde</strong> yaşarız.
            </p>
          </div>
        </div>
      )}

      {/* Bitiş Modalı */}
      {finished && (
        <div className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 text-center border-4 border-sky-300"
            style={{ boxShadow: '0 12px 0 #0284C7, 0 24px 48px rgba(0,0,0,0.32)' }}
          >
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center shadow-[0_5px_0_#0369A1]">
              <Sparkles className="w-9 h-9 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-1">
              {isEn ? 'Wonderful Job!' : 'Tebrikler!'}
            </h2>
            <p className="text-sm font-semibold text-slate-600 mb-4">
              {isEn
                ? 'You completed the Courtesy & Etiquette activity!'
                : 'Nezaket ve Görgü Kuralları etkinliğini tamamladın!'}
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
                className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 hover:from-sky-500 hover:to-sky-700 text-white font-black text-sm shadow-[0_4px_0_#0369A1] cursor-pointer flex items-center justify-center gap-1.5"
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

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, RotateCcw, Volume2, Home, ChevronLeft, ChevronRight,
  HelpCircle, Trash2, Check
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';
import { SMARTBOARD_1P_CARD_WRAPPER, SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';

export interface HarfCorbasiWord {
  id: string;
  word: string;
  scrambled: string[];
  hint: string;
  emoji: string;
}

export const HARF_CORBASI_WORDS: HarfCorbasiWord[] = [
  { id: 'hc-1', word: 'ASLAN', scrambled: ['S', 'L', 'A', 'N', 'A'], hint: 'Ormanların kralı olarak bilinen yeleli hayvan', emoji: '🦁' },
  { id: 'hc-2', word: 'GÜNEŞ', scrambled: ['Ş', 'N', 'G', 'E', 'Ü'], hint: 'Dünyamızı ısıtan ve aydınlatan gök cismi', emoji: '☀️' },
  { id: 'hc-3', word: 'TAVŞAN', scrambled: ['Ş', 'A', 'T', 'N', 'V', 'A'], hint: 'Havuç seven, uzun kulaklı sevimli hayvan', emoji: '🐰' },
  { id: 'hc-4', word: 'KİTAP', scrambled: ['P', 'T', 'K', 'İ', 'A'], hint: 'Sayfalarında bilgiler ve maceralar saklayan hazine', emoji: '📚' },
  { id: 'hc-5', word: 'KELEBEK', scrambled: ['E', 'B', 'K', 'L', 'E', 'K', 'E'], hint: 'Tırtıldan dönüşen, rengarenk kanatlı sevimli böcek', emoji: '🦋' },
  { id: 'hc-6', word: 'ŞEMSİYE', scrambled: ['M', 'Ş', 'E', 'Y', 'İ', 'S', 'E'], hint: 'Yağmurlu günlerde bizi ıslanmaktan korur', emoji: '☂️' },
  { id: 'hc-7', word: 'DÜNYA', scrambled: ['N', 'Y', 'D', 'A', 'Ü'], hint: 'Üzerinde yaşadığımız mavi gezegen', emoji: '🌍' },
  { id: 'hc-8', word: 'ELMA', scrambled: ['M', 'A', 'E', 'L'], hint: 'Kırmızı veya yeşil, çok lezzetli vitaminli meyve', emoji: '🍎' },
  { id: 'hc-9', word: 'YILDIZ', scrambled: ['D', 'Z', 'Y', 'I', 'L', 'I'], hint: 'Geceleri gökyüzünde ışıl ışıl parlar', emoji: '⭐' },
  { id: 'hc-10', word: 'BALIK', scrambled: ['L', 'K', 'B', 'I', 'A'], hint: 'Denizlerde ve göllerde yüzen pullu canlı', emoji: '🐟' },
  { id: 'hc-11', word: 'ZÜRAFA', scrambled: ['F', 'Z', 'R', 'A', 'Ü', 'A'], hint: 'Uzun boynuyla ağaçların en tepesine ulaşır', emoji: '🦒' },
  { id: 'hc-12', word: 'PENGUEN', scrambled: ['N', 'P', 'G', 'E', 'U', 'E', 'N'], hint: 'Kutuplarda yaşayan, uçamayan ama usta yüzen kuş', emoji: '🐧' },
  { id: 'hc-13', word: 'GÖKKUŞAĞI', scrambled: ['Ş', 'G', 'Ö', 'K', 'U', 'A', 'K', 'Ğ', 'I'], hint: 'Yağmur sonrası gökyüzünü saran yedi renk', emoji: '🌈' },
  { id: 'hc-14', word: 'ASTRONOT', scrambled: ['T', 'S', 'A', 'R', 'N', 'O', 'O', 'T'], hint: 'Uzay mekiğiyle yıldızlara ve aya yolculuk yapar', emoji: '👨‍🚀' },
  { id: 'hc-15', word: 'KİTAPLIK', scrambled: ['P', 'K', 'L', 'İ', 'T', 'I', 'A', 'K'], hint: 'Kitaplarımızı düzenli yerleştirdiğimiz mobilya', emoji: '📖' },
  { id: 'hc-16', word: 'DİNOZOR', scrambled: ['N', 'Z', 'D', 'O', 'İ', 'R', 'O'], hint: 'Milyonlarca yıl önce yaşamış devasa canlı', emoji: '🦖' },
  { id: 'hc-17', word: 'PUSULA', scrambled: ['L', 'P', 'S', 'U', 'A', 'U'], hint: 'Yönümüzü bulmamızı sağlayan manyetik araç', emoji: '🧭' },
  { id: 'hc-18', word: 'PAPATYA', scrambled: ['T', 'P', 'P', 'A', 'Y', 'A', 'A'], hint: 'Beyaz yapraklı, sarı göbekli narin kır çiçeği', emoji: '🌼' },
  { id: 'hc-19', word: 'DENİZALTI', scrambled: ['Z', 'D', 'T', 'E', 'N', 'İ', 'A', 'L', 'I'], hint: 'Okyanusların derinliklerinde yüzen su altı gemisi', emoji: '🤿' },
  { id: 'hc-20', word: 'TİYATRO', scrambled: ['R', 'T', 'İ', 'O', 'Y', 'A', 'T'], hint: 'Oyuncuların sahnede canlandırdığı gösteri sanatı', emoji: '🎭' },
  { id: 'hc-21', word: 'KARINCA', scrambled: ['R', 'K', 'N', 'A', 'A', 'C', 'I'], hint: 'Çok çalışkan, yuvasına yiyecek taşıyan minik böcek', emoji: '🐜' },
  { id: 'hc-22', word: 'TİMSAH', scrambled: ['M', 'T', 'S', 'İ', 'H', 'A'], hint: 'Nehirlerde yaşayan, güçlü çeneli büyük sürüngen', emoji: '🐊' },
  { id: 'hc-23', word: 'PAPAĞAN', scrambled: ['Ğ', 'P', 'P', 'A', 'A', 'A', 'N'], hint: 'Rengarenk tüyleri olan ve konuşmayı taklit eden kuş', emoji: '🦜' },
  { id: 'hc-24', word: 'ÇİLEK', scrambled: ['L', 'Ç', 'K', 'İ', 'E'], hint: 'Kırmızı renkli, mis kokulu ve çekirdekli yaz meyvesi', emoji: '🍓' },
  { id: 'hc-25', word: 'ŞELALE', scrambled: ['L', 'Ş', 'E', 'E', 'A', 'L'], hint: 'Yüksek kayalıklardan köpük köpük dökülen su', emoji: '🌊' },
  { id: 'hc-26', word: 'KARPUZ', scrambled: ['P', 'K', 'Z', 'A', 'R', 'U'], hint: 'Yazın sofraları süsleyen kocaman, tatlı sulu meyve', emoji: '🍉' },
  { id: 'hc-27', word: 'PORTAKAL', scrambled: ['R', 'P', 'L', 'O', 'T', 'A', 'K', 'A'], hint: 'Turuncu kabuklu, C vitamini zengini kış meyvesi', emoji: '🍊' },
  { id: 'hc-28', word: 'SİNCAP', scrambled: ['C', 'S', 'P', 'İ', 'N', 'A'], hint: 'Ağaçlarda yaşayan, meşe palamudu saklayan sevimli hayvan', emoji: '🐿️' },
  { id: 'hc-29', word: 'KARTAL', scrambled: ['T', 'K', 'R', 'A', 'A', 'L'], hint: 'Keskin gözleriyle göklerde süzülen heybetli avcı kuş', emoji: '🦅' },
  { id: 'hc-30', word: 'YUNUS', scrambled: ['N', 'Y', 'S', 'U', 'U'], hint: 'Denizlerde neşeyle zıplayan akıllı memeli hayvan', emoji: '🐬' },
  { id: 'hc-31', word: 'BİSİKLET', scrambled: ['S', 'B', 'K', 'İ', 'T', 'İ', 'L', 'E'], hint: 'Pedal çevirerek sürdüğümüz iki tekerlekli eğlenceli araç', emoji: '🚲' },
  { id: 'hc-32', word: 'UÇAK', scrambled: ['Ç', 'U', 'K', 'A'], hint: 'Bulutların üzerinde süzülerek şehirleri kavuşturan hava taşıtı', emoji: '✈️' },
  { id: 'hc-33', word: 'ORMAN', scrambled: ['M', 'O', 'N', 'R', 'A'], hint: 'Binlerce ağaç ve hayvanın yaşadığı yemyeşil doğa', emoji: '🌲' },
  { id: 'hc-35', word: 'KÖPEK', scrambled: ['P', 'K', 'K', 'Ö', 'E'], hint: 'İnsanların en sadık ve neşeli koruyucu dostu', emoji: '🐶' },
  { id: 'hc-36', word: 'GÜVERCİN', scrambled: ['R', 'G', 'C', 'Ü', 'İ', 'V', 'N', 'E'], hint: 'Barışın ve özgürlüğün simgesi kanatlı kuş', emoji: '🕊️' },
  { id: 'hc-37', word: 'BALİNA', scrambled: ['L', 'B', 'N', 'A', 'İ', 'A'], hint: 'Okyanusların en büyük devasa memeli canlısı', emoji: '🐋' },
  { id: 'hc-38', word: 'GEZEGEN', scrambled: ['Z', 'G', 'N', 'E', 'G', 'E', 'E'], hint: 'Güneşin çevresinde dönen büyük gök cismi', emoji: '🪐' },
  { id: 'hc-39', word: 'PİYANO', scrambled: ['Y', 'P', 'O', 'İ', 'N', 'A'], hint: 'Siyah ve beyaz tuşlarıyla harika melodiler çalan çalgı', emoji: '🎹' },
  { id: 'hc-40', word: 'KEMAN', scrambled: ['M', 'K', 'N', 'E', 'A'], hint: 'Yay ile çalınan, büyüleyici sesli narin enstrüman', emoji: '🎻' },
  { id: 'hc-41', word: 'TELESKOP', scrambled: ['S', 'T', 'K', 'E', 'P', 'L', 'O', 'E'], hint: 'Uzak yıldızları ve gezegenleri yakından görmemizi sağlar', emoji: '🔭' },
  { id: 'hc-42', word: 'VOLKAN', scrambled: ['L', 'V', 'N', 'O', 'A', 'K'], hint: 'İçinden lavlar ve dumanlar fışkıran yanardağ', emoji: '🌋' },
  { id: 'hc-43', word: 'KANGURU', scrambled: ['G', 'K', 'R', 'A', 'U', 'N', 'U'], hint: 'Yavrusunu karnındaki kesesinde taşıyan zıplayan hayvan', emoji: '🦘' },
  { id: 'hc-44', word: 'YELKENLİ', scrambled: ['K', 'Y', 'N', 'E', 'İ', 'L', 'L', 'E'], hint: 'Rüzgarın gücüyle dalgaları yaran beyaz yelkenli gemi', emoji: '⛵' },
  { id: 'hc-45', word: 'PİRAMİT', scrambled: ['M', 'P', 'T', 'İ', 'A', 'R', 'İ'], hint: 'Eski Mısır krallarının dev taş anıt mezarları', emoji: '🏛️' },
  { id: 'hc-46', word: 'LABİRENT', scrambled: ['R', 'L', 'T', 'A', 'N', 'B', 'E', 'İ'], hint: 'Çıkışını bulması eğlenceli ve zeka gerektiren dolambaçlı yol', emoji: '🌀' },
  { id: 'hc-47', word: 'ŞAMPİYON', scrambled: ['P', 'Ş', 'N', 'A', 'O', 'M', 'Y', 'İ'], hint: 'Yarışmayı ve turnuvayı birincilikle bitiren kazanan', emoji: '🏆' },
  { id: 'hc-48', word: 'TRAKTÖR', scrambled: ['K', 'T', 'R', 'R', 'Ö', 'A', 'T'], hint: 'Tarlaları sürmek için köylerde kullanılan güçlü motorlu araç', emoji: '🚜' },
  { id: 'hc-49', word: 'MIKNATIS', scrambled: ['T', 'M', 'S', 'I', 'I', 'K', 'A', 'N'], hint: 'Demir ve metalleri kendine doğru çeken mucizevi cisim', emoji: '🧲' },
  { id: 'hc-50', word: 'ZEYTİN', scrambled: ['T', 'Z', 'N', 'E', 'İ', 'Y'], hint: 'Kahvaltıların vazgeçilmezi, dalında barış yeşeren meyve', emoji: '🫒' },
  { id: 'hc-51', word: 'BÜLBÜL', scrambled: ['L', 'B', 'B', 'Ü', 'L', 'Ü'], hint: 'Gül dalında en güzel şarkıları söyleyen ötücü kuş', emoji: '🐦' },
  { id: 'hc-52', word: 'GÖKTAŞI', scrambled: ['Ş', 'G', 'I', 'Ö', 'A', 'K', 'T'], hint: 'Uzay boşluğundan atmosfere girip parlayan taş parçası', emoji: '☄️' },
  { id: 'hc-53', word: 'LOKOMOTİF', scrambled: ['M', 'L', 'F', 'O', 'İ', 'K', 'T', 'O', 'O'], hint: 'Tren vagonlarını raylar üzerinde çeken güçlü baş araç', emoji: '🚂' },
  { id: 'hc-54', word: 'RESSAM', scrambled: ['S', 'R', 'M', 'E', 'A', 'S'], hint: 'Fırçası ve tuvaliyle harika tablolar çizen sanatçı', emoji: '🎨' },
  { id: 'hc-55', word: 'FLÜT', scrambled: ['Ü', 'F', 'T', 'L'], hint: 'Üflenerek çalınan delikli ince zarif müzik aleti', emoji: '🪈' },
  { id: 'hc-56', word: 'MERCAN', scrambled: ['C', 'M', 'N', 'E', 'A', 'R'], hint: 'Deniz altını süsleyen renkli ve canlı su altı resifi', emoji: '🪸' },
  { id: 'hc-57', word: 'KAHRAMAN', scrambled: ['R', 'K', 'N', 'A', 'A', 'H', 'M', 'A'], hint: 'Cesaretiyle zorlukların üstesinden gelen iyilik elçisi', emoji: '🦸' },
  { id: 'hc-58', word: 'MACERA', scrambled: ['C', 'M', 'A', 'A', 'R', 'E'], hint: 'Bilinmeyene doğru çıkılan heyecan dolu keşif yolculuğu', emoji: '🧭' },
  { id: 'hc-59', word: 'GİTAR', scrambled: ['T', 'G', 'R', 'İ', 'A'], hint: 'Tellerine dokunularak neşeli şarkılar çalınan enstrüman', emoji: '🎸' },
  { id: 'hc-60', word: 'ÇADIR', scrambled: ['D', 'Ç', 'R', 'A', 'I'], hint: 'Kampta doğayla baş başa uyumak için kurulan kumaş barınak', emoji: '⛺' },
  { id: 'hc-61', word: 'DENİZKABUĞU', scrambled: ['K', 'D', 'Ğ', 'E', 'U', 'N', 'B', 'İ', 'U', 'Z', 'A'], hint: 'Kumsalda bulunan, kulağa tutulduğunda dalga sesi veren kabuk', emoji: '🐚' },
  { id: 'hc-62', word: 'KARTOPU', scrambled: ['T', 'K', 'U', 'A', 'P', 'R', 'O'], hint: 'Kışın kardan yuvarlanarak oynanan eğlenceli oyun aracı', emoji: '⛄' },
  { id: 'hc-63', word: 'UÇURTMA', scrambled: ['R', 'U', 'A', 'Ç', 'M', 'U', 'T'], hint: 'İpi elinde, rüzgarda gökyüzüne doğru dans eden renkli oyuncak', emoji: '🪁' },
  { id: 'hc-64', word: 'HARİTA', scrambled: ['R', 'H', 'A', 'A', 'T', 'İ'], hint: 'Yeryüzünü veya bir ülkeyi kağıt üstünde gösteren rehber çizim', emoji: '🗺️' },
  { id: 'hc-65', word: 'DENİZCİ', scrambled: ['Z', 'D', 'İ', 'E', 'C', 'N', 'İ'], hint: 'Gemisiyle fırtınalara meydan okuyan kaptan dostu', emoji: '⚓' },
  { id: 'hc-66', word: 'SAATKULESİ', scrambled: ['K', 'S', 'İ', 'A', 'S', 'A', 'E', 'T', 'L', 'U'], hint: 'Meydanları süsleyen, zamanı herkese duyuran yüksek kule', emoji: '🕰️' },
  { id: 'hc-67', word: 'BAYRAK', scrambled: ['R', 'B', 'K', 'A', 'A', 'Y'], hint: 'Gökyüzünde gururla dalgalanan ay yıldızlı bağımsızlık simgemiz', emoji: '🇹🇷' },
  { id: 'hc-68', word: 'KUMBARA', scrambled: ['M', 'K', 'A', 'U', 'A', 'B', 'R'], hint: 'Harçlıklarımızı biriktirdiğimiz sevimli tasarruf kutusu', emoji: '🪙' },
  { id: 'hc-69', word: 'FUTBOL', scrambled: ['T', 'F', 'L', 'U', 'O', 'B'], hint: 'Yeşil sahada 11 kişilik takımlarla oynanan popüler top oyunu', emoji: '⚽' },
  { id: 'hc-70', word: 'BASKETBOL', scrambled: ['K', 'B', 'L', 'A', 'O', 'S', 'T', 'E', 'B'], hint: 'Topu potadaki çemberden geçirerek sayı kazanılan spor', emoji: '🏀' }
];

export const getRandomCorbaWords = (count: number = 6): HarfCorbasiWord[] => {
  const shuffled = [...HARF_CORBASI_WORDS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length)).map(item => {
    // Shuffle the letters so each match feels fresh
    const letters = item.word.split('').sort(() => Math.random() - 0.5);
    return { ...item, scrambled: letters };
  });
};

interface HarfCorbasiGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  playerCountMode?: 1 | 2 | 3;
  onSwitchPlayerCountMode?: (mode: 1 | 2 | 3) => void;
  students?: Student[];
  selectedStudentId?: string | null;
  selectedStudentIds?: (string | null)[];
  onSelectStudent?: (id: string | null) => void;
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

type PlayerMode = 1 | 2 | 3;

interface PlayerState {
  id: number;
  name: string;
  colorName: 'rose' | 'blue' | 'emerald';
  score: number;
  wordIndex: number;
  placedLetters: { char: string; poolIndex: number }[];
  usedPoolIndices: number[];
  isSuccess: boolean | null;
  showError: boolean;
}

export const HarfCorbasiGame: React.FC<HarfCorbasiGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  playerCountMode = 1,
  onSwitchPlayerCountMode,
  students,
  selectedStudentId,
  selectedStudentIds,
  onSelectStudent,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted
}) => {
  const [playerMode, setPlayerMode] = useState<PlayerMode>(playerCountMode || 1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [roundWinner, setRoundWinner] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState<boolean>(false);

  const [words, setWords] = useState<HarfCorbasiWord[]>(() => getRandomCorbaWords(6));

  useEffect(() => {
    if (playerCountMode) {
      setPlayerMode(playerCountMode);
    }
  }, [playerCountMode]);

  const triggerSound = useCallback((src: string) => {
    if (soundEnabled && playMp3) {
      try {
        playMp3(src);
      } catch (err) {
        console.error(err);
      }
    }
  }, [soundEnabled, playMp3]);

  // Student selection state
  const [internalSelectedIds, setInternalSelectedIds] = useState<(string | null)[]>([
    selectedStudentIds?.[0] || selectedStudentId || null,
    selectedStudentIds?.[1] || null,
    selectedStudentIds?.[2] || null
  ]);

  useEffect(() => {
    if (selectedStudentIds && selectedStudentIds.length > 0) {
      setInternalSelectedIds([
        selectedStudentIds[0] || null,
        selectedStudentIds[1] || null,
        selectedStudentIds[2] || null
      ]);
    } else if (selectedStudentId !== undefined) {
      setInternalSelectedIds(prev => [selectedStudentId, prev[1] || null, prev[2] || null]);
    }
  }, [selectedStudentIds, selectedStudentId]);

  const effectiveSelectedStudentIds = useMemo(() => {
    if (selectedStudentIds && selectedStudentIds.length > 0) {
      return selectedStudentIds;
    }
    return internalSelectedIds;
  }, [selectedStudentIds, internalSelectedIds]);

  const handleSelectStudentForPlayer = (pIdx: number, studentId: string | null) => {
    setInternalSelectedIds(prev => {
      const updated = [...prev];
      updated[pIdx] = studentId;
      return updated;
    });
    if (onSelectStudentForPlayer) {
      onSelectStudentForPlayer(pIdx, studentId);
    } else if (pIdx === 0 && onSelectStudent) {
      onSelectStudent(studentId);
    }
    triggerSound('/op.mp3');
  };

  const createInitialPlayers = useCallback((count: number): PlayerState[] => {
    const list: PlayerState[] = [];
    const colors: ('rose' | 'blue' | 'emerald')[] = ['rose', 'blue', 'emerald'];
    const names = ['1. Aşçı', '2. Aşçı', '3. Aşçı'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? 'Harf Çorbası Ustası' : names[i],
        colorName: colors[i],
        score: 0,
        wordIndex: 0,
        placedLetters: [],
        usedPoolIndices: [],
        isSuccess: null,
        showError: false
      });
    }
    return list;
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() => createInitialPlayers(playerMode));

  useEffect(() => {
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
  }, [playerMode, createInitialPlayers]);

  const handleSwitchMode = (mode: PlayerMode) => {
    setPlayerMode(mode);
    if (onSwitchPlayerCountMode) {
      onSwitchPlayerCountMode(mode);
    }
    triggerSound('/op.mp3');
  };

  // Click letter from pool to put in soup bowl
  const handlePickLetter = (playerIndex: number, char: string, poolIndex: number) => {
    const p = players[playerIndex];
    if (p.usedPoolIndices.includes(poolIndex) || p.isSuccess || gameOver) return;

    triggerSound('/op.mp3');

    setPlayers(prev => {
      const next = [...prev];
      const target = { ...next[playerIndex] };
      target.placedLetters = [...target.placedLetters, { char, poolIndex }];
      target.usedPoolIndices = [...target.usedPoolIndices, poolIndex];
      target.showError = false;
      next[playerIndex] = target;
      return next;
    });
  };

  // Remove letter from placed word
  const handleRemoveLetter = (playerIndex: number, placedIdx: number) => {
    const p = players[playerIndex];
    if (p.isSuccess || gameOver) return;

    triggerSound('/op.mp3');

    setPlayers(prev => {
      const next = [...prev];
      const target = { ...next[playerIndex] };
      const itemToRemove = target.placedLetters[placedIdx];
      target.placedLetters = target.placedLetters.filter((_, i) => i !== placedIdx);
      target.usedPoolIndices = target.usedPoolIndices.filter(idx => idx !== itemToRemove.poolIndex);
      target.showError = false;
      next[playerIndex] = target;
      return next;
    });
  };

  const handleClearLetters = (playerIndex: number) => {
    triggerSound('/op.mp3');
    setPlayers(prev => {
      const next = [...prev];
      const target = { ...next[playerIndex] };
      target.placedLetters = [];
      target.usedPoolIndices = [];
      target.showError = false;
      next[playerIndex] = target;
      return next;
    });
  };

  const handleCheckWord = (playerIndex: number) => {
    const p = players[playerIndex];
    const currentW = words[p.wordIndex % words.length];
    const assembled = p.placedLetters.map(l => l.char).join('');

    if (assembled === currentW.word) {
      triggerSound('/farklilvl.mp3');
      if (onQuestionAnswered) onQuestionAnswered(true, playerIndex);

      setPlayers(prev => {
        const next = [...prev];
        const target = { ...next[playerIndex] };
        target.isSuccess = true;
        target.score += 15;
        next[playerIndex] = target;
        return next;
      });

      setTimeout(() => {
        setPlayers(prev => {
          const next = [...prev];
          const target = { ...next[playerIndex] };
          const nextIdx = target.wordIndex + 1;

          if (nextIdx >= 4) {
            setGameOver(true);
            setRoundWinner(playerIndex);
            triggerSound('/para.mp3');
            onGameCompleted?.(playerIndex, playerMode);
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          } else {
            target.wordIndex = nextIdx;
            target.placedLetters = [];
            target.usedPoolIndices = [];
            target.isSuccess = null;
            target.showError = false;
          }
          next[playerIndex] = target;
          return next;
        });
      }, 1200);
    } else {
      triggerSound('/hata.mp3');
      if (onQuestionAnswered) onQuestionAnswered(false, playerIndex);

      setPlayers(prev => {
        const next = [...prev];
        const target = { ...next[playerIndex] };
        target.showError = true;
        next[playerIndex] = target;
        return next;
      });

      setTimeout(() => {
        setPlayers(prev => {
          const next = [...prev];
          next[playerIndex] = { ...next[playerIndex], showError: false };
          return next;
        });
      }, 800);
    }
  };

  const handleResetGame = () => {
    setWords(getRandomCorbaWords(6));
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
    triggerSound('/op.mp3');
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-sky-100 text-[#14213D]"
    >
      <ActivityBackground theme="doga" />

      {/* Main Game Area */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-1.5 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0">
        {playerMode === 1 && players[0] ? (() => {
          const sPlayer = players[0];
          const currentW = words[sPlayer.wordIndex % words.length];
          const sStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;
          const theme = getCleanArithmeticTheme(0);

          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              <div className={SMARTBOARD_1P_CARD_WRAPPER}>
                <div className={`flex flex-col ${theme.cardBg} border-[2.5px] ${theme.cardBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl justify-between overflow-hidden min-h-0 relative ${SMARTBOARD_1P_CARD_HEIGHT}`}>

                  {/* FLUSH WHITE HEADER */}
                  <div className={`bg-white border-b-2 ${theme.headerBorder} px-3 sm:px-4 py-2 flex items-center justify-between gap-2 shrink-0`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {sStudent ? (
                        <div
                          className={`w-8 h-8 rounded-full bg-gradient-to-br ${sStudent.avatarBg || 'from-amber-400 to-yellow-500'} border-2 border-[#3B82F6] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shrink-0`}
                          title={`Aktif Öğrenci: ${sStudent.name}`}
                        >
                          {sStudent.avatar}
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#EFF6FF] border-2 border-[#3B82F6] text-[#1D4ED8] font-black text-xs sm:text-sm flex items-center justify-center shrink-0">
                          1
                        </div>
                      )}
                      <div className="flex items-center min-w-0 gap-1.5">
                        <span className={`font-black text-sm sm:text-base ${theme.headerAccent} truncate`}>
                          {sStudent ? sStudent.name : '1. Öğrenci'}
                        </span>
                        <span className="text-slate-400 font-bold">•</span>
                        <span className="text-xs sm:text-sm font-extrabold text-[#14213D] truncate">
                          {sPlayer.wordIndex + 1}/4 • Harf Çorbası
                        </span>
                      </div>
                    </div>
                    <div className="bg-white border-2 border-[#1E293B] rounded-xl px-2.5 py-0.5 flex flex-col items-center justify-center leading-none min-w-[54px] shrink-0">
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">PUAN</span>
                      <span className={`text-sm font-black ${theme.headerAccent}`}>{sPlayer.score}</span>
                    </div>
                  </div>

                  {/* CENTER CANVAS */}
                  <div className="flex-1 flex items-stretch justify-center p-2.5 sm:p-4 min-h-0 w-full overflow-hidden">
                    <div
                      className={`relative flex-1 rounded-2xl bg-white border-2 ${
                        sPlayer.showError ? 'border-[#E11D48] animate-shake' : sPlayer.isSuccess ? 'border-[#00B84B]' : 'border-[#BFDBFE]'
                      } shadow-xs p-3 sm:p-5 flex flex-col items-center justify-between text-center overflow-hidden min-h-0 w-full gap-3`}
                    >
                      {/* İpucu Rozeti */}
                      <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#FFF8EE] border-2 border-[#F97316] shadow-xs shrink-0">
                        <span className="text-2xl sm:text-3xl shrink-0">{currentW.emoji}</span>
                        <span className="text-sm sm:text-base md:text-lg font-black text-[#14213D]">{currentW.hint}</span>
                      </div>

                      {/* Oluşturulan Kelime Yuvaları */}
                      <div className="flex flex-col items-center justify-center my-auto gap-2.5">
                        <div className="text-xs sm:text-sm md:text-base font-extrabold text-[#14213D]">
                          🍲 Harfleri tıkla, doğru kelimeyi oluştur:
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                          {Array.from({ length: currentW.word.length }).map((_, idx) => {
                            const placed = sPlayer.placedLetters[idx];
                            return (
                              <button
                                key={idx}
                                onClick={() => placed && handleRemoveLetter(0, idx)}
                                className={`w-12 sm:w-14 md:w-16 h-14 sm:h-16 md:h-18 rounded-2xl font-black text-2xl sm:text-3xl md:text-4xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                                  sPlayer.isSuccess
                                    ? 'bg-[#00B84B] text-white border-emerald-400 shadow-md scale-105'
                                    : placed
                                    ? 'bg-[#1A73F8] text-white border-[#155FE0] shadow-sm hover:scale-105 active:scale-95'
                                    : 'bg-[#F3F8FF] border-dashed border-[#93C5FD] text-transparent hover:border-[#3B82F6]'
                                }`}
                              >
                                {placed ? placed.char : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Çorbadaki Harfler */}
                      <div className="w-full shrink-0 flex flex-col items-center gap-2">
                        <div className="text-xs sm:text-sm font-black text-center text-[#1D4ED8] uppercase tracking-widest">
                          ÇORBADAKİ HARFLER
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                          {currentW.scrambled.map((char, poolIdx) => {
                            const isUsed = sPlayer.usedPoolIndices.includes(poolIdx);
                            return (
                              <button
                                key={poolIdx}
                                disabled={isUsed || sPlayer.isSuccess !== null}
                                onClick={() => handlePickLetter(0, char, poolIdx)}
                                className={`w-11 sm:w-13 md:w-15 h-13 sm:h-15 md:h-17 rounded-2xl font-black text-xl sm:text-2xl md:text-3xl transition-all shadow-sm cursor-pointer active:scale-95 ${
                                  isUsed
                                    ? 'opacity-25 bg-slate-200 border border-slate-300 text-slate-400 pointer-events-none'
                                    : 'bg-[#FF6B00] hover:bg-[#E05E00] text-white border-2 border-[#E05E00] hover:scale-105'
                                }`}
                              >
                                {char}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* FLUSH WHITE BOTTOM DOCK */}
                  <div className={`bg-white border-t ${theme.footerBorder} p-2.5 sm:p-3.5 flex items-center gap-2.5 shrink-0 w-full`}>
                    <button
                      onClick={() => handleClearLetters(0)}
                      disabled={sPlayer.placedLetters.length === 0 || sPlayer.isSuccess !== null}
                      className="px-4 py-2.5 sm:py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#14213D] text-xs sm:text-sm font-black transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 border border-slate-300 active:scale-95"
                      title="Harfleri Temizle"
                    >
                      <RotateCcw size={16} />
                      <span>Temizle</span>
                    </button>
                    <button
                      onClick={() => handleCheckWord(0)}
                      disabled={sPlayer.placedLetters.length !== currentW.word.length || sPlayer.isSuccess !== null}
                      className="flex-1 py-2.5 sm:py-3 rounded-2xl bg-[#00B84B] hover:bg-[#009E3F] text-white font-black text-sm sm:text-base md:text-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 uppercase tracking-wider active:scale-95"
                    >
                      <Check size={20} /> KONTROL ET
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
        <div className={`w-full flex-1 grid gap-2 sm:gap-2.5 ${
          playerMode === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : playerMode === 2 ? 'grid-cols-2' : 'grid-cols-3'
        } min-h-0 items-stretch`}>
          {players.map((player, pIdx) => {
            const currentW = words[player.wordIndex % words.length];
            const pStudent = effectiveSelectedStudentIds[pIdx]
              ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
              : null;
            const displayName = pStudent ? pStudent.name : player.name;
            const theme = getCleanArithmeticTheme(pIdx);

            return (
              <div
                key={player.id}
                className={`rounded-2xl sm:rounded-3xl border-[2.5px] ${theme.cardBg} ${theme.cardBorder} flex flex-col justify-between shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden`}
              >
                {/* FLUSH WHITE HEADER */}
                <div className={`bg-white border-b-2 ${theme.headerBorder} px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2 shrink-0`}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`font-black text-xs sm:text-sm ${theme.headerAccent} truncate`}>
                      {displayName}
                    </span>
                    <span className="text-[10px] sm:text-xs font-extrabold text-slate-500 shrink-0">
                      • {player.wordIndex + 1}/4
                    </span>
                  </div>
                  <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2 py-0.5 flex flex-col items-center leading-none min-w-[44px] shrink-0">
                    <span className="text-[8px] font-black text-slate-500 uppercase">PUAN</span>
                    <span className={`text-xs font-black ${theme.headerAccent}`}>{player.score}</span>
                  </div>
                </div>

                {/* CENTER */}
                <div className="flex-1 flex flex-col justify-between p-2 gap-2 min-h-0 overflow-y-auto">
                  <div className="bg-white border border-[#FED7AA] rounded-xl p-1.5 flex items-center gap-2 shrink-0">
                    <div className="w-8 h-8 rounded-lg bg-[#FFF8EE] border border-[#FDBA74] flex items-center justify-center text-xl shrink-0">
                      {currentW.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[9px] uppercase font-black text-[#EA580C] tracking-wider">İpucu</div>
                      <div className="text-xs sm:text-sm text-[#14213D] font-bold leading-tight truncate">
                        {currentW.hint}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`p-2 sm:p-2.5 rounded-2xl bg-white border-2 ${
                      player.showError ? 'border-[#E11D48] animate-shake' : player.isSuccess ? 'border-[#00B84B]' : 'border-[#BFDBFE]'
                    } flex-1 min-h-0 flex flex-col items-center justify-center gap-2`}
                  >
                    <div className="text-[11px] font-bold text-[#14213D]">
                      🍲 Harfleri tıkla, doğru kelimeyi yaz:
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {Array.from({ length: currentW.word.length }).map((_, idx) => {
                        const placed = player.placedLetters[idx];
                        return (
                          <button
                            key={idx}
                            onClick={() => placed && handleRemoveLetter(pIdx, idx)}
                            className={`w-8 sm:w-10 h-9 sm:h-11 rounded-xl font-black text-base sm:text-xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                              player.isSuccess
                                ? 'bg-[#00B84B] text-white border-emerald-400 scale-105'
                                : placed
                                ? `${theme.btnBg} ${theme.btnBorder} text-white hover:scale-105`
                                : 'bg-[#F3F8FF] border-dashed border-[#93C5FD] text-transparent'
                            }`}
                          >
                            {placed ? placed.char : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="shrink-0">
                    <div className="text-[10px] text-center font-black text-[#1D4ED8] mb-1 uppercase">
                      Çorbadaki Harfler
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
                      {currentW.scrambled.map((char, poolIdx) => {
                        const isUsed = player.usedPoolIndices.includes(poolIdx);
                        return (
                          <button
                            key={poolIdx}
                            disabled={isUsed || player.isSuccess !== null}
                            onClick={() => handlePickLetter(pIdx, char, poolIdx)}
                            className={`w-8 sm:w-9 h-9 sm:h-10 rounded-xl font-black text-sm sm:text-lg transition-all shadow-xs cursor-pointer active:scale-95 ${
                              isUsed
                                ? 'opacity-25 bg-slate-200 border border-slate-300 text-slate-400 pointer-events-none'
                                : 'bg-[#FF6B00] hover:bg-[#E05E00] text-white border border-[#E05E00]'
                            }`}
                          >
                            {char}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* FLUSH WHITE BOTTOM DOCK */}
                <div className={`bg-white border-t ${theme.footerBorder} p-2 flex items-center gap-2 shrink-0`}>
                  <button
                    onClick={() => handleClearLetters(pIdx)}
                    disabled={player.placedLetters.length === 0 || player.isSuccess !== null}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14213D] border border-slate-300 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40"
                    title="Harfleri Temizle"
                  >
                    <RotateCcw size={13} />
                    <span className="hidden xs:inline">Temizle</span>
                  </button>
                  <button
                    onClick={() => handleCheckWord(pIdx)}
                    disabled={player.placedLetters.length !== currentW.word.length || player.isSuccess !== null}
                    className="flex-1 py-1.5 rounded-xl bg-[#00B84B] hover:bg-[#009E3F] text-white font-black text-xs sm:text-sm shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                  >
                    <Check size={16} /> KONTROL ET
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </main>

      {/* Student Avatar Dock (Single Row) */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
          <StudentAvatarDock
            students={students}
            currentGrade={2}
            playerCount={playerMode}
            selectedStudentIds={effectiveSelectedStudentIds}
            onSelectStudentForPlayer={handleSelectStudentForPlayer}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={triggerSound}
          />
        </div>
      )}

      {/* Victory Modal */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/55 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-[0_20px_50px_rgba(15,23,42,0.28)] text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF8EE] border-2 border-[#F97316] flex items-center justify-center text-3xl shadow-sm">
              🍲
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#EA580C] uppercase">
              Harf Çorbası Hazır!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              Kelimeleri ustalıkla çözdün ve lezzetli harf çorbalarını afiyetle pişirdin!
            </p>

            <div className="w-full flex items-center justify-center gap-2 py-2">
              {players.map((p, idx) => {
                const st = effectiveSelectedStudentIds[idx]
                  ? students?.find(s => s.id === effectiveSelectedStudentIds[idx])
                  : null;
                return (
                  <div key={p.id} className="flex-1 bg-[#F3F8FF] border border-[#BFDBFE] rounded-xl p-2">
                    <span className="text-[11px] block font-bold text-slate-600 truncate">
                      {st ? st.name : p.name}
                    </span>
                    <span className="text-base font-black text-[#1D4ED8]">{p.score} P</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <button
                onClick={handleResetGame}
                className="flex-1 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs sm:text-sm shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={15} /> Tekrar Oyna
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14213D] font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                Menüye Dön
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

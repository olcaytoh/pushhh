import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Play, Pause, Eye, Zap, Triangle, ArrowRight, CheckCircle2, AlertCircle, Shuffle } from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type ReadTab = 'takistoskop' | 'piramit' | 'goz';
type WordTier = 1 | 2 | 3;
type StageMode = 'auto' | WordTier;

interface FlashCardItem {
  target: string;
  distractors: [string, string, string];
  tier: WordTier;
}

const FLASH_1_WORD: FlashCardItem[] = [
  { tier: 1, target: 'KELEBEK', distractors: ['KELER', 'KELEPÇE', 'BEBEK'] },
  { tier: 1, target: 'GÖKKUŞAĞI', distractors: ['GÖKYÜZÜ', 'KUŞAK', 'GÖLGE'] },
  { tier: 1, target: 'KÜTÜPHANE', distractors: ['KÜTÜK', 'HASTANE', 'KİTAPLIK'] },
  { tier: 1, target: 'MATEMATİK', distractors: ['MEKANİK', 'MANTIK', 'METRE'] },
  { tier: 1, target: 'CUMHURİYET', distractors: ['CEMİYET', 'HÜRRİYET', 'CÜMLE'] },
  { tier: 1, target: 'BİLGİSAYAR', distractors: ['BİLGİN', 'SAYILAR', 'BİLİM'] },
  { tier: 1, target: 'PENCERE', distractors: ['TENCERE', 'PERDE', 'PENÇE'] },
  { tier: 1, target: 'ARKADAŞLIK', distractors: ['ARKADAŞ', 'KARDEŞLİK', 'AĞAÇLIK'] },
  { tier: 1, target: 'MEVSİMLER', distractors: ['MEYVELER', 'MİSAFİR', 'MESLEKLER'] },
  { tier: 1, target: 'ÖĞRETMEN', distractors: ['ÖĞRENCİ', 'ÖĞRETİM', 'ÖNERME'] },
  { tier: 1, target: 'PORTAKAL', distractors: ['PANTOLON', 'PARMAK', 'PASTANE'] },
  { tier: 1, target: 'KAPLUMBAĞA', distractors: ['KARINCA', 'KAPLAN', 'KURBAĞA'] },
  { tier: 1, target: 'ASTRONOT', distractors: ['OTOBÜS', 'ATLETİZM', 'ATÖLYE'] },
  { tier: 1, target: 'HELİKOPTER', distractors: ['HAREKETLİ', 'HARİTA', 'HEKİM'] },
  { tier: 1, target: 'ÇİKOLATA', distractors: ['ÇİÇEKÇİ', 'ÇİLEKLİ', 'ÇANTALI'] },
  { tier: 1, target: 'İLKBAHAR', distractors: ['SONBAHAR', 'İLKOKUL', 'BAHÇELER'] },
  { tier: 1, target: 'GEZEGEN', distractors: ['GEZİNTİ', 'GECELEYİN', 'GELENEK'] },
  { tier: 1, target: 'YILDIZLAR', distractors: ['YILDIRIM', 'YILLARCA', 'YALNIZCA'] },
  { tier: 1, target: 'ŞEMSİYE', distractors: ['ŞEFTALİ', 'ŞEKERLİ', 'ŞELALE'] },
  { tier: 1, target: 'PAPAĞAN', distractors: ['PAPATYA', 'PATATES', 'PARLAMA'] },
  { tier: 1, target: 'UÇURTMA', distractors: ['UÇAKLAR', 'UĞURBÖCEĞİ', 'UNUTMA'] },
  { tier: 1, target: 'BİSİKLET', distractors: ['BİLEZİK', 'BİLMECE', 'BİSKÜVİ'] },
  { tier: 1, target: 'SANDALYE', distractors: ['SANDAL', 'SALINCAK', 'SANATÇI'] },
  { tier: 1, target: 'DİNOZOR', distractors: ['DİKKATLİ', 'DİNLENME', 'DİYALOG'] },
  { tier: 1, target: 'YELKENLİ', distractors: ['YELPAZE', 'YENİLİK', 'YETENEK'] },
  { tier: 1, target: 'KAHRAMAN', distractors: ['KARAMAN', 'KAHVALTI', 'KARANLIK'] },
  { tier: 1, target: 'DENİZALTI', distractors: ['DENİZYILDIZI', 'DENİZCİ', 'DERİNLİK'] },
  { tier: 1, target: 'İSTASYON', distractors: ['İSTİKLAL', 'İSTANBUL', 'İŞARET'] },
  { tier: 1, target: 'KARDELEN', distractors: ['KARDEŞİM', 'KARADENİZ', 'KARAKTER'] },
  { tier: 1, target: 'MÜHENDİS', distractors: ['MÜZİSYEN', 'MÜDÜRLÜK', 'MÜCADELE'] },
  { tier: 1, target: 'MİKROSKOP', distractors: ['MİKROFON', 'MİMARLIK', 'MİSAFİR'] },
  { tier: 1, target: 'TEKNOLOJİ', distractors: ['TELEVİZYON', 'TELEFON', 'TEMİZLİK'] },
  { tier: 1, target: 'GÜLÜMSEME', distractors: ['GÜLÜŞME', 'GÜZELLEŞME', 'GÜNEŞLENME'] },
  { tier: 1, target: 'OYUNCAK', distractors: ['OYUNCULAR', 'OKULDAK', 'OTURAK'] },
  { tier: 1, target: 'KIVILCIM', distractors: ['KIRLANGIÇ', 'KIRMIZI', 'KISALTMA'] },
  { tier: 1, target: 'MANDALİNA', distractors: ['MANZARA', 'MARANGOZ', 'MAKARNA'] },
  { tier: 1, target: 'KARINCALAR', distractors: ['KARTALLAR', 'KARANFİL', 'KARPUZLAR'] },
  { tier: 1, target: 'BİLMECE', distractors: ['BİLEKLİK', 'BİLDİRİM', 'BİRİKİM'] },
  { tier: 1, target: 'ÇALIŞKAN', distractors: ['ÇALIŞMA', 'ÇANTACI', 'ÇİÇEKLİK'] },
  { tier: 1, target: 'PAYLAŞMAK', distractors: ['PARLAMAK', 'PLANLAMAK', 'PATLAMAK'] },
  { tier: 1, target: 'DOĞASEVER', distractors: ['DOĞRULUK', 'DONDURMA', 'DOLUNAY'] },
  { tier: 1, target: 'GÖKYÜZÜ', distractors: ['GÖZLÜKLÜ', 'GÖRÜNTÜ', 'GÖLGELE'] },
];

const FLASH_2_WORDS: FlashCardItem[] = [
  { tier: 2, target: 'GÜNEŞLİ GÜN', distractors: ['GÜZEL GÜN', 'GÜNEŞLİ YAZ', 'BULUTLU GÜN'] },
  { tier: 2, target: 'KİTAP OKU', distractors: ['KİTAP YAZ', 'DERGİ OKU', 'KİTAP AÇ'] },
  { tier: 2, target: 'YEŞİL ORMAN', distractors: ['YEŞİL YAPRAK', 'GENİŞ ORMAN', 'SERİN ORMAN'] },
  { tier: 2, target: 'MAVİ DENİZ', distractors: ['MAVİ BULUT', 'DERİN DENİZ', 'SAKİN DENİZ'] },
  { tier: 2, target: 'SICAK EKMEK', distractors: ['TAZE EKMEK', 'SICAK ÇORBA', 'SICAK SİMİT'] },
  { tier: 2, target: 'PARLAK YILDIZ', distractors: ['PARLAK GÜNEŞ', 'KÜÇÜK YILDIZ', 'PARLAK AY'] },
  { tier: 2, target: 'TATLI ELMA', distractors: ['KIRMIZI ELMA', 'TATLI ARMUT', 'TATLI ÇİLEK'] },
  { tier: 2, target: 'KOŞAN TAVŞAN', distractors: ['BEYAZ TAVŞAN', 'KOŞAN CEYLAN', 'HIZLI TAVŞAN'] },
  { tier: 2, target: 'RENKLİ BALON', distractors: ['BÜYÜK BALON', 'RENKLİ KALEM', 'UÇAN BALON'] },
  { tier: 2, target: 'TEMİZ SINIF', distractors: ['GENİŞ SINIF', 'TEMİZ OKUL', 'DÜZENLİ SINIF'] },
  { tier: 2, target: 'BÜYÜK GEMİ', distractors: ['BEYAZ GEMİ', 'BÜYÜK TREN', 'HIZLI GEMİ'] },
  { tier: 2, target: 'SABAH RÜZGÂRI', distractors: ['AKŞAM RÜZGÂRI', 'SABAH GÜNEŞİ', 'SERİN RÜZGÂR'] },
  { tier: 2, target: 'NEŞELİ ÇOCUK', distractors: ['AKILLI ÇOCUK', 'NEŞELİ OYUN', 'GÜLER ÇOCUK'] },
  { tier: 2, target: 'KARLI DAĞLAR', distractors: ['YÜCE DAĞLAR', 'KARLI YOLLAR', 'SİSLİ DAĞLAR'] },
  { tier: 2, target: 'UÇAN KUŞLAR', distractors: ['KÜÇÜK KUŞLAR', 'UÇAN BALON', 'BEYAZ KUŞLAR'] },
  { tier: 2, target: 'TAZE ÇİLEK', distractors: ['TATLI ÇİLEK', 'TAZE KİRAZ', 'TAZE MEYVE'] },
  { tier: 2, target: 'KÜÇÜK KEDİ', distractors: ['SEVGİLİ KEDİ', 'KÜÇÜK KÖPEK', 'BEYAZ KEDİ'] },
  { tier: 2, target: 'HIZLI TREN', distractors: ['UZUN TREN', 'HIZLI UÇAK', 'HIZLI GEMİ'] },
  { tier: 2, target: 'GÜZEL MASAL', distractors: ['UZUN MASAL', 'GÜZEL ŞARKI', 'YENİ MASAL'] },
  { tier: 2, target: 'BEYAZ BULUT', distractors: ['BÜYÜK BULUT', 'BEYAZ KAR', 'MAVİ BULUT'] },
  { tier: 2, target: 'BİLİM MERKEZİ', distractors: ['SPOR MERKEZİ', 'BİLİM KİTABI', 'SANAT MERKEZİ'] },
  { tier: 2, target: 'ALTIN MADALYA', distractors: ['GÜMÜŞ MADALYA', 'ALTIN KUPA', 'ALTIN YILDIZ'] },
  { tier: 2, target: 'KIRMIZI OTOBÜS', distractors: ['SARI OTOBÜS', 'KIRMIZI ARABA', 'BÜYÜK OTOBÜS'] },
  { tier: 2, target: 'YILDIZLI GECE', distractors: ['AYDINLIK GECE', 'YILDIZLI GÖK', 'SESSİZ GECE'] },
  { tier: 2, target: 'BAHAR ÇİÇEĞİ', distractors: ['YAZ ÇİÇEĞİ', 'BAHAR YAĞMURU', 'ORMAN ÇİÇEĞİ'] },
  { tier: 2, target: 'OYUN BAHÇESİ', distractors: ['OKUL BAHÇESİ', 'OYUN ALANI', 'ÇİÇEK BAHÇESİ'] },
  { tier: 2, target: 'OKUL ÇANTASI', distractors: ['SPOR ÇANTASI', 'OKUL SERVİSİ', 'RENKLİ ÇANTA'] },
  { tier: 2, target: 'MÜZİK DERSİ', distractors: ['RESİM DERSİ', 'MÜZİK ODASI', 'TÜRKÇE DERSİ'] },
  { tier: 2, target: 'SU DAMLASI', distractors: ['YAĞMUR DAMLASI', 'SU BARDAĞI', 'KAR TANESİ'] },
  { tier: 2, target: 'SONBAHAR YAPRAĞI', distractors: ['SARI YAPRAK', 'SONBAHAR RÜZGÂRI', 'ÇINAR YAPRAĞI'] },
  { tier: 2, target: 'GÜLER YÜZ', distractors: ['TATLI SÖZ', 'GÜZEL GÖZ', 'AÇIK YÜZ'] },
  { tier: 2, target: 'SEVGİLİ DOSTUM', distractors: ['DEĞERLİ DOSTUM', 'SEVGİLİ ANNEM', 'CANIM DOSTUM'] },
];

const FLASH_3_WORDS: FlashCardItem[] = [
  { tier: 3, target: 'MAVİ GÖKYÜZÜ PARLIYOR', distractors: ['MAVİ DENİZ PARLIYOR', 'AÇIK GÖKYÜZÜ PARLIYOR', 'MAVİ GÖKYÜZÜ GÜLDÜ'] },
  { tier: 3, target: 'HER GÜN OKU', distractors: ['HER SABAH OKU', 'HER GÜN YAZ', 'HER AKŞAM OKU'] },
  { tier: 3, target: 'KÜÇÜK KUŞ UÇTU', distractors: ['BEYAZ KUŞ UÇTU', 'KÜÇÜK KUŞ ÖTTÜ', 'KÜÇÜK KELEBEK UÇTU'] },
  { tier: 3, target: 'ÇOCUKLAR PARKTA OYNADI', distractors: ['ÇOCUKLAR BAHÇEDE OYNADI', 'ÇOCUKLAR PARKTA KOŞTU', 'ARKADAŞLAR PARKTA OYNADI'] },
  { tier: 3, target: 'YENİ KİTAP ALDIM', distractors: ['YENİ DEFTER ALDIM', 'GÜZEL KİTAP ALDIM', 'YENİ KİTAP OKUDUM'] },
  { tier: 3, target: 'SICAK GÜNEŞ DOĞDU', distractors: ['PARLAK GÜNEŞ DOĞDU', 'SICAK GÜNEŞ BATTI', 'SICAK YAZ GELDİ'] },
  { tier: 3, target: 'RENKLİ KELEBEK KONDU', distractors: ['SARI KELEBEK KONDU', 'RENKLİ KELEBEK UÇTU', 'RENKLİ KUŞ KONDU'] },
  { tier: 3, target: 'TATLI KARPUZ YEDİK', distractors: ['SOĞUK KARPUZ YEDİK', 'TATLI KAVUN YEDİK', 'TATLI KARPUZ ALDIK'] },
  { tier: 3, target: 'BÜYÜK GEMİ GELDİ', distractors: ['BEYAZ GEMİ GELDİ', 'BÜYÜK TREN GELDİ', 'BÜYÜK GEMİ GİTTİ'] },
  { tier: 3, target: 'HIZLI TREN GEÇTİ', distractors: ['UZUN TREN GEÇTİ', 'HIZLI UÇAK GEÇTİ', 'HIZLI TREN DURDU'] },
  { tier: 3, target: 'BAHÇEDE ÇİÇEKLER AÇTI', distractors: ['PARKTA ÇİÇEKLER AÇTI', 'BAHÇEDE GÜLLER AÇTI', 'BAHÇEDE AĞAÇLAR BÜYÜDÜ'] },
  { tier: 3, target: 'BEYAZ KAR YAĞDI', distractors: ['SOĞUK KAR YAĞDI', 'BEYAZ KAR ERİDİ', 'SERT YAĞMUR YAĞDI'] },
  { tier: 3, target: 'SEVGİYLE DERS ÇALIŞ', distractors: ['DİKKATLE DERS ÇALIŞ', 'SEVGİYLE KİTAP OKU', 'NEŞEYLE DERS ÇALIŞ'] },
  { tier: 3, target: 'OKULA ERKEN GELDİM', distractors: ['SINIFA ERKEN GELDİM', 'OKULA KOŞARAK GELDİM', 'OKULA ERKEN GİTTİM'] },
  { tier: 3, target: 'DENİZDE BALIKLAR YÜZDÜ', distractors: ['GÖLDE BALIKLAR YÜZDÜ', 'DENİZDE GEMİLER YÜZDÜ', 'DENİZDE BALIKLAR ZIPLA'] },
  { tier: 3, target: 'GÜZEL RESİM ÇİZDİM', distractors: ['RENKLİ RESİM ÇİZDİM', 'GÜZEL ŞİİR YAZDIM', 'GÜZEL RESİM BOYADIM'] },
  { tier: 3, target: 'AKILLI TAVŞAN KOŞTU', distractors: ['HIZLI TAVŞAN KOŞTU', 'AKILLI TİLKİ KOŞTU', 'AKILLI TAVŞAN ZIPLADI'] },
  { tier: 3, target: 'TEMİZ HAVA ALDIK', distractors: ['SERİN HAVA ALDIK', 'TEMİZ SU İÇTİK', 'TEMİZ HAVA SEVDİK'] },
  { tier: 3, target: 'SARI YAPRAKLAR DÖKÜLDÜ', distractors: ['KURU YAPRAKLAR DÖKÜLDÜ', 'SARI ÇİÇEKLER DÖKÜLDÜ', 'SARI YAPRAKLAR UÇTU'] },
  { tier: 3, target: 'ANNEM PASTA YAPTI', distractors: ['ANNEM BÖREK YAPTI', 'ABLAM PASTA YAPTI', 'ANNEM PASTA ALDI'] },
  { tier: 3, target: 'SABAH SPOR YAPTIK', distractors: ['AKŞAM SPOR YAPTIK', 'SABAH YÜRÜYÜŞ YAPTIK', 'SABAH OYUN OYNADIK'] },
  { tier: 3, target: 'KIRMIZI BALON UÇTU', distractors: ['MAVİ BALON UÇTU', 'KIRMIZI BALON PATLADI', 'KIRMIZI UÇURTMA UÇTU'] },
  { tier: 3, target: 'GECE YILDIZLAR PARLADI', distractors: ['AKŞAM YILDIZLAR PARLADI', 'GECE AY PARLADI', 'GECE IŞIKLAR PARLADI'] },
  { tier: 3, target: 'DOĞAYI HEP KORUYALIM', distractors: ['ORMANI HEP KORUYALIM', 'DOĞAYI ÇOK SEVELİM', 'ÇEVREYİ HEP KORUYALIM'] },
  { tier: 3, target: 'ARKADAŞLARIMLA OYUN OYNADIM', distractors: ['KARDEŞİMLE OYUN OYNADIM', 'ARKADAŞLARIMLA DERS ÇALIŞTIM', 'ARKADAŞLARIMLA ŞARKI SÖYLEDİM'] },
  { tier: 3, target: 'DÜZENLİ KİTAP OKURUM', distractors: ['HERGÜN KİTAP OKURUM', 'DÜZENLİ YAZI YAZARIM', 'DÜZENLİ SPOR YAPARIM'] },
];

const TIER_BANKS: Record<WordTier, FlashCardItem[]> = {
  1: FLASH_1_WORD,
  2: FLASH_2_WORDS,
  3: FLASH_3_WORDS,
};

const PYRAMIDS: string[][] = [
  [
    'Güneş',
    'Sıcak güneş',
    'Sabah sıcak güneş',
    'Parlak sabah sıcak güneş',
    'Gökyüzünde parlak güneş doğdu',
    'Kuşlar neşeyle dallarda şarkı söyledi',
    'Çocuklar okula gülümseyerek birlikte yürüdü',
  ],
  [
    'Kitap',
    'Yeni kitap',
    'Renkli yeni kitap',
    'Çok güzel renkli kitap',
    'Her akşam düzenli kitap okurum',
    'Yeni kelimeler öğrenmek beni mutlu eder',
    'Hızlı ve anlayarak okumak her gün gelişir',
  ],
  [
    'Deniz',
    'Mavi deniz',
    'Sakin mavi deniz',
    'Dalgalı serin mavi deniz',
    'Beyaz martılar denizde süzülüyor',
    'Küçük yelkenli rüzgârla hızla ilerliyor',
    'Ufuk çizgisinde güneş yavaşça batıyor',
  ],
  [
    'Orman',
    'Yeşil orman',
    'Serin yeşil orman',
    'Büyük serin yeşil orman',
    'Ağaçların arasında sincaplar oynuyor',
    'Temiz ormanda kuş sesleri yankılanıyor',
    'Doğayı korumak hepimizin en güzel görevidir',
  ],
  [
    'Uzay',
    'Derin uzay',
    'Yıldızlı derin uzay',
    'Parlak yıldızlı derin uzay',
    'Gezegenler güneşin etrafında dönüyor',
    'Meraklı astronotlar gökyüzünü dikkatle inceliyor',
    'Bilim sayesinde evrenin sırlarını keşfediyoruz',
  ],
  [
    'Bahar',
    'Güzel bahar',
    'Çiçekli güzel bahar',
    'Renkli çiçekli güzel bahar',
    'Kelebekler papatyaların üstüne konuyor',
    'Ilık rüzgârla tüm bahçeler mis gibi kokuyor',
    'Çocuklar parkta uçurtmalarını gökyüzüne salıyor',
  ],
  [
    'Dostluk',
    'Güçlü dostluk',
    'Samimi güçlü dostluk',
    'Paylaşımcı samimi güçlü dostluk',
    'İyi arkadaşlar birbirine her zaman destek olur',
    'Sevgi ve saygı sınıfımızı daha mutlu yapar',
    'Birlikte çalışınca en zor görevler bile kolaylaşır',
  ],
  [
    'Bilim',
    'Meraklı bilim',
    'Eğlenceli meraklı bilim',
    'Sürekli gelişen meraklı bilim',
    'Öğrenciler deney yaparak yeni bilgiler keşfeder',
    'Soru sormak ve araştırmak zihnimizi güçlendirir',
    'Her büyük icat küçük bir merakla başlamıştır',
  ],
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTierForProgress(stageMode: StageMode, completedCount: number): WordTier {
  if (stageMode !== 'auto') return stageMode;
  if (completedCount < 4) return 1;
  if (completedCount < 9) return 2;
  return 3;
}

export const HizliOkumaGame: React.FC<NewActivityCommonProps> = ({
  grade,
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students,
  selectedStudentIds,
  onSelectStudentForPlayer,
  onOpenRoster,
  onAnswerRecorded,
}) => {
  const [tab, setTab] = useState<ReadTab>('takistoskop');
  const [score, setScore] = useState(0);

  // Takistoskop - Kademeli 1 / 2 / 3 kelime + tekrarsız karıştırılmış deste
  const [flashMs, setFlashMs] = useState<number>(grade <= 2 ? 900 : 500);
  const [stageMode, setStageMode] = useState<StageMode>('auto');
  const [completedRounds, setCompletedRounds] = useState<number>(0);

  const decksRef = useRef<Record<WordTier, FlashCardItem[]>>({
    1: shuffleArray(FLASH_1_WORD),
    2: shuffleArray(FLASH_2_WORDS),
    3: shuffleArray(FLASH_3_WORDS),
  });
  const lastTargetRef = useRef<Record<WordTier, string | null>>({
    1: null,
    2: null,
    3: null,
  });

  const drawNextCard = useCallback((tier: WordTier): { card: FlashCardItem; options: string[] } => {
    let deck = decksRef.current[tier];
    if (deck.length === 0) {
      deck = shuffleArray(TIER_BANKS[tier]);
      if (deck.length > 1 && deck[0].target === lastTargetRef.current[tier]) {
        [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
      }
    }
    const [card, ...rest] = deck;
    decksRef.current[tier] = rest;
    lastTargetRef.current[tier] = card.target;
    return {
      card,
      options: shuffleArray([card.target, ...card.distractors]),
    };
  }, []);

  const [activeRound, setActiveRound] = useState<{ card: FlashCardItem; options: string[] }>(() =>
    drawNextCard(1)
  );
  const [flashPhase, setFlashPhase] = useState<'ready' | 'showing' | 'choose'>('ready');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [flashFeedback, setFlashFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const flashTimer = useRef<number | null>(null);

  // Piramit
  const [pyramidIdx, setPyramidIdx] = useState(0);
  const [activeRow, setActiveRow] = useState(0);

  // Göz takip
  const [eyeRunning, setEyeRunning] = useState(false);
  const [eyePattern, setEyePattern] = useState<'horizontal' | 'infinity' | 'zigzag'>('horizontal');
  const [eyeSpeed, setEyeSpeed] = useState<number>(1.2);
  const [eyePos, setEyePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const rafRef = useRef<number | null>(null);

  const currentFlash = activeRound.card;
  const flashOptions = activeRound.options;

  useEffect(() => {
    return () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!eyeRunning || tab !== 'goz') {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = ((now - start) / 1000) * eyeSpeed;
      let x = 50;
      let y = 50;
      if (eyePattern === 'horizontal') {
        x = 50 + Math.sin(t * 2.2) * 42;
        y = 25 + ((Math.floor(t * 0.7) % 3) * 25);
      } else if (eyePattern === 'infinity') {
        x = 50 + Math.sin(t * 1.8) * 40;
        y = 50 + Math.sin(t * 3.6) * 26;
      } else {
        const cycle = (t * 0.8) % 1;
        x = 12 + ((t * 38) % 76);
        y = 18 + cycle * 64;
      }
      setEyePos({ x, y });
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [eyeRunning, eyePattern, eyeSpeed, tab]);

  const handleStageModeChange = (nextMode: StageMode) => {
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    setStageMode(nextMode);
    const nextTier = getTierForProgress(nextMode, completedRounds);
    setActiveRound(drawNextCard(nextTier));
    setFlashPhase('ready');
    setSelectedChoice(null);
    setFlashFeedback(null);
    playMp3?.('/op.mp3');
  };

  const startFlash = () => {
    playMp3?.('/op.mp3');
    setFlashFeedback(null);
    setSelectedChoice(null);
    setFlashPhase('showing');
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      setFlashPhase('choose');
    }, flashMs);
  };

  const handleFlashPick = (choice: string) => {
    if (flashFeedback) return;
    setSelectedChoice(choice);
    const nextCompleted = completedRounds + 1;
    setCompletedRounds(nextCompleted);

    if (choice === currentFlash.target) {
      playMp3?.('/alkis.mp3');
      const bonus = currentFlash.tier === 3 ? 25 : currentFlash.tier === 2 ? 20 : 15;
      setScore((s) => s + bonus);
      onAnswerRecorded?.(true, 0);
      const levelUpMsg =
        stageMode === 'auto' && nextCompleted === 4
          ? ' Harika! Şimdi 2 kelimelik aşamaya geçiyorsun!'
          : stageMode === 'auto' && nextCompleted === 9
          ? ' Muhteşem! Şimdi 3 kelimelik ustalık aşamasına geçiyorsun!'
          : '';
      setFlashFeedback({
        ok: true,
        text: `Süper gözler! Doğru yanıt: ${currentFlash.target}.${levelUpMsg}`,
      });
      if (nextCompleted % 4 === 0) {
        confetti({ particleCount: 45, spread: 55, origin: { y: 0.65 } });
      }
    } else {
      playMp3?.('/yanlis.mp3');
      onAnswerRecorded?.(false, 0);
      setFlashFeedback({
        ok: false,
        text: `Ekranda "${currentFlash.target}" görünmüştü. Sonraki kartta dikkatle bak!`,
      });
    }
  };

  const handleNextFlash = () => {
    const nextTier = getTierForProgress(stageMode, completedRounds);
    setActiveRound(drawNextCard(nextTier));
    setFlashPhase('ready');
    setSelectedChoice(null);
    setFlashFeedback(null);
    playMp3?.('/op.mp3');
  };

  const tierLabel =
    currentFlash.tier === 1
      ? 'Aşama 1 • Tek Kelime'
      : currentFlash.tier === 2
      ? 'Aşama 2 • İki Kelime'
      : 'Aşama 3 • Üç Kelime';

  const flashTextSizeClass =
    currentFlash.tier === 1
      ? 'text-4xl sm:text-6xl md:text-7xl'
      : currentFlash.tier === 2
      ? 'text-3xl sm:text-5xl md:text-6xl'
      : 'text-2xl sm:text-4xl md:text-5xl';

  return (
    <NewActivityShell
      title="Hızlı Okuma ve Göz Egzersizi"
      subject="Türkçe"
      grade={grade}
      score={score}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={() => {
        if (flashTimer.current) window.clearTimeout(flashTimer.current);
        decksRef.current = {
          1: shuffleArray(FLASH_1_WORD),
          2: shuffleArray(FLASH_2_WORDS),
          3: shuffleArray(FLASH_3_WORDS),
        };
        setCompletedRounds(0);
        const startTier = getTierForProgress(stageMode, 0);
        setActiveRound(drawNextCard(startTier));
        setFlashPhase('ready');
        setSelectedChoice(null);
        setFlashFeedback(null);
        setActiveRow(0);
        setEyeRunning(false);
      }}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      headerCenter={
        <div className="inline-flex rounded-xl bg-[#EFF6FF] p-1 border border-[#BFDBFE] flex-wrap">
          <button
            type="button"
            onClick={() => setTab('takistoskop')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer transition ${
              tab === 'takistoskop' ? 'bg-[#1A73F8] text-white shadow-sm' : 'text-[#1D4ED8] hover:bg-[#DBEAFE]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Takistoskop
          </button>
          <button
            type="button"
            onClick={() => setTab('piramit')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer transition ${
              tab === 'piramit' ? 'bg-[#1A73F8] text-white shadow-sm' : 'text-[#1D4ED8] hover:bg-[#DBEAFE]'
            }`}
          >
            <Triangle className="w-3.5 h-3.5" /> Kelime Piramidi
          </button>
          <button
            type="button"
            onClick={() => setTab('goz')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black inline-flex items-center gap-1 cursor-pointer transition ${
              tab === 'goz' ? 'bg-[#1A73F8] text-white shadow-sm' : 'text-[#1D4ED8] hover:bg-[#DBEAFE]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Göz Takip
          </button>
        </div>
      }
    >
      {tab === 'takistoskop' && (
        <div className="h-full flex flex-col items-center justify-center gap-3 sm:gap-4 py-1 max-w-4xl mx-auto">
          {/* Üst Kontrol Barı: Süre + Kelime Sayısı Aşaması */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-[#BFDBFE] rounded-2xl px-3 py-2 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-600 uppercase mr-1">Süre:</span>
              {[1200, 800, 500, 300].map((ms) => (
                <button
                  key={ms}
                  type="button"
                  onClick={() => setFlashMs(ms)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black tabular-nums border cursor-pointer transition ${
                    flashMs === ms
                      ? 'bg-[#1A73F8] text-white border-[#1D4ED8] shadow-xs'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {ms} ms
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-600 uppercase mr-1">Zorluk:</span>
              {(
                [
                  { id: 'auto', label: 'Otomatik (1→2→3)' },
                  { id: 1, label: '1 Kelime' },
                  { id: 2, label: '2 Kelime' },
                  { id: 3, label: '3 Kelime' },
                ] as const
              ).map((st) => (
                <button
                  key={String(st.id)}
                  type="button"
                  onClick={() => handleStageModeChange(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black border cursor-pointer transition ${
                    stageMode === st.id
                      ? 'bg-[#1A73F8] text-white border-[#1D4ED8] shadow-xs'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Odak Kutusu — Ferah beyaz Zihinden Toplama yüzeyi + iri koyu lacivert Lexend yazı */}
          <div className="w-full min-h-[190px] sm:min-h-[225px] md:min-h-[250px] bg-white border-2 border-[#3B82F6] rounded-3xl shadow-[0_6px_20px_rgba(59,130,246,0.12)] flex flex-col items-center justify-center relative px-5 py-6">
            <div className="absolute top-3 left-4 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] font-black text-xs sm:text-sm tracking-wide">
              {tierLabel}
            </div>
            <div className="absolute top-3.5 w-3.5 h-3.5 rounded-full bg-[#FF6B00] ring-4 ring-[#FFEDD5]" />
            <div className="absolute top-3 right-4 px-2.5 py-1 rounded-full bg-[#1E293B] text-white font-black text-xs tabular-nums">
              Tur #{completedRounds + 1}
            </div>

            {flashPhase === 'ready' && (
              <div className="flex flex-col items-center gap-3">
                <p className="text-slate-600 font-bold text-sm sm:text-lg text-center">
                  Üstteki turuncu noktaya odaklan ve hazır olunca başlat!
                </p>
                <button
                  type="button"
                  onClick={startFlash}
                  className="px-8 py-4 rounded-2xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xl sm:text-2xl shadow-[0_4px_0_rgba(29,78,216,0.55)] inline-flex items-center gap-2.5 cursor-pointer active:scale-95 transition"
                >
                  <Play className="w-6 h-6" />
                  {currentFlash.tier === 1
                    ? 'Kelimeyi Göster'
                    : currentFlash.tier === 2
                    ? '2 Kelimeyi Göster'
                    : '3 Kelimeyi Göster'}
                </button>
              </div>
            )}
            {flashPhase === 'showing' && (
              <span
                className={`${flashTextSizeClass} font-reading font-black text-[#14213D] tracking-wide text-center leading-tight`}
              >
                {currentFlash.target}
              </span>
            )}
            {flashPhase === 'choose' && (
              <span className="text-xl sm:text-3xl font-reading font-black text-[#1D4ED8] text-center">
                {currentFlash.tier === 1
                  ? 'Ekranda hangi kelime belirdi?'
                  : 'Ekranda hangi kelime grubu belirdi?'}
              </span>
            )}
          </div>

          {flashPhase === 'choose' && (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white border-2 border-[#BFDBFE] rounded-2xl p-3">
              {flashOptions.map((opt) => {
                const isTarget = opt === currentFlash.target;
                const isSelected = selectedChoice === opt;
                let optClass =
                  'bg-[#1A73F8] hover:bg-[#155FE0] active:bg-[#104CC2] border-transparent text-white shadow-[0_3px_0_rgba(29,78,216,0.55)]';

                if (flashFeedback) {
                  if (isTarget) {
                    optClass = 'bg-emerald-500 border-emerald-600 text-white shadow-[0_3px_0_rgba(5,150,105,0.55)] scale-[1.01]';
                  } else if (isSelected && !isTarget) {
                    optClass = 'bg-rose-500 border-rose-600 text-white shadow-[0_3px_0_rgba(225,29,72,0.55)]';
                  } else {
                    optClass = 'bg-slate-200 border-slate-300 text-slate-500 opacity-70';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(flashFeedback)}
                    onClick={() => handleFlashPick(opt)}
                    className={`py-4 sm:py-5 px-5 rounded-xl border-2 font-reading font-black text-lg sm:text-2xl cursor-pointer transition active:scale-[0.98] ${optClass}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {flashFeedback && (
            <div
              className={`w-full rounded-2xl p-3.5 sm:p-4 border-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                flashFeedback.ok
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-rose-50 border-rose-400 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm sm:text-lg font-reading">
                {flashFeedback.ok ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
                )}
                <span>{flashFeedback.text}</span>
              </div>
              <button
                type="button"
                onClick={handleNextFlash}
                className="shrink-0 px-5 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer shadow-[0_3px_0_rgba(29,78,216,0.55)]"
              >
                Sonraki Kart <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'piramit' && (
        <div className="max-w-4xl mx-auto py-1 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 className="text-lg sm:text-2xl font-black text-[#14213D]">
              Ortadaki çizgiye bakarak her satırı tek bakışta oku!
            </h2>
            <span className="px-3 py-1 rounded-xl bg-white border-2 border-[#93C5FD] text-[#1D4ED8] font-black text-xs sm:text-sm">
              Piramit {pyramidIdx + 1} / {PYRAMIDS.length}
            </span>
          </div>

          <div className="relative bg-white border-2 border-[#3B82F6] rounded-3xl p-4 sm:p-6 shadow-[0_6px_20px_rgba(59,130,246,0.12)] space-y-2 overflow-hidden">
            {/* Dikey Odak Çizgisi */}
            <div className="pointer-events-none absolute top-4 bottom-4 left-1/2 -translate-x-1/2 w-0.5 bg-rose-400/70" />

            {PYRAMIDS[pyramidIdx].map((line, idx) => {
              const isCurrent = idx === activeRow;
              return (
                <button
                  key={line}
                  type="button"
                  onClick={() => setActiveRow(idx)}
                  className={`relative z-10 w-full py-2.5 sm:py-3 px-4 rounded-xl text-center font-reading transition cursor-pointer ${
                    isCurrent
                      ? 'bg-[#EFF6FF] border-2 border-[#3B82F6] text-[#14213D] font-black text-xl sm:text-2xl md:text-3xl shadow-xs'
                      : 'text-slate-600 font-bold text-base sm:text-xl hover:bg-[#F3F8FF]'
                  }`}
                >
                  {line}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                setPyramidIdx((p) => (p + 1) % PYRAMIDS.length);
                setActiveRow(0);
              }}
              className="px-5 py-3 rounded-2xl bg-white hover:bg-[#EFF6FF] border-2 border-[#93C5FD] text-[#1D4ED8] font-black text-sm sm:text-base shadow-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" /> Farklı Piramit
            </button>
            <button
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                if (activeRow + 1 < PYRAMIDS[pyramidIdx].length) {
                  setActiveRow((r) => r + 1);
                } else {
                  setPyramidIdx((p) => (p + 1) % PYRAMIDS.length);
                  setActiveRow(0);
                  setScore((s) => s + 15);
                }
              }}
              className="px-7 py-3.5 rounded-2xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-base sm:text-lg shadow-[0_4px_0_rgba(29,78,216,0.55)] cursor-pointer"
            >
              {activeRow + 1 < PYRAMIDS[pyramidIdx].length ? 'Sonraki Satıra İn ↓' : 'Yeni Piramide Geç →'}
            </button>
          </div>
        </div>
      )}

      {tab === 'goz' && (
        <div className="max-w-5xl mx-auto py-1 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-[#BFDBFE] rounded-2xl px-3 py-2 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'horizontal', label: 'Satır Takibi' },
                  { id: 'infinity', label: 'Sonsuzluk (∞)' },
                  { id: 'zigzag', label: 'Zikzak' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setEyePattern(p.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black border cursor-pointer transition ${
                    eyePattern === p.id
                      ? 'bg-[#1A73F8] text-white border-[#1D4ED8]'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { val: 0.75, label: 'Yavaş' },
                { val: 1.25, label: 'Orta' },
                { val: 1.9, label: 'Hızlı' },
              ].map((sp) => (
                <button
                  key={sp.label}
                  type="button"
                  onClick={() => setEyeSpeed(sp.val)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black border cursor-pointer transition ${
                    eyeSpeed === sp.val
                      ? 'bg-[#1E293B] text-white border-[#1E293B]'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setEyeRunning((r) => !r)}
                className="px-4 py-1.5 rounded-xl bg-[#00B84B] hover:bg-[#00A140] text-white font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer shadow-[0_2px_0_rgba(5,150,105,0.55)]"
              >
                {eyeRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {eyeRunning ? 'Durdur' : 'Başlat'}
              </button>
            </div>
          </div>

          <div className="relative w-full h-80 sm:h-96 bg-white rounded-3xl border-2 border-[#3B82F6] shadow-[0_6px_20px_rgba(59,130,246,0.12)] overflow-hidden">
            <div className="absolute top-3 inset-x-0 text-center text-sm sm:text-base font-extrabold text-[#1D4ED8]">
              Başını sabit tut, yalnızca gözlerinle parlak noktayı takip et!
            </div>
            <div
              style={{ left: `${eyePos.x}%`, top: `${eyePos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-[#1A73F8] to-[#FF6B00] border-4 border-white shadow-[0_0_24px_rgba(26,115,248,0.55)]"
            />
          </div>
        </div>
      )}
    </NewActivityShell>
  );
};

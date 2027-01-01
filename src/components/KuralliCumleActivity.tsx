import React, { useState, useEffect, useCallback, useMemo, useRef, useLayoutEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, CheckCircle2, RotateCcw, Shuffle, HelpCircle, 
  Volume2, ArrowRight, ArrowLeft, Trophy, Star, Award, 
  GripVertical, ChevronLeft, ChevronRight, Home, Heart, XCircle
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import { GRADE_SENTENCES, SentenceData } from '../data/kuralliCumleData';
import { speakTurkish } from '../utils/turkishSpeech';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';
import { SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';

export type GradeLevel = 1 | 2 | 3 | 4;

export interface KuralliCumleActivityProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  initialGrade?: number;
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

interface WordItem {
  id: string;
  text: string;
}

// Fisher-Yates shuffle that ensures the scrambled words are NOT already in correct order
function shuffleWords(words: string[]): WordItem[] {
  let items = words.map((w, idx) => ({ id: `${idx}-${w}`, text: w }));
  let isIdentical = true;
  let attempts = 0;

  while (isIdentical && attempts < 20) {
    attempts++;
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    // Check if exactly equals original
    isIdentical = items.every((item, i) => item.text === words[i]);
  }
  return items;
}

// ---------------------------------------------------------------------------
// TÜRKÇE KURALLI CÜMLE DOĞRULAMA SİSTEMİ
// Türkçe söz diziminde yüklem cümlenin sonunda yer alır; yüklemden önceki
// sözcük öbekleri (özne, nesne, yer/zaman tamlayıcıları) anlam bozulmadan
// yer değiştirebilir (Örn: "Yemekten önce ellerimi yıkarım" = "Ellerimi yemekten önce yıkarım").
// ---------------------------------------------------------------------------
interface SentenceRule {
  chunks: string[][];
  verb: string[];
}

const SENTENCE_RULES: Record<string, SentenceRule> = {
  'ali elma yedi': { chunks: [['ali'], ['elma']], verb: ['yedi'] },
  'kedi süt içti': { chunks: [['kedi'], ['süt']], verb: ['içti'] },
  'güneş neşeyle doğdu': { chunks: [['güneş'], ['neşeyle']], verb: ['doğdu'] },
  'ayşe kitap okudu': { chunks: [['ayşe'], ['kitap']], verb: ['okudu'] },
  'kuşlar gökyüzünde uçtu': { chunks: [['kuşlar'], ['gökyüzünde']], verb: ['uçtu'] },
  'çöpleri çöpe atarım': { chunks: [['çöpleri'], ['çöpe']], verb: ['atarım'] },
  'hayvanları çok severim': { chunks: [['hayvanları'], ['çok']], verb: ['severim'] },
  'herkese dürüst olurum': { chunks: [['herkese'], ['dürüst']], verb: ['olurum'] },
  'arkadaşımla oyuncaklarımı güzelce paylaşırım': { chunks: [['arkadaşımla'], ['oyuncaklarımı'], ['güzelce']], verb: ['paylaşırım'] },
  'odamı akşamları düzenli topluyorum': { chunks: [['odamı'], ['akşamları'], ['düzenli']], verb: ['topluyorum'] },
  'öğretmenimi sınıfta sessizce dinlerim': { chunks: [['öğretmenimi'], ['sınıfta'], ['sessizce']], verb: ['dinlerim'] },
  'arkadaşıma yardım etmeyi severim': { chunks: [['arkadaşıma'], ['yardım', 'etmeyi']], verb: ['severim'] },
  'sabahları günaydın demeyi unutmam': { chunks: [['sabahları'], ['günaydın', 'demeyi']], verb: ['unutmam'] },
  'arkadaşımın kalbini asla kırmam': { chunks: [['arkadaşımın', 'kalbini'], ['asla']], verb: ['kırmam'] },
  'hata yapınca özür dilerim': { chunks: [['hata', 'yapınca']], verb: ['özür', 'dilerim'] },
  'kapıyı çalarak içeri girerim': { chunks: [['kapıyı', 'çalarak'], ['içeri']], verb: ['girerim'] },
  'yemekten önce ellerimi yıkarım': { chunks: [['yemekten', 'önce'], ['ellerimi']], verb: ['yıkarım'] },
  'görevlerimi zamanında yerine getiririm': { chunks: [['görevlerimi'], ['zamanında']], verb: ['yerine', 'getiririm'] },
  'hayvanları çok şefkatle severim': { chunks: [['hayvanları'], ['çok', 'şefkatle']], verb: ['severim'] },
  'arkadaşımın oyununa saygı duyarım': { chunks: [['arkadaşımın', 'oyununa']], verb: ['saygı', 'duyarım'] },
  'başkalarının eşyalarını izinsiz almam': { chunks: [['başkalarının', 'eşyalarını'], ['izinsiz']], verb: ['almam'] },
  'çevreyi her zaman korurum': { chunks: [['çevreyi'], ['her', 'zaman']], verb: ['korurum'] },
  'güzel sözler söylemeyi severim': { chunks: [['güzel', 'sözler'], ['söylemeyi']], verb: ['severim'] },
  'sıramı sabırla sessizce beklerim': { chunks: [['sıramı'], ['sabırla'], ['sessizce']], verb: ['beklerim'] },
  'arkadaşımla güzel oyunlar kurarım': { chunks: [['arkadaşımla'], ['güzel', 'oyunlar']], verb: ['kurarım'] },
  'herkese karşı dürüst olurum': { chunks: [['herkese', 'karşı'], ['dürüst']], verb: ['olurum'] },
  'çöpleri her zaman çöpe atarım': { chunks: [['çöpleri'], ['her', 'zaman'], ['çöpe']], verb: ['atarım'] },
  'büyüklere her zaman saygı duyarım': { chunks: [['büyüklere'], ['her', 'zaman']], verb: ['saygı', 'duyarım'] },
  'küçük sincap ceviz topladı': { chunks: [['küçük', 'sincap'], ['ceviz']], verb: ['topladı'] },
  'çocuklar bahçede hızlıca koştu': { chunks: [['çocuklar'], ['bahçede'], ['hızlıca']], verb: ['koştu'] },
  'annem balkondaki çiçekleri suladı': { chunks: [['annem'], ['balkondaki', 'çiçekleri']], verb: ['suladı'] },
  'can rengarenk resimler çizdi': { chunks: [['can'], ['rengarenk', 'resimler']], verb: ['çizdi'] },
  'cesur astronot uzay gemisine bindi': { chunks: [['cesur', 'astronot'], ['uzay', 'gemisine']], verb: ['bindi'] },
  'yavru köpek sokakta top oynadı': { chunks: [['yavru', 'köpek'], ['sokakta'], ['top']], verb: ['oynadı'] },
  'öğretmenimiz sınıfta yeni şarkı öğretti': { chunks: [['öğretmenimiz'], ['sınıfta'], ['yeni', 'şarkı']], verb: ['öğretti'] },
  'yeşil dinozor ormanda meyveleri yedi': { chunks: [['yeşil', 'dinozor'], ['ormanda'], ['meyveleri']], verb: ['yedi'] },
  'çalışkan karıncalar yuvalarına buğday taşıdı': { chunks: [['çalışkan', 'karıncalar'], ['yuvalarına'], ['buğday']], verb: ['taşıdı'] },
  'görevlerimi her gün zamanında yaparım': { chunks: [['görevlerimi'], ['her', 'gün'], ['zamanında']], verb: ['yaparım'] },
  'gözlemci çocuklar gökyüzünde parlak yıldızları inceledi': { chunks: [['gözlemci', 'çocuklar'], ['gökyüzünde'], ['parlak', 'yıldızları']], verb: ['inceledi'] },
  'sevimli sincap meşe ağacına fındık sakladı': { chunks: [['sevimli', 'sincap'], ['meşe', 'ağacına'], ['fındık']], verb: ['sakladı'] },
  'akıllı kütüphaneci raflardaki kitapları özenle dizdi': { chunks: [['akıllı', 'kütüphaneci'], ['raflardaki', 'kitapları'], ['özenle']], verb: ['dizdi'] },
  'yetenekli ressam tuvale harika manzaralar çizdi': { chunks: [['yetenekli', 'ressam'], ['tuvale'], ['harika', 'manzaralar']], verb: ['çizdi'] },
  'cesur dağcı karlı zirveye gururla tırmandı': { chunks: [['cesur', 'dağcı'], ['karlı', 'zirveye'], ['gururla']], verb: ['tırmandı'] },
  'deniz feneri karanlıkta gemilere yol gösterdi': { chunks: [['deniz', 'feneri'], ['karanlıkta'], ['gemilere']], verb: ['yol', 'gösterdi'] },
  'akıllı robot fabrikada parçaları başarıyla birleştirdi': { chunks: [['akıllı', 'robot'], ['fabrikada'], ['parçaları'], ['başarıyla']], verb: ['birleştirdi'] },
  'neşeli yunuslar masmavi denizde birlikte dans etti': { chunks: [['neşeli', 'yunuslar'], ['masmavi', 'denizde'], ['birlikte']], verb: ['dans', 'etti'] },
  'bahçıvan özenle toprağa küçük fidanlar dikti': { chunks: [['bahçıvan'], ['özenle'], ['toprağa'], ['küçük', 'fidanlar']], verb: ['dikti'] },
  'kaptan fırtınalı denizde gemisini güvenle limana yanaştırdı': { chunks: [['kaptan'], ['fırtınalı', 'denizde'], ['gemisini'], ['güvenle'], ['limana']], verb: ['yanaştırdı'] },
  'meraklı bilim insanı laboratuvarda buluşlar yaptı': { chunks: [['meraklı', 'bilim', 'insanı'], ['laboratuvarda'], ['buluşlar']], verb: ['yaptı'] },
  'arkadaşımla oyuncaklarımı her zaman güzelce paylaşırım': { chunks: [['arkadaşımla'], ['oyuncaklarımı'], ['her', 'zaman'], ['güzelce']], verb: ['paylaşırım'] },
  'uzay aracı kızıl gezegen yüzeyine güvenle indi': { chunks: [['uzay', 'aracı'], ['kızıl', 'gezegen', 'yüzeyine'], ['güvenle']], verb: ['indi'] },
  'yaratıcı mimar orman yoluna yeşil köprü inşa etti': { chunks: [['yaratıcı', 'mimar'], ['orman', 'yoluna'], ['yeşil', 'köprü']], verb: ['inşa', 'etti'] },
  'sevimli penguenler buzlu tepelerden denize doğru kaydı': { chunks: [['sevimli', 'penguenler'], ['buzlu', 'tepelerden'], ['denize', 'doğru']], verb: ['kaydı'] },
  'arkeologlar antik kentte binlerce yıllık eserler buldu': { chunks: [['arkeologlar'], ['antik', 'kentte'], ['binlerce', 'yıllık', 'eserler']], verb: ['buldu'] },
  'genç mühendis okul için eğitici bir oyun geliştirdi': { chunks: [['genç', 'mühendis'], ['okul', 'için'], ['eğitici', 'bir', 'oyun']], verb: ['geliştirdi'] },
  'dalgıç rengarenk resiflerde nadir deniz canlılarını fotoğrafladı': { chunks: [['dalgıç'], ['rengarenk', 'resiflerde'], ['nadir', 'deniz', 'canlılarını']], verb: ['fotoğrafladı'] }
};

function matchesAnyChunkPermutation(prefixWords: string[], chunks: string[][]): boolean {
  if (chunks.length === 0) {
    return prefixWords.length === 0;
  }
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (prefixWords.length >= chunk.length) {
      let chunkMatches = true;
      for (let c = 0; c < chunk.length; c++) {
        if (prefixWords[c] !== chunk[c]) {
          chunkMatches = false;
          break;
        }
      }
      if (chunkMatches) {
        const remainingPrefix = prefixWords.slice(chunk.length);
        const remainingChunks = chunks.filter((_, idx) => idx !== i);
        if (matchesAnyChunkPermutation(remainingPrefix, remainingChunks)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function checkSentenceCorrectness(
  userWords: string[], 
  sentence: SentenceData
): { isMatch: boolean; feedbackHint?: string } {
  const clean = (w: string) => w.toLocaleLowerCase('tr-TR').trim().replace(/^[.,!?;:\"\'’]+|[.,!?;:\"\'’]+$/g, '');
  const u = userWords.map(clean).filter(Boolean);
  const c = sentence.correctWords.map(clean).filter(Boolean);

  // 1. Birebir tam doğru sıralama eşleşmesi
  if (u.join(' ') === c.join(' ')) {
    return { isMatch: true };
  }

  // 2. Parça (öbek) kural tablosu kontrolü
  const canonicalKey = c.join(' ');
  const rule = SENTENCE_RULES[canonicalKey];

  const v = sentence.verbWords
    ? sentence.verbWords.map(clean)
    : rule
    ? rule.verb.map(clean)
    : [clean(sentence.correctWords[sentence.correctWords.length - 1])];

  if (u.length >= v.length) {
    const userVerb = u.slice(-v.length);
    const verbMatches = userVerb.every((w, i) => w === v[i]);

    if (verbMatches) {
      const prefix = u.slice(0, -v.length);

      // 2a. Belirlenen öbek permütasyonları ile kontrol
      if (rule) {
        const cList = rule.chunks.map(chunk => chunk.map(clean));
        if (matchesAnyChunkPermutation(prefix, cList)) {
          return { isMatch: true };
        }
      }

      // 2b. Genel Türkçe Kurallı Cümle Kontrolü:
      // Türkçe ilkokul müfredatında yüklemi sonda olan cümleler kurallı cümledir.
      // Tüm kelimeler eksiksiz yer alıyorsa ve yüklem sondaysa geçerli kabul edilir.
      if (u.length === c.length) {
        const userSorted = [...prefix].sort().join(' ');
        const expectedPrefix = c.slice(0, -v.length);
        const expectedSorted = [...expectedPrefix].sort().join(' ');
        if (userSorted === expectedSorted) {
          return { isMatch: true };
        }
      }
    }
  }

  // 3. Eşleşmediyse pedagojik ipucu hazırla
  const targetVerb = v.join(' ');
  const userLastWord = u[u.length - 1];
  const targetLastWord = clean(v[v.length - 1]);

  if (!userLastWord || userLastWord !== targetLastWord) {
    return {
      isMatch: false,
      feedbackHint: `💡 İpucu: Kurallı cümlede iş, oluş, hareket bildiren eylem (yüklem) cümlenin EN SONUNDA yer alır! "${targetVerb}" sözcüğünü en sona koymayı dene.`
    };
  }

  return {
    isMatch: false,
    feedbackHint: `💡 İpucu: Yüklem sonda ancak kelime sıralamasını gözden geçirmen gerekiyor. Kelimelerin yerini değiştirerek tekrar dene!`
  };
}


// ---------------------------------------------------------------------------
// TrimmedImg: PNG'nin sağ/solundaki SAYDAM boşlukları otomatik kırpar.
// Lokomotif ve vagonların önündeki/arkasındaki boş alan silinir, tren kısalır.
// (Yalnızca yatayda kırpar; yükseklik ve vagon üstü yazı konumu değişmez.)
// ---------------------------------------------------------------------------
const trimCache = new Map<string, Promise<string | null>>();
function trimTransparentX(src: string): Promise<string | null> {
  const cached = trimCache.get(src);
  if (cached) return cached;
  const p = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return resolve(null);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, w, h).data;
        let minX = w;
        let maxX = -1;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 16) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
            }
          }
        }
        if (maxX < minX || (minX === 0 && maxX === w - 1)) return resolve(null);
        const cw = maxX - minX + 1;
        const out = document.createElement('canvas');
        out.width = cw;
        out.height = h;
        const octx = out.getContext('2d');
        if (!octx) return resolve(null);
        octx.drawImage(c, minX, 0, cw, h, 0, 0, cw, h);
        resolve(out.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  trimCache.set(src, p);
  return p;
}

const TrimmedImg: React.FC<React.ImgHTMLAttributes<HTMLImageElement> & { src: string }> = ({ src, style, ...rest }) => {
  const [trimmed, setTrimmed] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let alive = true;
    trimTransparentX(src).then((r) => {
      if (!alive) return;
      setTrimmed(r);
      setDone(true);
    });
    return () => { alive = false; };
  }, [src]);
  return <img src={trimmed ?? src} style={{ ...style, opacity: done ? undefined : 0 }} {...rest} />;
};

// ---------------------------------------------------------------------------
// FitTrain: 2 / 3 oyunculu modda treni, bulunduğu kutuya SIĞACAK şekilde
// otomatik ölçekler. Gerekirse treni 2-4 satıra böler (lokomotif + vagonlar),
// hangi düzen daha büyük ölçek veriyorsa onu seçer. Kutu boyutu değişince
// (pencere, 2↔3 oyuncu, kelime sayısı) kendiliğinden yeniden hesaplar.
// ---------------------------------------------------------------------------
interface FitTrainItem {
  key: string;
  node: React.ReactNode;
}

const FitTrain: React.FC<{
  items: FitTrainItem[];
  className?: string;
  gapX?: number;
  gapY?: number;
  maxScale?: number;
}> = ({ items, className = '', gapX = 6, gapY = 4, maxScale = 1.35 }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [layout, setLayout] = useState({ rows: 1, scale: 1, ready: false });
  const count = items.length;

  const recompute = useCallback(() => {
    const box = boxRef.current;
    if (!box || count === 0) return;
    const aw = box.clientWidth - 12;
    const ah = box.clientHeight - 8;
    if (aw <= 0 || ah <= 0) return;

    const nodes = itemRefs.current.slice(0, count);
    if (nodes.some(n => !n)) return;
    const widths = nodes.map(n => (n as HTMLDivElement).offsetWidth);
    if (widths.some(w => w === 0)) return;
    const itemH = Math.max(...nodes.map(n => (n as HTMLDivElement).offsetHeight));
    if (itemH === 0) return;

    let best = { rows: 1, scale: -1 };
    for (let r = 1; r <= Math.min(4, count); r++) {
      const perRow = Math.ceil(count / r);
      const realRows = Math.ceil(count / perRow);
      let maxW = 0;
      for (let i = 0; i < count; i += perRow) {
        const chunk = widths.slice(i, i + perRow);
        const w = chunk.reduce((a, b) => a + b, 0) + gapX * (chunk.length - 1);
        if (w > maxW) maxW = w;
      }
      const totalH = realRows * itemH + (realRows - 1) * gapY;
      const sc = Math.min(aw / maxW, ah / totalH, maxScale);
      // Sadece belirgin kazanç varsa satır sayısını artır (titreme olmasın)
      if (best.scale < 0 || sc > best.scale * 1.04) {
        best = { rows: r, scale: sc };
      }
    }
    const scale = Math.max(0.2, best.scale * 0.98);
    setLayout(prev =>
      prev.rows === best.rows && Math.abs(prev.scale - scale) < 0.005 && prev.ready
        ? prev
        : { rows: best.rows, scale, ready: true }
    );
  }, [count, gapX, gapY, maxScale]);

  useLayoutEffect(() => {
    recompute();
  }, [recompute, items]);

  useEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => recompute());
    ro.observe(box);
    if (inner) ro.observe(inner); // görseller yüklenince boyut değişir
    return () => ro.disconnect();
  }, [recompute]);

  const perRow = Math.ceil(count / layout.rows) || 1;
  const chunks: { item: FitTrainItem; index: number }[][] = [];
  for (let i = 0; i < count; i += perRow) {
    chunks.push(items.slice(i, i + perRow).map((item, k) => ({ item, index: i + k })));
  }

  return (
    <div ref={boxRef} className={`relative flex-1 min-h-0 w-full overflow-hidden ${className}`}>
      <div
        ref={innerRef}
        className="flex flex-col items-center"
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 'max-content',
          gap: gapY,
          transform: `translate(-50%, -50%) scale(${layout.scale})`,
          transformOrigin: 'center center',
          opacity: layout.ready ? 1 : 0,
        }}
      >
        {chunks.map((row, ri) => (
          <div key={ri} className="flex items-end justify-center" style={{ gap: gapX }}>
            {row.map(({ item, index }) => (
              <div
                key={item.key}
                ref={el => { itemRefs.current[index] = el; }}
                className="shrink-0"
              >
                {item.node}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// Tren görselleri: Kullanıcı tarafından yüklenen yeni lokomotif ve vagon grafikleri
const LOCOMOTIVE_IMG = '/assets/aistudio/lok_2280098a.png';
const WAGON_IMG = '/assets/aistudio/vag_9a344345.png';

// Çok oyunculu mod: vagon boyutu (doğal) ve kelime uzunluğuna göre yazı boyutu
const MULTI_CAR_H = 120;
const multiCarFont = (text: string) =>
  text.length <= 5 ? 22 : text.length <= 8 ? 19 : text.length <= 11 ? 16 : 13;

const PLAYER_THEMES = {
  p1: {
    panelBg: 'bg-[#F3F8FF]', border: 'border-[#3B82F6]', headerBorder: 'border-[#93C5FD]', divider: 'border-[#BFDBFE]',
    dot: '🔵', nameText: 'text-[#1D4ED8]', labelText: 'text-[#1D4ED8]',
    previewText: 'text-[#14213D] bg-white border-[#BFDBFE]',
    btn: 'bg-[#1A73F8] hover:bg-[#155FE0] border-transparent shadow-[0_3px_0_rgba(29,78,216,0.55)]',
  },
  p2: {
    panelBg: 'bg-[#FFF8EE]', border: 'border-[#F97316]', headerBorder: 'border-[#FDBA74]', divider: 'border-[#FED7AA]',
    dot: '🟠', nameText: 'text-[#EA580C]', labelText: 'text-[#EA580C]',
    previewText: 'text-[#14213D] bg-white border-[#FED7AA]',
    btn: 'bg-[#FF6B00] hover:bg-[#EA580C] border-transparent shadow-[0_3px_0_rgba(234,88,12,0.55)]',
  },
  p3: {
    panelBg: 'bg-[#F2FDF6]', border: 'border-[#16A34A]', headerBorder: 'border-[#86EFAC]', divider: 'border-[#BBF7D0]',
    dot: '🟢', nameText: 'text-[#059669]', labelText: 'text-[#059669]',
    previewText: 'text-[#14213D] bg-white border-[#BBF7D0]',
    btn: 'bg-[#00B84B] hover:bg-[#00A140] border-transparent shadow-[0_3px_0_rgba(5,150,105,0.55)]',
  },
} as const;

const TARGET_WIN_SCORE = 7;
const MAX_MISTAKES = 3;

export const KuralliCumleActivity: React.FC<KuralliCumleActivityProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  initialGrade,
  playerCountMode = 1,
  onSwitchPlayerCountMode,
  students,
  selectedStudentId,
  selectedStudentIds = [null, null, null],
  onSelectStudent,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted
}) => {
  // Aktif Oyuncu Modu (1, 2 veya 3)
  const [activePlayerMode, setActivePlayerMode] = useState<1 | 2 | 3>(playerCountMode || 1);

  // Sync mode with parent
  useEffect(() => {
    if (playerCountMode && playerCountMode !== activePlayerMode) {
      setActivePlayerMode(playerCountMode);
    }
  }, [playerCountMode]);

  // Fisher-Yates array shuffle helper
  const shuffleArray = useCallback(<T,>(array: T[]): T[] => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, []);

  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(() => {
    if (initialGrade && initialGrade >= 1 && initialGrade <= 4) {
      return initialGrade as GradeLevel;
    }
    return 1;
  });

  // Her seferinde cümlelerin rastgele değişmesi için karıştırılmış cümle havuzu
  const [shuffledGradeSentences, setShuffledGradeSentences] = useState<SentenceData[]>(() => {
    const initGrade = initialGrade && initialGrade >= 1 && initialGrade <= 4 ? (initialGrade as GradeLevel) : 1;
    const list = GRADE_SENTENCES[initGrade] || GRADE_SENTENCES[1];
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  });

  // Sadece dışarıdan gelen initialGrade gerçekten değiştiğinde sınıfı ve havuzu sıfırla
  const prevInitialGradeRef = useRef<number | undefined>(initialGrade);
  useEffect(() => {
    if (prevInitialGradeRef.current === initialGrade) return;
    prevInitialGradeRef.current = initialGrade;
    if (initialGrade && initialGrade >= 1 && initialGrade <= 4) {
      const targetGrade = initialGrade as GradeLevel;
      setSelectedGrade(targetGrade);
      setShuffledGradeSentences(shuffleArray(GRADE_SENTENCES[targetGrade] || GRADE_SENTENCES[1]));
      setCurrentSentenceIndex(0);
      setSingleTimeLeft(100);
    }
  }, [initialGrade, shuffleArray]);

  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const currentGradeSentences = shuffledGradeSentences;
  const currentSentence = currentGradeSentences[currentSentenceIndex % currentGradeSentences.length] || currentGradeSentences[0];
  const [singleTimeLeft, setSingleTimeLeft] = useState<number>(100);

  // -------------------------------------------------------------------------
  // 1 OYUNCU MODU DURUMLARI
  // -------------------------------------------------------------------------
  const [words, setWords] = useState<WordItem[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [touchDragIndex, setTouchDragIndex] = useState<number | null>(null);
  const [selectedWordIndex, setSelectedWordIndex] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showErrorShake, setShowErrorShake] = useState(false);
  const [showHintModal, setShowHintModal] = useState(false);
  const [completedSentences, setCompletedSentences] = useState<string[]>([]);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  // -------------------------------------------------------------------------
  // 2 VE 3 OYUNCU MODU DURUMLARI
  // -------------------------------------------------------------------------
  const [p1Words, setP1Words] = useState<WordItem[]>([]);
  const [p2Words, setP2Words] = useState<WordItem[]>([]);
  const [p3Words, setP3Words] = useState<WordItem[]>([]);
  const [p1DraggedIdx, setP1DraggedIdx] = useState<number | null>(null);
  const [p2DraggedIdx, setP2DraggedIdx] = useState<number | null>(null);
  const [p3DraggedIdx, setP3DraggedIdx] = useState<number | null>(null);
  const [p1DragOverIdx, setP1DragOverIdx] = useState<number | null>(null);
  const [p2DragOverIdx, setP2DragOverIdx] = useState<number | null>(null);
  const [p3DragOverIdx, setP3DragOverIdx] = useState<number | null>(null);

  const [p1SelectedIdx, setP1SelectedIdx] = useState<number | null>(null);
  const [p2SelectedIdx, setP2SelectedIdx] = useState<number | null>(null);
  const [p3SelectedIdx, setP3SelectedIdx] = useState<number | null>(null);

  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [player3Score, setPlayer3Score] = useState(0);

  const [player1Mistakes, setPlayer1Mistakes] = useState(0);
  const [player2Mistakes, setPlayer2Mistakes] = useState(0);
  const [player3Mistakes, setPlayer3Mistakes] = useState(0);

  const [p1Shake, setP1Shake] = useState(false);
  const [p2Shake, setP2Shake] = useState(false);
  const [p3Shake, setP3Shake] = useState(false);

  const [roundWinner, setRoundWinner] = useState<'p1' | 'p2' | 'p3' | null>(null);
  const [matchWinner, setMatchWinner] = useState<'p1' | 'p2' | 'p3' | null>(null);

  const triggerSound = useCallback((src: string) => {
    if (playMp3) {
      playMp3(src);
    }
  }, [playMp3]);

  // Yeni Tur veya Cümle Hazırla
  const initRoundWords = useCallback((sentence: SentenceData) => {
    if (!sentence) return;
    const shuffled1 = shuffleWords(sentence.correctWords);
    const shuffled2 = shuffleWords(sentence.correctWords);
    const shuffled3 = shuffleWords(sentence.correctWords);

    setWords(shuffled1);
    setP1Words(shuffled1);
    setP2Words(shuffled2);
    setP3Words(shuffled3);

    setP1SelectedIdx(null);
    setP2SelectedIdx(null);
    setP3SelectedIdx(null);
    setSelectedWordIndex(null);

    setIsCorrect(false);
    setShowErrorShake(false);
    setFeedbackMessage(null);
    setP1Shake(false);
    setP2Shake(false);
    setP3Shake(false);
    setRoundWinner(null);
  }, []);

  // Cümle her değiştiğinde (ilk açılış, sınıf değişimi, yeniden başlatma veya sonraki cümle) vagonları güncel cümleye göre kur
  useEffect(() => {
    if (currentSentence) {
      initRoundWords(currentSentence);
    }
  }, [currentSentence, initRoundWords]);

  // Sınıf değiştir (Yeni sınıftaki cümleleri de her seferinde karıştır)
  const handleGradeChange = (grade: GradeLevel) => {
    if (grade === selectedGrade) return;
    triggerSound('/op.mp3');
    setSelectedGrade(grade);
    setShuffledGradeSentences(shuffleArray(GRADE_SENTENCES[grade]));
    setCurrentSentenceIndex(0);
    setSingleTimeLeft(100);
  };

  // 100-Saniye Tek Kişilik Geri Sayım Sayacı (Her soru için 100 saniye)
  useEffect(() => {
    if (activePlayerMode !== 1 || isCorrect || showVictoryModal) {
      return;
    }

    if (singleTimeLeft <= 0) {
      triggerSound('/hata.mp3');
      setShowErrorShake(true);
      setTimeout(() => setShowErrorShake(false), 800);
      setMatchWinner('p1');
      setShowVictoryModal(true);
      return;
    }

    if (singleTimeLeft <= 3 && singleTimeLeft >= 1 && playMp3) {
      playMp3('/tek.mp3');
    }

    const timer = setInterval(() => {
      setSingleTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [activePlayerMode, isCorrect, showVictoryModal, singleTimeLeft, currentSentenceIndex, currentGradeSentences.length, selectedGrade, shuffleArray, playMp3, triggerSound]);

  // Sesli Oku
  const speakSentence = (text: string) => {
    speakTurkish(text, { kind: 'cumle' });
  };

  // Re-shuffle current sentence
  const handleShuffle = () => {
    triggerSound('/op.mp3');
    if (currentSentence) {
      initRoundWords(currentSentence);
    }
  };

  // Mod Değiştir (1, 2 veya 3)
  const handleSwitchMode = (mode: 1 | 2 | 3) => {
    triggerSound('/op.mp3');
    setActivePlayerMode(mode);
    if (onSwitchPlayerCountMode) {
      onSwitchPlayerCountMode(mode);
    }
    setPlayer1Score(0);
    setPlayer2Score(0);
    setPlayer3Score(0);
    setPlayer1Mistakes(0);
    setPlayer2Mistakes(0);
    setPlayer3Mistakes(0);
    setMatchWinner(null);
    setRoundWinner(null);
    if (currentSentence) {
      initRoundWords(currentSentence);
    }
  };

  // =========================================================================
  // 1 OYUNCU MODU TIKLAMA VE KONTROL
  // =========================================================================
  const handleWordClick = (index: number) => {
    if (isCorrect) return;
    setFeedbackMessage(null);

    if (selectedWordIndex === null) {
      setSelectedWordIndex(index);
      triggerSound('/op.mp3');
    } else if (selectedWordIndex === index) {
      setSelectedWordIndex(null);
      triggerSound('/op.mp3');
    } else {
      const updated = [...words];
      const temp = updated[selectedWordIndex];
      updated[selectedWordIndex] = updated[index];
      updated[index] = temp;

      setWords(updated);
      setSelectedWordIndex(null);
      triggerSound('/coin.mp3');
    }
  };

  // SÜRÜKLE & BIRAK (DRAG & DROP) DESTEĞİ
  const handleDropWord = (fromIdx: number, toIdx: number) => {
    if (isCorrect || fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    setFeedbackMessage(null);
    const updated = [...words];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setWords(updated);
    setDraggedIndex(null);
    setDragOverIndex(null);
    setSelectedWordIndex(null);
    triggerSound('/coin.mp3');
  };

  const handleMultiDropWord = (player: 'p1' | 'p2' | 'p3', fromIdx: number, toIdx: number) => {
    if (roundWinner !== null || fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    if (player === 'p1') {
      const updated = [...p1Words];
      const [moved] = updated.splice(fromIdx, 1);
      updated.splice(toIdx, 0, moved);
      setP1Words(updated);
      setP1DraggedIdx(null);
      setP1DragOverIdx(null);
    } else if (player === 'p2') {
      const updated = [...p2Words];
      const [moved] = updated.splice(fromIdx, 1);
      updated.splice(toIdx, 0, moved);
      setP2Words(updated);
      setP2DraggedIdx(null);
      setP2DragOverIdx(null);
    } else if (player === 'p3') {
      const updated = [...p3Words];
      const [moved] = updated.splice(fromIdx, 1);
      updated.splice(toIdx, 0, moved);
      setP3Words(updated);
      setP3DraggedIdx(null);
      setP3DragOverIdx(null);
    }
    triggerSound('/coin.mp3');
  };

  const moveWord = (index: number, direction: 'left' | 'right') => {
    if (isCorrect) return;
    setFeedbackMessage(null);
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= words.length) return;

    const updated = [...words];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    setWords(updated);
    setSelectedWordIndex(null);
    triggerSound('/op.mp3');
  };

  const handleCheck = () => {
    const currentOrder = words.map(w => w.text);
    const result = checkSentenceCorrectness(currentOrder, currentSentence);

    if (result.isMatch) {
      setIsCorrect(true);
      setShowErrorShake(false);
      setFeedbackMessage({
        type: 'success',
        text: '🎉 Harika! Cümleyi doğru ve kurallı olarak oluşturdun!'
      });
      triggerSound('/farklilvl.mp3');

      if (onQuestionAnswered) {
        onQuestionAnswered(true, 0);
      }

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });

      const nextCompleted = completedSentences.includes(currentSentence.id) 
        ? completedSentences 
        : [...completedSentences, currentSentence.id];
      setCompletedSentences(nextCompleted);

      const gradeCompletedCount = currentGradeSentences.filter(s => nextCompleted.includes(s.id)).length;
      if (gradeCompletedCount >= 10 || gradeCompletedCount >= currentGradeSentences.length) {
        setTimeout(() => {
          setShowVictoryModal(true);
          triggerSound('/para.mp3');
          onGameCompleted?.(0, 1);
          confetti({
            particleCount: 120,
            spread: 90,
            origin: { y: 0.5 }
          });
        }, 1200);
      }
    } else {
      setIsCorrect(false);
      setShowErrorShake(true);
      setFeedbackMessage({
        type: 'error',
        text: result.feedbackHint || 'Cümle henüz kurallı değil!'
      });
      triggerSound('/hata.mp3');

      if (onQuestionAnswered) {
        onQuestionAnswered(false, 0);
      }

      setTimeout(() => setShowErrorShake(false), 800);
    }
  };

  const handleNextSentence = () => {
    triggerSound('/op.mp3');
    setSingleTimeLeft(100);
    if (currentSentenceIndex < currentGradeSentences.length - 1) {
      setCurrentSentenceIndex(prev => prev + 1);
    } else {
      setShuffledGradeSentences(shuffleArray(GRADE_SENTENCES[selectedGrade]));
      setCurrentSentenceIndex(0);
      setShowVictoryModal(true);
    }
  };

  // =========================================================================
  // 2 VE 3 OYUNCU (KAPIŞMA) KELİME TIKLAMA VE KONTROL MANTIĞI
  // =========================================================================
  const handleMultiWordClick = (player: 'p1' | 'p2' | 'p3', index: number) => {
    if (roundWinner || matchWinner) return;

    if (player === 'p1') {
      if (p1SelectedIdx === null) {
        setP1SelectedIdx(index);
        triggerSound('/op.mp3');
      } else if (p1SelectedIdx === index) {
        setP1SelectedIdx(null);
      } else {
        const copy = [...p1Words];
        const temp = copy[p1SelectedIdx];
        copy[p1SelectedIdx] = copy[index];
        copy[index] = temp;
        setP1Words(copy);
        setP1SelectedIdx(null);
        triggerSound('/coin.mp3');
      }
    } else if (player === 'p2') {
      if (p2SelectedIdx === null) {
        setP2SelectedIdx(index);
        triggerSound('/op.mp3');
      } else if (p2SelectedIdx === index) {
        setP2SelectedIdx(null);
      } else {
        const copy = [...p2Words];
        const temp = copy[p2SelectedIdx];
        copy[p2SelectedIdx] = copy[index];
        copy[index] = temp;
        setP2Words(copy);
        setP2SelectedIdx(null);
        triggerSound('/coin.mp3');
      }
    } else if (player === 'p3') {
      if (p3SelectedIdx === null) {
        setP3SelectedIdx(index);
        triggerSound('/op.mp3');
      } else if (p3SelectedIdx === index) {
        setP3SelectedIdx(null);
      } else {
        const copy = [...p3Words];
        const temp = copy[p3SelectedIdx];
        copy[p3SelectedIdx] = copy[index];
        copy[index] = temp;
        setP3Words(copy);
        setP3SelectedIdx(null);
        triggerSound('/coin.mp3');
      }
    }
  };

  // Çok oyunculu kontrol butonu
  const handleMultiCheck = (player: 'p1' | 'p2' | 'p3') => {
    if (roundWinner || matchWinner) return;

    const targetWords = player === 'p1' ? p1Words : player === 'p2' ? p2Words : p3Words;
    const currentOrder = targetWords.map(w => w.text);
    const result = checkSentenceCorrectness(currentOrder, currentSentence);

    if (result.isMatch) {
      setRoundWinner(player);
      triggerSound('/correct.mp3');

      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.55 }
      });

      const pIdx = player === 'p1' ? 0 : player === 'p2' ? 1 : 2;
      if (onQuestionAnswered) onQuestionAnswered(true, pIdx);

      let nextScore = 0;
      if (player === 'p1') {
        nextScore = player1Score + 1;
        setPlayer1Score(nextScore);
        if (nextScore >= TARGET_WIN_SCORE) {
          setMatchWinner('p1');
          onGameCompleted?.(0, activePlayerMode);
          return;
        }
      } else if (player === 'p2') {
        nextScore = player2Score + 1;
        setPlayer2Score(nextScore);
        if (nextScore >= TARGET_WIN_SCORE) {
          setMatchWinner('p2');
          onGameCompleted?.(1, activePlayerMode);
          return;
        }
      } else if (player === 'p3') {
        nextScore = player3Score + 1;
        setPlayer3Score(nextScore);
        if (nextScore >= TARGET_WIN_SCORE) {
          setMatchWinner('p3');
          onGameCompleted?.(2, activePlayerMode);
          return;
        }
      }

      // 1.5 saniye sonra sonraki cümleye geç (Tüm cümleler bittiğinde yeniden karıştır)
      setTimeout(() => {
        if (currentSentenceIndex < currentGradeSentences.length - 1) {
          setCurrentSentenceIndex(prev => prev + 1);
        } else {
          setShuffledGradeSentences(shuffleArray(GRADE_SENTENCES[selectedGrade]));
          setCurrentSentenceIndex(0);
        }
      }, 1500);
    } else {
      triggerSound('/hata.mp3');
      const pIdx = player === 'p1' ? 0 : player === 'p2' ? 1 : 2;
      if (onQuestionAnswered) onQuestionAnswered(false, pIdx);

      if (player === 'p1') {
        setP1Shake(true);
        const nextMistakes = player1Mistakes + 1;
        setPlayer1Mistakes(nextMistakes);
        if (nextMistakes >= MAX_MISTAKES) {
          setMatchWinner('p2');
          onGameCompleted?.(1, activePlayerMode);
          return;
        }
        setTimeout(() => setP1Shake(false), 800);
      } else if (player === 'p2') {
        setP2Shake(true);
        const nextMistakes = player2Mistakes + 1;
        setPlayer2Mistakes(nextMistakes);
        if (nextMistakes >= MAX_MISTAKES) {
          setMatchWinner('p1');
          onGameCompleted?.(0, activePlayerMode);
          return;
        }
        setTimeout(() => setP2Shake(false), 800);
      } else if (player === 'p3') {
        setP3Shake(true);
        const nextMistakes = player3Mistakes + 1;
        setPlayer3Mistakes(nextMistakes);
        if (nextMistakes >= MAX_MISTAKES) {
          setMatchWinner('p1');
          return;
        }
        setTimeout(() => setP3Shake(false), 800);
      }
    }
  };

  const handleRestartMatch = () => {
    triggerSound('/op.mp3');
    setShuffledGradeSentences(shuffleArray(GRADE_SENTENCES[selectedGrade] || GRADE_SENTENCES[1]));
    setCurrentSentenceIndex(0);
    setSingleTimeLeft(100);
    setPlayer1Score(0);
    setPlayer2Score(0);
    setPlayer3Score(0);
    setPlayer1Mistakes(0);
    setPlayer2Mistakes(0);
    setPlayer3Mistakes(0);
    setMatchWinner(null);
    setRoundWinner(null);
    setIsCorrect(false);
    setCompletedSentences([]);
  };

  const p1Student = selectedStudentIds[0] ? students?.find(s => s.id === selectedStudentIds[0]) : null;
  const p2Student = selectedStudentIds[1] ? students?.find(s => s.id === selectedStudentIds[1]) : null;
  const p3Student = selectedStudentIds[2] ? students?.find(s => s.id === selectedStudentIds[2]) : null;

  const multiPlayers = [
    {
      key: 'p1' as const, label: '1. Oyuncu', student: p1Student, score: player1Score, mistakes: player1Mistakes,
      words: p1Words, selIdx: p1SelectedIdx, draggedIdx: p1DraggedIdx, overIdx: p1DragOverIdx, shake: p1Shake,
      setDragged: setP1DraggedIdx, setOver: setP1DragOverIdx,
    },
    {
      key: 'p2' as const, label: '2. Oyuncu', student: p2Student, score: player2Score, mistakes: player2Mistakes,
      words: p2Words, selIdx: p2SelectedIdx, draggedIdx: p2DraggedIdx, overIdx: p2DragOverIdx, shake: p2Shake,
      setDragged: setP2DraggedIdx, setOver: setP2DragOverIdx,
    },
    {
      key: 'p3' as const, label: '3. Oyuncu', student: p3Student, score: player3Score, mistakes: player3Mistakes,
      words: p3Words, selIdx: p3SelectedIdx, draggedIdx: p3DraggedIdx, overIdx: p3DragOverIdx, shake: p3Shake,
      setDragged: setP3DraggedIdx, setOver: setP3DragOverIdx,
    },
  ];

  const assembledText = words.length > 0
    ? words.map((w, idx) => (idx === 0 ? w.text.charAt(0).toLocaleUpperCase('tr-TR') + w.text.slice(1) : w.text)).join(' ') + currentSentence.punctuation
    : '';
  const gradeCompletedCount = currentGradeSentences.filter(s => completedSentences.includes(s.id)).length;

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] xs:top-[60px] sm:top-[74px] md:top-[80px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-slate-950 text-white"
    >
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ ETKİNLİK ARKA PLANI (DOĞA GÖRSELİMİZ) */}
      <ActivityBackground theme="doga" />

      {/* 3. OYUN ALANI (ORTA ALAN) */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-between w-full overflow-y-auto no-scrollbar p-1.5 sm:p-2.5">
        
        {/* Sınıf Düzeyi Seçici */}
        <div className="w-full flex items-center justify-center gap-1.5 sm:gap-2.5 shrink-0 pt-0.5 flex-wrap">
          {([1, 2, 3, 4] as const).map((gradeNum) => {
            const isGradeActive = selectedGrade === gradeNum;
            const wordsCount = gradeNum + 2;
            return (
              <button
                key={gradeNum}
                onClick={() => handleGradeChange(gradeNum)}
                className={`relative px-3 sm:px-4 py-1 sm:py-1.5 rounded-xl font-black text-xs sm:text-sm transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  isGradeActive
                    ? 'bg-[#1A73F8] text-white shadow-[0_3px_0_rgba(29,78,216,0.55)] scale-105 border-2 border-[#93C5FD]'
                    : 'bg-white/95 hover:bg-[#EFF6FF] text-[#1D4ED8] border-2 border-[#BFDBFE] shadow-xs'
                }`}
              >
                <span>{gradeNum}. Sınıf</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  isGradeActive ? 'bg-white/20 text-white' : 'bg-[#EFF6FF] text-[#1D4ED8]'
                }`}>
                  {wordsCount} Kelime
                </span>
              </button>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* A) 1 OYUNCU MODU */}
        {/* =================================================================== */}
        {activePlayerMode === 1 ? (() => {
          const singleCarItems: FitTrainItem[] = [
            {
              key: 'single-loko',
              node: (
                <div className="relative flex flex-col items-center justify-end select-none pb-0.5">
                  <div className="relative">
                    <TrimmedImg
                      src={LOCOMOTIVE_IMG}
                      alt="Lokomotif"
                      style={{ height: MULTI_CAR_H }}
                      className="w-auto object-contain select-none pointer-events-none drop-shadow-md block"
                      draggable={false}
                    />
                    <div className="absolute -top-2 left-3 px-1.5 py-0.5 bg-black/75 rounded-full border border-amber-400/50 text-[8.5px] font-black text-amber-300 shadow flex items-center gap-0.5">
                      <span>💨</span>
                      <span>LOKO</span>
                    </div>
                  </div>
                </div>
              ),
            },
            ...words.map((word, idx) => {
              const isSelected = selectedWordIndex === idx;
              const isDragged = draggedIndex === idx;
              const isOver = dragOverIndex === idx;
              return {
                key: `single-${word.id}`,
                node: (
                  <div
                    draggable={!isCorrect}
                    onDragStart={(e) => {
                      setDraggedIndex(idx);
                      e.dataTransfer.setData('text/plain', String(idx));
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverIndex !== idx) setDragOverIndex(idx);
                    }}
                    onDragLeave={() => setDragOverIndex(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggedIndex !== null) {
                        handleDropWord(draggedIndex, idx);
                      }
                    }}
                    onDragEnd={() => {
                      setDraggedIndex(null);
                      setDragOverIndex(null);
                    }}
                    onClick={() => handleWordClick(idx)}
                    className={`group relative flex flex-col items-center justify-end select-none cursor-grab active:cursor-grabbing transition-all pb-0.5 ${
                      isCorrect
                        ? 'scale-105 filter drop-shadow-[0_0_16px_rgba(16,185,129,0.85)] animate-bounce'
                        : isOver
                        ? 'scale-110 filter drop-shadow-[0_0_20px_rgba(251,191,36,0.95)] z-20'
                        : isSelected
                        ? 'scale-110 filter drop-shadow-[0_0_20px_rgba(245,158,11,0.95)] z-20 animate-pulse'
                        : isDragged
                        ? 'opacity-40 scale-95'
                        : 'hover:scale-105 active:scale-95'
                    }`}
                  >
                    <div className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider mb-0.5 shadow-sm border ${
                      isCorrect
                        ? 'bg-emerald-500 text-white border-emerald-300'
                        : isSelected
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-black/75 text-amber-200 border-amber-400/40'
                    }`}>
                      Vagon #{idx + 1}
                    </div>
                    <div className="relative flex items-center justify-center">
                      <TrimmedImg
                        src={WAGON_IMG}
                        alt={`Vagon ${idx + 1}`}
                        style={{ height: MULTI_CAR_H }}
                        className="w-auto object-contain select-none pointer-events-none block"
                        draggable={false}
                      />
                      <div
                        style={{ top: '21%', bottom: '40%', left: '10%', right: '10%' }}
                        className="absolute flex items-center justify-center pointer-events-none px-1"
                      >
                        <span
                          style={{ fontSize: multiCarFont(word.text) }}
                          className="text-slate-950 font-black text-center leading-tight tracking-tight whitespace-nowrap"
                        >
                          {word.text}
                        </span>
                      </div>
                      {isCorrect ? (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white text-[10px] shadow-md">✓</span>
                      ) : isSelected ? (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center text-slate-950 text-[10px] font-black shadow-md animate-ping">●</span>
                      ) : null}
                    </div>
                  </div>
                ),
              };
            }),
          ];

          const cleanTheme = getCleanArithmeticTheme(0);

          return (
            <div className="w-full flex-1 flex flex-col items-center justify-between max-w-4xl lg:max-w-5xl mx-auto min-h-0 overflow-hidden px-1 sm:px-2 py-0.5">
              <main className="flex-1 w-full flex flex-col items-center justify-center min-h-0 overflow-hidden py-1">
                {/* Akıllı Tahta Standart Kart */}
                <div className={`${SMARTBOARD_1P_CARD_HEIGHT} min-h-0 rounded-2xl sm:rounded-3xl ${cleanTheme.panelBg} border-[2.5px] ${cleanTheme.panelBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] flex flex-col justify-between overflow-hidden transition-all ${
                  showErrorShake ? 'animate-shake' : ''
                }`}>
                  {/* Beyaz Üst Şerit */}
                  <div className={`w-full flex items-center justify-between gap-2 px-3 sm:px-5 py-2 bg-white border-b-2 ${cleanTheme.headerBorder} shrink-0`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg sm:text-xl shrink-0">{currentSentence.themeEmoji}</span>
                      <span className={`text-sm sm:text-base font-black ${cleanTheme.headerText} truncate`}>
                        {currentSentence.themeTitle} · {currentSentenceIndex + 1}/{currentGradeSentences.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className={`rounded-full px-2.5 py-1 flex items-center gap-1 font-mono font-black text-xs sm:text-sm shrink-0 transition-all ${
                        singleTimeLeft <= 3 
                          ? 'bg-rose-600 text-white ring-2 ring-rose-300 animate-pulse' 
                          : 'bg-[#1E293B] text-white'
                      }`}>
                        <span className="text-xs">⏱️</span>
                        <span>{singleTimeLeft}s</span>
                      </div>
                      <div className={`bg-white border-2 ${cleanTheme.scoreBorder} rounded-lg px-2.5 py-0.5 flex flex-col items-center justify-center min-w-[46px] shadow-xs`}>
                        <span className="text-[8px] font-black uppercase tracking-wider text-slate-500 leading-none">PUAN</span>
                        <span className={`text-sm sm:text-base font-black leading-tight ${cleanTheme.scoreText} tabular-nums`}>
                          {gradeCompletedCount}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Orta Tren Alanı */}
                  <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-between gap-1.5 p-2.5 sm:p-4 overflow-hidden">
                    <div className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#BFDBFE] text-xs sm:text-sm font-black text-[#1D4ED8] text-center shrink-0">
                      <img src={LOCOMOTIVE_IMG} alt="Lokomotif" className="w-5 h-auto object-contain inline-block" />
                      <span>Vagonları sürükleyerek veya tıklayarak doğru sıraya diz!</span>
                    </div>

                    <FitTrain
                      items={singleCarItems}
                      className="w-full flex-1 min-h-0 my-0.5 border-2 border-[#BFDBFE] rounded-2xl bg-white relative"
                      gapX={0}
                      maxScale={1.5}
                    />

                    {/* Önizleme Cümlesi */}
                    <div className="w-full bg-white border-2 border-[#BFDBFE] rounded-2xl px-3 py-1.5 text-center shrink-0 font-reading">
                      <span className="text-[10px] sm:text-xs text-[#1D4ED8] uppercase tracking-wider block font-extrabold">
                        Oluşturulan Cümle
                      </span>
                      <span className={`text-lg sm:text-xl md:text-2xl font-black ${
                        isCorrect ? 'text-emerald-700' : 'text-[#14213D]'
                      }`}>
                        "{assembledText}"
                      </span>
                    </div>

                    {/* Kontrol Geri Bildirimi & Didaktik İpucu */}
                    {feedbackMessage && (
                      <div className={`w-full px-3.5 py-1.5 rounded-xl border-2 text-xs sm:text-sm text-center font-bold animate-fade-in shrink-0 ${
                        feedbackMessage.type === 'success'
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                          : 'bg-rose-50 border-rose-400 text-rose-900'
                      }`}>
                        {feedbackMessage.text}
                      </div>
                    )}
                  </div>

                  {/* Alt Beyaz Kontrol Şeridi */}
                  <div className={`w-full bg-white border-t ${cleanTheme.divider} px-3 sm:px-5 py-2.5 flex flex-col items-center gap-2 shrink-0`}>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button
                        onClick={handleShuffle}
                        className="px-3.5 py-2 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] rounded-xl font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer border border-[#93C5FD] transition"
                        title="Kelimeleri Karıştır"
                      >
                        <Shuffle size={14} />
                        <span>Karıştır</span>
                      </button>

                      {!isCorrect ? (
                        <button
                          onClick={handleCheck}
                          className="px-7 sm:px-9 py-2.5 bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm sm:text-base rounded-xl shadow-[0_3px_0_rgba(29,78,216,0.55)] flex items-center gap-2 cursor-pointer transition active:scale-95"
                        >
                          <CheckCircle2 size={17} />
                          <span>KONTROL ET</span>
                        </button>
                      ) : (
                        <button
                          onClick={handleNextSentence}
                          className="px-7 sm:px-9 py-2.5 bg-[#00B84B] hover:bg-[#00A140] text-white font-black text-sm sm:text-base rounded-xl shadow-[0_3px_0_rgba(5,150,105,0.55)] flex items-center gap-2 cursor-pointer transition active:scale-95"
                        >
                          <span>SONRAKİ CÜMLE</span>
                          <ArrowRight size={17} />
                        </button>
                      )}

                      <button
                        onClick={() => speakSentence(assembledText)}
                        className="px-3.5 py-2 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] rounded-xl font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer border border-[#93C5FD] transition"
                        title="Sesli Oku"
                      >
                        <Volume2 size={14} />
                        <span>Dinle</span>
                      </button>
                    </div>

                    <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <div className="bg-[#F3F8FF] border border-[#BFDBFE] rounded-xl px-2.5 py-1 text-xs text-[#14213D] flex items-center gap-1.5 truncate">
                        <HelpCircle size={14} className="text-[#1A73F8] shrink-0" />
                        <span className="font-extrabold text-[#1D4ED8] shrink-0">Kural:</span>
                        <span className="truncate font-semibold">{currentSentence.didacticHint}</span>
                      </div>

                      <div className="bg-[#F3F8FF] border border-[#BFDBFE] rounded-xl px-2.5 py-1 text-xs text-[#14213D] flex items-center gap-1.5 truncate">
                        <Sparkles size={14} className="text-[#1A73F8] shrink-0" />
                        <span className="font-extrabold text-[#1D4ED8] shrink-0">Bilgi:</span>
                        <span className="truncate font-semibold">{currentSentence.funFact}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </main>
            </div>
          );
        })() : (
          /* =================================================================== */
          /* B) 2 VE 3 OYUNCU MODU (KAPIŞMA DÜELLOSU) */
          /* =================================================================== */
          <main className="flex-1 min-h-[290px] w-full flex flex-col items-center gap-1.5 py-0.5">
            
            {/* Cümle Konusu Bilgi Şeridi */}
            <div className="bg-white/95 px-3.5 py-1 rounded-2xl border-2 border-sky-200 flex items-center gap-2 shrink-0 max-w-full shadow-xs">
              <span className="text-base sm:text-lg">{currentSentence.themeEmoji}</span>
              <span className="text-xs sm:text-sm font-black text-sky-900 uppercase whitespace-nowrap">
                {currentSentence.themeTitle}
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold truncate">
                — Cümleyi ilk kurup "KONTROL ET" butonuna basan kazanır!
              </span>
            </div>

            {/* Oyuncu Alanları: sütunlar eşit paylaşır (min-w-0), tren kutuya otomatik sığar */}
            <div className="w-full flex-1 min-h-0 flex flex-row gap-1.5 sm:gap-3">
              {multiPlayers.slice(0, activePlayerMode).map((p) => {
                const t = PLAYER_THEMES[p.key];
                const carItems: FitTrainItem[] = [
                  {
                    key: `${p.key}-loko`,
                    node: (
                      <TrimmedImg
                        src={LOCOMOTIVE_IMG}
                        alt="Lokomotif"
                        style={{ height: MULTI_CAR_H }}
                        className="w-auto object-contain select-none pointer-events-none drop-shadow-md block"
                        draggable={false}
                      />
                    ),
                  },
                  ...p.words.map((word, idx) => {
                    const isSel = p.selIdx === idx;
                    const isDragged = p.draggedIdx === idx;
                    const isOver = p.overIdx === idx;
                    return {
                      key: `${p.key}-${word.id}`,
                      node: (
                        <div
                          draggable={roundWinner === null}
                          onDragStart={(e) => {
                            p.setDragged(idx);
                            e.dataTransfer.setData('text/plain', String(idx));
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (p.overIdx !== idx) p.setOver(idx);
                          }}
                          onDragLeave={() => p.setOver(null)}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (p.draggedIdx !== null) {
                              handleMultiDropWord(p.key, p.draggedIdx, idx);
                            }
                          }}
                          onDragEnd={() => {
                            p.setDragged(null);
                            p.setOver(null);
                          }}
                          onClick={() => handleMultiWordClick(p.key, idx)}
                          className={`group relative flex flex-col items-center justify-end select-none cursor-grab active:cursor-grabbing transition-all ${
                            roundWinner === p.key
                              ? 'scale-105 filter drop-shadow-[0_0_12px_rgba(16,185,129,0.9)] animate-bounce'
                              : isOver
                              ? 'scale-110 filter drop-shadow-[0_0_15px_rgba(251,191,36,0.9)] z-20'
                              : isSel
                              ? 'scale-110 filter drop-shadow-[0_0_15px_rgba(245,158,11,0.9)] z-20'
                              : isDragged
                              ? 'opacity-40 scale-95'
                              : 'hover:scale-105 active:scale-95'
                          }`}
                        >
                          <div className={`text-[11px] font-black uppercase mb-0.5 ${t.labelText}`}>#{idx + 1}</div>
                          <div className="relative flex items-center justify-center">
                            <TrimmedImg
                              src={WAGON_IMG}
                              alt={`Vagon ${idx + 1}`}
                              style={{ height: MULTI_CAR_H }}
                              className="w-auto object-contain select-none pointer-events-none block"
                              draggable={false}
                            />
                            <div
                              style={{ top: '21%', bottom: '40%', left: '10%', right: '10%' }}
                              className="absolute flex items-center justify-center pointer-events-none px-1"
                            >
                              <span
                                style={{ fontSize: multiCarFont(word.text) }}
                                className="text-slate-950 font-black text-center leading-tight tracking-tight whitespace-nowrap"
                              >
                                {word.text}
                              </span>
                            </div>
                          </div>
                        </div>
                      ),
                    };
                  }),
                ];

                return (
                  <div
                    key={p.key}
                    className={`flex-1 basis-0 min-w-0 min-h-0 rounded-2xl sm:rounded-3xl ${t.panelBg} border-[2.5px] ${
                      roundWinner === p.key ? 'border-emerald-500 ring-4 ring-emerald-300/60' : t.border
                    } flex flex-col shadow-[0_10px_28px_rgba(15,23,42,0.16)] overflow-hidden transition-all ${p.shake ? 'animate-shake' : ''}`}
                  >
                    {/* OYUNCU BEYAZ ÜST ŞERİT */}
                    <div className={`flex items-center justify-between gap-1 bg-white border-b-2 ${t.headerBorder} px-3 py-1.5 shrink-0`}>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-base shrink-0">{t.dot}</span>
                        <span className={`font-black ${t.nameText} text-xs sm:text-sm truncate`}>
                          {p.student ? p.student.name : p.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center gap-0.5 text-xs">
                          {[0, 1, 2].map(i => (
                            <span key={i} className={i >= (MAX_MISTAKES - p.mistakes) ? 'opacity-30 grayscale' : ''}>
                              {i < (MAX_MISTAKES - p.mistakes) ? '❤️' : '❌'}
                            </span>
                          ))}
                        </div>
                        <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2 py-0.5 flex flex-col items-center justify-center min-w-[40px]">
                          <span className="text-[7px] font-black uppercase text-slate-500 leading-none">PUAN</span>
                          <span className={`text-xs sm:text-sm font-black leading-tight ${t.nameText} tabular-nums`}>{p.score}</span>
                        </div>
                      </div>
                    </div>

                    {/* TREN ARENASI */}
                    <div className="flex-1 min-h-0 flex p-2">
                      <FitTrain
                        items={carItems}
                        className="border-2 border-[#BFDBFE] rounded-2xl bg-white relative"
                      />
                    </div>

                    {/* BEYAZ ALT ÖNİZLEME VE KONTROL ŞERİDİ */}
                    <div className={`bg-white border-t ${t.divider} p-2 sm:p-2.5 flex flex-col gap-1.5 shrink-0`}>
                      <div className={`px-2.5 py-1 rounded-xl text-sm sm:text-base font-black text-center truncate border-2 font-reading ${t.previewText}`}>
                        "{p.words.map(w => w.text).join(' ')}"
                      </div>
                      <button
                        onClick={() => handleMultiCheck(p.key)}
                        className={`w-full py-2 ${t.btn} text-white font-black text-xs sm:text-sm md:text-base rounded-xl border-2 active:scale-[0.98] cursor-pointer transition-all`}
                      >
                        ✓ KONTROL ET
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        )}

        {/* 4. ALT DOCK - TÜM MODLARDA (1, 2 VE 3 KİŞİLİK) EN ALTTA TEK SIRA ÖĞRENCİ LİSTESİ */}
        {students && onOpenRosterModal && (
          <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
            <StudentAvatarDock
              students={students}
              currentGrade={selectedGrade}
              playerCount={activePlayerMode}
              selectedStudentIds={activePlayerMode === 1 ? [selectedStudentId || null] : (selectedStudentIds || [])}
              onSelectStudentForPlayer={(pIdx, sId) => {
                if (activePlayerMode === 1) {
                  onSelectStudent?.(sId);
                  onSelectStudentForPlayer?.(0, sId);
                } else {
                  if (onSelectStudentForPlayer) {
                    onSelectStudentForPlayer(pIdx, sId);
                  } else if (onSelectStudent && pIdx === 0) {
                    onSelectStudent(sId);
                  }
                }
              }}
              onOpenRosterModal={(grade) => {
                if (onOpenRosterModal) onOpenRosterModal(grade || selectedGrade);
              }}
              playMp3={playMp3}
            />
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* 5. ZAFER MODALI / ŞAMPİYONLUK EKRANI */}
      {/* ===================================================================== */}
      {(showVictoryModal || matchWinner) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-950 border-4 border-amber-400 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-[0_0_50px_rgba(250,204,21,0.5)] animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-full flex items-center justify-center shadow-lg border-2 border-white animate-bounce">
              <Trophy size={42} className="text-slate-950 stroke-[2.5]" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider mb-2">
              {matchWinner === 'p1' 
                ? (p1Student ? `${p1Student.name} Şampiyon!` : '1. Oyuncu Kazandı! 🏆')
                : matchWinner === 'p2'
                ? (p2Student ? `${p2Student.name} Şampiyon!` : '2. Oyuncu Kazandı! 🏆')
                : matchWinner === 'p3'
                ? (p3Student ? `${p3Student.name} Şampiyon!` : '3. Oyuncu Kazandı! 🏆')
                : 'Tebrikler! Bölüm Tamamlandı!'}
            </h2>

            <p className="text-sm text-slate-300 mb-6">
              {matchWinner 
                ? `Harika bir kapışma oldu! ${TARGET_WIN_SCORE} puana ulaşan oyuncu şampiyon oldu.`
                : `${selectedGrade}. Sınıf kurallı cümle etkinliklerini başarıyla tamamladın!`
              }
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  setShowVictoryModal(false);
                  handleRestartMatch();
                }}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black rounded-xl shadow-lg border border-amber-300 flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
              >
                <RotateCcw size={18} />
                <span>Tekrar Oyna</span>
              </button>
              <button
                onClick={() => {
                  if (onGoHome) onGoHome();
                  else onClose();
                }}
                className="py-3 px-5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl border border-slate-600 flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95"
              >
                <Home size={18} />
                <span>Ana Sayfa</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
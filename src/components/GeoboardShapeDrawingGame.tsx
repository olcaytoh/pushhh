import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { 
  ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, RotateCcw, Trash2, CheckCircle2, Volume2, VolumeX,
  Lightbulb, Sparkles, Award, RefreshCw, X, Play, Info, HelpCircle
} from 'lucide-react';
import { Cute3DStarMascotSVG } from './ModernStatsView';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import { speakTurkish } from '../utils/turkishSpeech';

// ==========================================
// 1. TEMEL VERİ TİPLERİ VE GÖREV LİSTESİ
// ==========================================

export interface Point {
  x: number;
  y: number;
}

export interface ShapeMission {
  id: number;
  targetType: 'kare' | 'ucgen' | 'dikdortgen' | 'cokgen' | 'herhangi';
  title: string;
  instruction: string;
  speechText: string;
  icon: string;
  color: string;
  sampleGhostPoints: Point[];
}

export const GRID_SIZE = 5; // 5x5 Noktalı Tahta
export const MARGIN = 12; // Grid padding yüzde oranı
export const STEP = (100 - 2 * MARGIN) / (GRID_SIZE - 1);

export const MISSIONS: ShapeMission[] = [
  {
    id: 1,
    targetType: 'kare',
    title: 'Kare Oluştur',
    instruction: 'Noktaları parmağınla birleştirerek 4 eşit kenarlı bir KARE çiz!',
    speechText: 'Noktaları parmağınla birleştirerek dört eşit kenarlı bir kare çiz!',
    icon: '🟧',
    color: 'from-amber-500 to-orange-600',
    sampleGhostPoints: [
      { x: 1, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 3 }, { x: 1, y: 3 }, { x: 1, y: 1 }
    ]
  },
  {
    id: 2,
    targetType: 'ucgen',
    title: 'Üçgen Oluştur',
    instruction: 'Noktaları birleştirerek 3 köşeli ve 3 kenarlı bir ÜÇGEN çiz!',
    speechText: 'Noktaları birleştirerek üç köşeli ve üç kenarlı bir üçgen çiz!',
    icon: '🔺',
    color: 'from-emerald-500 to-teal-600',
    sampleGhostPoints: [
      { x: 2, y: 1 }, { x: 4, y: 3 }, { x: 0, y: 3 }, { x: 2, y: 1 }
    ]
  },
  {
    id: 3,
    targetType: 'dikdortgen',
    title: 'Dikdörtgen Oluştur',
    instruction: 'Karşılıklı kenarları birbirine eşit olan bir DİKDÖRTGEN çiz!',
    speechText: 'Karşılıklı kenarları birbirine eşit olan bir dikdörtgen çiz!',
    icon: '🟨',
    color: 'from-blue-500 to-indigo-600',
    sampleGhostPoints: [
      { x: 0, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 3 }, { x: 0, y: 3 }, { x: 0, y: 1 }
    ]
  },
  {
    id: 4,
    targetType: 'ucgen',
    title: 'Sivri Üçgen Oluştur',
    instruction: 'Noktaları birleştirerek 3 köşeli ve 3 kenarlı bir ÜÇGEN çiz!',
    speechText: 'Noktaları birleştirerek üç köşeli ve üç kenarlı bir üçgen çiz!',
    icon: '📐',
    color: 'from-purple-500 to-indigo-600',
    sampleGhostPoints: [
      { x: 1, y: 1 }, { x: 4, y: 1 }, { x: 1, y: 4 }, { x: 1, y: 1 }
    ]
  },
  {
    id: 5,
    targetType: 'kare',
    title: 'Küçük Kare',
    instruction: 'Tahta üzerinde 2x2 boyutunda minik bir KARE oluştur!',
    speechText: 'Tahta üzerinde ikiye iki boyutunda minik bir kare oluştur!',
    icon: '🔲',
    color: 'from-rose-500 to-pink-600',
    sampleGhostPoints: [
      { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 2, y: 3 }, { x: 2, y: 2 }
    ]
  },
  {
    id: 6,
    targetType: 'dikdortgen',
    title: 'Dikey Dikdörtgen',
    instruction: 'Ayakta duran kapı şeklinde dikey bir DİKDÖRTGEN çiz!',
    speechText: 'Ayakta duran kapı şeklinde dikey bir dikdörtgen çiz!',
    icon: '🚪',
    color: 'from-cyan-500 to-blue-600',
    sampleGhostPoints: [
      { x: 1, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 4 }, { x: 1, y: 4 }, { x: 1, y: 0 }
    ]
  },
  {
    id: 7,
    targetType: 'kare',
    title: 'Büyük Kare',
    instruction: 'Tahtanın en dış noktalarını birleştirerek DEV BİR KARE çiz!',
    speechText: 'Tahtanın en dış noktalarını birleştirerek dev bir kare çiz!',
    icon: '🟫',
    color: 'from-amber-600 to-yellow-600',
    sampleGhostPoints: [
      { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }, { x: 0, y: 0 }
    ]
  },
  {
    id: 8,
    targetType: 'ucgen',
    title: 'Geniş Çadır Üçgen',
    instruction: 'Tepesi yukarıda, tabanı geniş bir ÇADIR ÜÇGEN çiz!',
    speechText: 'Tepesi yukarıda, tabanı geniş bir çadır üçgen çiz!',
    icon: '⛺',
    color: 'from-teal-500 to-emerald-600',
    sampleGhostPoints: [
      { x: 2, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }, { x: 2, y: 0 }
    ]
  },
  {
    id: 9,
    targetType: 'cokgen',
    title: 'Beşgen / Altıgen Çiz',
    instruction: '5 veya 6 noktayı birleştirerek harika bir ÇOKGEN oluştur!',
    speechText: 'Beş veya altı noktayı birleştirerek harika bir çokgen oluştur!',
    icon: '⬡',
    color: 'from-violet-500 to-fuchsia-600',
    sampleGhostPoints: [
      { x: 2, y: 0 }, { x: 4, y: 1 }, { x: 4, y: 3 }, { x: 2, y: 4 }, { x: 0, y: 3 }, { x: 0, y: 1 }, { x: 2, y: 0 }
    ]
  },
  {
    id: 10,
    targetType: 'herhangi',
    title: 'Serbest Çizim Ustası',
    instruction: 'İstediğin geometrik şekli özgürce tahta üzerine çiz!',
    speechText: 'İstediğin geometrik şekli özgürce tahta üzerine çiz!',
    icon: '🎨',
    color: 'from-fuchsia-500 to-pink-600',
    sampleGhostPoints: [
      { x: 1, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 3 }, { x: 0, y: 3 }, { x: 1, y: 1 }
    ]
  }
];

export const MISSIONS_GRADE_1: ShapeMission[] = [
  MISSIONS[0], // Kare Oluştur
  MISSIONS[1], // Üçgen Oluştur
  MISSIONS[2], // Dikdörtgen Oluştur
  MISSIONS[3], // Sivri Üçgen Oluştur
  MISSIONS[4], // Küçük Kare
  MISSIONS[5], // Dikey Dikdörtgen
  MISSIONS[6], // Büyük Kare
  MISSIONS[7], // Geniş Çadır Üçgen
  {
    id: 9,
    targetType: 'dikdortgen',
    title: 'Geniş Dikdörtgen',
    instruction: 'Noktaları birleştirerek geniş bir DİKDÖRTGEN çiz!',
    speechText: 'Noktaları birleştirerek geniş bir dikdörtgen çiz!',
    icon: '🟨',
    color: 'from-violet-500 to-fuchsia-600',
    sampleGhostPoints: [
      { x: 0, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 3 }, { x: 0, y: 3 }, { x: 0, y: 1 }
    ]
  },
  {
    id: 10,
    targetType: 'herhangi',
    title: 'Serbest Çizim Ustası',
    instruction: 'İstediğin geometrik şekli (kare, üçgen veya dikdörtgen) özgürce tahta üzerine çiz!',
    speechText: 'İstediğin geometrik şekli tahta üzerine çiz!',
    icon: '🎨',
    color: 'from-fuchsia-500 to-pink-600',
    sampleGhostPoints: [
      { x: 1, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 3 }, { x: 1, y: 3 }, { x: 1, y: 1 }
    ]
  }
];

export const COLOR_PALETTE = [
  { name: 'Sarı', hex: '#fbbf24', glow: 'rgba(251,191,36,0.7)', bg: 'from-amber-400 to-yellow-500' },
  { name: 'Yeşil', hex: '#22c55e', glow: 'rgba(34,197,94,0.7)', bg: 'from-emerald-400 to-green-600' },
  { name: 'Mavi', hex: '#06b6d4', glow: 'rgba(6,182,212,0.7)', bg: 'from-cyan-400 to-blue-600' },
  { name: 'Kırmızı', hex: '#f43f5e', glow: 'rgba(244,63,94,0.7)', bg: 'from-rose-400 to-pink-600' },
  { name: 'Mor', hex: '#a855f7', glow: 'rgba(168,85,247,0.7)', bg: 'from-purple-400 to-indigo-600' },
  { name: 'Turuncu', hex: '#f97316', glow: 'rgba(249,115,22,0.7)', bg: 'from-orange-400 to-amber-600' }
];

// ==========================================
// 2. GEOMETRİK ŞEKİL VE KÖŞE ANALİZ MOTORU
// ==========================================

// Doğrusal ara noktaları temizleyip sadece gerçek köşe noktalarını bırakır
export function simplifyPolygon(rawPoints: Point[]): Point[] {
  if (rawPoints.length < 3) return [];

  const points: Point[] = [];
  for (const p of rawPoints) {
    if (points.length === 0 || points[points.length - 1].x !== p.x || points[points.length - 1].y !== p.y) {
      points.push({ x: p.x, y: p.y });
    }
  }
  if (points.length < 3) return [];

  // Doğrusal ara noktaları (collinear pegs) kaldırarak yalnızca gerçek KÖŞELERİ bırak
  let current = points;
  let changed = true;
  let iterations = 0;
  while (changed && current.length >= 3 && iterations < 20) {
    changed = false;
    iterations++;
    const simplified: Point[] = [];
    const len = current.length;
    for (let i = 0; i < len; i++) {
      const prev = current[(i - 1 + len) % len];
      const curr = current[i];
      const next = current[(i + 1) % len];

      const dx1 = curr.x - prev.x;
      const dy1 = curr.y - prev.y;
      const dx2 = next.x - curr.x;
      const dy2 = next.y - curr.y;
      const cross = dx1 * dy2 - dy1 * dx2;
      const dot = dx1 * dx2 + dy1 * dy2;

      // Çapraz çarpım 0 ise noktalar aynı doğru üzerindedir (aradaki nokta elenir)
      if (cross === 0 && dot > 0) {
        changed = true;
      } else {
        simplified.push(curr);
      }
    }
    current = simplified;
  }
  return current;
}

// Şeklin Kare / Üçgen / Dikdörtgen olup olmadığını analiz eden fonksiyon
export function analyzeShape(rawPoints: Point[]) {
  if (rawPoints.length < 3) {
    return { type: 'gecersiz', corners: 0, name: 'Çizgi / Açık Şekil', desc: 'En az 3 nokta birleştirmelisin', isClosed: false };
  }

  // İlk ve son nokta birleşmiş mi kontrolü
  const isEndClosed = rawPoints[0].x === rawPoints[rawPoints.length - 1].x && rawPoints[0].y === rawPoints[rawPoints.length - 1].y;
  
  const polygonPoints = isEndClosed ? rawPoints.slice(0, -1) : rawPoints;
  const corners = simplifyPolygon(polygonPoints);
  const n = corners.length;

  if (n < 3) {
    return { type: 'gecersiz', corners: n, name: 'Doğru Parçası', desc: 'Noktalar aynı hizada, şekil oluşmadı', isClosed: isEndClosed };
  }

  if (n === 3) {
    return { type: 'ucgen', corners: 3, name: 'Üçgen', desc: '3 Kenar ve 3 Köşe', isClosed: isEndClosed, cornersList: corners };
  }

  if (n === 4) {
    const p = corners;
    const distSq = (p1: Point, p2: Point) => (p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2;
    const d01 = distSq(p[0], p[1]);
    const d12 = distSq(p[1], p[2]);
    const d23 = distSq(p[2], p[3]);
    const d30 = distSq(p[3], p[0]);

    // Nokta çarpımı (Dot Product) ile 90 derecelik diklik kontrolü
    const dot0 = (p[1].x - p[0].x) * (p[3].x - p[0].x) + (p[1].y - p[0].y) * (p[3].y - p[0].y);
    const dot1 = (p[2].x - p[1].x) * (p[0].x - p[1].x) + (p[2].y - p[1].y) * (p[0].y - p[1].y);
    const dot2 = (p[3].x - p[2].x) * (p[1].x - p[2].x) + (p[3].y - p[2].y) * (p[1].y - p[2].y);
    const dot3 = (p[0].x - p[3].x) * (p[2].x - p[3].x) + (p[0].y - p[3].y) * (p[2].y - p[3].y);

    const isRightAngled = dot0 === 0 && dot1 === 0 && dot2 === 0 && dot3 === 0;

    if (isRightAngled) {
      if (d01 === d12 && d12 === d23 && d23 === d30) {
        return { type: 'kare', corners: 4, name: 'Kare', desc: '4 Eşit Kenar ve 4 Dik Köşe', isClosed: isEndClosed, cornersList: corners };
      }
      if (d01 === d23 && d12 === d30) {
        return { type: 'dikdortgen', corners: 4, name: 'Dikdörtgen', desc: 'Karşılıklı Kenarları Eşit, 4 Dik Köşe', isClosed: isEndClosed, cornersList: corners };
      }
    }
    return { type: 'dortgen', corners: 4, name: 'Dörtgen', desc: '4 Kenar ve 4 Köşe', isClosed: isEndClosed, cornersList: corners };
  }

  return { type: 'cokgen', corners: n, name: `${n}'gen`, desc: `${n} Kenar ve ${n} Köşe`, isClosed: isEndClosed, cornersList: corners };
}

// Ara noktaları (collinear) ızgara adımları olarak doldurma
export function getLinePegs(p1: Point, p2: Point): Point[] {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  if (dx === 0 && dy === 0) return [];
  
  const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const g = gcd(dx, dy);
  const stepX = dx / g;
  const stepY = dy / g;

  const result: Point[] = [];
  for (let i = 1; i <= g; i++) {
    result.push({
      x: p1.x + stepX * i,
      y: p1.y + stepY * i
    });
  }
  return result;
}

export const getPegPositionPercent = (gx: number, gy: number) => ({
  x: MARGIN + gx * STEP,
  y: MARGIN + gy * STEP
});

// Ses Sentezleyici
export const playTone = (freq: number, duration: number = 0.08, type: OscillatorType = 'sine', delay: number = 0, volume: number = 0.15) => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch (e) {
    // Audio context error ignore
  }
};

// ==========================================
// 3. BİLEŞEN: GeoboardShapeDrawingGame
// ==========================================

export interface GeoboardShapeDrawingGameProps {
  grade?: 1 | 2 | 3 | 4;
  onClose?: () => void;
  playMp3?: (sound: string) => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  students?: Student[];
  selectedStudentIds?: (string | null)[];
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
}

export const GeoboardShapeDrawingGame: React.FC<GeoboardShapeDrawingGameProps> = ({
  grade = 1,
  onClose,
  playMp3,
  onPrevActivity,
  onNextActivity,
  students = [],
  selectedStudentIds = [],
  onSelectStudentForPlayer,
  onOpenRosterModal
}) => {
  const [missionIndex, setMissionIndex] = useState<number>(0);
  const [drawnPoints, setDrawnPoints] = useState<Point[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragCurrentCoord, setDragCurrentCoord] = useState<{ x: number; y: number } | null>(null);
  const [hoveredPeg, setHoveredPeg] = useState<Point | null>(null);
  const [history, setHistory] = useState<Point[][]>([]);
  const [selectedColorIndex, setSelectedColorIndex] = useState<number>(0);
  const [showGhostHint, setShowGhostHint] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [completedMissions, setCompletedMissions] = useState<number[]>([]);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isGameCompleted, setIsGameCompleted] = useState<boolean>(false);
  const [showMissionSelectModal, setShowMissionSelectModal] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const activeMissions = grade === 1 ? MISSIONS_GRADE_1 : MISSIONS;
  const currentMission = activeMissions[missionIndex] || activeMissions[0];
  const selectedColor = COLOR_PALETTE[selectedColorIndex] || COLOR_PALETTE[0];

  const speakInstruction = () => {
    setIsSpeaking(true);
    speakTurkish(currentMission.speechText, {
      kind: 'cumle',
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleNextMission = () => {
    if (missionIndex < activeMissions.length - 1) {
      setMissionIndex(prev => prev + 1);
      if (playMp3) playMp3('op');
    }
  };

  const handlePrevMission = () => {
    if (missionIndex > 0) {
      setMissionIndex(prev => prev - 1);
      if (playMp3) playMp3('op');
    }
  };

  // Görev değiştiğinde temizle
  useEffect(() => {
    setDrawnPoints([]);
    setHistory([]);
    setHoveredPeg(null);
    setShowGhostHint(false);
    setStatusMessage(null);
  }, [missionIndex, currentMission]);

  // Canlı Şekil Analizi
  const analysis = useMemo(() => {
    return analyzeShape(drawnPoints);
  }, [drawnPoints]);

  const isClosed = useMemo(() => {
    if (drawnPoints.length < 3) return false;
    const first = drawnPoints[0];
    const last = drawnPoints[drawnPoints.length - 1];
    return first.x === last.x && first.y === last.y;
  }, [drawnPoints]);

  // Manyetik Nokta Yakalama
  // Not: STEP = 19%, 12% yakalama yarıçapı komşu noktalara taşmadan hedef noktayı net yakalar
  const getNearestPeg = useCallback((clientX: number, clientY: number): Point | null => {
    if (!boardRef.current) return null;
    const rect = boardRef.current.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * 100;
    const relY = ((clientY - rect.top) / rect.height) * 100;

    let closestPoint: Point | null = null;
    let minDistance = 7.5; // % yakalama yarıçapı (komşu noktalara taşmadan hedef noktayı net yakalar)

    for (let gy = 0; gy < GRID_SIZE; gy++) {
      for (let gx = 0; gx < GRID_SIZE; gx++) {
        const pegPos = getPegPositionPercent(gx, gy);
        const dist = Math.hypot(relX - pegPos.x, relY - pegPos.y);
        if (dist < minDistance) {
          minDistance = dist;
          closestPoint = { x: gx, y: gy };
        }
      }
    }
    return closestPoint;
  }, []);

  // Dokunma / Tıklama veya Parmağı Kaldırma ile Nokta Bağlama
  const handlePegTap = useCallback((gx: number, gy: number) => {
    if (isClosed) return; // Şekil kapatıldıysa tahtaya rastgele tıklama şekli bozmasın

    setDrawnPoints(prev => {
      if (prev.length === 0) {
        if (soundEnabled) playTone(480, 0.08, 'triangle', 0, 0.2);
        setHistory([]);
        return [{ x: gx, y: gy }];
      }

      const first = prev[0];
      const last = prev[prev.length - 1];

      // Eğer ilk noktaya tekrar dokunuluyorsa ve en az 3 nokta varsa şekli kapat
      if (gx === first.x && gy === first.y && prev.length >= 3) {
        if (soundEnabled) {
          playTone(520, 0.08, 'sine', 0, 0.25);
          playTone(680, 0.15, 'sine', 0.08, 0.25);
        }
        setHistory(h => [...h, prev]);
        return [...prev, { x: gx, y: gy }];
      }

      // Aynı noktaya tekrar basıldığında işlem yapma
      if (last.x === gx && last.y === gy) return prev;

      if (soundEnabled) playTone(440 + (gx + gy) * 35, 0.06, 'sine', 0, 0.2);
      setHistory(h => [...h, prev]);
      return [...prev, { x: gx, y: gy }];
    });
  }, [isClosed, soundEnabled]);

  // Pointer Down (Sürüklemeye veya Dokunmaya Başlama)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (isClosed) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    try {
      (e.currentTarget as HTMLElement)?.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const peg = getNearestPeg(e.clientX, e.clientY);
    setIsDragging(true);

    if (boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      setDragCurrentCoord({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }

    if (peg) {
      setHoveredPeg(peg);
      // Eğer tahtada henüz hiç nokta yoksa, ilk başlangıç noktası olarak ata
      if (drawnPoints.length === 0) {
        setDrawnPoints([{ x: peg.x, y: peg.y }]);
        if (soundEnabled) playTone(480, 0.08, 'triangle', 0, 0.2);
      }
    } else {
      setHoveredPeg(null);
    }
  };

  // Pointer Move (Sürükleme - DİKKAT: Parmak kalkmadan KESİNLİKLE ara nokta bağlanmaz!)
  // Çapraz üçgen gibi şekillerde aradaki komşu noktalara atlamaması için parmak havadayken sadece önizleme yapılır
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || isClosed || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const curX = e.clientX - rect.left;
    const curY = e.clientY - rect.top;
    setDragCurrentCoord({ x: curX, y: curY });

    const peg = getNearestPeg(e.clientX, e.clientY);
    setHoveredPeg(peg);
  };

  // Pointer Up (Parmağı Kaldırma - NOKTA TAM BU ANDA BAĞLANIR)
  const handlePointerUp = (e: React.PointerEvent) => {
    try {
      (e.currentTarget as HTMLElement)?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (!isDragging || isClosed) {
      setIsDragging(false);
      setDragCurrentCoord(null);
      setHoveredPeg(null);
      return;
    }

    const peg = getNearestPeg(e.clientX, e.clientY);
    setIsDragging(false);
    setDragCurrentCoord(null);
    setHoveredPeg(null);

    if (!peg) {
      // Parmak boşlukta bırakıldıysa hiçbir çizim yapılmaz, ara noktaya atlamaz
      return;
    }

    // Hedef noktaya YALNIZCA parmak kaldırıldığında bağlanır!
    handlePegTap(peg.x, peg.y);
  };

  // Pointer Cancel (Beklenmeyen jest/dokunma kesintilerinde güvenli sıfırlama)
  const handlePointerCancel = (e: React.PointerEvent) => {
    try {
      (e.currentTarget as HTMLElement)?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setIsDragging(false);
    setDragCurrentCoord(null);
    setHoveredPeg(null);
  };

  // Şekli Doğrulama / Onaylama
  const handleVerify = () => {
    if (drawnPoints.length < 3) {
      setStatusMessage({ type: 'error', text: 'Önce en az 3 nokta birleştirerek bir şekil oluştur!' });
      if (soundEnabled) playTone(220, 0.2, 'sawtooth', 0, 0.25);
      return;
    }

    if (!isClosed) {
      setStatusMessage({ type: 'error', text: 'Şekli tamamlamak için başladığın ilk noktaya dokunup lastiği bağla!' });
      if (soundEnabled) playTone(240, 0.18, 'sawtooth', 0, 0.25);
      return;
    }

    const isMatch = 
      currentMission.targetType === 'herhangi' ||
      (currentMission.targetType === 'kare' && analysis.type === 'kare') ||
      (currentMission.targetType === 'dikdortgen' && (analysis.type === 'dikdortgen' || analysis.type === 'kare')) ||
      (currentMission.targetType === 'ucgen' && analysis.type === 'ucgen') ||
      (currentMission.targetType === 'cokgen' && (analysis.type === 'cokgen' || analysis.corners >= 5));

    if (isMatch) {
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }

      if (soundEnabled) {
        playTone(523.25, 0.1, 'sine', 0, 0.3);
        playTone(659.25, 0.1, 'sine', 0.1, 0.3);
        playTone(783.99, 0.2, 'sine', 0.2, 0.3);
      }
      if (playMp3) playMp3('correct');

      setScore(s => s + 100 + streak * 20);
      setStreak(st => st + 1);
      setCompletedMissions(prev => Array.from(new Set([...prev, currentMission.id])));
      setStatusMessage({
        type: 'success',
        text: `Harika! Kusursuz bir ${analysis.name} çizdin! (${analysis.desc})`
      });

      // 1.8 sn sonra sonraki göreve geç
      setTimeout(() => {
        if (missionIndex < activeMissions.length - 1) {
          setMissionIndex(m => m + 1);
        } else {
          setIsGameCompleted(true);
        }
      }, 1800);
    } else {
      setStreak(0);
      setStatusMessage({
        type: 'error',
        text: `Çizdiğin şekil: ${analysis.name} (${analysis.desc}). Görev ise bir ${currentMission.title} çizmekti. Tekrar dene veya İpucu al!`
      });
      if (soundEnabled) playTone(200, 0.25, 'sawtooth', 0, 0.3);
      if (playMp3) playMp3('wrong');
    }
  };

  // Temizle
  const handleClear = () => {
    setDrawnPoints([]);
    setHistory([]);
    setStatusMessage(null);
    if (soundEnabled) playTone(300, 0.08, 'sine', 0, 0.2);
  };

  // Geri Al
  const handleUndo = () => {
    if (history.length > 0) {
      const prevPoints = history[history.length - 1];
      setHistory(h => h.slice(0, -1));
      setDrawnPoints(prevPoints);
    } else {
      setDrawnPoints([]);
    }
    setStatusMessage(null);
    if (soundEnabled) playTone(350, 0.06, 'sine', 0, 0.2);
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] isolate bg-sky-100 flex flex-col items-center justify-between p-2 sm:p-3 text-[#14213D] select-none overflow-hidden"
    >
      <ActivityBackground theme="doga" />

      {/* ÜST BAŞLIK VE SKOR ÇUBUĞU */}
      <div className="relative z-10 w-full max-w-2xl flex items-center justify-between gap-2 shrink-0 px-3 py-1.5 rounded-2xl bg-white/95 border-[2.5px] border-[#3B82F6] shadow-[0_8px_20px_rgba(15,23,42,0.14)]">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] text-xs sm:text-sm font-black transition-transform active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-lg sm:text-2xl font-black text-[#1D4ED8] flex items-center gap-1.5">
            📐 Geometri Tahtası
          </span>
          <span className="text-[10px] sm:text-xs font-extrabold px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#93C5FD]">
            {grade}. Sınıf
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border-2 transition-colors cursor-pointer ${
              soundEnabled 
                ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8]' 
                : 'bg-slate-100 border-slate-300 text-slate-400'
            }`}
            title={soundEnabled ? 'Sesleri Kapat' : 'Sesleri Aç'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <div className="px-3 py-1 rounded-xl bg-white border-2 border-[#1E293B] flex items-center gap-1 text-xs font-black text-[#14213D]">
            <Award className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>{score} Puan</span>
          </div>
        </div>
      </div>

      {/* ORTA OYUN ALANI */}
      <div className="relative z-10 w-full flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-between gap-1.5 py-1">
      {/* SADE GÖREV ADI */}
      <div className="relative z-20 w-full max-w-md my-0.5 px-4 py-2 rounded-2xl bg-white/95 border-2 border-[#3B82F6] shadow-sm flex items-center justify-center gap-2 shrink-0">
        <h2 className="text-base sm:text-xl font-black text-[#14213D] leading-tight truncate">
          {currentMission.title}
        </h2>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-600 transition-all active:scale-95 flex items-center justify-center shrink-0 cursor-pointer"
            title="Kapat"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        )}
      </div>

      {/* NOKTALI TAHTA VE LASTİK BANT ÇİZİM ALANI */}
      <div className="relative w-full flex items-center justify-center my-auto p-1">
        <div
          ref={boardRef}
          className="relative w-full aspect-square max-w-[340px] xs:max-w-[380px] sm:max-w-[420px] bg-[#F3F8FF] rounded-3xl border-[3px] border-[#3B82F6] shadow-[0_12px_32px_rgba(15,23,42,0.18)] p-4 select-none touch-none overflow-hidden"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          {/* Tahta Dokusu & Izgara Çizgileri */}
          <div className="absolute inset-0 opacity-35 bg-[radial-gradient(#3B82F6_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none" />

          {/* SVG Filtresi (Glow & 3D Rubber Band) */}
          <svg className="absolute w-0 h-0">
            <defs>
              <filter id="rubberGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
          </svg>

          {/* SVG Lastik Bantlar / Çizilen Kenarlar */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            {/* İpucu Hayalet Çizgiler (Ghost Hint) */}
            {showGhostHint && currentMission.sampleGhostPoints.map((pt, i) => {
              if (i === 0) return null;
              const p1 = getPegPositionPercent(currentMission.sampleGhostPoints[i - 1].x, currentMission.sampleGhostPoints[i - 1].y);
              const p2 = getPegPositionPercent(pt.x, pt.y);
              return (
                <line
                  key={`hint-${i}`}
                  x1={`${p1.x}%`}
                  y1={`${p1.y}%`}
                  x2={`${p2.x}%`}
                  y2={`${p2.y}%`}
                  stroke="#fbbf24"
                  strokeWidth="6"
                  strokeDasharray="6,6"
                  strokeLinecap="round"
                  opacity="0.75"
                />
              );
            })}

            {/* Çizilen Sabit Lastik Bant Kenarları */}
            {drawnPoints.map((pt, i) => {
              if (i === 0) return null;
              const p1 = getPegPositionPercent(drawnPoints[i - 1].x, drawnPoints[i - 1].y);
              const p2 = getPegPositionPercent(pt.x, pt.y);
              return (
                <g key={`drawn-${i}`}>
                  {/* Dış Işıltı Katmanı */}
                  <line
                    x1={`${p1.x}%`}
                    y1={`${p1.y}%`}
                    x2={`${p2.x}%`}
                    y2={`${p2.y}%`}
                    stroke={selectedColor.hex}
                    strokeWidth="18"
                    strokeOpacity="0.4"
                    strokeLinecap="round"
                  />
                  {/* Ana Lastik Gövdesi */}
                  <line
                    x1={`${p1.x}%`}
                    y1={`${p1.y}%`}
                    x2={`${p2.x}%`}
                    y2={`${p2.y}%`}
                    stroke={selectedColor.hex}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#rubberGlow)"
                  />
                  {/* 3D Işık Parlaması */}
                  <line
                    x1={`${p1.x}%`}
                    y1={`${p1.y}%`}
                    x2={`${p2.x}%`}
                    y2={`${p2.y}%`}
                    stroke="#ffffff"
                    strokeWidth="3.5"
                    strokeOpacity="0.8"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Sürükleme Esnasındaki Dinamik Lastik Çizgisi */}
            {isDragging && !isClosed && drawnPoints.length > 0 && dragCurrentCoord && boardRef.current && (() => {
              const last = drawnPoints[drawnPoints.length - 1];
              const p1 = getPegPositionPercent(last.x, last.y);
              const rect = boardRef.current.getBoundingClientRect();

              // Eğer hoveredPeg varsa ve son noktadan farklıysa lastik ucu o noktaya manyetik yapışır
              const p2 = hoveredPeg && (hoveredPeg.x !== last.x || hoveredPeg.y !== last.y)
                ? getPegPositionPercent(hoveredPeg.x, hoveredPeg.y)
                : {
                    x: (dragCurrentCoord.x / rect.width) * 100,
                    y: (dragCurrentCoord.y / rect.height) * 100
                  };

              return (
                <g>
                  <line
                    x1={`${p1.x}%`}
                    y1={`${p1.y}%`}
                    x2={`${p2.x}%`}
                    y2={`${p2.y}%`}
                    stroke={selectedColor.hex}
                    strokeWidth="16"
                    strokeOpacity="0.35"
                    strokeLinecap="round"
                  />
                  <line
                    x1={`${p1.x}%`}
                    y1={`${p1.y}%`}
                    x2={`${p2.x}%`}
                    y2={`${p2.y}%`}
                    stroke={selectedColor.hex}
                    strokeWidth="11"
                    strokeLinecap="round"
                    filter="url(#rubberGlow)"
                  />
                  <line
                    x1={`${p1.x}%`}
                    y1={`${p1.y}%`}
                    x2={`${p2.x}%`}
                    y2={`${p2.y}%`}
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeDasharray="6,4"
                    strokeLinecap="round"
                    strokeOpacity="0.85"
                  />
                </g>
              );
            })()}
          </svg>

          {/* 5x5 Noktalar / Metalik Pinler */}
          {Array.from({ length: GRID_SIZE }).map((_, gy) =>
            Array.from({ length: GRID_SIZE }).map((_, gx) => {
              const pos = getPegPositionPercent(gx, gy);
              const isSelected = drawnPoints.some(p => p.x === gx && p.y === gy);
              const isFirst = drawnPoints.length > 0 && drawnPoints[0].x === gx && drawnPoints[0].y === gy;
              const isLast = drawnPoints.length > 0 && drawnPoints[drawnPoints.length - 1].x === gx && drawnPoints[drawnPoints.length - 1].y === gy;
              const isHovered = isDragging && hoveredPeg && hoveredPeg.x === gx && hoveredPeg.y === gy;
              const canCloseHover = isHovered && isFirst && drawnPoints.length >= 3;

              return (
                <div
                  key={`${gx}-${gy}`}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center p-2 z-20 pointer-events-none`}
                >
                  <div className="relative flex items-center justify-center">
                    {/* İlk noktayı kapatma yönlendiricisi */}
                    {isFirst && !isClosed && drawnPoints.length >= 3 && (
                      <span className={`absolute -top-5 text-[9px] font-black ${
                        canCloseHover ? 'bg-cyan-400 text-slate-950 scale-110' : 'bg-emerald-500 text-white'
                      } px-1.5 py-0.5 rounded shadow-md animate-bounce pointer-events-none whitespace-nowrap z-30 transition-transform`}>
                        KAPAT
                      </span>
                    )}

                    {/* Dış Pin Gövdesi */}
                    <div
                      className={`w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full flex items-center justify-center transition-all duration-150 ${
                        canCloseHover
                          ? 'bg-[#00B84B] ring-4 ring-emerald-300 shadow-md scale-130 animate-pulse'
                          : isHovered && !isLast
                          ? 'bg-[#FF6B00] ring-4 ring-orange-300 shadow-md scale-130 animate-pulse'
                          : isSelected 
                          ? 'bg-[#1A73F8] ring-4 ring-[#93C5FD] shadow-md scale-110' 
                          : 'bg-[#1E293B] border-2 border-[#64748B] shadow-xs'
                      }`}
                    >
                      {/* İç Metalik Çekirdek */}
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${
                          canCloseHover || isHovered || isSelected ? 'bg-white' : 'bg-sky-200'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* GERİ BİLDİRİM VE DURUM MESAJI */}
      {statusMessage && (
        <div className={`w-full max-w-md px-3.5 py-2 rounded-xl text-center text-xs sm:text-sm font-black shrink-0 shadow-xs animate-in fade-in slide-in-from-bottom-2 ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-2 border-emerald-400' 
            : statusMessage.type === 'error'
            ? 'bg-rose-50 text-rose-700 border-2 border-rose-400'
            : 'bg-white text-[#1D4ED8] border-2 border-[#93C5FD]'
        }`}>
          {statusMessage.text}
        </div>
      )}

      {/* ALT KONTROL PANELİ (Renk Paleti, İpucu, Geri Al, Temizle, Kontrol Et) */}
      <div className="w-full max-w-md flex flex-col gap-2 shrink-0 py-1">
        {/* Renk Seçimi ve İpucu Butonu */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl bg-white/95 border-2 border-[#93C5FD] shadow-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black text-[#14213D]">Lastik:</span>
            <div className="flex items-center gap-1.5">
              {COLOR_PALETTE.map((c, idx) => (
                <button
                  key={c.name}
                  onClick={() => setSelectedColorIndex(idx)}
                  style={{ backgroundColor: c.hex }}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full transition-transform cursor-pointer border border-slate-300 ${
                    selectedColorIndex === idx 
                      ? 'ring-2 ring-[#14213D] scale-120 shadow-sm' 
                      : 'opacity-80 hover:opacity-100 hover:scale-110'
                  }`}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <button
            onClick={() => setShowGhostHint(!showGhostHint)}
            className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1 border-2 transition-colors cursor-pointer ${
              showGhostHint 
                ? 'bg-[#FF6B00] text-white border-[#FF6B00]' 
                : 'bg-[#FFF8EE] hover:bg-[#FFEDD5] border-[#FDBA74] text-[#C2410C]'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{showGhostHint ? 'İpucunu Gizle' : 'İpucu Gör'}</span>
          </button>
        </div>

        {/* Aksiyon Butonları (Geri Al, Temizle, Kontrol Et) */}
        <div className="z-30 w-full max-w-2xl p-2 sm:p-2.5 rounded-2xl bg-white/95 border-[2.5px] border-[#3B82F6] shadow-[0_8px_20px_rgba(15,23,42,0.14)] shrink-0">
          <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleUndo}
            disabled={drawnPoints.length === 0}
            className="py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] disabled:opacity-40 disabled:pointer-events-none border-2 border-[#93C5FD] text-[#1D4ED8] text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Geri Al</span>
          </button>

          <button
            onClick={handleClear}
            disabled={drawnPoints.length === 0}
            className="py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-40 disabled:pointer-events-none border-2 border-rose-300 text-rose-700 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
          >
            <Trash2 className="w-4 h-4 text-rose-600" />
            <span>Temizle</span>
          </button>

          <button
            onClick={handleVerify}
            className="py-2.5 rounded-xl bg-[#00B84B] hover:bg-[#16A34A] text-xs sm:text-sm font-black text-white shadow-sm flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>Kontrol Et</span>
          </button>
          </div>
        </div>
      </div>
      </div>

      {onOpenRosterModal && (
        <div className="relative z-20 w-full shrink-0 pt-1">
          <StudentAvatarDock
            students={students}
            currentGrade={grade}
            playerCount={1}
            selectedStudentIds={selectedStudentIds}
            onSelectStudentForPlayer={onSelectStudentForPlayer || (() => {})}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={playMp3}
          />
        </div>
      )}

      {/* TÜM GÖREVLER BİTTİĞİNDE TEBRİK MODALI */}
      {isGameCompleted && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
          <div className="w-full max-w-sm p-6 rounded-3xl bg-white border-[2.5px] border-[#3B82F6] shadow-[0_16px_44px_rgba(15,23,42,0.25)] text-[#14213D] flex flex-col items-center gap-4">
            <span className="text-6xl animate-bounce">🏆</span>
            <div className="w-full px-4 py-2 rounded-2xl bg-[#EFF6FF] border-2 border-[#93C5FD]">
              <h2 className="text-xl font-black text-[#1D4ED8]">
                Tebrikler Şekil Ustası!
              </h2>
            </div>
            <p className="text-sm text-slate-600 font-semibold">
              Geometri tahtasındaki tüm görevleri başarıyla tamamladın ve <b className="text-[#FF6B00]">{score}</b> puan kazandın!
            </p>
            <div className="flex gap-2 w-full pt-2">
              <button
                onClick={() => {
                  setIsGameCompleted(false);
                  setMissionIndex(0);
                  setDrawnPoints([]);
                  setScore(0);
                }}
                className="flex-1 py-3 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-sm transition-transform active:scale-95 cursor-pointer"
              >
                Yeniden Oyna
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border-2 border-slate-300 text-[#14213D] font-bold text-sm transition-transform active:scale-95 cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

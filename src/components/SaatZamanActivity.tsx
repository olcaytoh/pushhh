import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Home,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Heart
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';

interface SaatZamanActivityProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string) => void;
  initialMode?: 'tam' | 'yarim' | 'ceyrek' | 'hepsi';
  grade?: 1 | 2 | 3 | 4;
  students?: Student[];
  selectedStudentId?: string | null;
  selectedStudentIds?: (string | null)[];
  onSelectStudent?: (id: string | null) => void;
  onSelectStudentForPlayer?: (pIdx: number, id: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, pIdx?: number) => void;
  onGameCompleted?: (winnerIdx: number | null, pCount?: number) => void;
}

type ModeFilter = 'tam' | 'yarim' | 'ceyrek' | 'hepsi';
type GameTab = 'ayarla' | 'oku' | 'kesfet';

export const SaatZamanActivity: React.FC<SaatZamanActivityProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  initialMode = 'hepsi',
  grade = 2,
  students = [],
  selectedStudentId,
  onSelectStudent,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted
}) => {
  const [filterMode, setFilterMode] = useState<ModeFilter>(initialMode);
  const [gameTab, setGameTab] = useState<GameTab>('ayarla');

  // Saat durumu: Saat (1-12) ve Dakika (0-59)
  const [currentHour, setCurrentHour] = useState<number>(3);
  const [currentMinute, setCurrentMinute] = useState<number>(0);

  // Görev Modu (Hedef Zaman)
  const [targetHour, setTargetHour] = useState<number>(3);
  const [targetMinute, setTargetMinute] = useState<number>(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);

  // 10 SORU VE 3 HATA KURALI
  const [questionCount, setQuestionCount] = useState<number>(1);
  const [mistakes, setMistakes] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  // Okuma Modu (Şıklar)
  const [options, setOptions] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // 12h / 24h formatı (Öğleden sonra modu)
  const [isAfternoon, setIsAfternoon] = useState<boolean>(false);

  const clockRef = useRef<HTMLDivElement>(null);
  const [activeDragHand, setActiveDragHand] = useState<'minute' | 'hour' | null>(null);
  const dragMetaRef = useRef<{
    hand: 'minute' | 'hour' | null;
    startX: number;
    startY: number;
    moved: boolean;
    startedOnHand: boolean;
    pointerId: number | null;
  }>({
    hand: null,
    startX: 0,
    startY: 0,
    moved: false,
    startedOnHand: false,
    pointerId: null,
  });

  const isClockInteractive = gameTab !== 'oku' && !isGameOver;
  const hideDigitalAnswer = gameTab === 'oku' && feedback !== 'correct';

  // Rastgele Hedef Zaman Üret
  const generateNewQuestion = useCallback((mode: ModeFilter) => {
    let m = 0;
    if (mode === 'tam') {
      m = 0;
    } else if (mode === 'yarim') {
      m = 30;
    } else if (mode === 'ceyrek') {
      m = Math.random() > 0.5 ? 15 : 45;
    } else {
      // hepsi
      const pool = [0, 15, 30, 45, 10, 20, 40, 50];
      m = pool[Math.floor(Math.random() * pool.length)];
    }

    const h = 1 + Math.floor(Math.random() * 12);
    setTargetHour(h);
    setTargetMinute(m);
    setFeedback('none');
    setSelectedOption(null);

    // Okuma modu için şıklar
    const correctStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const wrongList: string[] = [];
    while (wrongList.length < 3) {
      const wh = 1 + Math.floor(Math.random() * 12);
      let wm = 0;
      if (mode === 'tam') wm = 0;
      else if (mode === 'yarim') wm = 30;
      else if (mode === 'ceyrek') wm = Math.random() > 0.5 ? 15 : 45;
      else wm = [0, 15, 30, 45, 10, 20][Math.floor(Math.random() * 6)];

      const wStr = `${String(wh).padStart(2, '0')}:${String(wm).padStart(2, '0')}`;
      if (wStr !== correctStr && !wrongList.includes(wStr)) {
        wrongList.push(wStr);
      }
    }
    const all = [correctStr, ...wrongList].sort(() => Math.random() - 0.5);
    setOptions(all);

    // Saat ibrelerini rastgele farklı bir konuma başlat (Ayarla modunda)
    if (gameTab === 'ayarla') {
      let initH = 1 + Math.floor(Math.random() * 12);
      if (initH === h) initH = (h % 12) + 1;
      setCurrentHour(initH);
      setCurrentMinute(0);
    } else {
      setCurrentHour(h);
      setCurrentMinute(m);
    }
  }, [gameTab]);

  useEffect(() => {
    generateNewQuestion(filterMode);
  }, [filterMode, gameTab, generateNewQuestion]);

  // Yelkovan ve Akrep Açıları
  // Yelkovan: 0-59 dakika -> 0° - 354°
  const minuteAngle = currentMinute * 6;
  // Akrep: 1-12 saat + dakikaya göre kayma -> 0.5° her dakika
  const hourAngle = ((currentHour % 12) + currentMinute / 60) * 30;

  // Türkçe Saat Okunuşu Açıklaması
  const getTurkishTimeDescription = (h: number, m: number, _afternoon: boolean) => {
    const hourWords = [
      '', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı',
      'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'
    ];
    const nextHour = h === 12 ? 1 : h + 1;

    if (m === 0) {
      return `Saat tam ${hourWords[h]}`;
    }
    if (m === 30) {
      return `Saat ${hourWords[h]} buçuk`;
    }
    if (m === 15) {
      return `Saat ${hourWords[h]}'i çeyrek geçiyor`;
    }
    if (m === 45) {
      return `Saat ${hourWords[nextHour]}'e çeyrek var`;
    }
    if (m < 30) {
      return `Saat ${hourWords[h]}'i ${m} geçiyor`;
    }
    return `Saat ${hourWords[nextHour]}'e ${60 - m} var`;
  };

  // Butonla Dakika/Saat Değiştir
  const adjustMinute = useCallback((delta: number) => {
    setCurrentMinute(prev => {
      let next = (prev + delta) % 60;
      if (next < 0) next += 60;
      return next;
    });
    setFeedback(prev => (prev === 'wrong' ? 'none' : prev));
  }, []);

  const adjustHour = useCallback((delta: number) => {
    setCurrentHour(prev => {
      const next = ((prev - 1 + delta) % 12 + 12) % 12 + 1;
      return next;
    });
    setFeedback(prev => (prev === 'wrong' ? 'none' : prev));
  }, []);

  // Saat Dokunmatik / Fare Tıklama ve Sürükleme Hesaplaması (Pointer Events)
  const updateHandFromPoint = useCallback((clientX: number, clientY: number, hand: 'minute' | 'hour') => {
    if (!clockRef.current) return;
    const rect = clockRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = clientX - centerX;
    const dy = clientY - centerY;

    // Açı hesabı (12 saati yukarısı 0 derece olacak şekilde)
    let theta = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (theta < 0) theta += 360;

    if (hand === 'minute') {
      if (gameTab === 'kesfet') {
        const rawMin = Math.round(theta / 6) % 60;
        setCurrentMinute(rawMin);
      } else {
        // Ayarla modunda tüm konularda (tam/yarım/çeyrek/hepsi) yelkovan her zaman 5'er dakikalık adımlarla serbestçe döner
        const snapped5 = (Math.round(theta / 30) * 5) % 60;
        setCurrentMinute(snapped5);
      }
    } else {
      let rawHour = Math.round(theta / 30) % 12;
      if (rawHour === 0) rawHour = 12;
      setCurrentHour(rawHour);
    }
  }, [gameTab]);

  const startClockInteraction = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, forcedHand?: 'minute' | 'hour') => {
      if (!isClockInteractive || !clockRef.current) return;
      e.preventDefault();
      e.stopPropagation();

      const rect = clockRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
      const radius = rect.width / 2;

      const chosenHand: 'minute' | 'hour' =
        forcedHand ?? (dist > radius * 0.44 ? 'minute' : 'hour');

      try {
        clockRef.current.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }

      dragMetaRef.current = {
        hand: chosenHand,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        startedOnHand: Boolean(forcedHand),
        pointerId: e.pointerId,
      };
      setActiveDragHand(chosenHand);
      setFeedback(prev => (prev === 'wrong' ? 'none' : prev));

      // Saat kadranındaki bir sayıya/noktaya doğrudan tıklandığında ibreyi anında o konuma getir
      if (!forcedHand) {
        updateHandFromPoint(e.clientX, e.clientY, chosenHand);
      }
    },
    [isClockInteractive, updateHandFromPoint]
  );

  const handleClockPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const meta = dragMetaRef.current;
      if (!meta.hand) return;
      if (meta.pointerId !== null && e.pointerId !== meta.pointerId) return;
      e.preventDefault();

      if (!meta.moved && Math.hypot(e.clientX - meta.startX, e.clientY - meta.startY) > 6) {
        meta.moved = true;
      }
      updateHandFromPoint(e.clientX, e.clientY, meta.hand);
    },
    [updateHandFromPoint]
  );

  const handleClockPointerEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const meta = dragMetaRef.current;
      if (!meta.hand) return;
      if (meta.pointerId !== null && e.pointerId !== meta.pointerId) return;

      try {
        if (clockRef.current?.hasPointerCapture?.(e.pointerId)) {
          clockRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }

      // Kullanıcı doğrudan yelkovan veya akrebe sürüklemeden tek tıkladıysa bir adım ilerlet
      if (meta.startedOnHand && !meta.moved) {
        if (meta.hand === 'minute') {
          const step =
            gameTab === 'ayarla'
              ? filterMode === 'ceyrek'
                ? 15
                : filterMode === 'yarim'
                ? 30
                : 5
              : 5;
          adjustMinute(step);
        } else {
          adjustHour(1);
        }
      }

      dragMetaRef.current = {
        hand: null,
        startX: 0,
        startY: 0,
        moved: false,
        startedOnHand: false,
        pointerId: null,
      };
      setActiveDragHand(null);
    },
    [adjustHour, adjustMinute, filterMode, gameTab]
  );

  // Yeniden Başla
  const handleRestartGame = () => {
    if (playMp3) playMp3('/op.mp3');
    setQuestionCount(1);
    setMistakes(0);
    setCorrectCount(0);
    setScore(0);
    setStreak(0);
    setIsGameOver(false);
    generateNewQuestion(filterMode);
  };

  // Ayarla Modunda Kontrol Et
  const handleCheckSetTime = () => {
    if (isGameOver || feedback === 'correct') return;
    const isHourMatch = currentHour === targetHour;
    const isMinuteMatch = currentMinute === targetMinute;

    if (isHourMatch && isMinuteMatch) {
      onQuestionAnswered?.(true, 0);
      setFeedback('correct');
      setScore(s => s + 10);
      setStreak(st => st + 1);
      const newCorrect = correctCount + 1;
      setCorrectCount(newCorrect);
      if (playMp3) playMp3('/alkis.mp3');

      try {
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      } catch {}

      if (questionCount >= 10) {
        setTimeout(() => {
          setIsGameOver(true);
          onGameCompleted?.(0, 1);
        }, 1200);
      } else {
        setTimeout(() => {
          setQuestionCount(q => q + 1);
          generateNewQuestion(filterMode);
        }, 1500);
      }
    } else {
      onQuestionAnswered?.(false, 0);
      setFeedback('wrong');
      setStreak(0);
      const newMistakes = mistakes + 1;
      setMistakes(newMistakes);
      if (playMp3) playMp3('/hata.mp3');

      if (newMistakes >= 3 || questionCount >= 10) {
        setTimeout(() => {
          setIsGameOver(true);
          onGameCompleted?.(null, 1);
        }, 1200);
      }
    }
  };

  // Okuma Modunda Şık Seçimi
  const handleSelectOption = (opt: string) => {
    if (isGameOver || feedback === 'correct') return;
    setSelectedOption(opt);
    const targetStr = `${String(targetHour).padStart(2, '0')}:${String(targetMinute).padStart(2, '0')}`;

    if (opt === targetStr) {
      onQuestionAnswered?.(true, 0);
      setFeedback('correct');
      setScore(s => s + 10);
      setStreak(st => st + 1);
      const newCorrect = correctCount + 1;
      setCorrectCount(newCorrect);
      if (playMp3) playMp3('/alkis.mp3');

      try {
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      } catch {}

      if (questionCount >= 10) {
        setTimeout(() => {
          setIsGameOver(true);
          onGameCompleted?.(0, 1);
        }, 1200);
      } else {
        setTimeout(() => {
          setQuestionCount(q => q + 1);
          generateNewQuestion(filterMode);
        }, 1500);
      }
    } else {
      onQuestionAnswered?.(false, 0);
      setFeedback('wrong');
      setStreak(0);
      const newMistakes = mistakes + 1;
      setMistakes(newMistakes);
      if (playMp3) playMp3('/hata.mp3');

      if (newMistakes >= 3 || questionCount >= 10) {
        setTimeout(() => {
          setIsGameOver(true);
          onGameCompleted?.(null, 1);
        }, 1200);
      }
    }
  };

  return (
    <div
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] xs:top-[60px] sm:top-[74px] md:top-[80px] z-[200] bg-sky-100 text-[#14213D] flex flex-col font-sans select-none overflow-hidden animate-fadeIn"
    >
      <ActivityBackground theme="doga" />

      {/* MOD VE FİLTRE ÇUBUĞU */}
      <div className="relative w-full flex flex-wrap items-center justify-between px-2 sm:px-5 py-2 bg-white/95 border-b-2 border-[#93C5FD] gap-2 shrink-0 z-20 shadow-sm">
        {/* Sol: Gezinme Butonları */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onPrevActivity && (
            <button
              onClick={onPrevActivity}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#93C5FD] transition cursor-pointer shadow-xs"
              title="Önceki Etkinlik"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          <button
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] active:scale-95 text-[#14213D] flex items-center justify-center border border-[#93C5FD] transition cursor-pointer shadow-xs"
            title="Geri Dön"
          >
            <ArrowLeft size={18} />
          </button>
          {onGoHome && (
            <button
              onClick={onGoHome}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] active:scale-95 text-white flex items-center justify-center border border-[#155FE0] transition cursor-pointer shadow-xs"
              title="Ana Sayfaya Dön"
            >
              <Home size={16} />
            </button>
          )}
          {onNextActivity && (
            <button
              onClick={onNextActivity}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#93C5FD] transition cursor-pointer shadow-xs"
              title="Sonraki Etkinlik"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>

        {/* Oyun Modu Sekmeleri */}
        <div className="flex items-center gap-1 bg-[#F3F8FF] p-1 rounded-xl border border-[#BFDBFE]">
          <button
            onClick={() => setGameTab('ayarla')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              gameTab === 'ayarla'
                ? 'bg-[#1A73F8] text-white shadow-sm font-black'
                : 'text-[#14213D] hover:bg-[#DBEAFE]'
            }`}
          >
            🎯 Saati Ayarla
          </button>
          <button
            onClick={() => setGameTab('oku')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              gameTab === 'oku'
                ? 'bg-[#1A73F8] text-white shadow-sm font-black'
                : 'text-[#14213D] hover:bg-[#DBEAFE]'
            }`}
          >
            📖 Saat Kaç?
          </button>
          <button
            onClick={() => setGameTab('kesfet')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              gameTab === 'kesfet'
                ? 'bg-[#1A73F8] text-white shadow-sm font-black'
                : 'text-[#14213D] hover:bg-[#DBEAFE]'
            }`}
          >
            🔬 Serbest Keşfet
          </button>
        </div>

        {/* Zaman Tipi Filtreleri (Tam, Yarım, Çeyrek, Hepsi) */}
        <div className="flex items-center gap-1.5 text-[11px] font-bold">
          <span className="text-[#1D4ED8] mr-1 hidden sm:inline font-black">Konu:</span>
          {(['tam', 'yarim', 'ceyrek', 'hepsi'] as ModeFilter[]).map(mode => (
            <button
              key={mode}
              onClick={() => setFilterMode(mode)}
              className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                filterMode === mode
                  ? 'bg-[#1A73F8] text-white border-[#155FE0] font-black shadow-xs'
                  : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
              }`}
            >
              {mode === 'tam' && '🕒 Tam'}
              {mode === 'yarim' && '🕧 Yarım'}
              {mode === 'ceyrek' && '🕒 Çeyrek'}
              {mode === 'hepsi' && '🎲 Hepsi'}
            </button>
          ))}
        </div>

        {/* Soru Sayacı (10 Soru), Kalan Can (3 Hata) ve Puan */}
        <div className="flex items-center gap-2">
          {/* Soru Sayacı */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#F3F8FF] border border-[#93C5FD] text-[#1D4ED8] text-xs font-black">
            <span>Soru:</span>
            <span className="font-mono text-sm text-[#14213D]">{questionCount}/10</span>
          </div>

          {/* Kalan Can (3 Hata Sınırı) */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-xs font-black" title="3 Hata Hakkı">
            <span className="text-rose-700 text-[10px] hidden sm:inline">Can:</span>
            <div className="flex items-center gap-0.5">
              {[0, 1, 2].map(idx => (
                <Heart
                  key={idx}
                  size={14}
                  className={idx < 3 - mistakes ? 'text-rose-500 fill-rose-500' : 'text-slate-300'}
                />
              ))}
            </div>
          </div>

          {/* Skor */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border-2 border-[#1E293B] text-[#1D4ED8] text-xs font-black">
            <Trophy size={13} className="text-amber-500" />
            <span>{score} P</span>
          </div>
        </div>
      </div>

      {/* OYUN BİTTİ / 10 SORU VEYA 3 HATA ÖZET MODALI */}
      {isGameOver && (
        <div className="absolute inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center text-[#14213D]">
            {mistakes >= 3 ? (
              <div className="w-16 h-16 rounded-full bg-rose-50 border-2 border-rose-400 flex items-center justify-center text-3xl mb-3">
                💔
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center text-3xl mb-3">
                🏆
              </div>
            )}

            <h3 className="text-xl sm:text-2xl font-black text-[#14213D] mb-1">
              {mistakes >= 3 ? '3 Hata Hakkı Doldu!' : 'Tebrikler! 10 Soru Tamamlandı!'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold mb-5">
              {mistakes >= 3
                ? 'Biraz daha pratik yaparak yeniden deneyebilirsin.'
                : 'Saat okuma ve ayarlama görevlerini başarıyla tamamladın!'}
            </p>

            {/* İstatistik Kutusu */}
            <div className="w-full grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[#F3F8FF] border border-[#BFDBFE] mb-5">
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-emerald-700 font-bold uppercase">Doğru</span>
                <span className="font-mono text-xl font-black text-emerald-600">{correctCount}</span>
              </div>
              <div className="flex flex-col items-center border-x border-[#BFDBFE]">
                <span className="text-[10px] text-rose-700 font-bold uppercase">Hata</span>
                <span className="font-mono text-xl font-black text-rose-600">{mistakes}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-[#1D4ED8] font-bold uppercase">Toplam Puan</span>
                <span className="font-mono text-xl font-black text-[#1D4ED8]">{score}</span>
              </div>
            </div>

            {/* Aksiyon Butonları */}
            <div className="w-full flex items-center gap-3">
              <button
                onClick={handleRestartGame}
                className="flex-1 py-3 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <RotateCcw size={16} />
                <span>Yeniden Başla</span>
              </button>
              {onNextActivity && (
                <button
                  onClick={onNextActivity}
                  className="flex-1 py-3 rounded-xl bg-[#00B84B] hover:bg-[#009E40] text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <ArrowRight size={16} />
                  <span>Sonraki Etkinlik</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ANA OYUN ALANI */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-6 gap-6 min-h-0 overflow-y-auto">
        {/* SOL: BÜYÜK İNTERAKTİF ANALOG SAAT */}
        <div className="relative flex flex-col items-center justify-center shrink-0 bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-3xl p-4 sm:p-6 shadow-[0_10px_28px_rgba(15,23,42,0.16)]">
          <div
            ref={clockRef}
            onPointerDown={(e) => startClockInteraction(e)}
            onPointerMove={handleClockPointerMove}
            onPointerUp={handleClockPointerEnd}
            onPointerCancel={handleClockPointerEnd}
            className={`relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-full bg-white border-[10px] sm:border-[14px] border-[#1E293B] shadow-[0_10px_28px_rgba(15,23,42,0.18),inset_0_4px_12px_rgba(0,0,0,0.08)] flex items-center justify-center select-none touch-none ${
              isClockInteractive ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            {/* Mavi Çerçeve Halkası */}
            <div className="absolute inset-0 rounded-full border-4 border-[#3B82F6] pointer-events-none" />

            {/* Dakika Çentikleri (60 adet) */}
            {Array.from({ length: 60 }).map((_, i) => (
              <div
                key={i}
                className="absolute inset-0 flex justify-center pointer-events-none"
                style={{ transform: `rotate(${i * 6}deg)` }}
              >
                <div
                  className={`w-0.5 rounded-full ${
                    i % 5 === 0 ? 'h-3.5 bg-slate-800 w-1' : 'h-1.5 bg-slate-400/80'
                  }`}
                />
              </div>
            ))}

            {/* 1 - 12 Sayıları */}
            {Array.from({ length: 12 }).map((_, i) => {
              const num = i + 1;
              const angle = (num * 30 * Math.PI) / 180;
              const r = 40; // Yarıçap yüzdesi
              const left = 50 + r * Math.sin(angle);
              const top = 50 - r * Math.cos(angle);

              return (
                <div
                  key={num}
                  className="absolute text-[#14213D] font-black text-lg sm:text-2xl md:text-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none font-sans"
                  style={{ left: `${left}%`, top: `${top}%` }}
                >
                  {num}
                </div>
              );
            })}

            {/* AKREP (Kısa, Mavi/Lacivert — geniş dokunmatik tutma alanı) */}
            <div
              className={`absolute w-10 sm:w-12 h-20 sm:h-24 md:h-28 z-20 origin-bottom flex flex-col items-center justify-start touch-none ${
                activeDragHand ? '' : 'transition-transform duration-150 ease-out'
              } ${isClockInteractive ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'}`}
              style={{
                bottom: '50%',
                transform: `rotate(${hourAngle}deg)`
              }}
              onPointerDown={(e) => startClockInteraction(e, 'hour')}
              title="Akrepi çevirmek için tıkla veya sürükle"
            >
              <div
                className={`relative w-2.5 sm:w-3.5 h-full rounded-full bg-gradient-to-t from-blue-700 via-sky-600 to-cyan-400 shadow-[0_3px_8px_rgba(0,0,0,0.45)] border border-white flex flex-col items-center justify-start ${
                  activeDragHand === 'hour' ? 'ring-4 ring-cyan-300/80' : ''
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white -mt-1.5 shadow border border-sky-500" />
              </div>
            </div>

            {/* YELKOVAN (Uzun, Kırmızı/Turuncu — akrebin üstünde, geniş dokunmatik tutma alanı) */}
            <div
              className={`absolute w-10 sm:w-12 h-28 sm:h-36 md:h-40 z-[25] origin-bottom flex flex-col items-center justify-start touch-none ${
                activeDragHand ? '' : 'transition-transform duration-150 ease-out'
              } ${isClockInteractive ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'}`}
              style={{
                bottom: '50%',
                transform: `rotate(${minuteAngle}deg)`
              }}
              onPointerDown={(e) => startClockInteraction(e, 'minute')}
              title="Yelkovanı çevirmek için tıkla veya sürükle"
            >
              <div
                className={`relative w-2.5 sm:w-3 h-full rounded-full bg-gradient-to-t from-red-600 via-orange-500 to-amber-300 shadow-[0_3px_8px_rgba(0,0,0,0.45)] border border-white flex flex-col items-center justify-start ${
                  activeDragHand === 'minute' ? 'ring-4 ring-amber-300/80' : ''
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white -mt-1.5 shadow border border-orange-500" />
              </div>
            </div>

            {/* Merkez Göbek Altın Rozeti */}
            <div className="absolute z-30 w-6 h-6 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 border-2 border-white shadow-lg pointer-events-none" />
          </div>

          {/* İbre İpuçları */}
          <div className="flex items-center gap-3 mt-3 text-xs font-black">
            <span className="flex items-center gap-1.5 text-[#1D4ED8] bg-white px-3 py-1 rounded-full border border-[#93C5FD] shadow-xs">
              <span className="w-3 h-3 rounded-full bg-blue-600 inline-block border border-white" />
              Akrep (Kısa - Saat)
            </span>
            <span className="flex items-center gap-1.5 text-orange-700 bg-white px-3 py-1 rounded-full border border-orange-300 shadow-xs">
              <span className="w-3 h-3 rounded-full bg-orange-500 inline-block border border-white" />
              Yelkovan (Uzun - Dakika)
            </span>
          </div>
        </div>

        {/* SAĞ: PANEL, GÖREV KARTLARI VE KONTROLLER */}
        <div className="flex-1 w-full max-w-md flex flex-col items-center justify-center gap-4">
          {/* DİJİTAL SAAT EKRANI (Saat Kaç? modunda doğru cevap verilene kadar gizli) */}
          <div className="w-full bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-4 shadow-[0_10px_28px_rgba(15,23,42,0.14)] flex flex-col items-center">
            <span className="text-[10px] sm:text-xs font-black uppercase text-[#1D4ED8] tracking-widest mb-1">
              {hideDigitalAnswer ? 'SAAT KAÇ?' : 'DİJİTAL SAAT GÖSTERGESİ'}
            </span>
            {hideDigitalAnswer ? (
              <>
                <div className="flex items-center justify-center gap-2 font-mono text-4xl sm:text-5xl font-black text-[#14213D]">
                  <span>??</span>
                  <span>:</span>
                  <span>??</span>
                </div>
                <div className="mt-2 text-center text-xs sm:text-sm font-bold text-[#1D4ED8] bg-[#F3F8FF] px-3 py-1 rounded-xl border border-[#BFDBFE]">
                  Analog saate bakarak doğru şıkkı seç!
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-center gap-2 font-mono text-4xl sm:text-5xl font-black text-[#14213D]">
                  <span>{String(isAfternoon ? (currentHour === 12 ? 12 : currentHour + 12) : currentHour).padStart(2, '0')}</span>
                  <span>:</span>
                  <span>{String(currentMinute).padStart(2, '0')}</span>
                </div>

                {/* Türkçe Okunuş Kartı */}
                <div className="mt-2 text-center text-xs sm:text-sm font-bold text-[#1D4ED8] bg-[#F3F8FF] px-3 py-1 rounded-xl border border-[#BFDBFE]">
                  🗣️ {getTurkishTimeDescription(currentHour, currentMinute, isAfternoon)}
                </div>

                {/* 12h / 24h Geçiş Butonu */}
                {gameTab !== 'oku' && (
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <button
                      onClick={() => setIsAfternoon(prev => !prev)}
                      className="px-3 py-1 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#1D4ED8] font-bold border border-[#93C5FD] cursor-pointer shadow-xs transition-all"
                    >
                      {isAfternoon ? '🌙 Öğleden Sonra (PM)' : '☀️ Öğleden Önce (AM)'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* OYUN TABINA GÖRE İÇERİK */}
          {gameTab === 'ayarla' && (
            <div className="w-full bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-3xl p-4 flex flex-col items-center gap-3 shadow-[0_10px_28px_rgba(15,23,42,0.14)]">
              <div className="text-center">
                <span className="text-xs font-black text-[#1D4ED8] uppercase tracking-wider">GÖREV</span>
                <h3 className="text-lg sm:text-xl font-black text-[#14213D] mt-0.5">
                  Saati <span className="text-[#1D4ED8] underline font-mono text-2xl font-black">{String(targetHour).padStart(2, '0')}:{String(targetMinute).padStart(2, '0')}</span> konumuna ayarla!
                </h3>
                <p className="text-xs text-slate-600 font-bold mt-0.5">
                  ({getTurkishTimeDescription(targetHour, targetMinute, false)})
                </p>
              </div>

              {/* Hızlı İbre Ayar Butonları (Saat + Dakika) */}
              <div className="w-full flex flex-col items-center justify-center gap-2 pt-2 border-t border-[#BFDBFE] text-xs">
                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  <span className="text-[#1D4ED8] text-xs font-black">Saat:</span>
                  <button onClick={() => adjustHour(-1)} className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#DBEAFE] text-[#14213D] font-black border border-[#93C5FD] cursor-pointer shadow-xs active:scale-95">-1 Saat</button>
                  <button onClick={() => adjustHour(1)} className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#DBEAFE] text-[#14213D] font-black border border-[#93C5FD] cursor-pointer shadow-xs active:scale-95">+1 Saat</button>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  <span className="text-orange-700 text-xs font-black">Dakika:</span>
                  <button onClick={() => adjustMinute(-15)} className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#DBEAFE] text-[#14213D] font-black border border-[#93C5FD] cursor-pointer shadow-xs active:scale-95">-15dk</button>
                  <button onClick={() => adjustMinute(-5)} className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#DBEAFE] text-[#14213D] font-black border border-[#93C5FD] cursor-pointer shadow-xs active:scale-95">-5dk</button>
                  <button onClick={() => adjustMinute(5)} className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#DBEAFE] text-[#14213D] font-black border border-[#93C5FD] cursor-pointer shadow-xs active:scale-95">+5dk</button>
                  <button onClick={() => adjustMinute(15)} className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#DBEAFE] text-[#14213D] font-black border border-[#93C5FD] cursor-pointer shadow-xs active:scale-95">+15dk</button>
                </div>
              </div>

              {/* Kontrol Et Butonu */}
              <button
                onClick={handleCheckSetTime}
                className="w-full py-3 rounded-2xl font-black text-base text-white bg-[#1A73F8] hover:bg-[#155FE0] border-2 border-[#155FE0] shadow-md active:scale-98 cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={20} />
                <span>SAATİ KONTROL ET</span>
              </button>

              {/* Geri Bildirim */}
              {feedback === 'correct' && (
                <div className="w-full py-2 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-emerald-800 text-center font-black text-sm shadow-xs">
                  🎉 HARİKA! Saati tam doğru ayarladın! (+10 Puan)
                </div>
              )}
              {feedback === 'wrong' && (
                <div className="w-full py-2 rounded-xl bg-rose-50 border-2 border-rose-400 text-rose-700 text-center font-bold text-xs shadow-xs">
                  ❌ Henüz doğru değil. İbreleri çevirerek tekrar dene!
                </div>
              )}
            </div>
          )}

          {gameTab === 'oku' && (
            <div className="w-full bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-3xl p-4 flex flex-col items-center gap-3 shadow-[0_10px_28px_rgba(15,23,42,0.14)]">
              <div className="text-center">
                <span className="text-xs font-black text-[#1D4ED8] uppercase tracking-wider">SORU</span>
                <h3 className="text-lg font-black text-[#14213D] mt-0.5">
                  Analog saatteki zaman hangisidir?
                </h3>
              </div>

              {/* 4 Şık */}
              <div className="w-full grid grid-cols-2 gap-2.5">
                {options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(opt)}
                    className={`py-3 px-2 rounded-2xl font-mono text-xl sm:text-2xl font-black border-2 transition-all cursor-pointer shadow-sm ${
                      selectedOption === opt
                        ? opt === `${String(targetHour).padStart(2, '0')}:${String(targetMinute).padStart(2, '0')}`
                          ? 'bg-emerald-500 text-white border-emerald-600 scale-102'
                          : 'bg-rose-500 text-white border-rose-600'
                        : 'bg-[#1A73F8] hover:bg-[#155FE0] text-white border-[#155FE0] hover:scale-102'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {feedback === 'correct' && (
                <div className="w-full py-2 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-emerald-800 text-center font-black text-sm shadow-xs">
                  🎉 TEBRİKLER! Saati doğru okudun!
                </div>
              )}
            </div>
          )}

          {gameTab === 'kesfet' && (
            <div className="w-full bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-3xl p-4 flex flex-col items-center text-center gap-2 shadow-[0_10px_28px_rgba(15,23,42,0.14)]">
              <Sparkles className="w-6 h-6 text-[#1A73F8]" />
              <h4 className="text-base font-black text-[#14213D]">Akıllı Tahta Serbest İnceleme</h4>
              <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                Soldaki saatin kadranına tıklayın veya akrep ve yelkovanı sürükleyin. Dijital saat ve Türkçe okunuş anlık olarak güncellenecektir.
              </p>
              <div className="w-full flex justify-center gap-2 mt-2">
                <button
                  onClick={() => { setCurrentHour(12); setCurrentMinute(0); }}
                  className="px-3 py-1.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white text-xs font-black cursor-pointer shadow-xs"
                >
                  12:00 Yap
                </button>
                <button
                  onClick={() => { setCurrentHour(6); setCurrentMinute(30); }}
                  className="px-3 py-1.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white text-xs font-black cursor-pointer shadow-xs"
                >
                  06:30 Yap
                </button>
                <button
                  onClick={() => { setCurrentHour(9); setCurrentMinute(15); }}
                  className="px-3 py-1.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white text-xs font-black cursor-pointer shadow-xs"
                >
                  09:15 Yap
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* EN ALTA YASLANMIŞ ÖĞRENCİ LİSTESİ DOCKU */}
      {students && onOpenRosterModal && (
        <div className="relative z-20 w-full shrink-0 px-2 sm:px-4 py-1">
          <StudentAvatarDock
            students={students}
            currentGrade={grade || 2}
            playerCount={1}
            selectedStudentIds={[selectedStudentId || null]}
            onSelectStudentForPlayer={(_pIdx, studentId) => {
              onSelectStudent?.(studentId);
              onSelectStudentForPlayer?.(0, studentId);
            }}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={playMp3}
          />
        </div>
      )}
    </div>
  );
};

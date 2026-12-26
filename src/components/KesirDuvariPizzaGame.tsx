import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  PieChart,
  CheckCircle2,
  RotateCcw,
  X,
  Sparkles,
  Trophy,
  ArrowRight,
  ArrowLeft,
  Home,
  ChevronLeft,
  ChevronRight,
  Layers,
  HelpCircle,
  Heart
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';

interface KesirDuvariPizzaGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string) => void;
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

type KesirSubTab = 'pizza' | 'duvar';

export const KesirDuvariPizzaGame: React.FC<KesirDuvariPizzaGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  grade = 2,
  students = [],
  selectedStudentId,
  onSelectStudent,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted
}) => {
  const [subTab, setSubTab] = useState<KesirSubTab>('pizza');

  // Pizza Atölyesi Durumu
  // Payda (Denominator): 2, 4, 6 veya 8 eşit parça
  const [totalSlices, setTotalSlices] = useState<number>(4);
  // Seçilen / Yenen dilimler (Indexes)
  const [selectedSlices, setSelectedSlices] = useState<number[]>([0, 1]);

  // Görev Sorusunda Hedef Kesir
  const [targetDenominator, setTargetDenominator] = useState<number>(4);
  const [targetNumerator, setTargetNumerator] = useState<number>(3);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);

  // 10 SORU VE 3 HATA KURALI
  const [questionCount, setQuestionCount] = useState<number>(1);
  const [mistakes, setMistakes] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  // Duvar Modu için Aktif Katmanlar
  const [activeWallBars, setActiveWallBars] = useState<Record<string, boolean>>({
    '1/1': true,
    '1/2': true,
    '1/4': true,
    '1/8': false
  });

  // Yeni Pizza Görevi Oluştur
  const generateNewTask = useCallback(() => {
    const denoms = grade === 1 ? [2] : grade === 2 ? [2, 4] : [2, 3, 4, 6, 8];
    const denom = denoms[Math.floor(Math.random() * denoms.length)];
    const num = 1 + Math.floor(Math.random() * (denom - 1));

    setTargetDenominator(denom);
    setTargetNumerator(num);
    setTotalSlices(denom);
    setSelectedSlices([]);
    setFeedback('none');
  }, [grade]);

  useEffect(() => {
    generateNewTask();
  }, [generateNewTask]);

  // Yeniden Başla
  const handleRestartGame = () => {
    if (playMp3) playMp3('/op.mp3');
    setQuestionCount(1);
    setMistakes(0);
    setCorrectCount(0);
    setScore(0);
    setStreak(0);
    setIsGameOver(false);
    generateNewTask();
  };

  // Dilim Tıklama (Aç / Kapa)
  const toggleSlice = (idx: number) => {
    if (playMp3) playMp3('/op.mp3');
    setSelectedSlices(prev => {
      if (prev.includes(idx)) {
        return prev.filter(i => i !== idx);
      } else {
        return [...prev, idx];
      }
    });
    setFeedback('none');
  };

  // Kontrol Et
  const handleCheck = () => {
    if (isGameOver) return;
    const isDenomMatch = totalSlices === targetDenominator;
    const isNumMatch = selectedSlices.length === targetNumerator;

    if (isDenomMatch && isNumMatch) {
      onQuestionAnswered?.(true, 0);
      setFeedback('correct');
      setScore(s => s + 15);
      setStreak(st => st + 1);
      const newCorrect = correctCount + 1;
      setCorrectCount(newCorrect);
      if (playMp3) playMp3('/alkis.mp3');

      try {
        confetti({ particleCount: 65, spread: 65, origin: { y: 0.6 } });
      } catch {}

      if (questionCount >= 10) {
        setTimeout(() => {
          setIsGameOver(true);
          onGameCompleted?.(0, 1);
        }, 1200);
      } else {
        setTimeout(() => {
          setQuestionCount(q => q + 1);
          generateNewTask();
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

  // Dilim SVG Yolu Üretimi (Daire Dilimi)
  const renderSlicePath = (index: number, total: number) => {
    const sliceAngle = 360 / total;
    const startAngle = (index * sliceAngle - 90) * (Math.PI / 180);
    const endAngle = ((index + 1) * sliceAngle - 90) * (Math.PI / 180);

    const r = 90; // Yarıçap
    const x1 = Math.cos(startAngle) * r;
    const y1 = Math.sin(startAngle) * r;
    const x2 = Math.cos(endAngle) * r;
    const y2 = Math.sin(endAngle) * r;
    const largeArc = sliceAngle > 180 ? 1 : 0;

    return `M 0 0 L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] xs:top-[60px] sm:top-[74px] md:top-[80px] z-[200] bg-sky-100 text-[#14213D] flex flex-col font-sans select-none overflow-hidden animate-fadeIn"
    >
      <ActivityBackground theme="doga" />

      {/* ÜST GEZİNME VE SEKME GEÇİŞİ */}
      <div className="relative w-full flex flex-wrap items-center justify-between px-2 sm:px-5 py-2 bg-white/95 border-b-2 border-[#93C5FD] gap-2 shrink-0 backdrop-blur-md z-20 shadow-sm">
        {/* Sol: Gezinme Butonları (Önceki, Geri, Ana Sayfa, Sonraki) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onPrevActivity && (
            <button
              onClick={onPrevActivity}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-blue-50 active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#BFDBFE] transition cursor-pointer shadow-xs"
              title="Önceki Etkinlik"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          <button
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-blue-50 active:scale-95 text-[#14213D] flex items-center justify-center border border-[#BFDBFE] transition cursor-pointer shadow-xs"
            title="Geri Dön"
          >
            <ArrowLeft size={18} />
          </button>
          {onGoHome && (
            <button
              onClick={onGoHome}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#00B84B] hover:bg-[#059669] active:scale-95 text-white flex items-center justify-center border border-emerald-500 transition cursor-pointer shadow-xs"
              title="Ana Sayfaya Dön"
            >
              <Home size={16} />
            </button>
          )}
          {onNextActivity && (
            <button
              onClick={onNextActivity}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-blue-50 active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#BFDBFE] transition cursor-pointer shadow-xs"
              title="Sonraki Etkinlik"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 bg-[#EFF6FF] p-1 rounded-xl border border-[#BFDBFE] shadow-inner">
          <button
            onClick={() => setSubTab('pizza')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'pizza'
                ? 'bg-[#1A73F8] text-white shadow-sm'
                : 'text-[#14213D] hover:bg-white'
            }`}
          >
            🍕 Pizza Dilimleme
          </button>
          <button
            onClick={() => setSubTab('duvar')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === 'duvar'
                ? 'bg-[#1A73F8] text-white shadow-sm'
                : 'text-[#14213D] hover:bg-white'
            }`}
          >
            🧱 Kesir Duvarı
          </button>
        </div>

        {/* Soru Sayacı (10 Soru), Kalan Can (3 Hata) ve Puan */}
        <div className="flex items-center gap-2">
          {/* Soru Sayacı */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] text-xs font-black shadow-xs">
            <span>Soru:</span>
            <span className="font-mono text-sm text-[#14213D]">{questionCount}/10</span>
          </div>

          {/* Kalan Can (3 Hata Sınırı) */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-xs font-black shadow-xs" title="3 Hata Hakkı">
            <span className="text-rose-600 text-[10px] hidden sm:inline">Can:</span>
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
          <div className="flex items-center gap-1 px-3 py-1 rounded-xl bg-white border-2 border-[#1E293B] text-[#1D4ED8] text-xs font-black shadow-xs">
            <Trophy size={14} className="text-amber-500" />
            <span>{score} P</span>
          </div>
        </div>
      </div>

      {/* OYUN BİTTİ / 10 SORU VEYA 3 HATA ÖZET MODALI */}
      {isGameOver && (
        <div className="absolute inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center text-[#14213D]">
            {mistakes >= 3 ? (
              <div className="w-16 h-16 rounded-full bg-rose-50 border-2 border-rose-400 flex items-center justify-center text-3xl mb-3 animate-bounce">
                💔
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center text-3xl mb-3 animate-bounce">
                🏆
              </div>
            )}

            <h3 className="text-xl sm:text-2xl font-black text-[#14213D] mb-1">
              {mistakes >= 3 ? '3 Hata Hakkı Doldu!' : 'Tebrikler! 10 Soru Tamamlandı!'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold mb-5">
              {mistakes >= 3 
                ? 'Biraz daha pratik yaparak yeniden deneyebilirsin.' 
                : 'Pizza dilimleme ve kesirleri modellemeyi başarıyla tamamladın!'}
            </p>

            {/* İstatistik Kutusu */}
            <div className="w-full grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[#F3F8FF] border border-[#BFDBFE] mb-5">
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-emerald-700 font-bold uppercase">Doğru</span>
                <span className="font-mono text-xl font-black text-emerald-600">{correctCount}</span>
              </div>
              <div className="flex flex-col items-center border-x border-[#BFDBFE]">
                <span className="text-[10px] text-rose-600 font-bold uppercase">Hata</span>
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
                  className="flex-1 py-3 rounded-xl bg-[#00B84B] hover:bg-[#059669] text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <ArrowRight size={16} />
                  <span>Sonraki Etkinlik</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ANA İÇERİK */}
      {subTab === 'pizza' ? (
        <div className="relative z-10 flex-1 flex flex-col md:flex-row items-center justify-center p-3 sm:p-6 gap-6 min-h-0 overflow-y-auto">
          {/* SOL: GÖRSEL PİZZA / PASTA */}
          <div className="relative flex flex-col items-center justify-center bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-3xl p-4 sm:p-6 shadow-[0_10px_28px_rgba(15,23,42,0.16)]">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full p-2 bg-gradient-to-br from-[#d97706] via-[#b45309] to-[#92400e] border-4 border-amber-300 shadow-lg flex items-center justify-center">
              {/* Ahşap Servis Tepsisi Kenarı */}
              <div className="absolute inset-2 rounded-full border-2 border-dashed border-amber-200/70 pointer-events-none" />

              <svg viewBox="-100 -100 200 200" className="w-full h-full drop-shadow-md cursor-pointer">
                {Array.from({ length: totalSlices }).map((_, idx) => {
                  const isSelected = selectedSlices.includes(idx);
                  return (
                    <g
                      key={idx}
                      onClick={() => toggleSlice(idx)}
                      className="transition-transform duration-200 hover:opacity-90"
                    >
                      <path
                        d={renderSlicePath(idx, totalSlices)}
                        fill={isSelected ? '#f59e0b' : '#E2E8F0'}
                        stroke="#ffffff"
                        strokeWidth="2.5"
                        className="transition-colors duration-200"
                      />
                      {/* Üzerindeki Malzemeler (Mantar, Zeytin, Sucuk) */}
                      {isSelected && (
                        <circle
                          cx={Math.cos(((idx + 0.5) * (360 / totalSlices) - 90) * (Math.PI / 180)) * 50}
                          cy={Math.sin(((idx + 0.5) * (360 / totalSlices) - 90) * (Math.PI / 180)) * 50}
                          r="6"
                          fill="#ef4444"
                          stroke="#ffffff"
                          strokeWidth="1.2"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Dilimleme Çizgileri */}
              <div className="absolute w-8 h-8 rounded-full bg-amber-400 border-2 border-white shadow-md flex items-center justify-center text-slate-950 text-sm font-black pointer-events-none">
                🍕
              </div>
            </div>

            <p className="mt-3 text-xs text-[#1D4ED8] font-black bg-white px-3 py-1 rounded-full border border-[#BFDBFE] shadow-xs">
              Dilimlere dokunarak tabağa al veya geri bırak!
            </p>
          </div>

          {/* SAĞ: KESİR KARTI & GÖREV KONTROLÜ */}
          <div className="flex-1 w-full max-w-md flex flex-col items-center justify-center gap-4">
            {/* HEDEF GÖREV KUTUSU */}
            <div className="w-full bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-3xl p-4 sm:p-5 shadow-[0_10px_28px_rgba(15,23,42,0.16)] flex flex-col items-center text-center gap-2">
              <span className="text-xs font-black text-[#1D4ED8] uppercase tracking-widest">
                MÜŞTERİ SİPARİŞİ
              </span>
              <h3 className="text-base sm:text-xl font-black text-[#14213D]">
                Pizzanın <span className="text-[#1D4ED8] font-mono text-2xl font-black bg-white px-2.5 py-0.5 rounded-lg border-2 border-[#93C5FD] shadow-xs">{targetNumerator} / {targetDenominator}</span>'ini tabağa koy!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 font-bold">
                ({targetDenominator === 2 && 'Yarım Pizza'}
                {targetDenominator === 4 && (targetNumerator === 1 ? 'Çeyrek Pizza' : `${targetNumerator} Çeyrek Pizza`)}
                {targetDenominator > 4 && `${targetDenominator} eşit parçadan ${targetNumerator} tanesini seç`})
              </p>

              {/* CANLI KESİR GÖSTERGESİ (PAY / PAYDA KARTI) */}
              <div className="my-2 p-3 rounded-2xl bg-white border-2 border-[#BFDBFE] flex items-center justify-center gap-4 shadow-xs">
                <div className="flex flex-col items-center">
                  <span className="font-mono text-3xl font-black text-[#FF6B00]">
                    {selectedSlices.length}
                  </span>
                  <div className="w-12 h-1 bg-[#14213D] rounded-full my-0.5" />
                  <span className="font-mono text-3xl font-black text-[#1D4ED8]">
                    {totalSlices}
                  </span>
                </div>
                <div className="text-left text-xs font-bold leading-tight">
                  <p className="text-[#EA580C] font-black">▲ PAY: Seçilen {selectedSlices.length} dilim</p>
                  <p className="text-[#1D4ED8] font-black mt-1">▼ PAYDA: Toplam {totalSlices} dilim</p>
                </div>
              </div>

              {/* Dilim Sayısı Seçimi (Kaça Bölelim?) */}
              <div className="w-full flex items-center justify-center gap-1.5 pt-2 border-t border-[#BFDBFE] text-xs flex-wrap">
                <span className="text-slate-600 text-xs font-black">Böl:</span>
                {[2, 4, 6, 8].map(d => (
                  <button
                    key={d}
                    onClick={() => {
                      setTotalSlices(d);
                      setSelectedSlices([]);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-black border-2 transition-all cursor-pointer shadow-xs ${
                      totalSlices === d
                        ? 'bg-[#1A73F8] text-white border-[#155FE0] scale-105'
                        : 'bg-white text-[#14213D] border-[#BFDBFE] hover:border-[#3B82F6]'
                    }`}
                  >
                    {d} Parça {d === 2 && '(Yarım)'} {d === 4 && '(Çeyrek)'}
                  </button>
                ))}
              </div>

              {/* Kontrol Et Butonu */}
              <button
                onClick={handleCheck}
                className="w-full mt-2 py-3.5 rounded-2xl font-black text-base text-white bg-[#1A73F8] hover:bg-[#155FE0] border-2 border-[#155FE0] shadow-[0_4px_0_#1D4ED8] active:translate-y-0.5 cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={20} />
                <span>SİPARİŞİ KONTROL ET</span>
              </button>

              {/* Geri Bildirim */}
              {feedback === 'correct' && (
                <div className="w-full py-2 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-emerald-700 text-center font-black text-sm animate-bounce shadow-xs">
                  🎉 HARİKA! Doğru kesir miktarını seçtin! (+15 Puan)
                </div>
              )}
              {feedback === 'wrong' && (
                <div className="w-full py-2 rounded-xl bg-rose-50 border-2 border-rose-400 text-rose-700 text-center font-bold text-xs shadow-xs">
                  ❌ Dilim sayısı uyuşmuyor. Lütfen {targetNumerator}/{targetDenominator} olacak şekilde tekrar dene!
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* İNTERAKTİF KESİR DUVARI (FRACTION WALL) */
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-3 sm:p-6 gap-3 min-h-0 overflow-y-auto w-full max-w-4xl mx-auto">
          <div className="text-center mb-1 bg-white/90 px-5 py-2.5 rounded-2xl border-2 border-[#93C5FD] shadow-sm">
            <h3 className="text-lg sm:text-xl font-black text-[#14213D] flex items-center justify-center gap-2">
              <Layers className="w-5 h-5 text-[#1D4ED8]" />
              Görsel Kesir Duvarı (Denk Kesirleri Keşfet)
            </h3>
            <p className="text-xs text-slate-600 font-bold">
              Aynı hizada biten kesirler birbirine eşittir! Örneğin: 1/2 = 2/4 = 4/8
            </p>
          </div>

          <div className="w-full bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] rounded-3xl p-4 sm:p-5 shadow-[0_10px_28px_rgba(15,23,42,0.16)] flex flex-col gap-3">
            {/* 1 BÜTÜN */}
            <div className="w-full">
              <span className="text-xs text-rose-700 font-black mb-1 block">1 Bütün</span>
              <div className="w-full h-11 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 border-2 border-white flex items-center justify-center font-black text-white shadow">
                1 Tam (Bütün)
              </div>
            </div>

            {/* 2 ADET 1/2 (YARIM) */}
            <div className="w-full">
              <span className="text-xs text-[#1D4ED8] font-black mb-1 block">2 Yarım (1/2)</span>
              <div className="w-full grid grid-cols-2 gap-1.5">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-11 rounded-xl bg-[#1A73F8] border-2 border-white flex items-center justify-center font-black text-white shadow">
                    1 / 2 (Yarım)
                  </div>
                ))}
              </div>
            </div>

            {/* 4 ADET 1/4 (ÇEYREK) */}
            <div className="w-full">
              <span className="text-xs text-orange-700 font-black mb-1 block">4 Çeyrek (1/4)</span>
              <div className="w-full grid grid-cols-4 gap-1.5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-11 rounded-xl bg-[#FF6B00] border-2 border-white flex items-center justify-center font-black text-white text-xs sm:text-sm shadow">
                    1 / 4 (Çeyrek)
                  </div>
                ))}
              </div>
            </div>

            {/* 8 ADET 1/8 */}
            <div className="w-full">
              <span className="text-xs text-emerald-700 font-black mb-1 block">8 Parça (1/8)</span>
              <div className="w-full grid grid-cols-8 gap-1">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-11 rounded-xl bg-[#00B84B] border-2 border-white flex items-center justify-center font-black text-white text-xs shadow">
                    1 / 8
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EN ALTA YASLANMIŞ ÖĞRENCİ LİSTESİ DOCKU */}
      {students && onOpenRosterModal && (
        <div className="relative w-full shrink-0 z-20 px-2 sm:px-4 py-1">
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

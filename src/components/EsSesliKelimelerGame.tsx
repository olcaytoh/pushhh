import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { ActivityBackground } from './ActivityBackground';
import { SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';
import {
  Search,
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
  BookOpen,
  HelpCircle,
  Heart
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';

interface EsSesliKelimelerGameProps {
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

interface SesteşItem {
  word: string;
  meaning1: {
    sentence: string; // "Cümledeki boşluğa gelecek"
    definition: string;
    icon: string;
    targetWord: string;
  };
  meaning2: {
    sentence: string;
    definition: string;
    icon: string;
    targetWord: string;
  };
}

const SESTES_POOL: SesteşItem[] = [
  {
    word: 'ÇAY',
    meaning1: {
      sentence: 'Kahvaltıda annem taze demlenmiş sıcak bir bardak ... doldurdu.',
      definition: 'İçilen sıcak içecek',
      icon: '☕',
      targetWord: 'İçecek Çay'
    },
    meaning2: {
      sentence: 'Köydeki serin ... kenarında piknik yapıp ayaklarımızı suya soktuk.',
      definition: 'Küçük akarsu, dere',
      icon: '🏞️',
      targetWord: 'Akarsu / Dere'
    }
  },
  {
    word: 'YÜZ',
    meaning1: {
      sentence: 'Sıcak yaz günlerinde serinlemek için masmavi denizde ...düm.',
      definition: 'Suda ilerleme eylemi',
      icon: '🏊‍♂️',
      targetWord: 'Suda Yüzmek'
    },
    meaning2: {
      sentence: 'Sınavdan tam ... puan alınca öğretmenim beni tebrik etti.',
      definition: '99\'dan sonra gelen sayı',
      icon: '💯',
      targetWord: 'Sayı Olan 100'
    }
  },
  {
    word: 'GÜL',
    meaning1: {
      sentence: 'Bahçemizdeki kırmızı ...ler mis gibi kokuyordu.',
      definition: 'Güzel kokulu bir çiçek',
      icon: '🌹',
      targetWord: 'Çiçek Olan Gül'
    },
    meaning2: {
      sentence: 'Anlattığı komik fıkraya sınıftaki herkes kahkahalarla ...dü.',
      definition: 'Gülümsemek, neşelenmek',
      icon: '😄',
      targetWord: 'Gülmek Eylemi'
    }
  },
  {
    word: 'DAL',
    meaning1: {
      sentence: 'Ağacın yüksek ...ına sevimli bir serçe kuşu kondu.',
      definition: 'Ağacın gövdesinden ayrılan kol',
      icon: '🌿',
      targetWord: 'Ağaç Dalı'
    },
    meaning2: {
      sentence: 'Dalgıç özel maskesini takıp derin denizlerin dibine ...dı.',
      definition: 'Suyun içine batmak, girmek',
      icon: '🤿',
      targetWord: 'Suya Dalmak'
    }
  },
  {
    word: 'KIR',
    meaning1: {
      sentence: 'İlkbaharda yemyeşil ...larda rengarenk papatyalar topladık.',
      definition: 'Şehir dışı geniş yeşil alan',
      icon: '🌼',
      targetWord: 'Kır Bahçesi'
    },
    meaning2: {
      sentence: 'Sakarlık yapıp elindeki porselen tabağı yere düşürüp ...dı.',
      definition: 'Parçalamak, bozmak',
      icon: '💥',
      targetWord: 'Kırmak Eylemi'
    }
  },
  {
    word: 'DOLU',
    meaning1: {
      sentence: 'Kovayı çeşmeden musluğu açarak tepeleme su ile ...durdu.',
      definition: 'Boş olmayan, dolmuş',
      icon: '🪣',
      targetWord: 'Dolu Kova'
    },
    meaning2: {
      sentence: 'Aniden başlayan fırtınada gökyüzünden ceviz büyüklüğünde ... yağdı.',
      definition: 'Buz parçacığı yağışı',
      icon: '🌨️',
      targetWord: 'Dolu Yağışı'
    }
  },
  {
    word: 'YAZ',
    meaning1: {
      sentence: 'Okullar tatil olunca sıcak ... mevsiminde tatile gittik.',
      definition: 'En sıcak mevsim',
      icon: '☀️',
      targetWord: 'Yaz Mevsimi'
    },
    meaning2: {
      sentence: 'Öğretmenin tahtaya yazdığı notları hemen defterine ...dı.',
      definition: 'Kalemle harf dökmek',
      icon: '✍️',
      targetWord: 'Yazı Yazmak'
    }
  },
  {
    word: 'EKMEK',
    meaning1: {
      sentence: 'Sabah fırından yeni çıkmış sıcacık çıtır çıtır bir ... aldım.',
      definition: 'Unla yapılan temel gıda',
      icon: '🍞',
      targetWord: 'Fırın Ekmeği'
    },
    meaning2: {
      sentence: 'Çiftçi bahçesine domates ve biber tohumları ...ti.',
      definition: 'Toprağa tohum serpmek',
      icon: '🌱',
      targetWord: 'Tohum Ekmek'
    }
  },
  {
    word: 'AT',
    meaning1: {
      sentence: 'Çiftlikteki asil beyaz ... çimlerin üzerinde neşeyle dörtnala koştu.',
      definition: 'Binek ve koşu hayvanı',
      icon: '🐎',
      targetWord: 'Hayvan Olan At'
    },
    meaning2: {
      sentence: 'Basketbol maçında oyuncu topu tam zamanında potaya ...tı.',
      definition: 'Fırlatmak eylemi',
      icon: '🏀',
      targetWord: 'Fırlatmak / Atmak'
    }
  },
  {
    word: 'KAZ',
    meaning1: {
      sentence: 'Gölün kıyısında beyaz tüylü yavrularıyla yüzen bir ... gördük.',
      definition: 'Perde ayaklı su kuşu',
      icon: '🪿',
      targetWord: 'Kuş Olan Kaz'
    },
    meaning2: {
      sentence: 'Bahçıvan fidan dikmek için kürekle toprağı derin bir şekilde ...tı.',
      definition: 'Toprakta çukur açmak',
      icon: '⛏️',
      targetWord: 'Toprağı Kazmak'
    }
  }
];

export const EsSesliKelimelerGame: React.FC<EsSesliKelimelerGameProps> = ({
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
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedWord, setSelectedWord] = useState<SesteşItem>(SESTES_POOL[0]);

  // Cümle 1 ve Cümle 2 eşleşme durumu (Hangi görsel seçildi?)
  const [matchedBox1, setMatchedBox1] = useState<number | null>(null); // 1 or 2
  const [matchedBox2, setMatchedBox2] = useState<number | null>(null);

  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);

  // 10 SORU VE 3 HATA KURALI
  const [questionCount, setQuestionCount] = useState<number>(1);
  const [mistakes, setMistakes] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  // Yeni Soru Seçimi
  const loadQuestion = useCallback((idx: number) => {
    const item = SESTES_POOL[idx % SESTES_POOL.length];
    setSelectedWord(item);
    setMatchedBox1(null);
    setMatchedBox2(null);
    setFeedback('none');
  }, []);

  useEffect(() => {
    loadQuestion(currentIndex);
  }, [currentIndex, loadQuestion]);

  // Yeniden Başla
  const handleRestartGame = () => {
    if (playMp3) playMp3('/op.mp3');
    setQuestionCount(1);
    setMistakes(0);
    setCorrectCount(0);
    setScore(0);
    setStreak(0);
    setIsGameOver(false);
    setCurrentIndex(0);
    loadQuestion(0);
  };

  // Görseli Kutuya Ata
  const assignIconToBox = (boxIndex: 1 | 2, meaningIdx: 1 | 2) => {
    if (playMp3) playMp3('/op.mp3');

    if (boxIndex === 1) {
      setMatchedBox1(meaningIdx);
    } else {
      setMatchedBox2(meaningIdx);
    }
    setFeedback('none');
  };

  // Kontrol Et
  const handleCheck = () => {
    if (isGameOver) return;
    // Doğru eşleşme: Kutu 1 meaning 1'e, Kutu 2 meaning 2'ye eşit olmalı
    const isBox1Correct = matchedBox1 === 1;
    const isBox2Correct = matchedBox2 === 2;

    if (isBox1Correct && isBox2Correct) {
      onQuestionAnswered?.(true, 0);
      setFeedback('correct');
      setScore(s => s + 15);
      setStreak(st => st + 1);
      const newCorrect = correctCount + 1;
      setCorrectCount(newCorrect);
      if (playMp3) playMp3('/alkis.mp3');

      try {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      } catch {}

      if (questionCount >= 10) {
        setTimeout(() => {
          setIsGameOver(true);
          onGameCompleted?.(0, 1);
        }, 1200);
      } else {
        setTimeout(() => {
          setQuestionCount(q => q + 1);
          setCurrentIndex(prev => prev + 1);
        }, 1600);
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

      <main className="relative z-10 flex-1 w-full max-w-4xl lg:max-w-5xl mx-auto p-1.5 sm:p-2.5 flex flex-col justify-center overflow-hidden min-h-0">
        <div className={`flex flex-col bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl overflow-hidden min-h-0 ${SMARTBOARD_1P_CARD_HEIGHT}`}>
          {/* FLUSH WHITE HEADER */}
          <div className="w-full flex items-center justify-between px-3 sm:px-4 py-2 bg-white border-b-2 border-[#93C5FD] shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {onPrevActivity && (
                <button
                  onClick={onPrevActivity}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-[#14213D] flex items-center justify-center border border-slate-300 transition cursor-pointer"
                  title="Önceki Etkinlik"
                >
                  <ChevronLeft size={18} />
                </button>
              )}
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-[#14213D] flex items-center justify-center border border-slate-300 transition cursor-pointer"
                title="Geri Dön"
              >
                <ArrowLeft size={18} />
              </button>
              {onGoHome && (
                <button
                  onClick={onGoHome}
                  className="w-8 h-8 rounded-xl bg-[#00B84B] hover:bg-[#009E3F] active:scale-95 text-white flex items-center justify-center transition cursor-pointer"
                  title="Ana Sayfaya Dön"
                >
                  <Home size={16} />
                </button>
              )}
              {onNextActivity && (
                <button
                  onClick={onNextActivity}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-[#14213D] flex items-center justify-center border border-slate-300 transition cursor-pointer"
                  title="Sonraki Etkinlik"
                >
                  <ChevronRight size={18} />
                </button>
              )}
              <div className="px-3 py-1 rounded-xl bg-[#EFF6FF] border border-[#93C5FD] text-[#1D4ED8] font-black text-xs sm:text-sm flex items-center gap-1.5">
                <Search size={15} />
                <span>Sesteş Kelimeler Dedektifi</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="px-2.5 py-1 rounded-xl bg-[#F3F8FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-black">
                {questionCount}/10
              </div>

              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-xs font-black" title="3 Hata Hakkı">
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

              <div className="bg-white border-2 border-[#1E293B] rounded-xl px-2.5 py-0.5 flex flex-col items-center leading-none min-w-[52px]">
                <span className="text-[8px] font-black text-slate-500 uppercase">PUAN</span>
                <span className="text-sm font-black text-[#1D4ED8]">{score}</span>
              </div>
            </div>
          </div>

          {/* DEDEKTİF ANA ALANI */}
          <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-5 gap-3 sm:gap-4 min-h-0 overflow-y-auto w-full">
            {/* SESTEŞ KELİME ROZETİ */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-black uppercase text-[#1D4ED8] tracking-widest mb-1 flex items-center gap-1">
                <Sparkles size={14} className="text-[#1D4ED8]" />
                GİZEMLİ SESTEŞ KELİME
              </span>
              <div className="px-8 py-2.5 rounded-2xl bg-white border-[2.5px] border-[#3B82F6] shadow-sm">
                <h2 className="text-3xl sm:text-5xl font-black text-[#14213D] tracking-wider">
                  "{selectedWord.word}"
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 font-bold mt-1.5">
                Aşağıdaki 2 farklı cümleyi okuyup uygun olan görseli seçin!
              </p>
            </div>

            {/* 2 CÜMLE VE EŞLEŞTİRME KARTLARI */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {/* CÜMLE 1 KUTUSU */}
              <div className="bg-white border-2 border-[#3B82F6] rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[#BFDBFE]">
                    <span className="text-xs font-black text-[#1D4ED8] uppercase">1. KULLANIM ALANI</span>
                    <span className="text-[10px] text-[#1D4ED8] font-black bg-[#EFF6FF] px-2 py-0.5 rounded-full border border-[#93C5FD]">Anlam A</span>
                  </div>
                  <p className="mt-2.5 text-base sm:text-lg font-extrabold text-[#14213D] leading-relaxed">
                    "{selectedWord.meaning1.sentence}"
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#F3F8FF] border-2 border-dashed border-[#93C5FD] flex items-center justify-between">
                  <span className="text-xs text-slate-600 font-bold">Bu cümlenin anlamı:</span>
                  {matchedBox1 ? (
                    <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-[#1A73F8] text-white font-black text-xs shadow-xs">
                      <span className="text-xl">
                        {matchedBox1 === 1 ? selectedWord.meaning1.icon : selectedWord.meaning2.icon}
                      </span>
                      <span>
                        {matchedBox1 === 1 ? selectedWord.meaning1.targetWord : selectedWord.meaning2.targetWord}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-[#1D4ED8] font-black animate-pulse">👇 Görsel Seçiniz</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => assignIconToBox(1, 1)}
                    className={`p-2.5 rounded-xl border-2 flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      matchedBox1 === 1
                        ? 'bg-[#1A73F8] text-white border-[#155FE0] font-black scale-[1.02] shadow-sm'
                        : 'bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#14213D] border-[#BFDBFE]'
                    }`}
                  >
                    <span className="text-2xl">{selectedWord.meaning1.icon}</span>
                    <span className="text-xs sm:text-sm font-black truncate">{selectedWord.meaning1.targetWord}</span>
                  </button>
                  <button
                    onClick={() => assignIconToBox(1, 2)}
                    className={`p-2.5 rounded-xl border-2 flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      matchedBox1 === 2
                        ? 'bg-[#1A73F8] text-white border-[#155FE0] font-black scale-[1.02] shadow-sm'
                        : 'bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#14213D] border-[#BFDBFE]'
                    }`}
                  >
                    <span className="text-2xl">{selectedWord.meaning2.icon}</span>
                    <span className="text-xs sm:text-sm font-black truncate">{selectedWord.meaning2.targetWord}</span>
                  </button>
                </div>
              </div>

              {/* CÜMLE 2 KUTUSU */}
              <div className="bg-white border-2 border-[#F97316] rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[#FED7AA]">
                    <span className="text-xs font-black text-[#EA580C] uppercase">2. KULLANIM ALANI</span>
                    <span className="text-[10px] text-[#EA580C] font-black bg-[#FFF8EE] px-2 py-0.5 rounded-full border border-[#FDBA74]">Anlam B</span>
                  </div>
                  <p className="mt-2.5 text-base sm:text-lg font-extrabold text-[#14213D] leading-relaxed">
                    "{selectedWord.meaning2.sentence}"
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FFF8EE] border-2 border-dashed border-[#FDBA74] flex items-center justify-between">
                  <span className="text-xs text-slate-600 font-bold">Bu cümlenin anlamı:</span>
                  {matchedBox2 ? (
                    <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-[#FF6B00] text-white font-black text-xs shadow-xs">
                      <span className="text-xl">
                        {matchedBox2 === 1 ? selectedWord.meaning1.icon : selectedWord.meaning2.icon}
                      </span>
                      <span>
                        {matchedBox2 === 1 ? selectedWord.meaning1.targetWord : selectedWord.meaning2.targetWord}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-[#EA580C] font-black animate-pulse">👇 Görsel Seçiniz</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => assignIconToBox(2, 1)}
                    className={`p-2.5 rounded-xl border-2 flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      matchedBox2 === 1
                        ? 'bg-[#FF6B00] text-white border-[#E05E00] font-black scale-[1.02] shadow-sm'
                        : 'bg-[#FFF8EE] hover:bg-orange-100 text-[#14213D] border-[#FED7AA]'
                    }`}
                  >
                    <span className="text-2xl">{selectedWord.meaning1.icon}</span>
                    <span className="text-xs sm:text-sm font-black truncate">{selectedWord.meaning1.targetWord}</span>
                  </button>
                  <button
                    onClick={() => assignIconToBox(2, 2)}
                    className={`p-2.5 rounded-xl border-2 flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      matchedBox2 === 2
                        ? 'bg-[#FF6B00] text-white border-[#E05E00] font-black scale-[1.02] shadow-sm'
                        : 'bg-[#FFF8EE] hover:bg-orange-100 text-[#14213D] border-[#FED7AA]'
                    }`}
                  >
                    <span className="text-2xl">{selectedWord.meaning2.icon}</span>
                    <span className="text-xs sm:text-sm font-black truncate">{selectedWord.meaning2.targetWord}</span>
                  </button>
                </div>
              </div>
            </div>

            {feedback === 'correct' && (
              <div className="w-full max-w-md py-2 rounded-2xl bg-[#F2FDF6] border-2 border-[#16A34A] text-[#059669] text-center font-black text-sm animate-bounce">
                🎉 HARİKA BİR DEDEKTİFSİN! Her iki anlamı da tam doğru buldun! (+15 Puan)
              </div>
            )}
            {feedback === 'wrong' && (
              <div className="w-full max-w-md py-2 rounded-2xl bg-rose-50 border-2 border-rose-400 text-rose-700 text-center font-bold text-xs sm:text-sm">
                ❌ Bazı eşleştirmeler doğru değil. Cümleleri tekrar okuyarak dene!
              </div>
            )}
          </div>

          {/* FLUSH WHITE BOTTOM DOCK */}
          <div className="bg-white border-t border-[#BFDBFE] p-2.5 sm:p-3 flex items-center justify-center shrink-0">
            <button
              onClick={handleCheck}
              disabled={!matchedBox1 || !matchedBox2}
              className={`w-full max-w-md py-3 rounded-2xl font-black text-base text-white bg-[#00B84B] hover:bg-[#009E3F] shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                !matchedBox1 || !matchedBox2 ? 'opacity-45 cursor-not-allowed' : 'active:scale-98'
              }`}
            >
              <CheckCircle2 size={20} />
              <span>ANLAMLARI KONTROL ET</span>
            </button>
          </div>
        </div>
      </main>

      {/* OYUN BİTTİ MODALI */}
      {isGameOver && (
        <div className="absolute inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-6 shadow-[0_20px_50px_rgba(15,23,42,0.28)] flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#EFF6FF] border-2 border-[#3B82F6] flex items-center justify-center text-3xl mb-3">
              {mistakes >= 3 ? '💔' : '🏆'}
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-[#1D4ED8] mb-1">
              {mistakes >= 3 ? '3 Hata Hakkı Doldu!' : 'Tebrikler! 10 Soru Tamamlandı!'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold mb-4">
              {mistakes >= 3
                ? 'Biraz daha pratik yaparak yeniden deneyebilirsin.'
                : 'Sesteş kelimelerin farklı anlamlarını başarıyla buldun!'}
            </p>

            <div className="w-full grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[#F3F8FF] border border-[#BFDBFE] mb-5">
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-[#059669] font-bold uppercase">Doğru</span>
                <span className="font-mono text-xl font-black text-[#059669]">{correctCount}</span>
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

            <div className="w-full flex items-center gap-3">
              <button
                onClick={handleRestartGame}
                className="flex-1 py-3 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <RotateCcw size={16} />
                <span>Yeniden Başla</span>
              </button>
              {onNextActivity && (
                <button
                  onClick={onNextActivity}
                  className="flex-1 py-3 rounded-xl bg-[#00B84B] hover:bg-[#009E3F] text-white font-black text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <ArrowRight size={16} />
                  <span>Sonraki Etkinlik</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EN ALTA YASLANMIŞ ÖĞRENCİ LİSTESİ DOCKU */}
      {students && onOpenRosterModal && (
        <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-0.5">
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

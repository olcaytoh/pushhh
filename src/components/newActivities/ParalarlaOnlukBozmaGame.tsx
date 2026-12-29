import React, { useState, useCallback, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Home,
  RotateCcw,
  Lightbulb,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Coins,
  Banknote,
  RefreshCw,
} from 'lucide-react';
import { ActivityBackground } from '../ActivityBackground';
import { StudentAvatarDock } from '../StudentAvatarDock';
import { useAppLanguage } from '../../utils/appLanguage';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

type StepPhase = 'borrow' | 'ones' | 'tens' | 'solved';

interface MoneyProblem {
  t1: number; // Eksilen onluk sayısı (2..6) -> 20..60 TL
  o1: number; // Eksilen birlik sayısı (1..7) -> 1..7 TL
  t2: number; // Çıkan onluk sayısı (1..t1-1) -> 10..50 TL
  o2: number; // Çıkan birlik sayısı (o1+1..9) -> kesinlikle onluk bozma
  a: number;
  b: number;
  diff: number;
  newTens: number;
  borrowedOnes: number;
  resultOnes: number;
  resultTens: number;
}

const QUESTION_COUNT_OPTIONS = [3, 5, 10] as const;
const DEFAULT_TOTAL_QUESTIONS = 3;

const DIGIT_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

function buildMoneyProblem(t1: number, o1: number, t2: number, o2: number): MoneyProblem {
  const a = t1 * 10 + o1;
  const b = t2 * 10 + o2;
  const diff = a - b;
  const newTens = t1 - 1;
  const borrowedOnes = 10 + o1;
  return {
    t1,
    o1,
    t2,
    o2,
    a,
    b,
    diff,
    newTens,
    borrowedOnes,
    resultOnes: borrowedOnes - o2,
    resultTens: newTens - t2,
  };
}

function generateMoneyProblem(recentKeys: string[], isFirstQuestion: boolean): MoneyProblem {
  // 1. soru daima öğretmenin örneklediği 23 - 15 = 8 işlemi!
  if (isFirstQuestion) {
    return buildMoneyProblem(2, 3, 1, 5);
  }

  for (let attempt = 0; attempt < 200; attempt++) {
    const t1 = 2 + Math.floor(Math.random() * 5); // 2..6 (20..60 TL, kağıt paralar ekrana ferah sığar)
    const o1 = 1 + Math.floor(Math.random() * 7); // 1..7 (en az 1 TL bozuk olsun)
    const o2 = o1 + 1 + Math.floor(Math.random() * (9 - o1)); // o1+1..9 -> kesin onluk bozma
    const maxT2 = t1 - 1; // 1..t1-1 (onluk farkı 0 veya pozitif)
    const t2 = 1 + Math.floor(Math.random() * maxT2);
    const key = `${t1}${o1}-${t2}${o2}`;
    if (!recentKeys.includes(key)) {
      return buildMoneyProblem(t1, o1, t2, o2);
    }
  }
  return buildMoneyProblem(4, 2, 1, 7);
}

/** 10 TL Kağıt Para Görseli (Kırık görsel korumalı fallback ile) */
const TenLiraBill: React.FC<{
  size?: 'md' | 'sm' | 'xs';
  interactive?: boolean;
  faded?: boolean;
  highlight?: boolean;
  onClick?: () => void;
  title?: string;
}> = ({ size = 'md', interactive = false, faded = false, highlight = false, onClick, title }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'md'
      ? 'w-[106px] sm:w-[126px] md:w-[138px] h-[54px] sm:h-[64px] md:h-[70px]'
      : size === 'sm'
      ? 'w-[92px] sm:w-[108px] h-[47px] sm:h-[55px]'
      : 'w-[76px] sm:w-[88px] h-[39px] sm:h-[45px]';

  const interactiveClasses = interactive
    ? 'cursor-pointer hover:-translate-y-1 hover:scale-[1.04] active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400'
    : 'transition-transform duration-150';

  const content = imgFailed ? (
    <div className="w-full h-full rounded-lg bg-gradient-to-br from-rose-100 via-pink-50 to-rose-200 border-2 border-rose-400 flex items-center justify-between px-2.5 text-rose-900 font-black">
      <span className="text-base sm:text-lg tabular-nums">10</span>
      <span className="text-[11px] font-bold tracking-tight">TÜRK LİRASI</span>
      <span className="text-sm sm:text-base tabular-nums">₺</span>
    </div>
  ) : (
    <img
      src="/paralar/10_tl_kagit_para.webp"
      alt="10 TL kağıt para"
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setImgFailed(true)}
      className="w-full h-full object-cover rounded-lg pointer-events-none select-none"
    />
  );

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={title || '10 TL kağıt para'}
        className={`relative rounded-lg overflow-hidden shadow-md border-2 ${dims} ${interactiveClasses} ${
          highlight
            ? 'border-amber-500 ring-4 ring-amber-300/80 shadow-amber-500/25'
            : 'border-rose-300/90'
        } ${faded ? 'opacity-35 grayscale' : ''}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`relative rounded-lg overflow-hidden shadow-sm border ${dims} ${
        highlight ? 'border-amber-500 ring-2 ring-amber-300' : 'border-slate-300'
      } ${faded ? 'opacity-35 grayscale' : ''}`}
    >
      {content}
    </div>
  );
};

/** 1 TL Madeni Para Görseli (Kırık görsel korumalı fallback ile) */
const OneLiraCoin: React.FC<{
  size?: 'md' | 'sm' | 'xs';
  faded?: boolean;
  crossed?: boolean;
}> = ({ size = 'md', faded = false, crossed = false }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'md'
      ? 'w-11 h-11 sm:w-13 sm:h-13 md:w-14 md:h-14'
      : size === 'sm'
      ? 'w-9 h-9 sm:w-10 sm:h-10'
      : 'w-8 h-8 sm:w-9 sm:h-9';

  return (
    <div
      className={`relative rounded-full shrink-0 ${dims} ${
        faded ? 'opacity-35 grayscale' : ''
      } transition-opacity duration-200`}
    >
      {imgFailed ? (
        <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-300 via-yellow-100 to-amber-400 border-2 border-amber-600 flex items-center justify-center text-slate-900 font-black text-xs sm:text-sm shadow-sm tabular-nums">
          1₺
        </div>
      ) : (
        <img
          src="/paralar/1_tl_madeni_para.webp"
          alt="1 TL madeni para"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain drop-shadow-sm pointer-events-none select-none"
        />
      )}
      {crossed && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="w-[85%] h-1 bg-rose-600/85 rounded-full -rotate-45 block" />
        </span>
      )}
    </div>
  );
};

export const ParalarlaOnlukBozmaGame: React.FC<NewActivityCommonProps> = ({
  grade,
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
  const { lang } = useAppLanguage();
  const isEn = lang === 'en';

  const [questionIndex, setQuestionIndex] = useState(0);
  const [recentKeys, setRecentKeys] = useState<string[]>(['23-15']);
  const [problem, setProblem] = useState<MoneyProblem>(() => generateMoneyProblem([], true));
  const [step, setStep] = useState<StepPhase>('borrow');
  const [breakTenIntoCoins, setBreakTenIntoCoins] = useState(false);
  const [onesAnswer, setOnesAnswer] = useState<number | null>(null);
  const [tensAnswer, setTensAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctFirstTryCount, setCorrectFirstTryCount] = useState(0);
  const [hadErrorThisQuestion, setHadErrorThisQuestion] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'ok' | 'err' } | null>(null);
  const [shaking, setShaking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [totalQuestions, setTotalQuestions] = useState<number>(DEFAULT_TOTAL_QUESTIONS);
  const [finished, setFinished] = useState(false);

  const hasBorrowed = step !== 'borrow';
  const onesSolved = step === 'tens' || step === 'solved';
  const tensSolved = step === 'solved';

  const triggerShake = useCallback(() => {
    setShaking(true);
    setTimeout(() => setShaking(false), 380);
  }, []);

  const handleBorrowTen = useCallback(() => {
    if (step !== 'borrow') return;
    playMp3?.('/para.mp3');
    setStep('ones');
    setBreakTenIntoCoins(false);
    setFeedback({
      text: isEn
        ? `10 TL moved to the ones side! Now you have 10 TL + ${problem.o1} TL = ${problem.borrowedOnes} TL. Subtract ${problem.o2} TL.`
        : `Komşudan 1 tane 10 TL birliklere geldi! Şimdi 10 TL + ${problem.o1} TL = ${problem.borrowedOnes} TL oldu. ${problem.o2} TL çıkaralım.`,
      tone: 'ok',
    });
  }, [step, playMp3, isEn, problem.o1, problem.o2, problem.borrowedOnes]);

  const handleDigitInput = useCallback(
    (digit: number) => {
      if (finished) return;

      if (step === 'borrow') {
        playMp3?.('/wrong.mp3');
        triggerShake();
        setFeedback({
          text: isEn
            ? `First tap a 10 TL banknote on the left to borrow a ten!`
            : `${problem.o1} TL'den ${problem.o2} TL çıkmaz! Önce soldaki 10 TL kağıt paralardan birine dokunup komşuya gönder.`,
          tone: 'err',
        });
        return;
      }

      if (step === 'ones') {
        if (digit === problem.resultOnes) {
          playMp3?.('/coin.mp3');
          setOnesAnswer(digit);
          setStep('tens');
          setFeedback({
            text: isEn
              ? `Great! ${problem.borrowedOnes} − ${problem.o2} = ${digit}. Now subtract the tens: ${problem.newTens} − ${problem.t2} = ?`
              : `Harika! ${problem.borrowedOnes} TL − ${problem.o2} TL = ${digit} TL. Şimdi onlukları çıkar: ${problem.newTens} onluk − ${problem.t2} onluk = ?`,
            tone: 'ok',
          });
        } else {
          playMp3?.('/wrong.mp3');
          triggerShake();
          setHadErrorThisQuestion(true);
          setFeedback({
            text: isEn
              ? `Try again: ${problem.borrowedOnes} TL − ${problem.o2} TL = ?`
              : `Tekrar deneyelim: ${problem.borrowedOnes} TL'den ${problem.o2} TL çıkarsa kaç TL kalır?`,
            tone: 'err',
          });
        }
        return;
      }

      if (step === 'tens') {
        if (digit === problem.resultTens) {
          playMp3?.('/coin.mp3');
          setTensAnswer(digit);
          setStep('solved');
          const firstTry = !hadErrorThisQuestion;
          setScore((prev) => prev + (firstTry ? 10 : 5));
          if (firstTry) {
            setCorrectFirstTryCount((prev) => prev + 1);
          }
          onAnswerRecorded?.(firstTry, 0);
          setFeedback({
            text: isEn
              ? `Awesome! ${problem.a} TL − ${problem.b} TL = ${problem.diff} TL!`
              : `Tebrikler! ${problem.a} TL − ${problem.b} TL = ${problem.diff} TL!`,
            tone: 'ok',
          });
          confetti({
            particleCount: 55,
            spread: 65,
            origin: { y: 0.65 },
          });
        } else {
          playMp3?.('/wrong.mp3');
          triggerShake();
          setHadErrorThisQuestion(true);
          setFeedback({
            text: isEn
              ? `Try again: ${problem.newTens} tens − ${problem.t2} tens = ? (${problem.newTens * 10} TL − ${problem.t2 * 10} TL)`
              : `Tekrar deneyelim: ${problem.newTens} onluktan (${problem.newTens * 10} TL) ${problem.t2} onluk (${problem.t2 * 10} TL) çıkarsa kaç onluk kalır?`,
            tone: 'err',
          });
        }
      }
    },
    [finished, step, playMp3, triggerShake, isEn, problem, hadErrorThisQuestion, onAnswerRecorded]
  );

  const loadQuestion = useCallback((nextIdx: number, history: string[], useFirstPreset: boolean) => {
    const nextProb = generateMoneyProblem(history, useFirstPreset);
    const key = `${nextProb.t1}${nextProb.o1}-${nextProb.t2}${nextProb.o2}`;
    setQuestionIndex(nextIdx);
    setRecentKeys([...history.slice(-12), key]);
    setProblem(nextProb);
    setStep('borrow');
    setBreakTenIntoCoins(false);
    setOnesAnswer(null);
    setTensAnswer(null);
    setHadErrorThisQuestion(false);
    setFeedback(null);
    setShowHint(false);
  }, []);

  const handleNextQuestion = useCallback(() => {
    playMp3?.('/op.mp3');
    if (questionIndex + 1 >= totalQuestions) {
      setFinished(true);
      onGameCompleted?.(0, 1);
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.55 },
      });
      return;
    }
    loadQuestion(questionIndex + 1, recentKeys, false);
  }, [playMp3, questionIndex, totalQuestions, onGameCompleted, loadQuestion, recentKeys]);

  const handleSkipNewQuestion = useCallback(() => {
    playMp3?.('/op.mp3');
    loadQuestion(questionIndex, recentKeys, false);
  }, [playMp3, loadQuestion, questionIndex, recentKeys]);

  const handleRestart = useCallback(() => {
    playMp3?.('/op.mp3');
    setScore(0);
    setCorrectFirstTryCount(0);
    setFinished(false);
    loadQuestion(0, [], true);
  }, [playMp3, loadQuestion]);

  const handleQuestionCountChange = useCallback(
    (nextCount: number) => {
      if (nextCount === totalQuestions) return;
      playMp3?.('/op.mp3');
      setTotalQuestions(nextCount);
      setScore(0);
      setCorrectFirstTryCount(0);
      setFinished(false);
      loadQuestion(0, [], true);
    },
    [totalQuestions, playMp3, loadQuestion]
  );

  // Klavye desteği (0-9 ve Enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished) return;
      if (e.key >= '0' && e.key <= '9') {
        handleDigitInput(Number(e.key));
      } else if (e.key === 'Enter' && step === 'solved') {
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, handleDigitInput, step, handleNextQuestion]);

  const currentTopTensCount = hasBorrowed ? problem.newTens : problem.t1;

  const stepInstruction =
    step === 'borrow'
      ? isEn
        ? `Cannot subtract ${problem.o2} TL from ${problem.o1} TL. Tap a 10 TL bill on the left to borrow!`
        : `${problem.o1} TL'den ${problem.o2} TL çıkmaz! Komşuya git ve soldaki 10 TL'lerden 1 tanesine dokunup birliklere gönder.`
      : step === 'ones'
      ? isEn
        ? `Step 2: Subtract the ones side → ${problem.borrowedOnes} TL − ${problem.o2} TL = ?`
        : `2. Adım: Birlikleri çıkar → ${problem.borrowedOnes} TL − ${problem.o2} TL kaç TL eder?`
      : step === 'tens'
      ? isEn
        ? `Step 3: Subtract the tens side → ${problem.newTens * 10} TL − ${problem.t2 * 10} TL = ? tens`
        : `3. Adım: Onlukları çıkar → ${problem.newTens} onluk (${problem.newTens * 10} TL) − ${problem.t2} onluk (${problem.t2 * 10} TL) kaç onluk eder?`
      : isEn
      ? `Solved! ${problem.a} TL − ${problem.b} TL = ${problem.diff} TL`
      : `İşlem Tamamlandı! ${problem.a} TL − ${problem.b} TL = ${problem.diff} TL`;

  return (
    <div
      style={{ top: 'var(--app-header-height, 68px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] md:top-[68px] z-30 flex flex-col overflow-hidden select-none"
    >
      <ActivityBackground theme="doga" />

      {/* Üst Kontrol Çubuğu */}
      <header className="relative z-20 shrink-0 px-2 sm:px-3 pt-1.5 pb-1">
        <div className="w-full max-w-[1600px] mx-auto bg-white/95 border border-slate-200 rounded-2xl px-2.5 sm:px-4 py-1.5 shadow-sm flex items-center justify-between gap-3">
          {/* Sol: Gezinme + Başlık */}
          <div className="flex items-center gap-1.5 min-w-0">
            {onPrevActivity && (
              <button
                type="button"
                onClick={onPrevActivity}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
                title={isEn ? 'Previous Activity' : 'Önceki Etkinlik'}
                aria-label={isEn ? 'Previous Activity' : 'Önceki Etkinlik'}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Back' : 'Geri'}</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-amber-50 text-amber-600 border border-slate-200 hover:border-amber-300 transition cursor-pointer shrink-0"
              title={isEn ? 'Home' : 'Ana Sayfa'}
              aria-label={isEn ? 'Home' : 'Ana Sayfa'}
            >
              <Home className="w-4 h-4" />
            </button>
            {onNextActivity && (
              <button
                type="button"
                onClick={onNextActivity}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
                title={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
                aria-label={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <h1 className="hidden md:block pl-2.5 ml-1 border-l border-slate-200 text-sm lg:text-base font-extrabold text-slate-900 whitespace-nowrap">
              {isEn ? 'Regrouping with Money (TL)' : 'Paralarla Onluk Bozma Etkinliği'}
            </h1>
          </div>

          {/* Orta: Temiz Metin İlerleme Bilgisi + Soru Sayısı Seçici */}
          <div className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm font-bold text-slate-700 tabular-nums whitespace-nowrap">
            <span>
              {isEn ? 'Question' : 'Soru'} {questionIndex + 1} / {totalQuestions}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="text-emerald-700 font-extrabold">
              {isEn ? 'Score' : 'Puan'}: {score}
            </span>
            <div
              className="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 shrink-0"
              role="group"
              aria-label={isEn ? 'Question count' : 'Soru sayısı'}
            >
              {QUESTION_COUNT_OPTIONS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => handleQuestionCountChange(cnt)}
                  className={`px-2 py-0.5 rounded-lg font-black text-xs tabular-nums transition cursor-pointer whitespace-nowrap ${
                    totalQuestions === cnt
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          {/* Sağ: İpucu, Yeni Soru, Sıfırla */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 border transition cursor-pointer whitespace-nowrap shrink-0 ${
                showHint
                  ? 'bg-amber-400 text-slate-950 border-amber-500'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Hint' : 'İpucu'}</span>
            </button>
            <button
              type="button"
              onClick={handleSkipNewQuestion}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-800 border border-slate-200 font-bold text-xs flex items-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
              title={isEn ? 'Different Question' : 'Farklı Soru'}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{isEn ? 'New' : 'Başka Soru'}</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
              title={isEn ? 'Restart' : 'Yeniden Başlat'}
              aria-label={isEn ? 'Restart' : 'Yeniden Başlat'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Ana İki Bölmeli Eğitim Sahnesi */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-[1600px] mx-auto px-2 sm:px-3 pb-1.5 pt-1 flex flex-col gap-2 overflow-y-auto lg:overflow-hidden">
        {/* Adım Yönerge Şeridi */}
        <div
          className={`shrink-0 rounded-2xl px-4 py-2.5 border shadow-sm flex flex-wrap items-center justify-between gap-2 transition-colors ${
            step === 'solved'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : feedback?.tone === 'err'
              ? 'bg-rose-50 border-rose-300 text-rose-950'
              : 'bg-white/95 border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-black text-sm flex items-center justify-center shrink-0 tabular-nums">
              {step === 'borrow' ? '1' : step === 'ones' ? '2' : step === 'tens' ? '3' : '✓'}
            </span>
            <p className="text-sm sm:text-base lg:text-lg font-extrabold leading-snug">
              {feedback ? feedback.text : stepInstruction}
            </p>
          </div>

          {step === 'borrow' && (
            <button
              type="button"
              onClick={handleBorrowTen}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{isEn ? 'Borrow 10 TL' : "Komşudan 10 TL Al"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* İsteğe Bağlı İpucu Satırı */}
        {showHint && (
          <div className="shrink-0 rounded-xl bg-amber-50 border border-amber-300 px-4 py-2 text-xs sm:text-sm font-bold text-amber-950 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {step === 'borrow'
                ? `${problem.o1} TL, ${problem.o2} TL'den küçüktür. Soldaki ${problem.t1 * 10} TL içinden 1 tane 10 TL alıp sağdaki ${problem.o1} TL'nin yanına koyunca ${problem.borrowedOnes} TL olur.`
                : step === 'ones'
                ? `Sağ tarafta 10 TL + ${problem.o1} TL = ${problem.borrowedOnes} TL var. ${problem.borrowedOnes} − ${problem.o2} = ${problem.resultOnes} eder.`
                : step === 'tens'
                ? `Sol tarafta komşuya 1 onluk verdiğimiz için ${problem.newTens} tane 10 TL (${problem.newTens * 10} TL) kaldı. ${problem.newTens} − ${problem.t2} = ${problem.resultTens} eder.`
                : `İşlem doğru! Sonuç: ${problem.diff} TL.`}
            </span>
          </div>
        )}

        {/* 2 Sütunlu Ana Masa: Sol %66 Para Tahtası + Sağ %34 Alt Alta İşlem & Tuş Takımı */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
          {/* SOL BÖLGE: PARALARLA ONLUK BOZMA MASASI */}
          <section className="lg:col-span-8 bg-white/95 border border-slate-200 rounded-3xl shadow-sm p-3 sm:p-4 flex flex-col justify-between gap-2.5 min-h-0 overflow-y-auto">
            {/* Sütun Başlıkları */}
            <div className="grid grid-cols-2 gap-3 pb-1.5 border-b border-slate-200 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Banknote className="w-5 h-5 text-rose-600 shrink-0" />
                  <span className="text-sm sm:text-base lg:text-lg font-black text-slate-900">
                    ONLUKLAR (10 TL)
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-rose-700 tabular-nums">
                  {currentTopTensCount * 10} TL
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pl-2 border-l border-slate-200">
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-amber-600 shrink-0" />
                  <span className="text-sm sm:text-base lg:text-lg font-black text-slate-900">
                    BİRLİKLER (1 TL)
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-amber-700 tabular-nums">
                  {hasBorrowed ? `${problem.borrowedOnes} TL` : `${problem.o1} TL`}
                </span>
              </div>
            </div>

            {/* ÜST SATIR: EKSİLEN PARALAR */}
            <div className="grid grid-cols-2 gap-3 items-stretch flex-1 min-h-[125px]">
              {/* Eksilen Onluklar (10 TL Kağıt Paralar) */}
              <div
                className={`rounded-2xl p-2.5 sm:p-3 border transition-colors flex flex-col justify-between ${
                  step === 'borrow'
                    ? 'bg-amber-50/70 border-amber-400'
                    : step === 'tens'
                    ? 'bg-sky-50/70 border-sky-400'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5">
                  <span>
                    {hasBorrowed
                      ? `Kalan: ${problem.newTens} × 10 TL`
                      : `Başlangıç: ${problem.t1} × 10 TL (${problem.t1 * 10} TL)`}
                  </span>
                  {step === 'borrow' && (
                    <span className="text-amber-700 font-extrabold">Dokun ve Gönder →</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 my-auto py-1">
                  {Array.from({ length: problem.t1 }).map((_, idx) => {
                    const isBorrowedBill = hasBorrowed && idx === problem.t1 - 1;
                    const isActiveBorrowTarget = step === 'borrow' && idx === problem.t1 - 1;
                    const isSubtractedInTens = tensSolved && idx < problem.t2;

                    if (isBorrowedBill) {
                      return (
                        <div
                          key={idx}
                          className="w-[106px] sm:w-[126px] md:w-[138px] h-[54px] sm:h-[64px] md:h-[70px] rounded-lg border-2 border-dashed border-amber-400 bg-amber-50/60 flex flex-col items-center justify-center text-[11px] font-extrabold text-amber-800 px-1 text-center"
                        >
                          <span>10 TL</span>
                          <span className="text-[10px]">Komşuya gitti →</span>
                        </div>
                      );
                    }

                    return (
                      <TenLiraBill
                        key={idx}
                        size="md"
                        interactive={step === 'borrow'}
                        highlight={isActiveBorrowTarget}
                        faded={isSubtractedInTens}
                        onClick={step === 'borrow' ? handleBorrowTen : undefined}
                        title={step === 'borrow' ? "1 tane 10 TL'yi birliklere gönder" : undefined}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Eksilen Birlikler (1 TL Bozuk Paralar + Komşudan Gelen Kağıt 10 TL) */}
              <div
                className={`rounded-2xl p-2.5 sm:p-3 border transition-colors flex flex-col justify-between ${
                  step === 'ones'
                    ? 'bg-amber-50/80 border-amber-400'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 text-xs font-bold text-slate-600 mb-1.5 flex-wrap">
                  <span>
                    {hasBorrowed
                      ? `Kağıt 10 TL + ${problem.o1} TL = ${problem.borrowedOnes} TL`
                      : `${problem.o1} tane 1 TL (${problem.o1} TL)`}
                  </span>
                  {hasBorrowed && (
                    <button
                      type="button"
                      onClick={() => {
                        playMp3?.('/para.mp3');
                        setBreakTenIntoCoins((prev) => !prev);
                      }}
                      className="px-2 py-0.5 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-[11px] font-extrabold text-amber-900 transition cursor-pointer whitespace-nowrap"
                    >
                      {breakTenIntoCoins ? 'Kağıt 10 TL Göster' : "10 TL'yi Bozdur"}
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 my-auto py-1">
                  {hasBorrowed && !breakTenIntoCoins && (
                    <div className="flex items-center gap-1.5">
                      <TenLiraBill size="sm" highlight />
                      <span className="text-xl sm:text-2xl font-black text-amber-700">+</span>
                    </div>
                  )}

                  {hasBorrowed && breakTenIntoCoins ? (
                    // 10 TL bozdurulmuş görünüm: 10 + o1 adet 1 TL madeni para
                    <div className="flex flex-wrap items-center justify-center gap-1">
                      {Array.from({ length: problem.borrowedOnes }).map((_, idx) => (
                        <OneLiraCoin
                          key={`broken-${idx}`}
                          size="xs"
                          crossed={onesSolved && idx < problem.o2}
                          faded={onesSolved && idx < problem.o2}
                        />
                      ))}
                    </div>
                  ) : (
                    // Öğretmenin istediği varsayılan görünüm: kağıt 10 TL + o1 tane 1 TL
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {Array.from({ length: problem.o1 }).map((_, idx) => (
                        <OneLiraCoin key={`orig-${idx}`} size="md" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ÇIKARMA İŞARETİ AYIRICI ÇİZGİSİ */}
            <div className="flex items-center gap-3 shrink-0 py-0.5">
              <div className="w-9 h-9 rounded-xl bg-rose-600 text-white font-black text-2xl flex items-center justify-center shadow-sm shrink-0">
                −
              </div>
              <div className="h-1 flex-1 rounded-full bg-slate-300" />
              <span className="text-xs sm:text-sm font-extrabold text-rose-700 whitespace-nowrap tabular-nums">
                Çıkarılacak: {problem.b} TL ({problem.t2 * 10} TL + {problem.o2} TL)
              </span>
            </div>

            {/* ALT SATIR: ÇIKAN PARALAR */}
            <div className="grid grid-cols-2 gap-3 items-stretch min-h-[96px]">
              {/* Çıkan Onluklar */}
              <div
                className={`rounded-2xl p-2.5 border flex flex-col justify-between transition-colors ${
                  tensSolved
                    ? 'bg-emerald-50/60 border-emerald-300'
                    : step === 'tens'
                    ? 'bg-rose-50/70 border-rose-300'
                    : 'bg-slate-50/80 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1">
                  <span>{problem.t2} × 10 TL ({problem.t2 * 10} TL)</span>
                  {tensSolved && (
                    <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Çıkarıldı
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5 my-auto">
                  {Array.from({ length: problem.t2 }).map((_, idx) => (
                    <TenLiraBill key={`sub-t-${idx}`} size="sm" faded={tensSolved} />
                  ))}
                </div>
              </div>

              {/* Çıkan Birlikler */}
              <div
                className={`rounded-2xl p-2.5 border flex flex-col justify-between transition-colors ${
                  onesSolved
                    ? 'bg-emerald-50/60 border-emerald-300'
                    : step === 'ones'
                    ? 'bg-rose-50/70 border-rose-300'
                    : 'bg-slate-50/80 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1">
                  <span>{problem.o2} tane 1 TL ({problem.o2} TL)</span>
                  {onesSolved && (
                    <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Çıkarıldı
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5 my-auto">
                  {Array.from({ length: problem.o2 }).map((_, idx) => (
                    <OneLiraCoin
                      key={`sub-o-${idx}`}
                      size="sm"
                      faded={onesSolved}
                      crossed={onesSolved}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* SONUÇ ŞERİDİ: KALAN PARA */}
            <div className="shrink-0 rounded-2xl bg-emerald-50/80 border border-emerald-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-black text-emerald-900 uppercase tracking-wide">
                  Kalan Para:
                </span>
                <span className="text-lg sm:text-2xl font-black text-emerald-700 tabular-nums">
                  {tensSolved
                    ? `${problem.diff} TL`
                    : onesSolved
                    ? `? ${onesAnswer} TL`
                    : '? TL'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {tensSolved && problem.resultTens > 0 && (
                  <div className="flex items-center gap-1">
                    {Array.from({ length: problem.resultTens }).map((_, idx) => (
                      <TenLiraBill key={`res-t-${idx}`} size="xs" />
                    ))}
                  </div>
                )}
                {onesSolved && problem.resultOnes > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    {Array.from({ length: problem.resultOnes }).map((_, idx) => (
                      <OneLiraCoin key={`res-o-${idx}`} size="xs" />
                    ))}
                  </div>
                )}
                {!onesSolved && (
                  <span className="text-xs sm:text-sm font-semibold text-emerald-800/80">
                    İşlemi tamamladığında kalan paralar burada görünecek.
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* SAĞ BÖLGE: SENKRON ALT ALTA İŞLEM + DOKUNMATİK RAKAM TUŞLARI */}
          <aside className="lg:col-span-4 bg-white/95 border border-slate-200 rounded-3xl shadow-sm p-3.5 sm:p-4 flex flex-col justify-between gap-3">
            {/* Alt Alta Çıkarma Görünümü */}
            <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-2xl p-3 sm:p-4">
              <div className="text-xs font-extrabold text-slate-500 uppercase tracking-wide mb-2">
                Alt Alta İşlem
              </div>

              <div className="grid grid-cols-3 gap-x-3 sm:gap-x-4 items-center text-center tabular-nums">
                {/* Üst Bozulmuş Değerler Satırı */}
                <div />
                <div className="h-10 sm:h-11 flex items-center justify-center">
                  {hasBorrowed && (
                    <span className="text-2xl sm:text-3xl font-black text-teal-700">
                      {problem.newTens}
                    </span>
                  )}
                </div>
                <div className="h-10 sm:h-11 flex items-center justify-center">
                  {hasBorrowed && (
                    <span className="text-2xl sm:text-3xl font-black text-amber-600">
                      {problem.borrowedOnes}
                    </span>
                  )}
                </div>

                {/* 1. Sayı (Eksilen) */}
                <div />
                <div className="relative text-4xl sm:text-5xl font-black text-slate-900 py-0.5">
                  <span className={hasBorrowed ? 'text-slate-400 line-through decoration-rose-500 decoration-4' : ''}>
                    {problem.t1}
                  </span>
                </div>
                <div className="relative text-4xl sm:text-5xl font-black text-slate-900 py-0.5">
                  <span className={hasBorrowed ? 'text-slate-400 line-through decoration-rose-500 decoration-4' : ''}>
                    {problem.o1}
                  </span>
                </div>

                {/* 2. Sayı (Çıkan) */}
                <div className="text-4xl sm:text-5xl font-black text-rose-600">−</div>
                <div className="text-4xl sm:text-5xl font-black text-slate-900 py-0.5">
                  {problem.t2}
                </div>
                <div className="text-4xl sm:text-5xl font-black text-slate-900 py-0.5">
                  {problem.o2}
                </div>

                {/* Çizgi */}
                <div className="col-span-3 h-1.5 bg-slate-900 rounded-full my-2" />

                {/* Sonuç Kutuları */}
                <div />
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-2xl border-3 flex items-center justify-center text-3xl sm:text-4xl font-black transition-all ${
                    tensSolved
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : step === 'tens'
                      ? `bg-sky-50 border-sky-500 text-sky-700 ring-4 ring-sky-200 ${shaking ? 'animate-bounce' : ''}`
                      : 'bg-white border-slate-300 text-slate-300'
                  }`}
                >
                  {tensAnswer !== null ? tensAnswer : step === 'tens' ? '?' : ''}
                </div>
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-2xl border-3 flex items-center justify-center text-3xl sm:text-4xl font-black transition-all ${
                    onesSolved
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : step === 'ones'
                      ? `bg-amber-50 border-amber-500 text-amber-700 ring-4 ring-amber-200 ${shaking ? 'animate-bounce' : ''}`
                      : 'bg-white border-slate-300 text-slate-300'
                  }`}
                >
                  {onesAnswer !== null ? onesAnswer : step === 'ones' ? '?' : ''}
                </div>
              </div>
            </div>

            {/* Dokunmatik Rakam Tuş Takımı veya Sonraki Soru Butonu */}
            {step === 'solved' ? (
              <div className="space-y-2.5">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-3 py-2.5 text-center">
                  <div className="text-xs font-bold text-emerald-700">Doğru Cevap</div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-900 tabular-nums">
                    {problem.a} − {problem.b} = {problem.diff} TL
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-base sm:text-lg flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                >
                  <span>
                    {questionIndex + 1 >= totalQuestions
                      ? isEn
                        ? 'Finish Activity'
                        : 'Etkinliği Bitir'
                      : isEn
                      ? 'Next Question'
                      : 'Sonraki Soru'}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div>
                <div className="text-xs font-bold text-slate-600 mb-1.5 text-center">
                  {step === 'borrow'
                    ? 'Önce soldan 10 TL al, sonra cevabı seç:'
                    : step === 'ones'
                    ? `Birliklerin sonucuna dokun (${problem.borrowedOnes} − ${problem.o2}):`
                    : `Onlukların sonucuna dokun (${problem.newTens} − ${problem.t2}):`}
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {DIGIT_KEYS.map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={() => handleDigitInput(digit)}
                      className={`h-12 sm:h-14 rounded-2xl font-black text-xl sm:text-2xl tabular-nums border-2 transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
                        step === 'borrow'
                          ? 'bg-slate-100 border-slate-200 text-slate-400'
                          : 'bg-sky-600 hover:bg-sky-500 border-sky-700 text-white shadow-sm'
                      }`}
                    >
                      {digit}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* En Altta Sınıf Öğrenci Listeleri */}
      {onSelectStudentForPlayer && (
        <div className="relative z-20 w-full shrink-0 px-1.5 sm:px-2.5 pb-1">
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

      {/* Etkinlik Tamamlama Modalı */}
      {finished && (
        <div className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 text-center border-2 border-emerald-300 shadow-2xl">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-amber-400 flex items-center justify-center shadow-md">
              <Sparkles className="w-9 h-9 text-slate-950" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-1">
              {isEn ? 'Great Job!' : 'Harika İş Çıkardın!'}
            </h2>
            <p className="text-sm font-semibold text-slate-600 mb-5">
              {isEn
                ? `Completed ${totalQuestions} money borrowing subtractions!`
                : `${totalQuestions} paralarla onluk bozma işlemini başarıyla tamamladın!`}
            </p>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                <div className="text-xs font-bold text-amber-800">Puan</div>
                <div className="text-3xl font-black text-amber-600 tabular-nums">{score}</div>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                <div className="text-xs font-bold text-emerald-800">İlk Deneme</div>
                <div className="text-3xl font-black text-emerald-600 tabular-nums">
                  {correctFirstTryCount}/{totalQuestions}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm cursor-pointer transition"
              >
                {isEn ? 'Play Again' : 'Tekrar Oyna'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-sm border border-slate-200 cursor-pointer transition"
              >
                {isEn ? 'Back to Menu' : 'Menüye Dön'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

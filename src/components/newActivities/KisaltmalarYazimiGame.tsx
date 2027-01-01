import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleDot,
  HelpCircle,
  Link2,
  RefreshCw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { NewActivityShell } from './NewActivityShell';
import type { NewActivityCommonProps } from './newActivitiesRegistry';
import {
  KISALTMA_DOT_ITEMS,
  KISALTMA_MATCH_ROUNDS,
  KISALTMA_QUIZ_QUESTIONS,
  KISALTMA_RULES,
  type KisaltmaDotItem,
  type KisaltmaQuizQuestion,
  type KisaltmaRuleCard,
} from '../../data/kisaltmalarYazimiData';

type ActivityMode = 'defter' | 'eslestir' | 'nokta' | 'test';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildBalancedQuizDeck(): KisaltmaQuizQuestion[] {
  const acilim = shuffleArray(KISALTMA_QUIZ_QUESTIONS.filter((q) => q.topic === 'acilim')).slice(0, 2);
  const yazim = shuffleArray(KISALTMA_QUIZ_QUESTIONS.filter((q) => q.topic === 'yazim')).slice(0, 3);
  const ekler = shuffleArray(KISALTMA_QUIZ_QUESTIONS.filter((q) => q.topic === 'ekler')).slice(0, 3);
  const cumle = shuffleArray(KISALTMA_QUIZ_QUESTIONS.filter((q) => q.topic === 'cumle')).slice(0, 2);
  return shuffleArray([...acilim, ...yazim, ...ekler, ...cumle]).map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}

function buildDotRoundDeck(): KisaltmaDotItem[] {
  const needsDot = shuffleArray(KISALTMA_DOT_ITEMS.filter((item) => item.needsDot)).slice(0, 6);
  const noDot = shuffleArray(KISALTMA_DOT_ITEMS.filter((item) => !item.needsDot)).slice(0, 6);
  return shuffleArray([...needsDot, ...noDot]);
}

const RULE_ACCENT_STYLES: Record<
  KisaltmaRuleCard['accentColor'],
  {
    activeBtn: string;
    headerBg: string;
    shortText: string;
    selectedTile: string;
    noteBg: string;
  }
> = {
  blue: {
    activeBtn: 'bg-[#1D4ED8] text-white border-[#1D4ED8]',
    headerBg: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]',
    shortText: 'text-[#1D4ED8]',
    selectedTile: 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#93C5FD]',
    noteBg: 'bg-[#EFF6FF] border-[#93C5FD] text-[#1E3A8A]',
  },
  emerald: {
    activeBtn: 'bg-[#047857] text-white border-[#047857]',
    headerBg: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#064E3B]',
    shortText: 'text-[#047857]',
    selectedTile: 'bg-[#ECFDF5] border-[#059669] ring-2 ring-[#6EE7B7]',
    noteBg: 'bg-[#ECFDF5] border-[#6EE7B7] text-[#064E3B]',
  },
  amber: {
    activeBtn: 'bg-[#B45309] text-white border-[#B45309]',
    headerBg: 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]',
    shortText: 'text-[#B45309]',
    selectedTile: 'bg-[#FFFBEB] border-[#D97706] ring-2 ring-[#FCD34D]',
    noteBg: 'bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]',
  },
  rose: {
    activeBtn: 'bg-[#BE123C] text-white border-[#BE123C]',
    headerBg: 'bg-[#FFF1F2] border-[#FECDD3] text-[#881337]',
    shortText: 'text-[#BE123C]',
    selectedTile: 'bg-[#FFF1F2] border-[#E11D48] ring-2 ring-[#FDA4AF]',
    noteBg: 'bg-[#FFF1F2] border-[#FDA4AF] text-[#881337]',
  },
};

export const KisaltmalarYazimiGame: React.FC<NewActivityCommonProps> = ({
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
  onGameCompleted,
}) => {
  const [mode, setMode] = useState<ActivityMode>('defter');
  const [score, setScore] = useState(0);

  // --- TAB 1: Defter Notu ---
  const [activeRuleIdx, setActiveRuleIdx] = useState(0);
  const [selectedExampleIdx, setSelectedExampleIdx] = useState<number>(0);

  // --- TAB 2: Eşleştirme ---
  const [matchRoundIdx, setMatchRoundIdx] = useState(0);
  const [matchSeed, setMatchSeed] = useState(0);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongMatchFlash, setWrongMatchFlash] = useState<{ left: string; right: string } | null>(null);

  // --- TAB 3: Noktalı mı, Noktasız mı? ---
  const [dotDeck, setDotDeck] = useState<KisaltmaDotItem[]>(() => buildDotRoundDeck());
  const [dotIndex, setDotIndex] = useState(0);
  const [dotChoice, setDotChoice] = useState<'dot' | 'nodot' | null>(null);
  const [dotCorrectCount, setDotCorrectCount] = useState(0);
  const [dotFinished, setDotFinished] = useState(false);

  // --- TAB 4: Yazım Testi ---
  const [quizDeck, setQuizDeck] = useState<KisaltmaQuizQuestion[]>(() => buildBalancedQuizDeck());
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState<string | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentRule = KISALTMA_RULES[activeRuleIdx] || KISALTMA_RULES[0];
  const ruleStyle = RULE_ACCENT_STYLES[currentRule.accentColor];
  const selectedExample = currentRule.examples[selectedExampleIdx] || currentRule.examples[0];

  const currentMatchRound = KISALTMA_MATCH_ROUNDS[matchRoundIdx] || KISALTMA_MATCH_ROUNDS[0];
  const shuffledRightPairs = useMemo(() => {
    void matchSeed;
    return shuffleArray(currentMatchRound.pairs);
  }, [currentMatchRound, matchSeed]);

  const currentDotItem = dotDeck[dotIndex];
  const currentQuizQuestion = quizDeck[quizIndex];

  const playSound = (isCorrect: boolean) => {
    if (!playMp3) return;
    playMp3(isCorrect ? '/sounds/dogru.mp3' : '/sounds/yanlis.mp3');
  };

  const handleSwitchMode = (nextMode: ActivityMode) => {
    setMode(nextMode);
  };

  const resetCurrentMode = () => {
    if (mode === 'defter') {
      setActiveRuleIdx(0);
      setSelectedExampleIdx(0);
      return;
    }
    if (mode === 'eslestir') {
      setSelectedLeftId(null);
      setMatchedIds([]);
      setWrongMatchFlash(null);
      setMatchSeed((s) => s + 1);
      return;
    }
    if (mode === 'nokta') {
      setDotDeck(buildDotRoundDeck());
      setDotIndex(0);
      setDotChoice(null);
      setDotCorrectCount(0);
      setDotFinished(false);
      return;
    }
    setQuizDeck(buildBalancedQuizDeck());
    setQuizIndex(0);
    setQuizSelectedOption(null);
    setQuizCorrectCount(0);
    setQuizFinished(false);
  };

  // --- Eşleştirme Handlers ---
  const handleSelectMatchRound = (idx: number) => {
    setMatchRoundIdx(idx);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setWrongMatchFlash(null);
    setMatchSeed((s) => s + 1);
  };

  const handleMatchRightClick = (rightId: string) => {
    if (!selectedLeftId || matchedIds.includes(rightId) || wrongMatchFlash) return;

    if (selectedLeftId === rightId) {
      const nextMatched = [...matchedIds, rightId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setScore((prev) => prev + 10);
      playSound(true);
      onAnswerRecorded?.(true, 0);
      if (nextMatched.length === currentMatchRound.pairs.length) {
        onGameCompleted?.(0, 1);
      }
    } else {
      setWrongMatchFlash({ left: selectedLeftId, right: rightId });
      playSound(false);
      onAnswerRecorded?.(false, 0);
      window.setTimeout(() => {
        setWrongMatchFlash(null);
        setSelectedLeftId(null);
      }, 650);
    }
  };

  // --- Noktalı / Noktasız Handlers ---
  const handleDotAnswer = (choice: 'dot' | 'nodot') => {
    if (!currentDotItem || dotChoice !== null) return;
    setDotChoice(choice);
    const isCorrect =
      (choice === 'dot' && currentDotItem.needsDot) ||
      (choice === 'nodot' && !currentDotItem.needsDot);

    if (isCorrect) {
      setDotCorrectCount((c) => c + 1);
      setScore((prev) => prev + 10);
    }
    playSound(isCorrect);
    onAnswerRecorded?.(isCorrect, 0);
  };

  const handleNextDot = () => {
    if (dotIndex + 1 >= dotDeck.length) {
      setDotFinished(true);
      onGameCompleted?.(0, 1);
    } else {
      setDotIndex((i) => i + 1);
      setDotChoice(null);
    }
  };

  // --- Yazım Testi Handlers ---
  const handleQuizSelect = (option: string) => {
    if (!currentQuizQuestion || quizSelectedOption !== null) return;
    setQuizSelectedOption(option);
    const isCorrect = option === currentQuizQuestion.correctAnswer;
    if (isCorrect) {
      setQuizCorrectCount((c) => c + 1);
      setScore((prev) => prev + 10);
    }
    playSound(isCorrect);
    onAnswerRecorded?.(isCorrect, 0);
  };

  const handleNextQuiz = () => {
    if (quizIndex + 1 >= quizDeck.length) {
      setQuizFinished(true);
      onGameCompleted?.(0, 1);
    } else {
      setQuizIndex((i) => i + 1);
      setQuizSelectedOption(null);
    }
  };

  const progressLabel = useMemo(() => {
    if (mode === 'defter') return `${activeRuleIdx + 1}/${KISALTMA_RULES.length}`;
    if (mode === 'eslestir') return `Tur ${matchRoundIdx + 1}/${KISALTMA_MATCH_ROUNDS.length}`;
    if (mode === 'nokta') return `${Math.min(dotIndex + 1, dotDeck.length)}/${dotDeck.length}`;
    return `${Math.min(quizIndex + 1, quizDeck.length)}/${quizDeck.length}`;
  }, [mode, activeRuleIdx, matchRoundIdx, dotIndex, dotDeck.length, quizIndex, quizDeck.length]);

  const headerTabs = (
    <div className="flex items-center gap-1 p-1 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl">
      {(
        [
          { id: 'defter', label: 'Defter Notu', Icon: BookOpen },
          { id: 'eslestir', label: 'Eşleştir', Icon: Link2 },
          { id: 'nokta', label: 'Noktalı / Noktasız', Icon: CircleDot },
          { id: 'test', label: 'Yazım Testi', Icon: HelpCircle },
        ] as const
      ).map(({ id, label, Icon }) => {
        const isActive = mode === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => handleSwitchMode(id)}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'text-[#1E3A8A] hover:bg-white/80'
            }`}
          >
            <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <NewActivityShell
      title="Kısaltmaların Yazımı"
      subject="Türkçe"
      grade={grade || 2}
      score={score}
      progressLabel={progressLabel}
      onClose={onClose}
      onGoHome={onGoHome}
      onPrevActivity={onPrevActivity}
      onNextActivity={onNextActivity}
      onReset={resetCurrentMode}
      headerCenter={headerTabs}
      students={students}
      selectedStudentIds={selectedStudentIds}
      onSelectStudentForPlayer={onSelectStudentForPlayer}
      onOpenRoster={onOpenRoster}
      maxWidthClassName="max-w-5xl"
    >
      {/* ===================== MOD 1: DEFTER NOTU ===================== */}
      {mode === 'defter' && (
        <div className="h-full flex flex-col gap-3">
          {/* Kural Seçici Şerit */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
            {KISALTMA_RULES.map((rule, idx) => {
              const active = idx === activeRuleIdx;
              const accent = RULE_ACCENT_STYLES[rule.accentColor];
              return (
                <button
                  key={rule.id}
                  type="button"
                  onClick={() => {
                    setActiveRuleIdx(idx);
                    setSelectedExampleIdx(0);
                  }}
                  className={`px-3 py-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    active
                      ? `${accent.activeBtn} shadow-sm`
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`text-[11px] font-bold ${active ? 'text-white/85' : 'text-slate-500'}`}>
                    {rule.orderLabel}
                  </div>
                  <div className="text-sm sm:text-base font-black leading-snug line-clamp-1">
                    {rule.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* İki Sütunlu Defter Sahnesi */}
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Sol: Kural Özeti + Seçili Örnek Büyüteci */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xs">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                    {currentRule.title}
                  </h2>
                  <span className="text-xs font-bold text-slate-500 shrink-0 tabular-nums">
                    {currentRule.orderLabel}
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {currentRule.bullets.map((bullet, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm sm:text-base font-semibold text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {currentRule.highlightNote && (
                  <div className={`rounded-xl border px-3.5 py-2.5 text-sm font-bold ${ruleStyle.noteBg}`}>
                    {currentRule.highlightNote}
                  </div>
                )}
              </div>

              {/* Seçili Örnek İnceleme Kutusu */}
              {selectedExample && (
                <div className={`rounded-xl border p-3.5 sm:p-4 ${ruleStyle.headerBg}`}>
                  <div className="text-xs font-bold opacity-75 mb-1">
                    Seçili Örnek İncelemesi
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                      {selectedExample.short}
                    </span>
                    <ArrowRight className="w-5 h-5 opacity-60 shrink-0" />
                    <span className="text-base sm:text-lg font-extrabold text-slate-800">
                      {selectedExample.full}
                    </span>
                  </div>
                  {selectedExample.withSuffix && (
                    <div className="mt-2 pt-2 border-t border-black/10 flex flex-wrap items-center gap-2 text-sm sm:text-base font-bold text-slate-800">
                      <span>Ekli Yazım:</span>
                      <span className="text-lg sm:text-xl font-black text-[#BE123C]">
                        {selectedExample.withSuffix}
                      </span>
                      {selectedExample.suffixReading && (
                        <span className="text-xs sm:text-sm font-semibold text-slate-600">
                          ({selectedExample.suffixReading})
                        </span>
                      )}
                    </div>
                  )}
                  {selectedExample.isException && (
                    <div className="mt-1.5 text-xs sm:text-sm font-extrabold text-[#BE123C]">
                      İstisna: Büyük harfli olmasına rağmen nokta konur.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Sağ: Etkileşimli Örnek Tablosu */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col min-h-0 shadow-xs">
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100 shrink-0">
                <p className="text-xs sm:text-sm font-bold text-slate-600">
                  İncelemek istediğin örneğe dokun ({currentRule.examples.length} örnek)
                </p>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('eslestir')}
                  className="px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-extrabold flex items-center gap-1 transition cursor-pointer shrink-0"
                >
                  <span>Eşleştirmeye Geç</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                {currentRule.examples.map((ex, idx) => {
                  const isSelected = idx === selectedExampleIdx;
                  return (
                    <button
                      key={`${ex.short}-${idx}`}
                      type="button"
                      onClick={() => setSelectedExampleIdx(idx)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? ruleStyle.selectedTile
                          : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-1">
                        <span className={`text-lg sm:text-xl font-black ${ruleStyle.shortText}`}>
                          {ex.withSuffix ?? ex.short}
                        </span>
                        {ex.isException && (
                          <span className="text-[10px] font-black text-[#BE123C]">İstisna</span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug mt-0.5 line-clamp-2">
                        {ex.full}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== MOD 2: EŞLEŞTİRME ===================== */}
      {mode === 'eslestir' && (
        <div className="h-full flex flex-col gap-3">
          {/* Tur Seçici */}
          <div className="flex items-center justify-between gap-2 flex-wrap shrink-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {KISALTMA_MATCH_ROUNDS.map((round, idx) => {
                const active = idx === matchRoundIdx;
                return (
                  <button
                    key={round.id}
                    type="button"
                    onClick={() => handleSelectMatchRound(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold border transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {`${idx + 1}. ${round.title}`}
                  </button>
                );
              })}
            </div>
            <span className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
              Eşleşen: {matchedIds.length} / {currentMatchRound.pairs.length}
            </span>
          </div>

          {/* Yönerge */}
          <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shrink-0 shadow-xs">
            <p className="text-sm sm:text-base font-extrabold text-slate-800">
              {selectedLeftId
                ? 'Şimdi sağdaki sütundan bu kısaltmanın doğru açılımına dokun.'
                : `Soldan bir kısaltma seç, ardından sağdaki açılımıyla eşleştir. · ${currentMatchRound.subtitle}`}
            </p>
            {matchedIds.length === currentMatchRound.pairs.length && (
              <button
                type="button"
                onClick={() =>
                  handleSelectMatchRound((matchRoundIdx + 1) % KISALTMA_MATCH_ROUNDS.length)
                }
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black flex items-center gap-1.5 shrink-0 transition cursor-pointer"
              >
                <span>
                  {matchRoundIdx + 1 < KISALTMA_MATCH_ROUNDS.length
                    ? 'Sonraki Tur'
                    : 'İlk Tura Dön'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Eşleştirme Tahtası (4 sol - 4 sağ) */}
          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5 items-stretch">
            {/* Sol Sütun: Kısaltmalar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 flex flex-col gap-2.5 shadow-xs">
              <div className="text-xs sm:text-sm font-extrabold text-slate-500 px-1">
                Kısaltmalar
              </div>
              <div className="flex-1 grid grid-rows-4 gap-2.5">
                {currentMatchRound.pairs.map((pair) => {
                  const isMatched = matchedIds.includes(pair.id);
                  const isSelected = selectedLeftId === pair.id;
                  const isWrong = wrongMatchFlash?.left === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={isMatched}
                      onClick={() => setSelectedLeftId(pair.id)}
                      className={`w-full rounded-xl border-2 px-4 py-3 flex items-center justify-between transition-all ${
                        isMatched
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-800 cursor-default'
                          : isWrong
                            ? 'bg-rose-50 border-rose-500 text-rose-800'
                            : isSelected
                              ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8] ring-2 ring-[#93C5FD] cursor-pointer'
                              : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-blue-50/50 hover:border-blue-300 cursor-pointer'
                      }`}
                    >
                      <span className="text-2xl sm:text-3xl font-black tracking-tight">
                        {pair.short}
                      </span>
                      {isMatched ? (
                        <span className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-emerald-700">
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Eşleşti</span>
                        </span>
                      ) : isSelected ? (
                        <span className="text-xs sm:text-sm font-extrabold text-[#1D4ED8]">
                          Seçildi
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sağ Sütun: Açılımlar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 flex flex-col gap-2.5 shadow-xs">
              <div className="text-xs sm:text-sm font-extrabold text-slate-500 px-1">
                Açılımlar
              </div>
              <div className="flex-1 grid grid-rows-4 gap-2.5">
                {shuffledRightPairs.map((pair) => {
                  const isMatched = matchedIds.includes(pair.id);
                  const isWrong = wrongMatchFlash?.right === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={isMatched || !selectedLeftId}
                      onClick={() => handleMatchRightClick(pair.id)}
                      className={`w-full rounded-xl border-2 px-4 py-3 text-left flex items-center justify-between gap-2 transition-all ${
                        isMatched
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900 cursor-default'
                          : isWrong
                            ? 'bg-rose-50 border-rose-500 text-rose-800'
                            : selectedLeftId
                              ? 'bg-white border-slate-300 text-slate-900 hover:bg-[#EFF6FF] hover:border-[#2563EB] cursor-pointer'
                              : 'bg-slate-50/70 border-slate-200 text-slate-700 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-base sm:text-xl font-extrabold leading-snug">
                        {pair.full}
                      </span>
                      {isMatched && (
                        <span className="text-sm sm:text-base font-black text-emerald-700 shrink-0">
                          {pair.short}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== MOD 3: NOKTALI MI, NOKTASIZ MI? ===================== */}
      {mode === 'nokta' && (
        <div className="h-full flex flex-col items-center justify-center">
          {dotFinished ? (
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center space-y-5 shadow-sm">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <Trophy className="w-9 h-9" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  Nokta Avı Tamamlandı!
                </h2>
                <p className="text-base sm:text-lg font-bold text-slate-600 tabular-nums">
                  {dotDeck.length} soruda {dotCorrectCount} doğru yaptın.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetCurrentMode}
                  className="px-5 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-black text-base flex items-center gap-2 transition cursor-pointer"
                >
                  <RefreshCw className="w-5 h-5" />
                  <span>Yeni Tur Oyna</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('test')}
                  className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base flex items-center gap-2 transition cursor-pointer"
                >
                  <span>Yazım Testine Geç</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : currentDotItem ? (
            <div className="w-full max-w-4xl flex flex-col gap-4">
              {/* Soru Kartı */}
              <div className="bg-white rounded-3xl border border-slate-200 px-6 py-6 sm:py-8 text-center shadow-xs space-y-2.5">
                <div className="text-xs sm:text-sm font-bold text-slate-500">
                  {currentDotItem.category} · Soru {dotIndex + 1} / {dotDeck.length}
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-600">
                  Bu kelimenin kısaltmasında nokta kullanılır mı? Doğru yazıma dokun:
                </p>
                <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight pt-1">
                  {currentDotItem.fullWord}
                </h2>
              </div>

              {/* İki Büyük Seçenek Kartı */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    {
                      choiceKey: 'dot' as const,
                      label: 'Nokta Konur',
                      sample: currentDotItem.withDotForm,
                      isRightAnswer: currentDotItem.needsDot,
                    },
                    {
                      choiceKey: 'nodot' as const,
                      label: 'Nokta Konulmaz',
                      sample: currentDotItem.withoutDotForm,
                      isRightAnswer: !currentDotItem.needsDot,
                    },
                  ]
                ).map(({ choiceKey, label, sample, isRightAnswer }) => {
                  const answered = dotChoice !== null;
                  const isPicked = dotChoice === choiceKey;
                  let cardClass =
                    'bg-white border-slate-200 hover:border-[#2563EB] hover:bg-[#EFF6FF]/60 text-slate-900 cursor-pointer';
                  if (answered) {
                    if (isRightAnswer) {
                      cardClass =
                        'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default';
                    } else if (isPicked) {
                      cardClass = 'bg-rose-50 border-rose-500 text-rose-900 cursor-default';
                    } else {
                      cardClass =
                        'bg-slate-50 border-slate-200 text-slate-400 opacity-70 cursor-default';
                    }
                  }

                  return (
                    <button
                      key={choiceKey}
                      type="button"
                      disabled={answered}
                      onClick={() => handleDotAnswer(choiceKey)}
                      className={`rounded-2xl border-2 px-6 py-6 sm:py-8 flex flex-col items-center justify-center gap-2 transition-all shadow-xs ${cardClass}`}
                    >
                      <span className="text-4xl sm:text-5xl font-black tracking-tight">
                        {sample}
                      </span>
                      <span className="text-base sm:text-lg font-extrabold flex items-center gap-1.5">
                        {answered && isRightAnswer && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                        {answered && isPicked && !isRightAnswer && (
                          <XCircle className="w-5 h-5 text-rose-600" />
                        )}
                        <span>{label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Kural Açıklaması + Devam */}
              {dotChoice !== null && (
                <div
                  className={`rounded-2xl border-2 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 ${
                    (dotChoice === 'dot' && currentDotItem.needsDot) ||
                    (dotChoice === 'nodot' && !currentDotItem.needsDot)
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-rose-50 border-rose-300 text-rose-950'
                  }`}
                >
                  <div className="text-sm sm:text-base font-bold leading-snug">
                    <span className="font-black mr-1.5">
                      {(dotChoice === 'dot' && currentDotItem.needsDot) ||
                      (dotChoice === 'nodot' && !currentDotItem.needsDot)
                        ? 'Harika!'
                        : 'Kuralı Hatırlayalım:'}
                    </span>
                    {currentDotItem.ruleExplanation}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextDot}
                    className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-black text-sm sm:text-base flex items-center gap-1.5 shrink-0 transition cursor-pointer"
                  >
                    <span>{dotIndex + 1 >= dotDeck.length ? 'Sonucu Gör' : 'Sonraki'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* ===================== MOD 4: YAZIM TESTİ ===================== */}
      {mode === 'test' && (
        <div className="h-full flex flex-col items-center justify-center">
          {quizFinished ? (
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center space-y-5 shadow-sm">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Trophy className="w-9 h-9" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  Yazım Testini Tamamladın!
                </h2>
                <p className="text-base sm:text-lg font-bold text-slate-600 tabular-nums">
                  {quizDeck.length} soruda {quizCorrectCount} doğru cevap verdin.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetCurrentMode}
                  className="px-5 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-black text-base flex items-center gap-2 transition cursor-pointer"
                >
                  <RefreshCw className="w-5 h-5" />
                  <span>Yeni Test Başlat</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('defter')}
                  className="px-5 py-3 rounded-xl bg-white border-2 border-slate-300 hover:bg-slate-50 text-slate-800 font-black text-base transition cursor-pointer"
                >
                  Defter Notuna Dön
                </button>
              </div>
            </div>
          ) : currentQuizQuestion ? (
            <div className="w-full max-w-4xl flex flex-col gap-3.5">
              {/* Soru Kartı */}
              <div className="bg-white rounded-3xl border border-slate-200 px-6 py-5 sm:py-6 text-center shadow-xs space-y-2">
                <div className="text-xs sm:text-sm font-bold text-slate-500">
                  {currentQuizQuestion.topicLabel} · Soru {quizIndex + 1} / {quizDeck.length}
                </div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-snug max-w-3xl mx-auto">
                  {currentQuizQuestion.prompt}
                </h2>
                {currentQuizQuestion.highlightToken && (
                  <div className="pt-1">
                    <span className="inline-block px-5 py-1.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-2xl sm:text-4xl font-black text-[#1D4ED8] tracking-wide">
                      {currentQuizQuestion.highlightToken}
                    </span>
                  </div>
                )}
              </div>

              {/* 2x2 Seçenek Izgarası */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuizQuestion.options.map((option, idx) => {
                  const letter = ['A', 'B', 'C', 'D'][idx] || '';
                  const answered = quizSelectedOption !== null;
                  const isCorrectOpt = option === currentQuizQuestion.correctAnswer;
                  const isPicked = quizSelectedOption === option;

                  let btnClass =
                    'bg-white border-slate-200 hover:border-[#2563EB] hover:bg-[#EFF6FF]/60 text-slate-900 cursor-pointer';
                  if (answered) {
                    if (isCorrectOpt) {
                      btnClass =
                        'bg-emerald-50 border-emerald-500 text-emerald-950 cursor-default';
                    } else if (isPicked) {
                      btnClass = 'bg-rose-50 border-rose-500 text-rose-950 cursor-default';
                    } else {
                      btnClass =
                        'bg-slate-50 border-slate-200 text-slate-400 opacity-75 cursor-default';
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={answered}
                      onClick={() => handleQuizSelect(option)}
                      className={`min-h-[76px] sm:min-h-[86px] rounded-2xl border-2 px-4 sm:px-5 py-3 text-left flex items-center gap-3.5 transition-all shadow-xs ${btnClass}`}
                    >
                      <span
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl font-black text-base sm:text-lg flex items-center justify-center shrink-0 ${
                          answered && isCorrectOpt
                            ? 'bg-emerald-600 text-white'
                            : answered && isPicked
                              ? 'bg-rose-600 text-white'
                              : 'bg-[#EFF6FF] text-[#1D4ED8]'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-base sm:text-xl font-extrabold leading-snug flex-1">
                        {option}
                      </span>
                      {answered && isCorrectOpt && (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                      )}
                      {answered && isPicked && !isCorrectOpt && (
                        <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Kural Geri Bildirimi */}
              {quizSelectedOption !== null && (
                <div
                  className={`rounded-2xl border-2 px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 ${
                    quizSelectedOption === currentQuizQuestion.correctAnswer
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-rose-50 border-rose-300 text-rose-950'
                  }`}
                >
                  <div className="text-sm sm:text-base font-bold leading-snug">
                    <span className="font-black mr-1.5">
                      {quizSelectedOption === currentQuizQuestion.correctAnswer
                        ? 'Doğru!'
                        : 'Doğru Kural:'}
                    </span>
                    {currentQuizQuestion.explanation}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-black text-sm sm:text-base flex items-center gap-1.5 shrink-0 transition cursor-pointer"
                  >
                    <span>
                      {quizIndex + 1 >= quizDeck.length ? 'Sonucu Gör' : 'Sonraki Soru'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </NewActivityShell>
  );
};

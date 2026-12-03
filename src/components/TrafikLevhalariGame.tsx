import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Grid,
  Home,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Trophy,
  X,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import trafikCaddeBg from '../assets/images/trafik_cadde_arkaplan_1795612670048.jpg';
import {
  TRAFFIC_CATEGORIES,
  TRAFFIC_SIGNS,
  TRAFFIC_SIGN_LIST,
  QUESTION_TITLE,
  buildTrafikSessionQuestions,
  TrafficCategoryId,
  TrafficSignId,
  TrafficSignSvg,
  TrafikQuestion
} from './trafikLevhalariData';

interface TrafikLevhalariGameProps {
  onClose: () => void;
  onGoHome: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (path: string) => void;
  students?: Student[];
  selectedStudentId?: string | null;
  selectedStudentIds?: (string | null)[];
  onSelectStudent?: (id: string | null) => void;
  onSelectStudentForPlayer?: (pIdx: number, id: string | null) => void;
  onOpenRoster?: () => void;
  onAnswerRecorded?: (isCorrect: boolean, playerIdx: number) => void;
  onGameCompleted?: (winnerIdx: number, playerCount: number) => void;
}

// Her soru için kararlı ama karışık sıralama
function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 1) * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const TrafikLevhalariGame: React.FC<TrafikLevhalariGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students = [],
  selectedStudentIds = [null, null, null],
  onSelectStudent,
  onSelectStudentForPlayer,
  onOpenRoster,
  onAnswerRecorded,
  onGameCompleted
}) => {
  const [questions, setQuestions] = useState<TrafikQuestion[]>(() => buildTrafikSessionQuestions(25));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctDrops, setCorrectDrops] = useState(0);
  const [wrongDrops, setWrongDrops] = useState(0);

  // slotIndex -> yerleştirilen levha adı (levha id'si ile aynı)
  const [matched, setMatched] = useState<Record<number, TrafficSignId>>({});

  const [selectedPayload, setSelectedPayload] = useState<TrafficSignId | null>(null);
  const [draggingPayload, setDraggingPayload] = useState<TrafficSignId | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [shakeSlot, setShakeSlot] = useState<number | null>(null);
  const [hintSign, setHintSign] = useState<TrafficSignId | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const bannerTimer = useRef<number | null>(null);

  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showQuestionMap, setShowQuestionMap] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);

  const currentQuestion: TrafikQuestion = questions[questionIndex] || questions[0];
  const totalQuestions = questions.length;

  const resetBoard = useCallback(() => {
    setMatched({});
    setSelectedPayload(null);
    setDraggingPayload(null);
    setHoverSlot(null);
    setShakeSlot(null);
    setHintSign(null);
    setFeedbackBanner(null);
  }, []);

  useEffect(() => {
    resetBoard();
  }, [questionIndex, questions, resetBoard]);

  useEffect(() => {
    return () => {
      if (bannerTimer.current) window.clearTimeout(bannerTimer.current);
    };
  }, []);

  const isCurrentSolved = Object.keys(matched).length === currentQuestion.signs.length;

  // Soru çözülünce işaretle ve kutla
  useEffect(() => {
    if (!isCurrentSolved) return;
    setSelectedPayload(null);
    setDraggingPayload(null);
    setHintSign(null);
    setFeedbackBanner(null);

    setCompletedIds(prev => {
      if (prev.includes(currentQuestion.id)) return prev;
      const next = [...prev, currentQuestion.id];
      if (next.length === totalQuestions) {
        playMp3?.('/alkis.mp3');
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
        onGameCompleted?.(0, 1);
      } else {
        playMp3?.('/ding.mp3');
      }
      return next;
    });
  }, [isCurrentSolved, currentQuestion.id, totalQuestions, playMp3, onGameCompleted]);

  // Sağdaki ad kartları: karışık ve soldaki sıradan farklı
  const shuffledNames = useMemo(() => {
    let order = deterministicShuffle(currentQuestion.signs, currentQuestion.shuffleSeed);
    const sameAsLeft = order.every((id, i) => id === currentQuestion.signs[i]);
    if (sameAsLeft) order = [...order.slice(1), order[0]];
    return order;
  }, [currentQuestion]);

  const placedSet = useMemo(() => new Set(Object.values(matched)), [matched]);

  const showBanner = useCallback((text: string) => {
    setFeedbackBanner(text);
    if (bannerTimer.current) window.clearTimeout(bannerTimer.current);
    bannerTimer.current = window.setTimeout(() => setFeedbackBanner(null), 2200);
  }, []);

  const handleDropOnSlot = useCallback(
    (slotIdx: number, payload: TrafficSignId | null) => {
      if (!payload || isCurrentSolved || matched[slotIdx]) return;
      if (placedSet.has(payload)) return;

      if (payload === currentQuestion.signs[slotIdx]) {
        playMp3?.('/coin.mp3');
        setMatched(prev => ({ ...prev, [slotIdx]: payload }));
        setScore(s => s + 10);
        setStreak(st => st + 1);
        setCorrectDrops(c => c + 1);
        onAnswerRecorded?.(true, 0);
        setHintSign(null);
        setFeedbackBanner(null);
      } else {
        playMp3?.('/click.mp3');
        setStreak(0);
        setWrongDrops(w => w + 1);
        onAnswerRecorded?.(false, 0);
        setShakeSlot(slotIdx);
        window.setTimeout(() => setShakeSlot(prev => (prev === slotIdx ? null : prev)), 520);
        showBanner('Bu ad bu levhaya ait değil, tekrar dene!');
      }
      setSelectedPayload(null);
      setDraggingPayload(null);
      setHoverSlot(null);
    },
    [currentQuestion, isCurrentSolved, matched, placedSet, playMp3, onAnswerRecorded, showBanner]
  );

  const handleShowHint = () => {
    if (isCurrentSolved) return;
    playMp3?.('/op.mp3');
    const nextSlot = currentQuestion.signs.findIndex((_, i) => !matched[i]);
    if (nextSlot === -1) return;
    const signId = currentQuestion.signs[nextSlot];
    const info = TRAFFIC_SIGNS[signId];
    setHintSign(signId);
    setSelectedPayload(signId);
    showBanner(`İpucu: ${info.shapeLabel} şeklindeki levhanın adını bul!`);
  };

  const handleNextQuestion = () => {
    playMp3?.('/op.mp3');
    if (questionIndex < totalQuestions - 1) setQuestionIndex(i => i + 1);
    else setShowVictoryModal(true);
  };

  const handlePrevQuestion = () => {
    playMp3?.('/op.mp3');
    if (questionIndex > 0) setQuestionIndex(i => i - 1);
  };

  const handleRestartAll = () => {
    playMp3?.('/op.mp3');
    setQuestions(buildTrafikSessionQuestions(25, questions.map(q => q.id)));
    setQuestionIndex(0);
    setCompletedIds([]);
    setScore(0);
    setStreak(0);
    setCorrectDrops(0);
    setWrongDrops(0);
    setShowVictoryModal(false);
    resetBoard();
  };

  const startDrag = (e: React.DragEvent, payload: TrafficSignId) => {
    e.dataTransfer.setData('text/plain', payload);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingPayload(payload);
  };

  const endDrag = () => {
    setDraggingPayload(null);
    setHoverSlot(null);
  };

  const readDropPayload = (e: React.DragEvent): TrafficSignId | null => {
    let dt = '';
    try {
      dt = e.dataTransfer.getData('text/plain');
    } catch {
      dt = '';
    }
    return ((dt as TrafficSignId) || draggingPayload || selectedPayload) ?? null;
  };

  const progressPercent = Math.round((completedIds.length / totalQuestions) * 100);
  const accuracy =
    correctDrops + wrongDrops > 0 ? Math.round((correctDrops / (correctDrops + wrongDrops)) * 100) : 100;

  return (
    <div className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] md:top-[68px] z-30 flex flex-col overflow-hidden select-none bg-slate-100">
      {/* Arka plan */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-slate-100 overflow-hidden">
        <img
          src={trafikCaddeBg}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-slate-100/65 to-slate-200/75" />
      </div>

      {/* ─── ÜST ÇUBUK ─── */}
      <div className="relative z-20 shrink-0 px-2 sm:px-4 pt-2 pb-1.5">
        <div className="max-w-6xl mx-auto bg-white/95 backdrop-blur-md border border-slate-300 rounded-2xl px-2.5 sm:px-4 py-1.5 sm:py-2 shadow-md shadow-slate-900/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {onPrevActivity && (
              <button
                type="button"
                onClick={onPrevActivity}
                className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition cursor-pointer"
                title="Önceki Etkinlik"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold text-xs sm:text-sm flex items-center gap-1 transition cursor-pointer"
              title="Menüye Dön"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Geri</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-amber-50 text-amber-600 border border-slate-300 hover:border-amber-300 transition cursor-pointer"
              title="Ana Sayfa"
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            {onNextActivity && (
              <button
                type="button"
                onClick={onNextActivity}
                className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition cursor-pointer"
                title="Sonraki Etkinlik"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
            <div className="pl-2 border-l border-slate-300 hidden md:block text-sm lg:text-base font-black text-slate-900 leading-tight">
              Trafik İşaret Levhaları
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handlePrevQuestion}
              disabled={questionIndex === 0}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 border border-slate-300 transition cursor-pointer disabled:cursor-not-allowed"
              title="Önceki Soru"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                setShowQuestionMap(v => !v);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-sky-50 border border-slate-300 hover:border-sky-400 text-slate-900 font-black text-xs sm:text-sm tabular-nums flex items-center gap-1.5 transition cursor-pointer"
              title="Tüm Soruları Gör"
            >
              <Grid className="w-3.5 h-3.5 text-sky-600" />
              <span>
                Soru {questionIndex + 1} / {totalQuestions}
              </span>
            </button>
            <button
              type="button"
              onClick={handleNextQuestion}
              disabled={questionIndex === totalQuestions - 1 && !isCurrentSolved}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 border border-slate-300 transition cursor-pointer disabled:cursor-not-allowed"
              title="Sonraki Soru"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 font-black text-xs sm:text-sm tabular-nums flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>{score}</span>
              {streak >= 2 && <span className="ml-1 text-[11px] text-emerald-700">×{streak}</span>}
            </div>
            <button
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                setShowGuideModal(true);
              }}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Levha Rehberi</span>
            </button>
            <button
              type="button"
              onClick={handleShowHint}
              disabled={isCurrentSolved}
              className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-40 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1 shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
              title="İpucu Göster"
            >
              <Lightbulb className="w-4 h-4" />
              <span className="hidden md:inline">İpucu</span>
            </button>
            <button
              type="button"
              onClick={handleRestartAll}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-300 font-extrabold text-xs sm:text-sm flex items-center gap-1 transition cursor-pointer"
              title="Yeni Karışık Sorularla Baştan Başla"
            >
              <Shuffle className="w-4 h-4" />
              <span className="hidden lg:inline">Yeni Set</span>
            </button>
            <button
              type="button"
              onClick={handleRestartAll}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-rose-600 text-slate-700 hover:text-white border border-slate-300 hover:border-rose-600 transition cursor-pointer"
              title="Baştan Başla"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-1.5 flex items-center gap-2 px-1">
          <div className="flex-1 h-2.5 bg-white/95 rounded-full overflow-hidden border border-slate-300 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-500 transition-all duration-500"
              style={{ width: `${Math.max(progressPercent, Math.round(((questionIndex + 1) / totalQuestions) * 100))}%` }}
            />
          </div>
          <span className="text-[11px] font-extrabold text-slate-800 bg-white/90 border border-slate-300 rounded-lg px-2 py-0.5 tabular-nums shrink-0">
            {completedIds.length}/{totalQuestions}
          </span>
        </div>
      </div>

      {/* ─── ANA ALAN ─── */}
      <div className="relative z-10 flex-1 overflow-y-auto px-2 sm:px-4 pb-3 pt-1">
        <div className="max-w-5xl mx-auto flex flex-col gap-3">
          {/* Soru cümlesi (büyük) */}
          <div className="bg-white/95 backdrop-blur-sm border border-slate-300 rounded-2xl px-4 py-4 sm:py-5 shadow-md shadow-slate-900/5 text-center">
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 leading-tight">
              {questionIndex + 1}. {QUESTION_TITLE}
            </h2>
          </div>

          {/* Kısa uyarı / ipucu */}
          {feedbackBanner && !isCurrentSolved && (
            <div className="rounded-xl px-4 py-2.5 border-2 border-amber-400 bg-amber-50 text-amber-950 font-extrabold text-sm sm:text-base flex items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>{feedbackBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackBanner(null)}
                className="p-1 rounded-lg hover:bg-black/5 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* 4 levha (sol)  ↔  4 levha adı (sağ) */}
          <div className="grid grid-cols-2 gap-3 sm:gap-6 items-start">
            {/* SOL: Levhalar (bırakma kutuları) */}
            <div className="flex flex-col gap-2.5 sm:gap-3">
              {currentQuestion.signs.map((signId, slotIdx) => {
                const placed = matched[slotIdx];
                const isHovered = hoverSlot === slotIdx;
                const isShaking = shakeSlot === slotIdx;
                const isHinted = hintSign === signId && !placed;
                return (
                  <div
                    key={signId}
                    onDragOver={e => {
                      e.preventDefault();
                      if (!placed) setHoverSlot(slotIdx);
                    }}
                    onDragLeave={() => setHoverSlot(prev => (prev === slotIdx ? null : prev))}
                    onDrop={e => {
                      e.preventDefault();
                      setHoverSlot(null);
                      handleDropOnSlot(slotIdx, readDropPayload(e));
                    }}
                    onClick={() => {
                      if (!placed && selectedPayload) handleDropOnSlot(slotIdx, selectedPayload);
                    }}
                    className={`rounded-2xl border-[3px] p-2 sm:p-3 flex items-center gap-2 sm:gap-4 min-h-[88px] sm:min-h-[120px] shadow-md shadow-slate-900/5 transition-all ${
                      placed
                        ? 'bg-emerald-50 border-emerald-500'
                        : isShaking
                        ? 'bg-rose-50 border-rose-500 translate-x-1'
                        : isHovered
                        ? 'bg-sky-50 border-sky-500 border-dashed scale-[1.02]'
                        : isHinted
                        ? 'bg-amber-50 border-amber-500 ring-4 ring-amber-300 animate-pulse'
                        : selectedPayload
                        ? 'bg-white border-sky-400 border-dashed cursor-pointer hover:bg-sky-50'
                        : 'bg-white/95 border-slate-300'
                    }`}
                  >
                    <div className="w-16 h-16 sm:w-24 sm:h-24 shrink-0 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center">
                      <TrafficSignSvg signId={signId} className="w-full h-full" />
                    </div>
                    <div className="flex-1 min-w-0 flex items-center">
                      {placed ? (
                        <div className="flex items-center gap-1.5 text-emerald-900 font-black text-sm sm:text-xl leading-tight">
                          <CheckCircle2 className="w-5 h-5 sm:w-7 sm:h-7 text-emerald-600 shrink-0" />
                          <span>{TRAFFIC_SIGNS[placed].name}</span>
                        </div>
                      ) : (
                        <div className="w-full h-10 sm:h-14 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* SAĞ: Levha adları (sürüklenecek kartlar) */}
            <div className="flex flex-col gap-2.5 sm:gap-3">
              {shuffledNames.map(signId => {
                const used = placedSet.has(signId);
                const isSelected = selectedPayload === signId;
                if (used) {
                  return (
                    <div
                      key={signId}
                      className="min-h-[88px] sm:min-h-[120px] rounded-2xl border-2 border-dashed border-slate-300/70 bg-white/40"
                    />
                  );
                }
                return (
                  <div
                    key={signId}
                    draggable
                    onDragStart={e => startDrag(e, signId)}
                    onDragEnd={endDrag}
                    onClick={() => {
                      playMp3?.('/click.mp3');
                      setSelectedPayload(prev => (prev === signId ? null : signId));
                    }}
                    className={`min-h-[88px] sm:min-h-[120px] rounded-2xl border-[3px] px-3 sm:px-5 flex items-center justify-center text-center font-black text-base sm:text-2xl md:text-3xl leading-tight shadow-md transition-all cursor-grab active:cursor-grabbing ${
                      draggingPayload === signId
                        ? 'opacity-50 bg-sky-100 border-sky-400'
                        : isSelected
                        ? 'bg-sky-600 border-sky-700 text-white ring-4 ring-sky-300 scale-[1.03]'
                        : 'bg-amber-50 hover:bg-white border-amber-400 hover:border-sky-500 text-slate-900 hover:-translate-y-0.5'
                    }`}
                  >
                    {TRAFFIC_SIGNS[signId].name}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Çözüldü → Sonraki */}
          {isCurrentSolved && (
            <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-3 sm:p-4 shadow-md flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-900 font-black text-lg sm:text-2xl">
                <CheckCircle2 className="w-7 h-7 sm:w-9 sm:h-9 text-emerald-600" />
                <span>Harika!</span>
              </div>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-5 sm:px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base sm:text-xl flex items-center gap-2 shadow-md transition transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>{questionIndex < totalQuestions - 1 ? 'Sonraki Soru' : 'Sonucu Gör'}</span>
                <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ─── ÖĞRENCİ AVATAR DOCK ─── */}
      {students.length > 0 && (
        <div className="relative z-20 shrink-0">
          <StudentAvatarDock
            students={students}
            selectedStudentIds={selectedStudentIds}
            onSelectStudentForPlayer={onSelectStudentForPlayer || ((_, id) => onSelectStudent?.(id))}
            onOpenRosterModal={() => onOpenRoster?.()}
            playMp3={playMp3}
            currentGrade={2}
            playerCount={1}
          />
        </div>
      )}

      {/* ─── SORU HARİTASI ─── */}
      {showQuestionMap && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-white border-2 border-slate-300 rounded-3xl max-w-2xl w-full p-5 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <h3 className="text-lg sm:text-xl font-black text-slate-900">{totalQuestions} Soru</h3>
              <button
                type="button"
                onClick={() => setShowQuestionMap(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-rose-600 text-slate-700 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2 py-4 overflow-y-auto">
              {questions.map((q, idx) => {
                const done = completedIds.includes(q.id);
                const active = idx === questionIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      playMp3?.('/op.mp3');
                      setQuestionIndex(idx);
                      setShowQuestionMap(false);
                    }}
                    className={`rounded-xl py-3 border-2 flex items-center justify-center transition cursor-pointer ${
                      active
                        ? 'bg-sky-600 border-sky-700 text-white shadow-md scale-105'
                        : done
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                    }`}
                  >
                    <span className="text-base font-black tabular-nums">{idx + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─── LEVHA REHBERİ ─── */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white border-2 border-slate-300 rounded-3xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 px-5 py-3.5 flex items-center justify-between gap-2 shrink-0">
              <h3 className="text-lg sm:text-xl font-black text-white">🚦 Trafik İşaret Levhaları Rehberi</h3>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-2 rounded-xl bg-white/20 hover:bg-rose-600 text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 bg-slate-50">
              {(['bilgi', 'uyari', 'yasak', 'mecburi'] as TrafficCategoryId[]).map(catId => {
                const cat = TRAFFIC_CATEGORIES[catId];
                const signs = TRAFFIC_SIGN_LIST.filter(s => s.category === catId);
                return (
                  <div key={catId} className={`rounded-2xl border-2 ${cat.borderColor} bg-white overflow-hidden`}>
                    <div className={`bg-gradient-to-r ${cat.headerBg} px-4 py-2 flex items-center justify-between`}>
                      <span className="font-black text-sm sm:text-base text-white">{cat.title}</span>
                      <span className="text-xs font-extrabold text-white/95 uppercase">{cat.shapeHint}</span>
                    </div>
                    <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {signs.map(sign => (
                        <div
                          key={sign.id}
                          className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center gap-3"
                        >
                          <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
                            <TrafficSignSvg signId={sign.id} className="w-full h-full" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-black text-sm text-slate-900 leading-tight">{sign.name}</div>
                            <p className="text-xs font-medium text-slate-600 mt-0.5 leading-snug">{sign.meaning}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─── SONUÇ ─── */}
      {showVictoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-amber-400 rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg">
              <Trophy className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-900">Tebrikler Trafik Kahramanı!</h3>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Puan</div>
                <div className="text-xl font-black text-amber-600 tabular-nums">{score}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Soru</div>
                <div className="text-xl font-black text-emerald-600 tabular-nums">
                  {completedIds.length}/{totalQuestions}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Başarı</div>
                <div className="text-xl font-black text-sky-600 tabular-nums">%{accuracy}</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleRestartAll}
                className="flex-1 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-sm shadow-md cursor-pointer transition"
              >
                Tekrar Oyna
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-black text-sm cursor-pointer transition"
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

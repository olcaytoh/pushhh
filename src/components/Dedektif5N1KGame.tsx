import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Search, RotateCcw, Volume2, VolumeX, Maximize2, Minimize2, 
  Sparkles, CheckCircle2, Trophy, ArrowRight, ArrowLeft, Home,
  ChevronLeft, ChevronRight, AlertCircle, ShieldCheck, HelpCircle, BookOpen
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { AutoFitOptionContent } from './AutoFitOptionContent';
import { ActivityQuestionFrame } from './ActivityQuestionFrame';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';

import { 
  Dedektif5N1KStory, 
  STORIES_5N1K, 
  getRandom5N1KQuestions,
  getMultiplayerUniqueQuestionSets,
  getFreshReplacementQuestion
} from '../data/dedektif5N1KData';

export type { Dedektif5N1KStory };
export { STORIES_5N1K, getRandom5N1KQuestions };

/** Soru kutusu içeriği: rozet + vaka başlığı + vaka metni + soru cümlesi (akıllı tahta için iri ve net oranlı) */
const N1KQuestionContent: React.FC<{ q: Dedektif5N1KStory }> = ({ q }) => (
  <div className="flex flex-col items-center justify-center w-full gap-[0.2em] font-reading">
    {/* Üst etiket: tek ince satır (yer kaplamasın, metin maksimum büyüsün) */}
    <div className="flex items-center justify-center flex-wrap gap-[0.32em] text-[0.36em] leading-none uppercase tracking-wider">
      <span className="px-[0.7em] py-[0.22em] rounded-full bg-amber-400 text-slate-950 font-black [text-shadow:none] border border-amber-500/50">
        {q.qTypeLabel} • SORU
      </span>
      <span className="text-sky-800 font-extrabold [text-shadow:none]">
        {q.emoji || '🔍'} {q.title}
      </span>
    </div>
    {/* Vaka metni: arka sıradan rahatça okunacak iri ve yüksek kontrastlı metin */}
    <p className="w-full text-[0.9em] font-bold leading-[1.28] text-slate-900 px-[0.22em] text-left [text-shadow:none]">
      {q.story}
    </p>
    {/* Soru cümlesi: belirgin ve göz yormayan akademik vurgu */}
    <p className="w-full text-[1.0em] font-black leading-[1.2] text-center text-sky-900 bg-sky-100/80 border border-sky-200/90 rounded-[0.35em] px-[0.38em] py-[0.18em] [text-shadow:none]">
      {q.question}
    </p>
  </div>
);


interface Dedektif5N1KGameProps {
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
  colorName: 'blue' | 'rose' | 'emerald';
  score: number;
  questionIndex: number;
  selectedOption: string | null;
  isCorrect: boolean | null;
  showFeedback: boolean;
}

export const Dedektif5N1KGame: React.FC<Dedektif5N1KGameProps> = ({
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

  // Oturum boyunca daha önce çözülen vaka ID'lerini takip ederek tekrarsız sürekli değişim sağlar
  const usedIdsRef = React.useRef<Set<string>>(new Set());

  // Her oyuncuya özel bağımsız soru listesi (2 ve 3 kişilik modda oyuncular farklı sorular görür)
  const [playerQuestionSets, setPlayerQuestionSets] = useState<Dedektif5N1KStory[][]>(() => {
    const initialSets = getMultiplayerUniqueQuestionSets(3, 8);
    initialSets.forEach(set => set.forEach(q => usedIdsRef.current.add(q.id)));
    return initialSets;
  });

  const getPlayerCurrentQuestion = useCallback((pIdx: number, qIdx: number): Dedektif5N1KStory => {
    const pSet = playerQuestionSets[pIdx];
    if (pSet && pSet.length > 0) {
      return pSet[qIdx % pSet.length] || STORIES_5N1K[0];
    }
    return STORIES_5N1K[0];
  }, [playerQuestionSets]);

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
    const names = ['1. Dedektif', '2. Dedektif', '3. Dedektif'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? '5N 1K Dedektifi' : names[i],
        colorName: colors[i],
        score: 0,
        questionIndex: 0,
        selectedOption: null,
        isCorrect: null,
        showFeedback: false
      });
    }
    return list;
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() => createInitialPlayers(playerMode));
  const [singleTimeLeft, setSingleTimeLeft] = useState<number>(100);

  useEffect(() => {
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
    setSingleTimeLeft(100);
  }, [playerMode, createInitialPlayers]);

  // 100-Saniye Geri Sayım Sayacı (1, 2 VE 3 KİŞİLİK TÜM MODLARDA AKTİFTİR)
  useEffect(() => {
    if (gameOver) return;

    if (singleTimeLeft <= 0) {
      triggerSound('/hata.mp3');
      setGameOver(true);
      let bestIdx = 0;
      let maxScore = -1;
      players.forEach((p, idx) => {
        if (p.score > maxScore) {
          maxScore = p.score;
          bestIdx = idx;
        }
      });
      setRoundWinner(bestIdx);
      triggerSound('/para.mp3');
      return;
    }

    if (singleTimeLeft <= 3 && singleTimeLeft >= 1 && playMp3) {
      playMp3('/tek.mp3');
    }

    const timer = setInterval(() => {
      setSingleTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [gameOver, players, singleTimeLeft, playMp3, triggerSound]);

  const handleSwitchMode = (mode: PlayerMode) => {
    setPlayerMode(mode);
    if (onSwitchPlayerCountMode) {
      onSwitchPlayerCountMode(mode);
    }
    triggerSound('/op.mp3');
  };

  // Tekil bir oyuncunun aktif vakasını anında farklı bir 5N1K metniyle değiştirir
  const handleReplaceCurrentStory = useCallback((playerIndex: number) => {
    const activeIds = playerQuestionSets.flatMap(list => list.map(q => q.id));
    const newQuestion = getFreshReplacementQuestion([...activeIds, ...Array.from(usedIdsRef.current)]);
    usedIdsRef.current.add(newQuestion.id);

    setPlayerQuestionSets(prev => {
      const updated = prev.map((arr, pI) => {
        if (pI !== playerIndex) return arr;
        const copy = [...arr];
        const qIdx = (players[playerIndex]?.questionIndex || 0) % copy.length;
        copy[qIdx] = newQuestion;
        return copy;
      });
      return updated;
    });
    triggerSound('/op.mp3');
  }, [playerQuestionSets, players, triggerSound]);

  // Tüm oyuncuların vakalarını aynı anda taze vakalarla yeniler
  const handleReplaceAllStories = useCallback(() => {
    let excludeList = Array.from(usedIdsRef.current);
    if (excludeList.length > STORIES_5N1K.length - 24) {
      usedIdsRef.current.clear();
      excludeList = [];
    }
    const newSets = getMultiplayerUniqueQuestionSets(3, 8, excludeList);
    newSets.forEach(set => set.forEach(q => usedIdsRef.current.add(q.id)));
    setPlayerQuestionSets(newSets);
    triggerSound('/op.mp3');
  }, [triggerSound]);

  const handleOptionClick = (playerIndex: number, option: string) => {
    const p = players[playerIndex];
    if (p.showFeedback || gameOver) return;

    const currentQ = getPlayerCurrentQuestion(playerIndex, p.questionIndex);
    const isCorrect = option === currentQ.correctAnswer;

    if (isCorrect) {
      triggerSound('/coin.mp3');
      if (onQuestionAnswered) onQuestionAnswered(true, playerIndex);
    } else {
      triggerSound('/hata.mp3');
      if (onQuestionAnswered) onQuestionAnswered(false, playerIndex);
    }

    setPlayers(prev => {
      const next = [...prev];
      const target = { ...next[playerIndex] };
      target.selectedOption = option;
      target.isCorrect = isCorrect;
      target.showFeedback = true;
      if (isCorrect) {
        target.score += 10;
      }
      next[playerIndex] = target;
      return next;
    });

    // Auto advance after 1.2 seconds
    setTimeout(() => {
      setPlayers(prev => {
        const next = [...prev];
        const target = { ...next[playerIndex] };
        const nextIdx = target.questionIndex + 1;

        if (nextIdx >= 5) {
          // Player completed match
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
          target.questionIndex = nextIdx;
          target.selectedOption = null;
          target.isCorrect = null;
          target.showFeedback = false;
        }
        next[playerIndex] = target;
        return next;
      });
    }, 1200);
  };

  const handleResetGame = () => {
    let excludeList = Array.from(usedIdsRef.current);
    if (excludeList.length > STORIES_5N1K.length - 24) {
      usedIdsRef.current.clear();
      excludeList = [];
    }
    const newSets = getMultiplayerUniqueQuestionSets(3, 8, excludeList);
    newSets.forEach(set => set.forEach(q => usedIdsRef.current.add(q.id)));

    setPlayerQuestionSets(newSets);
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
    setSingleTimeLeft(100);
    triggerSound('/op.mp3');
  };

  const currentLeaderIdx = useMemo(() => {
    let best = 0;
    for (let i = 1; i < players.length; i++) {
      if (players[i].score > players[best].score) best = i;
    }
    return best;
  }, [players]);

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-sky-100 text-slate-900"
    >
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ ETKİNLİK ARKA PLANI (DOĞA GÖRSELİMİZ) */}
      <ActivityBackground theme="doga" />

      {/* Main Game Arena */}
      <main className={`relative z-10 flex-1 w-full ${
        playerMode === 3 
          ? 'max-w-none px-2 sm:px-3' 
          : playerMode === 2 
          ? 'max-w-[1700px] px-2.5 sm:px-4' 
          : 'max-w-6xl px-2 sm:px-4'
      } mx-auto p-1 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0`}>
        {playerMode === 1 && players[0] ? (() => {
          const sPlayer = players[0];
          const currentQ = getPlayerCurrentQuestion(0, sPlayer.questionIndex);
          const sStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;
          const cleanTheme = getCleanArithmeticTheme(0);

          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              <div className="flex-1 w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl flex flex-col justify-center min-h-0 z-10 shrink">
                <div className={`flex-1 flex flex-col rounded-2xl sm:rounded-3xl border-[2.5px] ${cleanTheme.panelBorder} ${cleanTheme.panelBg} shadow-[0_10px_28px_rgba(15,23,42,0.16)] w-full justify-between overflow-hidden min-h-0 relative h-full`}>

                  {/* BEYAZ ÜST ŞERİT (Zihinden Toplama standardı) */}
                  <div className={`flex items-center justify-between gap-2 px-3 sm:px-5 py-2 bg-white border-b-2 ${cleanTheme.headerBorder} shrink-0 w-full`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {sStudent ? (
                        <span className="text-lg sm:text-xl leading-none shrink-0" title={`Aktif Öğrenci: ${sStudent.name}`}>
                          {sStudent.avatar}
                        </span>
                      ) : (
                        <span className="text-base sm:text-lg leading-none shrink-0">🔍</span>
                      )}
                      <span className={`font-black text-sm sm:text-base ${cleanTheme.headerText} truncate`}>
                        {sStudent ? sStudent.name : '1. Öğrenci'} · {sPlayer.questionIndex + 1}/5
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReplaceCurrentStory(0)}
                        title="Farklı bir 5N1K metnine geç"
                        className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] border border-[#93C5FD] font-black text-xs flex items-center gap-1 cursor-pointer transition"
                      >
                        <RotateCcw size={13} />
                        <span className="hidden sm:inline">Vakayı Değiştir</span>
                        <span className="sm:hidden">Değiştir</span>
                      </button>

                      <div className={`px-2.5 py-1 rounded-full flex items-center gap-1 font-mono font-black text-xs sm:text-sm shrink-0 transition-all ${
                        singleTimeLeft <= 5 
                          ? 'bg-rose-600 text-white ring-2 ring-rose-300 animate-pulse' 
                          : 'bg-[#1E293B] text-white'
                      }`}>
                        <span className="text-xs">⏱️</span>
                        <span>{singleTimeLeft}s</span>
                      </div>

                      <div className={`bg-white border-2 ${cleanTheme.scoreBorder} rounded-lg px-2.5 py-0.5 flex flex-col items-center justify-center min-w-[46px] shadow-xs`}>
                        <span className="text-[8px] font-black uppercase tracking-wider text-slate-500 leading-none">PUAN</span>
                        <span className={`text-sm sm:text-base font-black leading-tight ${cleanTheme.scoreText} tabular-nums`}>
                          {sPlayer.score}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* CENTER: SORU ÇERÇEVESİ */}
                  <div className="flex-1 flex items-stretch justify-center p-2.5 sm:p-4 min-h-0 w-full overflow-hidden">
                    <ActivityQuestionFrame fillWide theme="light" mode={1} contentKey={sPlayer.questionIndex}>
                      <N1KQuestionContent q={currentQ} />
                    </ActivityQuestionFrame>
                  </div>

                  {/* BOTTOM: ŞIKLAR (Beyaz zemin + canlı royal-blue butonlar) */}
                  <div className={`grid grid-cols-2 gap-2 sm:gap-2.5 w-full shrink-0 bg-white border-t ${cleanTheme.divider} p-2.5 sm:p-3.5`}>
                    {currentQ.options.map((opt, oIdx) => {
                      const isChosen = sPlayer.selectedOption === opt;
                      const isRight = opt === currentQ.correctAnswer;
                      let btnStyle = cleanTheme.btnDefault;
                      let badgeStyle = 'bg-white/20 border border-white/40 text-white';

                      if (sPlayer.showFeedback) {
                        if (isRight) {
                          btnStyle = 'bg-emerald-500 border-emerald-600 text-white shadow-[0_3px_0_rgba(5,150,105,0.55)] ring-2 ring-emerald-300 scale-[1.01]';
                          badgeStyle = 'bg-emerald-800/60 border border-emerald-200 text-white';
                        } else if (isChosen && !isRight) {
                          btnStyle = 'bg-rose-500 border-rose-600 text-white shadow-[0_3px_0_rgba(225,29,72,0.55)] ring-2 ring-rose-300';
                          badgeStyle = 'bg-rose-800/60 border border-rose-200 text-white';
                        } else {
                          btnStyle = 'opacity-45 border-slate-200 bg-slate-200 text-slate-500 shadow-none';
                          badgeStyle = 'bg-slate-300 border border-slate-400 text-slate-600';
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          disabled={sPlayer.showFeedback}
                          onClick={() => handleOptionClick(0, opt)}
                          className={`fast-quiz-btn relative flex items-center justify-between px-3 sm:px-4 py-1.5 sm:py-2 min-h-[48px] sm:min-h-[54px] md:min-h-[60px] rounded-xl sm:rounded-2xl border-2 transition-all cursor-pointer active:scale-[0.98] ${btnStyle}`}
                        >
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 h-full">
                            <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-black text-xs sm:text-sm shrink-0 ${badgeStyle}`}>
                              {['A', 'B', 'C', 'D'][oIdx]}
                            </span>
                            <div className="flex-1 min-w-0 h-full font-reading">
                              <AutoFitOptionContent
                                opt={opt}
                                displayOpt={opt}
                                mode={1}
                                isLarge={false}
                                tone={sPlayer.showFeedback && !isRight && !isChosen ? 'light' : 'dark'}
                              />
                            </div>
                          </div>
                          {sPlayer.showFeedback && isRight && (
                            <CheckCircle2 size={20} className="text-white shrink-0 ml-1.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                </div>
              </div>
            </div>
          );
        })() : playerMode === 2 ? (() => {
          return (
            <div className="flex-1 flex flex-col justify-between w-full h-full min-h-0 overflow-hidden">
              {/* ÜST ORTAK GERİ SAYIM SAYACI */}
              <div className="w-full flex items-center justify-between bg-white border-2 border-[#3B82F6] rounded-xl px-3 py-1.5 mb-1.5 shrink-0 shadow-sm">
                <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-[#1D4ED8] uppercase tracking-wider">
                  <span>🔍 2 KİŞİLİK 5N 1K DEDEKTİF KAPIŞMASI</span>
                  <button
                    type="button"
                    onClick={handleReplaceAllStories}
                    title="Her iki oyuncu için yeni vakalar getir"
                    className="ml-1 px-2.5 py-1 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] font-black text-xs flex items-center gap-1 cursor-pointer active:scale-95 transition"
                  >
                    <RotateCcw size={12} />
                    <span>Tüm Vakaları Değiştir</span>
                  </button>
                </div>
                <div className={`rounded-full px-3 py-1 flex items-center gap-1.5 font-mono font-black text-xs sm:text-sm shrink-0 transition-all ${
                  singleTimeLeft <= 5 
                    ? 'bg-rose-600 text-white ring-2 ring-rose-300 animate-pulse' 
                    : 'bg-[#1E293B] text-white'
                }`}>
                  <span>⏱️</span>
                  <span>{singleTimeLeft}s</span>
                </div>
              </div>

              {/* 2 OYUNCU YAN YANA */}
              <div className="w-full flex-1 grid grid-cols-2 gap-2.5 sm:gap-3 min-h-0 items-stretch">
                {players.map((player, pIdx) => {
                  const currentQ = getPlayerCurrentQuestion(pIdx, player.questionIndex);
                  const pStudent = effectiveSelectedStudentIds[pIdx]
                    ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
                    : null;
                  const displayName = pStudent ? pStudent.name : player.name;
                  const cleanTheme = getCleanArithmeticTheme(pIdx);

                  return (
                    <div
                      key={player.id}
                      className={`rounded-2xl sm:rounded-3xl border-[2.5px] ${cleanTheme.panelBorder} ${cleanTheme.panelBg} flex flex-col justify-between shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden`}
                    >
                      {/* 1. BÖLÜM: Beyaz Header */}
                      <div className={`flex items-center justify-between bg-white border-b-2 ${cleanTheme.headerBorder} px-3 py-1.5 shrink-0 gap-1.5`}>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`font-black text-sm sm:text-base ${cleanTheme.headerText} truncate`}>
                            {displayName} · {player.questionIndex + 1}/5
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={player.showFeedback}
                            onClick={() => handleReplaceCurrentStory(pIdx)}
                            title="Bu oyuncu için farklı vaka getir"
                            className="px-2 py-1 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] font-black text-[11px] transition flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-40"
                          >
                            <RotateCcw size={11} />
                            <span>Değiştir</span>
                          </button>
                          <div className={`bg-white border-2 ${cleanTheme.scoreBorder} rounded-lg px-2 py-0.5 flex flex-col items-center justify-center min-w-[42px] shadow-xs`}>
                            <span className="text-[8px] font-black uppercase tracking-wider text-slate-500 leading-none">PUAN</span>
                            <span className={`text-xs sm:text-sm font-black leading-tight ${cleanTheme.scoreText} tabular-nums`}>
                              {player.score}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 2. BÖLÜM: Soru Alanı */}
                      <div className="flex-1 min-h-0 flex overflow-hidden p-2 sm:p-3">
                        <ActivityQuestionFrame fillWide theme="light" mode={2} contentKey={player.questionIndex}>
                          <N1KQuestionContent q={currentQ} />
                        </ActivityQuestionFrame>
                      </div>

                      {/* 3. BÖLÜM: Şıklar (Beyaz zemin + canlı butonlar) */}
                      <div className={`grid grid-cols-2 gap-1.5 sm:gap-2 w-full shrink-0 bg-white border-t ${cleanTheme.divider} p-2 sm:p-2.5`}>
                        {currentQ.options.map((opt, oIdx) => {
                          const isChosen = player.selectedOption === opt;
                          const isRight = opt === currentQ.correctAnswer;
                          let btnStyle = cleanTheme.btnDefault;
                          let badgeStyle = 'bg-white/20 border border-white/40 text-white';

                          if (player.showFeedback) {
                            if (isRight) {
                              btnStyle = 'bg-emerald-500 border-emerald-600 text-white shadow-[0_3px_0_rgba(5,150,105,0.55)] ring-2 ring-emerald-300 scale-[1.01]';
                              badgeStyle = 'bg-emerald-800/60 border border-emerald-200 text-white';
                            } else if (isChosen && !isRight) {
                              btnStyle = 'bg-rose-500 border-rose-600 text-white shadow-[0_3px_0_rgba(225,29,72,0.55)] ring-2 ring-rose-300';
                              badgeStyle = 'bg-rose-800/60 border border-rose-200 text-white';
                            } else {
                              btnStyle = 'opacity-45 border-slate-200 bg-slate-200 text-slate-500 shadow-none';
                              badgeStyle = 'bg-slate-300 border border-slate-400 text-slate-600';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              disabled={player.showFeedback}
                              onClick={() => handleOptionClick(pIdx, opt)}
                              className={`fast-quiz-btn relative flex items-center justify-between px-2.5 py-1.5 min-h-[44px] sm:min-h-[50px] md:min-h-[54px] rounded-xl border-2 transition-all cursor-pointer active:scale-[0.98] ${btnStyle}`}
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-1 h-full">
                                <span className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center font-black text-xs sm:text-sm shrink-0 ${badgeStyle}`}>
                                  {['A', 'B', 'C', 'D'][oIdx]}
                                </span>
                                <div className="flex-1 min-w-0 h-full font-reading">
                                  <AutoFitOptionContent
                                    opt={opt}
                                    displayOpt={opt}
                                    mode={2}
                                    isLarge={false}
                                    tone={player.showFeedback && !isRight && !isChosen ? 'light' : 'dark'}
                                  />
                                </div>
                              </div>
                              {player.showFeedback && isRight && <CheckCircle2 size={18} className="text-white shrink-0 ml-1" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Didaktik Açıklama */}
                      {player.showFeedback && (
                        <div className="px-2 py-1 bg-amber-50 border-t border-amber-200 text-xs font-bold text-amber-950 text-center animate-fade-in shrink-0">
                          <span className="line-clamp-1">{currentQ.explanation}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })() : (() => {
          return (
            <div className="flex-1 flex flex-col justify-between w-full h-full min-h-0 overflow-hidden">
              {/* ÜST ORTAK GERİ SAYIM SAYACI */}
              <div className="w-full flex items-center justify-between bg-white border-2 border-[#3B82F6] rounded-xl px-2.5 py-1 mb-1.5 shrink-0 shadow-sm">
                <div className="flex items-center gap-1.5 font-black text-xs text-[#1D4ED8] uppercase tracking-wider">
                  <span>🔍 3 KİŞİLİK 5N 1K DEDEKTİF KAPIŞMASI</span>
                  <button
                    type="button"
                    onClick={handleReplaceAllStories}
                    title="Tüm oyuncular için yeni vakalar getir"
                    className="ml-1 px-2 py-0.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] font-black text-[11px] flex items-center gap-1 cursor-pointer active:scale-95 transition"
                  >
                    <RotateCcw size={10} />
                    <span>Tümünü Değiştir</span>
                  </button>
                </div>
                <div className={`rounded-full px-2.5 py-0.5 flex items-center gap-1 font-mono font-black text-xs shrink-0 transition-all ${
                  singleTimeLeft <= 5 
                    ? 'bg-rose-600 text-white ring-2 ring-rose-300 animate-pulse' 
                    : 'bg-[#1E293B] text-white'
                }`}>
                  <span>⏱️</span>
                  <span>{singleTimeLeft}s</span>
                </div>
              </div>

              {/* 3 OYUNCU YAN YANA */}
              <div className="w-full flex-1 grid grid-cols-3 gap-1.5 sm:gap-2.5 min-h-0 items-stretch">
                {players.map((player, pIdx) => {
                  const currentQ = getPlayerCurrentQuestion(pIdx, player.questionIndex);
                  const pStudent = effectiveSelectedStudentIds[pIdx]
                    ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
                    : null;
                  const displayName = pStudent ? pStudent.name : player.name;
                  const cleanTheme = getCleanArithmeticTheme(pIdx);

                  return (
                    <div
                      key={player.id}
                      className={`rounded-2xl border-[2.5px] ${cleanTheme.panelBorder} ${cleanTheme.panelBg} flex flex-col justify-between shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden`}
                    >
                      {/* 1. BÖLÜM: Beyaz Header */}
                      <div className={`flex items-center justify-between bg-white border-b-2 ${cleanTheme.headerBorder} px-2 py-1 shrink-0 gap-1`}>
                        <span className={`font-black text-xs sm:text-sm ${cleanTheme.headerText} truncate`}>
                          {displayName} · {player.questionIndex + 1}/5
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={player.showFeedback}
                            onClick={() => handleReplaceCurrentStory(pIdx)}
                            title="Bu oyuncu için farklı vaka getir"
                            className="px-1.5 py-0.5 rounded-md bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#93C5FD] font-black text-[10px] transition flex items-center gap-0.5 cursor-pointer active:scale-95 disabled:opacity-40"
                          >
                            <RotateCcw size={10} />
                            <span className="hidden lg:inline">Değiştir</span>
                          </button>
                          <div className={`bg-white border-2 ${cleanTheme.scoreBorder} rounded-md px-1.5 py-0.5 flex flex-col items-center justify-center min-w-[34px]`}>
                            <span className="text-[7px] font-black uppercase text-slate-500 leading-none">PUAN</span>
                            <span className={`text-xs font-black leading-tight ${cleanTheme.scoreText} tabular-nums`}>
                              {player.score}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 2. BÖLÜM: Soru Alanı */}
                      <div className="flex-1 min-h-0 flex overflow-hidden p-1.5 sm:p-2">
                        <ActivityQuestionFrame fillWide theme="light" mode={3} contentKey={player.questionIndex}>
                          <N1KQuestionContent q={currentQ} />
                        </ActivityQuestionFrame>
                      </div>

                      {/* 3. BÖLÜM: Şıklar */}
                      <div className={`grid grid-cols-2 gap-1.5 w-full shrink-0 bg-white border-t ${cleanTheme.divider} p-1.5 sm:p-2`}>
                        {currentQ.options.map((opt, oIdx) => {
                          const isChosen = player.selectedOption === opt;
                          const isRight = opt === currentQ.correctAnswer;
                          let btnStyle = cleanTheme.btnDefault;
                          let badgeStyle = 'bg-white/20 border border-white/40 text-white';

                          if (player.showFeedback) {
                            if (isRight) {
                              btnStyle = 'bg-emerald-500 border-emerald-600 text-white ring-2 ring-emerald-300';
                              badgeStyle = 'bg-emerald-800/60 border border-emerald-200 text-white';
                            } else if (isChosen && !isRight) {
                              btnStyle = 'bg-rose-500 border-rose-600 text-white ring-2 ring-rose-300';
                              badgeStyle = 'bg-rose-800/60 border border-rose-200 text-white';
                            } else {
                              btnStyle = 'opacity-45 border-slate-200 bg-slate-200 text-slate-500 shadow-none';
                              badgeStyle = 'bg-slate-300 border border-slate-400 text-slate-600';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              disabled={player.showFeedback}
                              onClick={() => handleOptionClick(pIdx, opt)}
                              className={`relative flex items-center justify-between px-2 py-1 min-h-[42px] sm:min-h-[48px] md:min-h-[52px] rounded-xl border-2 transition-all cursor-pointer active:scale-[0.98] ${btnStyle}`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 flex-1 h-full">
                                <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center font-black text-[11px] sm:text-xs shrink-0 ${badgeStyle}`}>
                                  {['A', 'B', 'C', 'D'][oIdx]}
                                </span>
                                <div className="flex-1 min-w-0 h-full font-reading">
                                  <AutoFitOptionContent
                                    opt={opt}
                                    displayOpt={opt}
                                    mode={3}
                                    isLarge={false}
                                    tone={player.showFeedback && !isRight && !isChosen ? 'light' : 'dark'}
                                  />
                                </div>
                              </div>
                              {player.showFeedback && isRight && <span className="text-white shrink-0 font-black text-xs ml-0.5">✓</span>}
                            </button>
                          );
                        })}
                      </div>

                      {/* Didaktik Açıklama */}
                      {player.showFeedback && (
                        <div className="px-1.5 py-0.5 bg-amber-50 border-t border-amber-200 text-[10px] font-bold text-amber-950 text-center animate-fade-in shrink-0">
                          <span className="line-clamp-1">{currentQ.explanation}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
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

      {/* Victory Celebration Modal */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/55 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#f8fbff] border-2 border-sky-300 rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center text-3xl shadow-md border border-amber-500/40">
              🔍
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-sky-950 uppercase">
              Tebrikler Baş Dedektif!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              5N 1K ipuçlarını ustalıkla çözdün ve vakaları başarıyla tamamladın!
            </p>

            {/* Scores summary */}
            <div className="w-full flex items-center justify-center gap-2 py-2">
              {players.map((p, idx) => {
                const st = effectiveSelectedStudentIds[idx]
                  ? students?.find(s => s.id === effectiveSelectedStudentIds[idx])
                  : null;
                return (
                  <div key={p.id} className="flex-1 bg-sky-50 border border-sky-200 rounded-xl p-2.5">
                    <span className="text-xs block font-bold text-slate-700 truncate">
                      {st ? st.name : p.name}
                    </span>
                    <span className="text-lg font-black text-sky-700">{p.score} P</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <button
                onClick={handleResetGame}
                className="flex-1 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-500/50 font-black text-xs sm:text-sm shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={15} /> Tekrar Oyna
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs sm:text-sm transition cursor-pointer"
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
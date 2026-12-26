import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, RotateCcw, Volume2, Home, ChevronLeft, ChevronRight,
  Scale, ShoppingBag, ShieldCheck, HeartHandshake
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityQuestionFrame, QuestionBadge, QuestionVisual, QuestionSentence } from './ActivityQuestionFrame';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';

export interface NeedWantItem {
  id: string;
  name: string;
  emoji: string;
  isNeed: boolean; // true: Zorunlu İhtiyaç, false: İstek
  explanation: string;
}

export const NEED_WANT_ITEMS: NeedWantItem[] = [
  { id: 'nw-1', name: 'Ekmek ve Temel Gıda', emoji: '🥖', isNeed: true, explanation: 'Beslenme ve yaşamak için temel gıdalar zorunlu bir ihtiyaçtır.' },
  { id: 'nw-2', name: 'Akülü Oyuncak Araba', emoji: '🏎️', isNeed: false, explanation: 'Oyuncaklar eğlencelidir ama yaşamamız için zorunlu bir ihtiyaç değildir, istektir.' },
  { id: 'nw-3', name: 'Temiz İçme Suyu', emoji: '💧', isNeed: true, explanation: 'Su, tüm canlıların hayatta kalması için en temel vazgeçilmez ihtiyaçtır.' },
  { id: 'nw-4', name: 'Kışlık Sıcak Mont', emoji: '🧥', isNeed: true, explanation: 'Soğuk kış günlerinde hastalanmamak için giyinmek zorunlu bir ihtiyaçtır.' },
  { id: 'nw-5', name: 'Video Oyun Konsolu', emoji: '🎮', isNeed: false, explanation: 'Oyun konsolu keyifli bir istektir, olmadan da sağlıklı yaşayabiliriz.' },
  { id: 'nw-6', name: 'Diş Fırçası ve Macun', emoji: '🪥', isNeed: true, explanation: 'Ağız ve diş sağlığımızı korumak temel bir temizlik ihtiyacıdır.' },
  { id: 'nw-7', name: 'Paten ve Kaykay', emoji: '🛹', isNeed: false, explanation: 'Spor ve eğlence aracıdır, bütçemiz uygun olduğunda alınabilecek bir istektir.' },
  { id: 'nw-8', name: 'Okul Defteri ve Kalem', emoji: '✏️', isNeed: true, explanation: 'Eğitim almak ve ders çalışmak için gerekli okul araçları ihtiyaçtır.' },
  { id: 'nw-9', name: 'Pamuk Şeker', emoji: '🍥', isNeed: false, explanation: 'Tatlı bir atıştırmalık olan pamuk şeker isteğe girer.' },
  { id: 'nw-10', name: 'Hasta Olunca Alınan İlaç', emoji: '💊', isNeed: true, explanation: 'İyileşmek ve hayatta kalmak için sağlık ve ilaçlar zorunlu ihtiyaçtır.' }
];

export const getRandomNeedWants = (count: number = 8): NeedWantItem[] => {
  const shuffled = [...NEED_WANT_ITEMS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

interface IstekIhtiyacGameProps {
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
  colorName: 'rose' | 'blue' | 'emerald';
  score: number;
  itemIndex: number;
  chosenNeed: boolean | null;
  isCorrect: boolean | null;
  showFeedback: boolean;
}

/** Soru kutusu içeriği: rozet + eşya görseli + eşya adı (tüm modlarda aynı, kutuya göre ölçeklenir) */
const IstekQuestionContent: React.FC<{ emoji: string; name: string }> = ({ emoji, name }) => (
  <>
    <QuestionBadge>❓ İSTEK mi, İHTİYAÇ mı?</QuestionBadge>
    <QuestionVisual>
      <span className="text-[1.5em] leading-none filter drop-shadow-md">{emoji}</span>
    </QuestionVisual>
    <QuestionSentence className="text-[0.62em] text-[#14213D]">{name}</QuestionSentence>
  </>
);

export const IstekIhtiyacGame: React.FC<IstekIhtiyacGameProps> = ({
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

  const [items, setItems] = useState<NeedWantItem[]>(() => getRandomNeedWants(8));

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
    const names = ['1. Tutumlu', '2. Tutumlu', '3. Tutumlu'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? 'Bilinçli Tüketici' : names[i],
        colorName: colors[i],
        score: 0,
        itemIndex: 0,
        chosenNeed: null,
        isCorrect: null,
        showFeedback: false
      });
    }
    return list;
  }, []);

  const [players, setPlayers] = useState<PlayerState[]>(() => createInitialPlayers(playerMode));

  useEffect(() => {
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
  }, [playerMode, createInitialPlayers]);

  const handleSwitchMode = (mode: PlayerMode) => {
    setPlayerMode(mode);
    if (onSwitchPlayerCountMode) {
      onSwitchPlayerCountMode(mode);
    }
    triggerSound('/op.mp3');
  };

  const handleChoice = (playerIndex: number, isNeedChoice: boolean) => {
    const p = players[playerIndex];
    if (p.showFeedback || gameOver) return;

    const currentItem = items[p.itemIndex % items.length];
    const isCorrect = isNeedChoice === currentItem.isNeed;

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
      target.chosenNeed = isNeedChoice;
      target.isCorrect = isCorrect;
      target.showFeedback = true;
      if (isCorrect) {
        target.score += 10;
      }
      next[playerIndex] = target;
      return next;
    });

    setTimeout(() => {
      setPlayers(prev => {
        const next = [...prev];
        const target = { ...next[playerIndex] };
        const nextIdx = target.itemIndex + 1;

        if (nextIdx >= 5) {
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
          target.itemIndex = nextIdx;
          target.chosenNeed = null;
          target.isCorrect = null;
          target.showFeedback = false;
        }
        next[playerIndex] = target;
        return next;
      });
    }, 1300);
  };

  const handleResetGame = () => {
    setItems(getRandomNeedWants(8));
    setPlayers(createInitialPlayers(playerMode));
    setGameOver(false);
    setRoundWinner(null);
    triggerSound('/op.mp3');
  };

  return (
    <div 
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-sky-100 text-[#14213D]"
    >
      <ActivityBackground theme="doga" />

      {/* Main Game Area */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-1.5 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0">
        {playerMode === 1 && players[0] ? (() => {
          const sPlayer = players[0];
          const currentItem = items[sPlayer.itemIndex % items.length];
          const sStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;
          const theme = getCleanArithmeticTheme(0);

          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              <div className="flex-1 w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl flex flex-col justify-center min-h-0 z-10 shrink">
                <div className={`flex-1 flex flex-col ${theme.cardBg} border-[2.5px] ${theme.cardBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl w-full justify-between overflow-hidden min-h-0 relative h-full`}>

                  {/* FLUSH WHITE HEADER */}
                  <div className={`bg-white border-b-2 ${theme.headerBorder} px-3 sm:px-4 py-2 flex items-center justify-between gap-2 shrink-0`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {sStudent ? (
                        <div
                          className={`w-8 h-8 rounded-full bg-gradient-to-br ${sStudent.avatarBg || 'from-amber-400 to-yellow-500'} border-2 border-[#3B82F6] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shrink-0`}
                          title={`Aktif Öğrenci: ${sStudent.name}`}
                        >
                          {sStudent.avatar}
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#EFF6FF] border-2 border-[#3B82F6] text-[#1D4ED8] font-black text-xs sm:text-sm flex items-center justify-center shrink-0">
                          1
                        </div>
                      )}
                      <div className="flex items-center min-w-0 gap-1.5">
                        <span className={`font-black text-sm sm:text-base ${theme.headerAccent} truncate`}>
                          {sStudent ? sStudent.name : '1. Öğrenci'}
                        </span>
                        <span className="text-slate-400 font-bold">•</span>
                        <span className="text-xs sm:text-sm font-extrabold text-[#14213D] truncate">
                          {sPlayer.itemIndex + 1}/5 • İstek mi, İhtiyaç mı?
                        </span>
                      </div>
                    </div>
                    <div className="bg-white border-2 border-[#1E293B] rounded-xl px-2.5 py-0.5 flex flex-col items-center justify-center leading-none min-w-[54px] shrink-0">
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">PUAN</span>
                      <span className={`text-sm font-black ${theme.headerAccent}`}>{sPlayer.score}</span>
                    </div>
                  </div>

                  {/* CENTER: SORU KUTUSU */}
                  <div className="flex-1 flex flex-col items-stretch justify-center p-2.5 sm:p-4 min-h-0 w-full overflow-hidden gap-1.5">
                    <div className="flex-1 min-h-0 flex">
                      <ActivityQuestionFrame mode={1} contentKey={currentItem.name}>
                        <IstekQuestionContent emoji={currentItem.emoji} name={currentItem.name} />
                      </ActivityQuestionFrame>
                    </div>
                    {sPlayer.showFeedback && (
                      <div className="relative z-10 p-2 rounded-xl bg-white border-2 border-[#3B82F6] text-xs sm:text-sm text-[#14213D] text-center animate-fade-in shrink-0 w-full shadow-sm">
                        <span className={`font-black mr-1.5 ${currentItem.isNeed ? 'text-[#059669]' : 'text-[#EA580C]'}`}>
                          {currentItem.isNeed ? 'İHTİYAÇ' : 'İSTEK'}:
                        </span>
                        <span className="font-bold">{currentItem.explanation}</span>
                      </div>
                    )}
                  </div>

                  {/* FLUSH WHITE BOTTOM DOCK */}
                  <div className={`bg-white border-t ${theme.footerBorder} p-2.5 sm:p-3.5 shrink-0`}>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 w-full">
                      {([
                        { isNeedVal: true, label: 'İhtiyaç', icon: '💧', desc: 'Yaşam için zorunlu' },
                        { isNeedVal: false, label: 'İstek', icon: '🎮', desc: 'Olmasa da yaşanabilir' }
                      ] as const).map(({ isNeedVal, label, icon, desc }) => {
                        const isChosen = sPlayer.chosenNeed === isNeedVal;
                        const isRight = isNeedVal === currentItem.isNeed;

                        let btnStyle = isNeedVal
                          ? 'bg-[#1A73F8] hover:bg-[#155FE0] border-[#155FE0] text-white'
                          : 'bg-[#FF6B00] hover:bg-[#E05E00] border-[#E05E00] text-white';

                        if (sPlayer.showFeedback) {
                          if (isRight) {
                            btnStyle = 'bg-[#00B84B] text-white border-emerald-300 ring-4 ring-emerald-300/60 scale-[1.02]';
                          } else if (isChosen && !isRight) {
                            btnStyle = 'bg-[#E11D48] text-white border-rose-300 ring-4 ring-rose-300/60';
                          } else {
                            btnStyle = 'opacity-35 border-slate-200 bg-slate-200 text-slate-500';
                          }
                        }

                        return (
                          <button
                            key={label}
                            disabled={sPlayer.showFeedback}
                            onClick={() => handleChoice(0, isNeedVal)}
                            className={`fast-quiz-btn relative flex items-center justify-center gap-3 p-3 sm:p-4 min-h-[60px] sm:min-h-[68px] md:min-h-[76px] rounded-2xl border-2 transition-all cursor-pointer active:scale-95 shadow-sm ${btnStyle}`}
                          >
                            <span className="text-3xl sm:text-4xl shrink-0">{icon}</span>
                            <div className="text-left">
                              <span className="text-base sm:text-lg md:text-xl font-black uppercase tracking-wider block">
                                {label}
                              </span>
                              <span className="text-xs sm:text-sm opacity-90 font-bold block">
                                {desc}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
        <div className={`w-full flex-1 grid gap-2 sm:gap-2.5 ${
          playerMode === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : playerMode === 2 ? 'grid-cols-2' : 'grid-cols-3'
        } min-h-0 items-stretch`}>
          {players.map((player, pIdx) => {
            const currentItem = items[player.itemIndex % items.length];
            const pStudent = effectiveSelectedStudentIds[pIdx]
              ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
              : null;
            const displayName = pStudent ? pStudent.name : player.name;
            const theme = getCleanArithmeticTheme(pIdx);

            return (
              <div
                key={player.id}
                className={`rounded-2xl sm:rounded-3xl border-[2.5px] ${theme.cardBg} ${theme.cardBorder} flex flex-col justify-between shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden`}
              >
                {/* FLUSH WHITE HEADER */}
                <div className={`bg-white border-b-2 ${theme.headerBorder} px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2 shrink-0`}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`font-black text-xs sm:text-sm ${theme.headerAccent} truncate`}>
                      {displayName}
                    </span>
                    <span className="text-[10px] sm:text-xs font-extrabold text-slate-500 shrink-0">
                      • {player.itemIndex + 1}/5
                    </span>
                  </div>
                  <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2 py-0.5 flex flex-col items-center leading-none min-w-[44px] shrink-0">
                    <span className="text-[8px] font-black text-slate-500 uppercase">PUAN</span>
                    <span className={`text-xs font-black ${theme.headerAccent}`}>{player.score}</span>
                  </div>
                </div>

                {/* SORU KUTUSU */}
                <div className="flex-1 min-h-0 flex p-2 overflow-hidden">
                  <ActivityQuestionFrame mode={playerMode as 2 | 3} contentKey={currentItem.name}>
                    <IstekQuestionContent emoji={currentItem.emoji} name={currentItem.name} />
                  </ActivityQuestionFrame>
                </div>

                {/* FLUSH WHITE BOTTOM DOCK */}
                <div className={`bg-white border-t ${theme.footerBorder} p-2 shrink-0`}>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      disabled={player.showFeedback}
                      onClick={() => handleChoice(pIdx, true)}
                      className={`py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm border-2 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 sm:gap-1 active:scale-95 shadow-sm ${
                        player.showFeedback
                          ? currentItem.isNeed
                            ? 'bg-[#00B84B] text-white border-emerald-300 ring-4 ring-emerald-300/60 scale-[1.02]'
                            : player.chosenNeed === true
                            ? 'bg-[#E11D48] text-white border-rose-300 ring-4 ring-rose-300/60'
                            : 'opacity-35 bg-slate-200 border-slate-200 text-slate-500'
                          : 'bg-[#1A73F8] hover:bg-[#155FE0] text-white border-[#155FE0]'
                      }`}
                    >
                      <span className="text-xl sm:text-2xl leading-none">🏠</span>
                      <span>ZORUNLU İHTİYAÇ</span>
                    </button>

                    <button
                      disabled={player.showFeedback}
                      onClick={() => handleChoice(pIdx, false)}
                      className={`py-2 sm:py-2.5 px-2 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm border-2 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 sm:gap-1 active:scale-95 shadow-sm ${
                        player.showFeedback
                          ? !currentItem.isNeed
                            ? 'bg-[#00B84B] text-white border-emerald-300 ring-4 ring-emerald-300/60 scale-[1.02]'
                            : player.chosenNeed === false
                            ? 'bg-[#E11D48] text-white border-rose-300 ring-4 ring-rose-300/60'
                            : 'opacity-35 bg-slate-200 border-slate-200 text-slate-500'
                          : 'bg-[#FF6B00] hover:bg-[#E05E00] text-white border-[#E05E00]'
                      }`}
                    >
                      <span className="text-xl sm:text-2xl leading-none">✨</span>
                      <span>KEYİFLİ İSTEK</span>
                    </button>
                  </div>

                  {player.showFeedback && (
                    <div className="mt-1.5 p-1.5 rounded-lg bg-[#F3F8FF] border border-[#BFDBFE] text-[10px] sm:text-xs text-[#14213D] text-center animate-fade-in">
                      <span className={`font-black block ${currentItem.isNeed ? 'text-[#1D4ED8]' : 'text-[#EA580C]'}`}>
                        {currentItem.isNeed ? '✓ Zorunlu Temel İhtiyaç!' : '✓ Bütçeye Bağlı İstek!'}
                      </span>
                      <span className="line-clamp-2 font-semibold">{currentItem.explanation}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}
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

      {/* Victory Modal */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/55 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-[0_20px_50px_rgba(15,23,42,0.28)] text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border-2 border-[#3B82F6] flex items-center justify-center text-3xl shadow-sm">
              ⚖️
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1D4ED8] uppercase">
              Tebrikler Tutumlu Kaşif!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              İstek ve ihtiyaçlarını harika ayırt ettin, ailene ve geleceğine katkı sağladın!
            </p>

            <div className="w-full flex items-center justify-center gap-2 py-2">
              {players.map((p, idx) => {
                const st = effectiveSelectedStudentIds[idx]
                  ? students?.find(s => s.id === effectiveSelectedStudentIds[idx])
                  : null;
                return (
                  <div key={p.id} className="flex-1 bg-[#F3F8FF] border border-[#BFDBFE] rounded-xl p-2">
                    <span className="text-[11px] block font-bold text-slate-600 truncate">
                      {st ? st.name : p.name}
                    </span>
                    <span className="text-base font-black text-[#1D4ED8]">{p.score} P</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <button
                onClick={handleResetGame}
                className="flex-1 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs sm:text-sm shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={15} /> Tekrar Oyna
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14213D] font-bold text-xs sm:text-sm transition cursor-pointer"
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

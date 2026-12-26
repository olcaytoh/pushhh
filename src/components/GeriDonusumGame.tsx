import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, RotateCcw, Volume2, Home, ChevronLeft, ChevronRight,
  Trash2, ShieldCheck, Leaf
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityQuestionFrame, QuestionBadge, QuestionVisual, QuestionSentence } from './ActivityQuestionFrame';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';

export type BinType = 'kagit' | 'plastik' | 'cam' | 'organik' | 'pil';

export interface WasteItem {
  id: string;
  name: string;
  emoji: string;
  bin: BinType;
  binName: string;
  explanation: string;
}

export const RECYCLING_BINS: { type: BinType; name: string; color: string; border: string; bg: string; icon: string }[] = [
  { type: 'kagit', name: 'Kağıt', color: 'text-white', border: 'border-[#155FE0]', bg: 'bg-[#1A73F8] hover:bg-[#155FE0]', icon: '📄' },
  { type: 'plastik', name: 'Plastik', color: 'text-white', border: 'border-[#D97706]', bg: 'bg-[#F59E0B] hover:bg-[#D97706]', icon: '🧴' },
  { type: 'cam', name: 'Cam', color: 'text-white', border: 'border-[#059669]', bg: 'bg-[#00B84B] hover:bg-[#009E3F]', icon: '🍾' },
  { type: 'organik', name: 'Organik', color: 'text-white', border: 'border-[#B45309]', bg: 'bg-[#D97706] hover:bg-[#B45309]', icon: '🍎' },
  { type: 'pil', name: 'Pil/Elektronik', color: 'text-white', border: 'border-[#BE123C]', bg: 'bg-[#E11D48] hover:bg-[#BE123C]', icon: '🔋' }
];

export const WASTE_ITEMS: WasteItem[] = [
  { id: 'w-1', name: 'Plastik Su Şişesi', emoji: '🧴', bin: 'plastik', binName: 'Plastik Kutusu', explanation: 'Pet şişeler plastik geri dönüşüm kutusuna atılır.' },
  { id: 'w-2', name: 'Muz Kabuğu', emoji: '🍌', bin: 'organik', binName: 'Organik Atık Kutusu', explanation: 'Meyve ve sebze artıkları kompost ve organik atıktır.' },
  { id: 'w-3', name: 'Eski Gazete', emoji: '📰', bin: 'kagit', binName: 'Kağıt Kutusu', explanation: 'Gazeteler ve dergiler kağıt geri dönüşümüne girer.' },
  { id: 'w-4', name: 'Kırık Cam Bardak', emoji: '🥛', bin: 'cam', binName: 'Cam Kutusu', explanation: 'Cam şişe ve kavanozlar cam kumbarasına atılır.' },
  { id: 'w-5', name: 'Bitmiş Kalem Pil', emoji: '🔋', bin: 'pil', binName: 'Atık Pil Kutusu', explanation: 'Piller toprağa ve suya zarar vermemesi için atık pil kutusuna konur.' },
  { id: 'w-6', name: 'Karton Ayakkabı Kutusu', emoji: '📦', bin: 'kagit', binName: 'Kağıt Kutusu', explanation: 'Karton ve mukavvalar kağıt geri dönüşüm kutusuna atılır.' },
  { id: 'w-7', name: 'Poşet ve Ambalaj', emoji: '🛍️', bin: 'plastik', binName: 'Plastik Kutusu', explanation: 'Naylon poşetler ve ambalajlar plastik kutusuna atılmalıdır.' },
  { id: 'w-8', name: 'Elma Çöpü / Koçanı', emoji: '🍏', bin: 'organik', binName: 'Organik Atık Kutusu', explanation: 'Meyve artıkları doğada çözünen organik atıktır.' },
  { id: 'w-9', name: 'Reçel Kavanozu', emoji: '🫙', bin: 'cam', binName: 'Cam Kutusu', explanation: 'Cam kavanozlar sonsuz kez geri dönüştürülebilir.' },
  { id: 'w-10', name: 'Şampuan Şişesi', emoji: '🧼', bin: 'plastik', binName: 'Plastik Kutusu', explanation: 'Şampuan ve deterjan kutuları plastik atıktır.' }
];

export const getRandomWasteItems = (count: number = 8): WasteItem[] => {
  const shuffled = [...WASTE_ITEMS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

interface GeriDonusumGameProps {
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
  chosenBin: BinType | null;
  isCorrect: boolean | null;
  showFeedback: boolean;
}

/** Soru kutusu içeriği: rozet + atık görseli + atık adı (tüm modlarda aynı, kutuya göre ölçeklenir) */
const GeriDonusumQuestionContent: React.FC<{ emoji: string; name: string }> = ({ emoji, name }) => (
  <>
    <QuestionBadge>♻️ Hangi kutuya atmalıyız?</QuestionBadge>
    <QuestionVisual>
      <span className="text-[1.5em] leading-none filter drop-shadow-md">{emoji}</span>
    </QuestionVisual>
    <QuestionSentence className="text-[0.62em] text-[#14213D]">{name}</QuestionSentence>
  </>
);

export const GeriDonusumGame: React.FC<GeriDonusumGameProps> = ({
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

  const [items, setItems] = useState<WasteItem[]>(() => getRandomWasteItems(8));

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
    const names = ['1. Kahraman', '2. Kahraman', '3. Kahraman'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? 'Çevre Kahramanı' : names[i],
        colorName: colors[i],
        score: 0,
        itemIndex: 0,
        chosenBin: null,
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

  const handleSelectBin = (playerIndex: number, bin: BinType) => {
    const p = players[playerIndex];
    if (p.showFeedback || gameOver) return;

    const currentItem = items[p.itemIndex % items.length];
    const isCorrect = bin === currentItem.bin;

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
      target.chosenBin = bin;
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
          target.chosenBin = null;
          target.isCorrect = null;
          target.showFeedback = false;
        }
        next[playerIndex] = target;
        return next;
      });
    }, 1300);
  };

  const handleResetGame = () => {
    setItems(getRandomWasteItems(8));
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
                          {sPlayer.itemIndex + 1}/5 • Geri Dönüşüm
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
                        <GeriDonusumQuestionContent emoji={currentItem.emoji} name={currentItem.name} />
                      </ActivityQuestionFrame>
                    </div>
                    {sPlayer.showFeedback && (
                      <div className="relative z-10 p-2 rounded-xl bg-white border-2 border-[#3B82F6] text-xs sm:text-sm text-[#14213D] text-center animate-fade-in shrink-0 w-full shadow-sm">
                        <span className="font-black text-[#059669] mr-1.5">{currentItem.binName}:</span>
                        <span className="font-bold">{currentItem.explanation}</span>
                      </div>
                    )}
                  </div>

                  {/* FLUSH WHITE BOTTOM DOCK */}
                  <div className={`bg-white border-t ${theme.footerBorder} p-2.5 sm:p-3.5 shrink-0`}>
                    <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 w-full">
                      {RECYCLING_BINS.map((bin) => {
                        const isChosen = sPlayer.chosenBin === bin.type;
                        const isRight = bin.type === currentItem.bin;
                        let binStyle = `${bin.bg} ${bin.border}`;

                        if (sPlayer.showFeedback) {
                          if (isRight) {
                            binStyle = 'bg-[#00B84B] text-white border-emerald-300 ring-4 ring-emerald-300/60 scale-[1.02]';
                          } else if (isChosen && !isRight) {
                            binStyle = 'bg-[#E11D48] text-white border-rose-300 ring-4 ring-rose-300/60';
                          } else {
                            binStyle = 'opacity-35 border-slate-200 bg-slate-200 text-slate-500';
                          }
                        }

                        return (
                          <button
                            key={bin.type}
                            disabled={sPlayer.showFeedback}
                            onClick={() => handleSelectBin(0, bin.type)}
                            className={`fast-quiz-btn relative flex flex-col items-center justify-between p-2 sm:p-2.5 min-h-[58px] sm:min-h-[68px] md:min-h-[76px] rounded-2xl border-2 transition-all cursor-pointer active:scale-95 shadow-sm ${binStyle}`}
                          >
                            <span className="text-2xl sm:text-3xl md:text-4xl leading-none">{bin.icon}</span>
                            <span className={`text-[10px] sm:text-xs md:text-sm font-black uppercase tracking-tight mt-1 truncate max-w-full ${sPlayer.showFeedback && !isRight && !isChosen ? 'text-slate-500' : bin.color}`}>
                              {bin.name}
                            </span>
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
                    <GeriDonusumQuestionContent emoji={currentItem.emoji} name={currentItem.name} />
                  </ActivityQuestionFrame>
                </div>

                {/* FLUSH WHITE BOTTOM DOCK */}
                <div className={`bg-white border-t ${theme.footerBorder} p-2 shrink-0`}>
                  <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
                    {RECYCLING_BINS.map((bin) => {
                      const isChosen = player.chosenBin === bin.type;
                      const isRight = bin.type === currentItem.bin;
                      let binStyle = `${bin.bg} ${bin.border}`;

                      if (player.showFeedback) {
                        if (isRight) {
                          binStyle = 'bg-[#00B84B] text-white border-emerald-300 ring-4 ring-emerald-300/60 scale-105';
                        } else if (isChosen && !isRight) {
                          binStyle = 'bg-[#E11D48] text-white border-rose-300 ring-4 ring-rose-300/60';
                        } else {
                          binStyle = 'opacity-35 border-slate-200 bg-slate-200 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={bin.type}
                          disabled={player.showFeedback}
                          onClick={() => handleSelectBin(pIdx, bin.type)}
                          className={`flex flex-col items-center justify-between p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border-2 transition-all cursor-pointer active:scale-95 shadow-sm ${binStyle}`}
                        >
                          <span className="text-xl sm:text-2xl md:text-3xl leading-none">{bin.icon}</span>
                          <span className={`text-[8.5px] sm:text-[10px] md:text-xs font-black uppercase tracking-tight mt-0.5 truncate max-w-full ${player.showFeedback && !isRight && !isChosen ? 'text-slate-500' : bin.color}`}>
                            {bin.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {player.showFeedback && (
                    <div className="mt-1.5 p-1.5 rounded-lg bg-[#F3F8FF] border border-[#BFDBFE] text-[10px] sm:text-xs text-[#14213D] text-center animate-fade-in">
                      <span className="font-black text-[#059669] block">{currentItem.binName}</span>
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
          <div className="bg-white border-[2.5px] border-[#16A34A] rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-[0_20px_50px_rgba(15,23,42,0.28)] text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#F2FDF6] border-2 border-[#16A34A] flex items-center justify-center text-3xl shadow-sm">
              🌱
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#059669] uppercase">
              Doğa Sana Teşekkür Ediyor!
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              Atıkları doğru kutulara ayırarak çevremizi ve geleceğimizi korudun!
            </p>

            <div className="w-full flex items-center justify-center gap-2 py-2">
              {players.map((p, idx) => {
                const st = effectiveSelectedStudentIds[idx]
                  ? students?.find(s => s.id === effectiveSelectedStudentIds[idx])
                  : null;
                return (
                  <div key={p.id} className="flex-1 bg-[#F2FDF6] border border-[#BBF7D0] rounded-xl p-2">
                    <span className="text-[11px] block font-bold text-slate-600 truncate">
                      {st ? st.name : p.name}
                    </span>
                    <span className="text-base font-black text-[#059669]">{p.score} P</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <button
                onClick={handleResetGame}
                className="flex-1 py-2.5 rounded-xl bg-[#00B84B] hover:bg-[#009E3F] text-white font-black text-xs sm:text-sm shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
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

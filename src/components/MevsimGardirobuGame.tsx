import React, { useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Sparkles, RotateCcw, Volume2, Home, ChevronLeft, ChevronRight,
  Sun, CloudSnow, CloudRain, Flower2
} from 'lucide-react';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';
import { getCleanArithmeticTheme } from './StackedArithmeticCard';
import { SMARTBOARD_1P_CARD_WRAPPER, SMARTBOARD_1P_CARD_HEIGHT } from './ActivityQuestionFrame';

export interface WeatherScenario {
  id: string;
  season: 'Kış' | 'Yaz' | 'Sonbahar' | 'İlkbahar';
  weatherDesc: string;
  emoji: string;
  question: string;
  options: { name: string; emoji: string; isCorrect: boolean }[];
  explanation: string;
}

export const WEATHER_SCENARIOS: WeatherScenario[] = [
  {
    id: 'w-sc-1',
    season: 'Kış',
    weatherDesc: 'Dışarıda lapa lapa kar yağıyor ve hava dondurucu derecede soğuk! ❄️',
    emoji: '☃️',
    question: 'Dışarı çıkarken üzerine ne giymelisin?',
    options: [
      { name: 'Kalın Mont ve Yün Bere', emoji: '🧥', isCorrect: true },
      { name: 'Kısa Kollu Tişört', emoji: '👕', isCorrect: false },
      { name: 'Deniz Şortu', emoji: '🩳', isCorrect: false },
      { name: 'Açık Sandalet', emoji: '👡', isCorrect: false }
    ],
    explanation: 'Karlı ve dondurucu kış günlerinde kalın mont, bere ve eldiven giyeriz.'
  },
  {
    id: 'w-sc-2',
    season: 'Yaz',
    weatherDesc: 'Güneş pırıl pırıl parlıyor, hava çok sıcak ve kumsala gidiyoruz! ☀️',
    emoji: '🏖️',
    question: 'Güneşten korunmak için hangisini takmalıyız?',
    options: [
      { name: 'Güneş Şapkası ve Gözlük', emoji: '🧢', isCorrect: true },
      { name: 'Kalın Yün Kaşkol', emoji: '🧣', isCorrect: false },
      { name: 'Kürklü Kar Botu', emoji: '🥾', isCorrect: false },
      { name: 'Deri Eldiven', emoji: '🧤', isCorrect: false }
    ],
    explanation: 'Sıcak yaz günlerinde güneş çarpmasından korunmak için şapka ve güneş gözlüğü takarız.'
  },
  {
    id: 'w-sc-3',
    season: 'Sonbahar',
    weatherDesc: 'Gökyüzü gri bulutlarla kaplı, şiddetli bir sonbahar yağmuru yağıyor! 🌧️',
    emoji: '☔',
    question: 'Islanmamak için yanımıza ne almalıyız?',
    options: [
      { name: 'Şemsiye ve Yağmurluk', emoji: '☂️', isCorrect: true },
      { name: 'Plaj Terliği', emoji: '🩴', isCorrect: false },
      { name: 'Güneş Kremi', emoji: '🧴', isCorrect: false },
      { name: 'Askılı Mayo', emoji: '🩱', isCorrect: false }
    ],
    explanation: 'Yağmurlu günlerde ıslanmamak için şemsiye ve yağmurluk kullanırız.'
  },
  {
    id: 'w-sc-4',
    season: 'İlkbahar',
    weatherDesc: 'Ağaçlar çiçek açtı, kuşlar cıvıldıyor, hava tatlı ve ılık! 🌸',
    emoji: '🌷',
    question: 'Parkta oynarken ne giymek en uygundur?',
    options: [
      { name: 'İnce Hırka ve Spor Ayakkabı', emoji: '👟', isCorrect: true },
      { name: 'Ağır Kar Tulumu', emoji: '🎿', isCorrect: false },
      { name: 'Yün Çorap ve Termal İçlik', emoji: '🧦', isCorrect: false },
      { name: 'Dalgıç Kıyafeti', emoji: '🤿', isCorrect: false }
    ],
    explanation: 'İlkbaharda ne çok sıcak ne çok soğuk olan havalarda ince mevsimlik hırkalar uygundur.'
  },
  {
    id: 'w-sc-5',
    season: 'Kış',
    weatherDesc: 'Yollar buz tutmuş, soğuk rüzgarlar esiyor! 💨',
    emoji: '🧤',
    question: 'Ellerimizin ve ayaklarımızın üşümemesi için ne giymeliyiz?',
    options: [
      { name: 'Sıcak Yün Eldiven ve Bot', emoji: '🧤', isCorrect: true },
      { name: 'Bez Bezbol Ayakkabısı', emoji: '👟', isCorrect: false },
      { name: 'Parmak Arası Terlik', emoji: '🩴', isCorrect: false },
      { name: 'İnce İpek Fular', emoji: '🧣', isCorrect: false }
    ],
    explanation: 'Buzlu ve karlı havalarda kaymayan sıcak botlar ve yün eldivenler giyilir.'
  },
  {
    id: 'w-sc-6',
    season: 'Yaz',
    weatherDesc: 'Termometreler 35 dereceyi gösteriyor, hava çok sıcak! 🌡️',
    emoji: '🎽',
    question: 'Terlememek için hangi kıyafeti tercih etmeliyiz?',
    options: [
      { name: 'Pamuklu Tişört ve Şort', emoji: '👕', isCorrect: true },
      { name: 'Boğazlı Yün Kazak', emoji: '🧶', isCorrect: false },
      { name: 'Peluş Kaban', emoji: '🧥', isCorrect: false },
      { name: 'Su Geçirmez Balıkçı Çizmesi', emoji: '👢', isCorrect: false }
    ],
    explanation: 'Sıcak havalarda açık renkli, ince pamuklu tişört ve şortlar giyilir.'
  }
];

export const getRandomWeatherScenarios = (count: number = 5): WeatherScenario[] => {
  const shuffled = [...WEATHER_SCENARIOS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

interface MevsimGardirobuGameProps {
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
  scenarioIndex: number;
  chosenOptionIdx: number | null;
  isCorrect: boolean | null;
  showFeedback: boolean;
}

export const MevsimGardirobuGame: React.FC<MevsimGardirobuGameProps> = ({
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

  const [scenarios, setScenarios] = useState<WeatherScenario[]>(() => getRandomWeatherScenarios(5));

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
    const names = ['1. Modacı', '2. Modacı', '3. Modacı'];

    for (let i = 0; i < count; i++) {
      list.push({
        id: i + 1,
        name: count === 1 ? 'Mevsim Stilisti' : names[i],
        colorName: colors[i],
        score: 0,
        scenarioIndex: 0,
        chosenOptionIdx: null,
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

  const handleChooseOption = (playerIndex: number, optionIdx: number) => {
    const p = players[playerIndex];
    if (p.showFeedback || gameOver) return;

    const currentSc = scenarios[p.scenarioIndex % scenarios.length];
    const option = currentSc.options[optionIdx];
    const isCorrect = option.isCorrect;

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
      target.chosenOptionIdx = optionIdx;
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
        const nextIdx = target.scenarioIndex + 1;

        if (nextIdx >= scenarios.length) {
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
          target.scenarioIndex = nextIdx;
          target.chosenOptionIdx = null;
          target.isCorrect = null;
          target.showFeedback = false;
        }
        next[playerIndex] = target;
        return next;
      });
    }, 1300);
  };

  const handleResetGame = () => {
    setScenarios(getRandomWeatherScenarios(5));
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
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ MEVSİMLER VE DOĞA ARKA PLANI */}
      <ActivityBackground theme="doga" />

      {/* Main Game Area */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-1.5 sm:p-2 flex flex-col justify-between overflow-hidden min-h-0">
        {playerMode === 1 && players[0] ? (() => {
          const sPlayer = players[0];
          const currentSc = scenarios[sPlayer.scenarioIndex % scenarios.length];
          const sStudent = effectiveSelectedStudentIds[0]
            ? students?.find(s => s.id === effectiveSelectedStudentIds[0])
            : null;
          const cleanTheme = getCleanArithmeticTheme(0);

          return (
            <div className="flex-1 flex flex-col items-center justify-between w-full h-full max-h-full overflow-hidden min-h-0 py-0.5 sm:py-1 px-1 sm:px-2 md:px-4 max-w-[1850px] mx-auto">
              <div className={SMARTBOARD_1P_CARD_WRAPPER}>
                <div className={`flex flex-col ${cleanTheme.cardBg} border-[2.5px] ${cleanTheme.cardBorder} shadow-[0_10px_28px_rgba(15,23,42,0.16)] rounded-2xl sm:rounded-3xl justify-between overflow-hidden min-h-0 relative ${SMARTBOARD_1P_CARD_HEIGHT}`}>

                  {/* TOP WHITE HEADER BAR */}
                  <div className={`flex items-center justify-between gap-2 px-3 sm:px-5 py-2 sm:py-2.5 bg-white border-b-2 ${cleanTheme.headerBorder} shrink-0 w-full`}>
                    <div className="flex items-center gap-2 min-w-0">
                      {sStudent ? (
                        <div
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br ${sStudent.avatarBg || 'from-amber-400 to-yellow-500'} border-2 border-[#3B82F6] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0`}
                          title={`Aktif Öğrenci: ${sStudent.name}`}
                        >
                          {sStudent.avatar}
                        </div>
                      ) : (
                        <img src="/MENUIKON/grid_icon_30.webp" alt="Etkinlik" className="h-6 w-6 sm:h-7 sm:w-7 object-contain shrink-0" />
                      )}
                      <div className="flex items-center min-w-0 gap-1.5">
                        <span className={`font-black text-sm sm:text-base ${cleanTheme.headerAccent} tracking-tight truncate`}>
                          {sStudent ? sStudent.name : '1. Öğrenci'}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-500 truncate">
                          • {sPlayer.scenarioIndex + 1}/5 • Mevsim Gardırobu
                        </span>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-[#1E293B] rounded-xl px-3 py-0.5 flex flex-col items-center leading-none shadow-xs shrink-0">
                      <span className="text-[9px] font-black tracking-wider text-slate-500 uppercase">PUAN</span>
                      <span className="text-sm sm:text-base font-black text-[#1D4ED8] tabular-nums">{sPlayer.score}</span>
                    </div>
                  </div>

                  {/* CENTER: BRIGHT QUESTION CANVAS */}
                  <div className="flex-1 flex flex-col items-center justify-between p-3 sm:p-5 text-center overflow-hidden min-h-0 w-full">
                    <div className="flex items-center gap-2 px-4 py-1 rounded-full bg-white border border-[#BFDBFE] text-[#1D4ED8] font-black text-xs sm:text-sm md:text-base shadow-xs shrink-0">
                      🌦️ Bu havada dışarı çıkarken hangisini giymeliyiz?
                    </div>

                    <div className="flex flex-col items-center justify-center my-auto gap-2.5 py-1">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-3xl bg-white border-2 border-[#BFDBFE] flex items-center justify-center shadow-sm">
                        <span className="text-6xl sm:text-7xl md:text-8xl animate-bounce">
                          {currentSc.emoji}
                        </span>
                      </div>
                      <div className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-black text-[#14213D] text-center tracking-tight mt-1 max-w-2xl">
                        {currentSc.weatherDesc}
                      </div>
                    </div>

                    {sPlayer.showFeedback && (
                      <div className="p-2.5 rounded-xl bg-white border-2 border-[#3B82F6] text-xs sm:text-sm text-[#14213D] text-center animate-fade-in shrink-0 w-full shadow-sm">
                        <span className="font-black text-[#1D4ED8] mr-1.5">
                          {currentSc.options.find(o => o.isCorrect)?.name}:
                        </span>
                        <span className="font-semibold">{currentSc.explanation}</span>
                      </div>
                    )}
                  </div>

                  {/* BOTTOM: FLUSH WHITE ANSWER DOCK */}
                  <div className={`grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 w-full shrink-0 p-3 sm:p-4 bg-white border-t ${cleanTheme.footerBorder}`}>
                    {currentSc.options.map((opt, optIdx) => {
                      const isChosen = sPlayer.chosenOptionIdx === optIdx;
                      const isRight = opt.isCorrect;
                      let btnStyle = `${cleanTheme.btnBg} border-[#155FE0] text-white shadow-sm`;

                      if (sPlayer.showFeedback) {
                        if (isRight) {
                          btnStyle = 'ring-4 ring-inset ring-emerald-300 border-emerald-700 bg-emerald-600 text-white shadow-md scale-[1.02]';
                        } else if (isChosen && !isRight) {
                          btnStyle = 'ring-4 ring-inset ring-rose-300 border-rose-700 bg-rose-600 text-white shadow-md';
                        } else {
                          btnStyle = 'opacity-40 border-slate-300 bg-slate-200 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={opt.name}
                          disabled={sPlayer.showFeedback}
                          onClick={() => handleChooseOption(0, optIdx)}
                          className={`fast-quiz-btn relative flex flex-col items-center justify-center p-2.5 sm:p-3 min-h-[64px] sm:min-h-[76px] rounded-2xl border-2 transition-all cursor-pointer active:scale-95 ${btnStyle}`}
                        >
                          <span className="text-3xl sm:text-4xl leading-none">{opt.emoji}</span>
                          <span className="text-xs sm:text-sm md:text-base font-black tracking-wide mt-1.5 leading-tight text-center">
                            {opt.name}
                          </span>
                        </button>
                      );
                    })}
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
            const currentSc = scenarios[player.scenarioIndex % scenarios.length];
            const pStudent = effectiveSelectedStudentIds[pIdx]
              ? students?.find(s => s.id === effectiveSelectedStudentIds[pIdx])
              : null;
            const displayName = pStudent ? pStudent.name : player.name;
            const cleanTheme = getCleanArithmeticTheme(pIdx);

            return (
              <div
                key={player.id}
                className={`rounded-2xl border-[2.5px] ${cleanTheme.cardBg} ${cleanTheme.cardBorder} flex flex-col justify-between shadow-[0_10px_28px_rgba(15,23,42,0.16)] min-h-0 overflow-hidden`}
              >
                {/* 1. BÖLÜM: Flush White Header */}
                <div className={`flex items-center justify-between bg-white border-b-2 ${cleanTheme.headerBorder} px-3 py-1.5 shrink-0`}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`font-black text-xs sm:text-sm ${cleanTheme.headerAccent} truncate`}>
                      {displayName}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-slate-500">
                      • {player.scenarioIndex + 1}/{scenarios.length}
                    </span>
                  </div>
                  <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2 py-0.5 leading-none shrink-0">
                    <span className={`font-black text-xs ${cleanTheme.headerAccent}`}>{player.score} P</span>
                  </div>
                </div>

                {/* 2. BÖLÜM: Mevsim & Hava Durumu Sahnesi */}
                <div className="flex-1 min-h-0 p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1.5 sm:gap-2 text-center">
                  <div className="flex items-center gap-2">
                    <span className="text-4xl sm:text-5xl">{currentSc.emoji}</span>
                    <span className={`px-3 py-1 rounded-full bg-white border ${cleanTheme.headerBorder} text-xs sm:text-sm font-black ${cleanTheme.headerAccent} uppercase tracking-wider shadow-xs`}>
                      {currentSc.season}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm md:text-base text-[#14213D] font-bold leading-snug px-1">
                    {currentSc.weatherDesc}
                  </p>
                  <div className={`text-[11px] sm:text-xs md:text-sm font-black ${cleanTheme.headerAccent}`}>
                    👉 {currentSc.question}
                  </div>
                  {player.showFeedback && (
                    <div className="p-1.5 rounded-lg bg-white border border-[#BFDBFE] text-[10px] sm:text-xs text-[#14213D] text-center animate-fade-in shrink-0 w-full">
                      <span className={`font-black block ${cleanTheme.headerAccent}`}>{currentSc.season} Gardırobu İpucu:</span>
                      <span className="line-clamp-2 font-semibold">{currentSc.explanation}</span>
                    </div>
                  )}
                </div>

                {/* 3. BÖLÜM: Flush White Gardırop Kıyafet Seçenekleri */}
                <div className={`grid grid-cols-2 gap-1.5 sm:gap-2 p-2 sm:p-2.5 bg-white border-t ${cleanTheme.footerBorder} shrink-0`}>
                  {currentSc.options.map((opt, oIdx) => {
                    const isChosen = player.chosenOptionIdx === oIdx;
                    const isRight = opt.isCorrect;
                    let optStyle = `${cleanTheme.btnBg} text-white border-transparent`;

                    if (player.showFeedback) {
                      if (isRight) {
                        optStyle = 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-300 scale-[1.02]';
                      } else if (isChosen && !isRight) {
                        optStyle = 'bg-rose-600 text-white border-rose-700';
                      } else {
                        optStyle = 'opacity-40 bg-slate-200 border-slate-300 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        disabled={player.showFeedback}
                        onClick={() => handleChooseOption(pIdx, oIdx)}
                        className={`p-2 sm:p-2.5 rounded-xl border-2 font-black text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer active:scale-95 shadow-xs ${optStyle}`}
                      >
                        <span className="text-2xl sm:text-3xl shrink-0">{opt.emoji}</span>
                        <span className="text-left leading-tight text-xs sm:text-sm font-black truncate">
                          {opt.name}
                        </span>
                      </button>
                    );
                  })}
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
          <div className="bg-white border-[2.5px] border-[#3B82F6] rounded-3xl p-5 sm:p-7 max-w-md w-full shadow-[0_14px_40px_rgba(15,23,42,0.28)] text-center flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-[#F3F8FF] border-2 border-[#3B82F6] flex items-center justify-center text-3xl shadow-sm">
              🧥
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#14213D] uppercase">
              Mevsim Şıklığı Tam Puan!
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              Hava durumuna ve mevsime en uygun kıyafetleri seçerek sağlığını korudun!
            </p>

            <div className="w-full flex items-center justify-center gap-2 py-2">
              {players.map((p, idx) => {
                const st = effectiveSelectedStudentIds[idx]
                  ? students?.find(s => s.id === effectiveSelectedStudentIds[idx])
                  : null;
                const pt = getCleanArithmeticTheme(idx);
                return (
                  <div key={p.id} className={`flex-1 ${pt.cardBg} border-2 ${pt.cardBorder} rounded-xl p-2`}>
                    <span className={`text-[11px] block font-bold ${pt.headerAccent} truncate`}>
                      {st ? st.name : p.name}
                    </span>
                    <span className="text-base font-black text-[#14213D]">{p.score} P</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <button
                onClick={handleResetGame}
                className="flex-1 py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs sm:text-sm shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={15} /> Tekrar Oyna
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14213D] border border-slate-300 font-bold text-xs sm:text-sm transition cursor-pointer"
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

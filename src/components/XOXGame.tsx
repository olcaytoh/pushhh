import React, { useState, useEffect } from 'react';
import { 
  RotateCcw, Sparkles, ArrowLeft, Bot, Users, Trophy, Flame, 
  HelpCircle, Volume2, CheckCircle2, XCircle, Zap, Shield, Swords, Brain,
  ChevronLeft, ChevronRight, Home
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';

interface XOXGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  students?: Student[];
  selectedStudentIds?: (string | null)[];
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

type Player = 'X' | 'O';
type CellValue = Player | null;
type GameMode = 'pve' | 'pvp'; // pve: vs Bot, pvp: 2 Players
type Difficulty = 'easy' | 'medium' | 'hard';

export const XOXGame: React.FC<XOXGameProps> = ({ 
  onClose, 
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students,
  selectedStudentIds,
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted,
}) => {
  const [board, setBoard] = useState<CellValue[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Player>('X');
  const [winner, setWinner] = useState<Player | 'draw' | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  
  // Game Settings
  const [gameMode, setGameMode] = useState<GameMode>('pve');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [mathChallengeEnabled, setMathChallengeEnabled] = useState(false);
  
  // Scores
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState<{ board: CellValue[]; turn: Player }[]>([]);

  // Math Challenge State
  const [pendingMoveIndex, setPendingMoveIndex] = useState<number | null>(null);
  const [mathQuestion, setMathQuestion] = useState<{
    text: string;
    answer: number;
    options: number[];
  } | null>(null);

  const WIN_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  const triggerSound = (type: 'move' | 'win' | 'draw' | 'error' | 'click') => {
    if (playMp3) {
      if (type === 'move') playMp3('/para.mp3');
      else if (type === 'win') playMp3('/coin.mp3');
      else if (type === 'draw') playMp3('/coin.mp3');
      else if (type === 'error') playMp3('/hata.mp3');
      else playMp3('/tek.mp3');
    }
  };

  const checkWinner = (currentBoard: CellValue[]): { winner: Player | 'draw' | null; line: number[] | null } => {
    for (const combo of WIN_COMBOS) {
      const [a, b, c] = combo;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line: combo };
      }
    }
    if (currentBoard.every(cell => cell !== null)) {
      return { winner: 'draw', line: null };
    }
    return { winner: null, line: null };
  };

  const generateMathQuestion = () => {
    const operations = ['+', '-', '*'];
    const op = operations[Math.floor(Math.random() * (mathChallengeEnabled ? 3 : 2))];
    let a = 0, b = 0, ans = 0;
    
    if (op === '+') {
      a = Math.floor(Math.random() * 20) + 1;
      b = Math.floor(Math.random() * 20) + 1;
      ans = a + b;
    } else if (op === '-') {
      a = Math.floor(Math.random() * 25) + 10;
      b = Math.floor(Math.random() * a) + 1;
      ans = a - b;
    } else {
      a = Math.floor(Math.random() * 8) + 2;
      b = Math.floor(Math.random() * 5) + 2;
      ans = a * b;
    }

    const wrongOpts = new Set<number>();
    while (wrongOpts.size < 3) {
      const offset = (Math.floor(Math.random() * 5) + 1) * (Math.random() > 0.5 ? 1 : -1);
      const wrong = ans + offset;
      if (wrong > 0 && wrong !== ans) {
        wrongOpts.add(wrong);
      }
    }

    const options = [ans, ...Array.from(wrongOpts)].sort(() => Math.random() - 0.5);

    return {
      text: `${a} ${op === '*' ? '×' : op} ${b} = ?`,
      answer: ans,
      options
    };
  };

  const makeMove = (index: number, player: Player) => {
    if (board[index] || winner) return;

    const newBoard = [...board];
    newBoard[index] = player;
    setBoard(newBoard);
    setHistory(prev => [...prev, { board, turn }]);
    triggerSound('move');

    const result = checkWinner(newBoard);
    if (result.winner) {
      handleGameOver(result.winner, result.line);
    } else {
      setTurn(player === 'X' ? 'O' : 'X');
    }
  };

  const handleCellClick = (index: number) => {
    if (board[index] || winner) return;
    if (gameMode === 'pve' && turn === 'O') return; // Bot turn

    if (mathChallengeEnabled) {
      setPendingMoveIndex(index);
      setMathQuestion(generateMathQuestion());
      triggerSound('click');
    } else {
      makeMove(index, turn);
    }
  };

  const handleMathAnswer = (selectedAns: number) => {
    if (!mathQuestion || pendingMoveIndex === null) return;

    const pIdx = turn === 'X' ? 0 : 1;
    if (selectedAns === mathQuestion.answer) {
      triggerSound('win');
      onQuestionAnswered?.(true, pIdx);
      makeMove(pendingMoveIndex, turn);
      setMathQuestion(null);
      setPendingMoveIndex(null);
    } else {
      triggerSound('error');
      onQuestionAnswered?.(false, pIdx);
      // Pass turn to other player or miss turn
      setMathQuestion(null);
      setPendingMoveIndex(null);
      if (gameMode === 'pvp') {
        setTurn(prev => (prev === 'X' ? 'O' : 'X'));
      }
    }
  };

  // Bot Logic
  useEffect(() => {
    if (gameMode === 'pve' && turn === 'O' && !winner && !mathQuestion) {
      const timer = setTimeout(() => {
        const botMove = getBotMove(board, difficulty);
        if (botMove !== -1) {
          makeMove(botMove, 'O');
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [turn, gameMode, winner, board, difficulty, mathQuestion]);

  const getBotMove = (currentBoard: CellValue[], diff: Difficulty): number => {
    const available = currentBoard
      .map((val, idx) => (val === null ? idx : null))
      .filter((idx): idx is number => idx !== null);

    if (available.length === 0) return -1;

    // Easy: Random
    if (diff === 'easy') {
      return available[Math.floor(Math.random() * available.length)];
    }

    // Medium & Hard: Check winning move for Bot (O)
    for (const idx of available) {
      const copy = [...currentBoard];
      copy[idx] = 'O';
      if (checkWinner(copy).winner === 'O') return idx;
    }

    // Check blocking move for Player (X)
    for (const idx of available) {
      const copy = [...currentBoard];
      copy[idx] = 'X';
      if (checkWinner(copy).winner === 'X') return idx;
    }

    // Medium: 60% smart, 40% random
    if (diff === 'medium') {
      if (Math.random() > 0.4 && currentBoard[4] === null) return 4; // Take center
      return available[Math.floor(Math.random() * available.length)];
    }

    // Hard: Minimax (Optimal)
    if (currentBoard[4] === null) return 4; // Take center
    
    // Corners preference
    const corners = [0, 2, 6, 8].filter(c => currentBoard[c] === null);
    if (corners.length > 0 && Math.random() > 0.2) {
      return corners[Math.floor(Math.random() * corners.length)];
    }

    return available[Math.floor(Math.random() * available.length)];
  };

  const handleGameOver = (winResult: Player | 'draw', line: number[] | null) => {
    setWinner(winResult);
    setWinningLine(line);

    if (winResult === 'X') {
      onGameCompleted?.(0, gameMode === 'pvp' ? 2 : 1);
      setScores(prev => ({ ...prev, X: prev.X + 1 }));
      setStreak(prev => prev + 1);
      triggerSound('win');
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {}
    } else if (winResult === 'O') {
      onGameCompleted?.(1, 2);
      setScores(prev => ({ ...prev, O: prev.O + 1 }));
      setStreak(0);
      triggerSound(gameMode === 'pve' ? 'error' : 'win');
    } else {
      setScores(prev => ({ ...prev, draws: prev.draws + 1 }));
      triggerSound('draw');
    }
  };

  const resetRound = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setWinningLine(null);
    setTurn('X');
    setPendingMoveIndex(null);
    setMathQuestion(null);
    setHistory([]);
    triggerSound('click');
  };

  const resetAll = () => {
    resetRound();
    setScores({ X: 0, O: 0, draws: 0 });
    setStreak(0);
  };

  const undoMove = () => {
    if (history.length === 0 || winner) return;
    if (gameMode === 'pve' && history.length >= 2) {
      // Undo both bot and player move
      const prev = history[history.length - 2];
      setBoard(prev.board);
      setTurn('X');
      setHistory(history.slice(0, -2));
      triggerSound('click');
    } else if (gameMode === 'pvp' && history.length >= 1) {
      const prev = history[history.length - 1];
      setBoard(prev.board);
      setTurn(prev.turn);
      setHistory(history.slice(0, -1));
      triggerSound('click');
    }
  };

  return (
    <div
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[48px] xs:top-[56px] sm:top-[68px] md:top-[74px] z-40 overflow-y-auto lg:overflow-hidden flex flex-col items-center justify-between p-1 sm:p-2 font-sans select-none bg-sky-100 text-[#14213D]"
    >
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ XOX OYUN ARKA PLANI (DOĞA GÖRSELİMİZ) */}
      <ActivityBackground theme="doga" />

      {/* Top Game Bar */}
      <div className="relative z-10 w-full max-w-xl flex items-center justify-between gap-1.5 shrink-0 mb-0.5 px-1">
        <div className="flex items-center gap-1 sm:gap-1.5">
          {onPrevActivity && (
            <button
              onClick={onPrevActivity}
              className="p-1 sm:p-1.5 rounded-xl bg-white/95 hover:bg-[#DBEAFE] border-2 border-[#93C5FD] text-[#1D4ED8] transition cursor-pointer shadow-xs"
              title="Önceki Etkinlik"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onClose}
            className="group relative px-2.5 sm:px-3 h-[28px] sm:h-[30px] rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] border border-[#FDBA74] shadow-sm transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            title="Menüye Dön"
          >
            <span className="relative z-10 text-white font-black text-[10px] sm:text-xs tracking-wider uppercase select-none">
              MENÜ
            </span>
          </button>

          {onGoHome && (
            <button
              onClick={() => {
                triggerSound('click');
                onGoHome();
              }}
              className="flex items-center gap-1 px-2.5 py-1 bg-[#00B84B] hover:bg-[#16A34A] text-white rounded-xl font-black text-[10px] sm:text-xs border border-[#86EFAC] shadow-sm transition-all cursor-pointer"
              title="Ana Sayfaya Dön"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Ana Sayfa</span>
            </button>
          )}

          {onNextActivity && (
            <button
              onClick={onNextActivity}
              className="p-1 sm:p-1.5 rounded-xl bg-white/95 hover:bg-[#DBEAFE] border-2 border-[#93C5FD] text-[#1D4ED8] transition cursor-pointer shadow-xs"
              title="Sonraki Etkinlik"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          onClick={resetAll}
          title="Tüm Skorları Sıfırla"
          className="group relative w-7 h-7 sm:w-8 sm:h-8 aspect-square transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center cursor-pointer filter drop-shadow-[0_2px_4px_rgba(15,23,42,0.2)] shrink-0"
        >
          <img
            src="/tekrar.webp"
            alt="Tüm Skorları Sıfırla"
            className="w-full h-full object-contain pointer-events-none"
          />
        </button>
      </div>

      {/* Main Content Container */}
      <div className="w-full max-w-md flex-1 min-h-0 flex flex-col items-center justify-center py-1 gap-1.5 sm:gap-2 z-10">
        <div className="w-full rounded-3xl bg-[#F3F8FF]/95 border-[2.5px] border-[#3B82F6] shadow-[0_10px_28px_rgba(15,23,42,0.16)] p-2.5 sm:p-3.5 flex flex-col items-center gap-2">
          {/* Game Mode & Difficulty Controls */}
          <div className="w-full flex flex-wrap items-center justify-center gap-1.5 bg-white p-1.5 rounded-2xl border border-[#BFDBFE] shadow-xs shrink-0">
            {/* PVP / PVE Toggle */}
            <div className="flex rounded-xl bg-[#F3F8FF] p-0.5 border border-[#BFDBFE] shrink-0">
              <button
                onClick={() => {
                  setGameMode('pve');
                  resetRound();
                }}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[10px] sm:text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
                  gameMode === 'pve'
                    ? 'bg-[#1A73F8] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#1D4ED8]'
                }`}
              >
                <Bot size={12} />
                <span>Robot'a Karşı</span>
              </button>
              <button
                onClick={() => {
                  setGameMode('pvp');
                  resetRound();
                }}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[10px] sm:text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
                  gameMode === 'pvp'
                    ? 'bg-[#FF6B00] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#EA580C]'
                }`}
              >
                <Users size={12} />
                <span>2 Kişilik</span>
              </button>
            </div>

            {/* Bot Difficulty (Visible only in PVE) */}
            {gameMode === 'pve' && (
              <div className="flex rounded-xl bg-[#F3F8FF] p-0.5 border border-[#BFDBFE] shrink-0">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                  <button
                    key={d}
                    onClick={() => {
                      setDifficulty(d);
                      resetRound();
                    }}
                    className={`px-1.5 sm:px-2 py-0.5 rounded-lg text-[9px] sm:text-[10px] font-black capitalize transition-all cursor-pointer ${
                      difficulty === d
                        ? d === 'hard'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : d === 'medium'
                          ? 'bg-[#FF6B00] text-white shadow-xs'
                          : 'bg-[#00B84B] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#14213D]'
                    }`}
                  >
                    {d === 'easy' ? 'Kolay' : d === 'medium' ? 'Orta' : '👑 Zor'}
                  </button>
                ))}
              </div>
            )}

            {/* Math Challenge Toggle */}
            <button
              onClick={() => {
                setMathChallengeEnabled(prev => !prev);
                triggerSound('click');
              }}
              className={`px-2 py-0.5 sm:py-1 rounded-xl text-[9px] sm:text-[11px] font-black border transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                mathChallengeEnabled
                  ? 'bg-purple-600 text-white border-purple-500 shadow-xs'
                  : 'bg-[#F3F8FF] text-purple-700 border-purple-200 hover:bg-purple-50'
              }`}
            >
              <Brain size={12} className={mathChallengeEnabled ? 'animate-bounce' : ''} />
              <span>Matematik Sorulu</span>
            </button>
          </div>

          {/* Score & Turn Banner */}
          <div className="w-full grid grid-cols-3 gap-1.5 text-center shrink-0">
            {/* Player X Card */}
            <div className={`py-1.5 px-1.5 rounded-2xl border-2 transition-all ${
              turn === 'X' && !winner
                ? 'bg-[#EFF6FF] border-[#3B82F6] shadow-sm scale-102'
                : 'bg-white border-slate-200 opacity-85'
            }`}>
              <div className="flex items-center justify-center gap-1 text-[#1D4ED8] text-[9px] sm:text-[11px] font-black">
                <span>{gameMode === 'pve' ? 'Sen (X)' : '1. Oyuncu (X)'}</span>
              </div>
              <div className="text-lg sm:text-xl font-black text-[#14213D] leading-tight">{scores.X}</div>
              <div className="text-[8px] sm:text-[9px] font-bold text-slate-500">Galibiyet</div>
            </div>

            {/* Draws / Status Card */}
            <div className="py-1.5 px-1.5 rounded-2xl bg-white border-2 border-slate-200 flex flex-col justify-center items-center">
              <div className="text-[9px] sm:text-[10px] font-bold text-slate-500">Beraberlik</div>
              <div className="text-base sm:text-lg font-black text-[#14213D] leading-tight">{scores.draws}</div>
              {streak > 1 && (
                <div className="text-[8px] sm:text-[9px] font-black text-[#EA580C] flex items-center gap-0.5">
                  <Flame size={10} className="fill-[#FF6B00] text-[#FF6B00]" />
                  <span>{streak} Seri!</span>
                </div>
              )}
            </div>

            {/* Player O Card */}
            <div className={`py-1.5 px-1.5 rounded-2xl border-2 transition-all ${
              turn === 'O' && !winner
                ? 'bg-[#FFF8EE] border-[#F97316] shadow-sm scale-102'
                : 'bg-white border-slate-200 opacity-85'
            }`}>
              <div className="flex items-center justify-center gap-1 text-[#C2410C] text-[9px] sm:text-[11px] font-black">
                <span>{gameMode === 'pve' ? 'Robot (O)' : '2. Oyuncu (O)'}</span>
              </div>
              <div className="text-lg sm:text-xl font-black text-[#14213D] leading-tight">{scores.O}</div>
              <div className="text-[8px] sm:text-[9px] font-bold text-slate-500">Galibiyet</div>
            </div>
          </div>

          {/* Turn Indicator Message */}
          <div className="h-5 flex items-center justify-center shrink-0">
            {winner === 'X' ? (
              <span className="text-xs sm:text-sm font-black text-[#1D4ED8] animate-pulse flex items-center gap-1">
                🎉 {gameMode === 'pve' ? 'Tebrikler, Sen Kazandın!' : '1. Oyuncu (X) Kazandı!'}
              </span>
            ) : winner === 'O' ? (
              <span className="text-xs sm:text-sm font-black text-[#EA580C] animate-pulse flex items-center gap-1">
                👑 {gameMode === 'pve' ? 'Robot Kazandı!' : '2. Oyuncu (O) Kazandı!'}
              </span>
            ) : winner === 'draw' ? (
              <span className="text-xs sm:text-sm font-black text-[#16A34A]">
                🤝 Dostluk Kazandı! Berabere!
              </span>
            ) : (
              <span className="text-[11px] sm:text-xs font-extrabold text-[#14213D] flex items-center gap-1">
                Sıra: <span className={turn === 'X' ? 'text-[#1D4ED8] font-black' : 'text-[#EA580C] font-black'}>
                  {turn === 'X' ? (gameMode === 'pve' ? 'Senin Hamlen (X)' : '1. Oyuncu (X)') : (gameMode === 'pve' ? 'Robot Düşünüyor... (O)' : '2. Oyuncu (O)')}
                </span>
              </span>
            )}
          </div>

          {/* 3x3 XOX Game Board */}
          <div className="relative p-2 sm:p-2.5 rounded-2xl bg-white border-[2.5px] border-[#93C5FD] shadow-sm shrink-0">
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {board.map((cell, idx) => {
                const isWinningCell = winningLine?.includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => handleCellClick(idx)}
                    disabled={Boolean(cell || winner || (gameMode === 'pve' && turn === 'O'))}
                    className={`w-14 h-14 xs:w-16 xs:h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 rounded-xl sm:rounded-2xl flex items-center justify-center font-black text-3xl xs:text-4xl sm:text-4xl md:text-5xl transition-all transform cursor-pointer select-none ${
                      cell === null
                        ? 'bg-[#F3F8FF] hover:bg-[#DBEAFE] border-2 border-[#BFDBFE] hover:border-[#3B82F6] shadow-xs hover:scale-103 active:scale-95'
                        : isWinningCell
                        ? cell === 'X'
                          ? 'bg-[#1A73F8] text-white border-[3px] border-[#93C5FD] shadow-md scale-105 animate-bounce'
                          : 'bg-[#FF6B00] text-white border-[3px] border-[#FED7AA] shadow-md scale-105 animate-bounce'
                        : cell === 'X'
                        ? 'bg-[#DBEAFE] text-[#1D4ED8] border-2 border-[#3B82F6]'
                        : 'bg-[#FFEDD5] text-[#C2410C] border-2 border-[#F97316]'
                    }`}
                  >
                    {cell === 'X' && <span>X</span>}
                    {cell === 'O' && <span>O</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Game Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 shrink-0 mt-0.5 z-10 w-full px-2">
            {history.length > 0 && !winner && (
              <button
                onClick={undoMove}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#DBEAFE] text-[#1D4ED8] font-black text-[11px] sm:text-xs border border-[#BFDBFE] transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                title="Son hamleyi geri al"
              >
                <RotateCcw size={13} />
                <span>Geri Al</span>
              </button>
            )}

            <button
              onClick={() => {
                resetRound();
                triggerSound('click');
              }}
              className="px-4 py-1.5 rounded-xl bg-[#00B84B] hover:bg-[#16A34A] text-white font-black text-xs shadow-sm transition-all transform hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <RotateCcw size={14} />
              <span>Yeniden Oyna</span>
            </button>
          </div>
        </div>
      </div>

      {/* EN ALTA YASLANMIŞ ÖĞRENCİ LİSTESİ DOCKU */}
      {students && onOpenRosterModal && (
        <div className="w-full max-w-[1850px] mx-auto shrink-0 z-20 px-1 sm:px-2 pb-0.5 mt-auto">
          <StudentAvatarDock
            students={students}
            currentGrade={2}
            playerCount={gameMode === 'pvp' ? 2 : 1}
            selectedStudentIds={gameMode === 'pvp' ? (selectedStudentIds || []) : [selectedStudentIds?.[0] || null]}
            onSelectStudentForPlayer={(pIdx, sId) => {
              if (onSelectStudentForPlayer) {
                onSelectStudentForPlayer(pIdx, sId);
              }
            }}
            onOpenRosterModal={onOpenRosterModal}
            playMp3={playMp3}
          />
        </div>
      )}

      {/* Math Challenge Modal Overlay */}
      {mathQuestion && (
        <div className="fixed inset-0 z-60 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-white p-5 rounded-3xl border-[2.5px] border-[#3B82F6] shadow-2xl text-center flex flex-col items-center text-[#14213D]">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-600 text-white text-xs font-black uppercase mb-3 shadow-xs">
              <Brain size={15} />
              <span>Hamle İçin Hızlı İşlem!</span>
            </div>

            <h3 className="text-3xl font-black text-[#14213D] mb-2">
              {mathQuestion.text}
            </h3>
            <p className="text-xs font-bold text-slate-600 mb-4">
              Kareyi kapmak için doğru cevabı seç:
            </p>

            <div className="grid grid-cols-2 gap-2.5 w-full">
              {mathQuestion.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleMathAnswer(opt)}
                  className="py-3 px-4 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xl shadow-sm transition-all transform active:scale-95 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                setMathQuestion(null);
                setPendingMoveIndex(null);
              }}
              className="mt-4 text-xs font-bold text-slate-500 hover:text-[#14213D] cursor-pointer"
            >
              Vazgeç
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

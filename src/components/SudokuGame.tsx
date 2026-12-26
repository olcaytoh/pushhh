import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  ArrowLeft, RotateCcw, HelpCircle, Trophy, Sparkles, 
  CheckCircle2, Eraser, Lightbulb, Clock, AlertCircle, 
  Award, Play, Undo2, Star, Eye, Users, User, Flame,
  ChevronLeft, ChevronRight, Home
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Student } from '../types/student';
import { StudentAvatarDock } from './StudentAvatarDock';
import { ActivityBackground } from './ActivityBackground';

interface SudokuGameProps {
  onClose: () => void;
  onGoHome?: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  playMp3?: (src: string, onEnded?: () => void) => void;
  students?: Student[];
  currentGrade?: number;
  selectedStudentIds?: (string | null)[];
  onSelectStudentForPlayer?: (playerIndex: number, studentId: string | null) => void;
  onOpenRosterModal?: (grade?: number) => void;
  onQuestionAnswered?: (isCorrect: boolean, playerIndex?: number) => void;
  onGameCompleted?: (winnerPlayerIndex: number | null, playerCount: number) => void;
}

export type SudokuSize = '4x4' | '6x6';
export type SudokuDifficulty = 'easy' | 'medium' | 'hard';

// ==========================================
// 4x4 SUDOKU GENERATOR (2x2 BLOCKS)
// ==========================================
const BASE_4X4: number[][] = [
  [1, 2, 3, 4],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
  [4, 3, 2, 1]
];

function generateValid4x4(): number[][] {
  let grid = BASE_4X4.map(row => [...row]);

  // 1. Random digit permutation
  const digits = [1, 2, 3, 4];
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  const digitMap = new Map<number, number>();
  [1, 2, 3, 4].forEach((d, idx) => digitMap.set(d, digits[idx]));
  grid = grid.map(row => row.map(v => digitMap.get(v) || v));

  // 2. Randomly swap rows within band 1 (0, 1) and band 2 (2, 3)
  if (Math.random() > 0.5) [grid[0], grid[1]] = [grid[1], grid[0]];
  if (Math.random() > 0.5) [grid[2], grid[3]] = [grid[3], grid[2]];

  // 3. Randomly swap columns within stack 1 (0, 1) and stack 2 (2, 3)
  if (Math.random() > 0.5) {
    for (let r = 0; r < 4; r++) [grid[r][0], grid[r][1]] = [grid[r][1], grid[r][0]];
  }
  if (Math.random() > 0.5) {
    for (let r = 0; r < 4; r++) [grid[r][2], grid[r][3]] = [grid[r][3], grid[r][2]];
  }

  // 4. Random band swap
  if (Math.random() > 0.5) {
    [grid[0], grid[2]] = [grid[2], grid[0]];
    [grid[1], grid[3]] = [grid[3], grid[1]];
  }

  // 5. Random stack swap
  if (Math.random() > 0.5) {
    for (let r = 0; r < 4; r++) {
      [grid[r][0], grid[r][2]] = [grid[r][2], grid[r][0]];
      [grid[r][1], grid[r][3]] = [grid[r][3], grid[r][1]];
    }
  }

  return grid;
}

// ==========================================
// 6x6 SUDOKU GENERATOR (2 rows x 3 cols BLOCKS)
// ==========================================
const BASE_6X6: number[][] = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 1, 2, 3],
  [2, 3, 1, 5, 6, 4],
  [5, 6, 4, 2, 3, 1],
  [3, 1, 2, 6, 4, 5],
  [6, 4, 5, 3, 1, 2]
];

function generateValid6x6(): number[][] {
  let grid = BASE_6X6.map(row => [...row]);

  // 1. Random digit permutation
  const digits = [1, 2, 3, 4, 5, 6];
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  const digitMap = new Map<number, number>();
  [1, 2, 3, 4, 5, 6].forEach((d, idx) => digitMap.set(d, digits[idx]));
  grid = grid.map(row => row.map(v => digitMap.get(v) || v));

  // 2. Randomly swap rows within band 1 (0, 1), band 2 (2, 3), band 3 (4, 5)
  if (Math.random() > 0.5) [grid[0], grid[1]] = [grid[1], grid[0]];
  if (Math.random() > 0.5) [grid[2], grid[3]] = [grid[3], grid[2]];
  if (Math.random() > 0.5) [grid[4], grid[5]] = [grid[5], grid[4]];

  // 3. Randomly swap columns within stack 1 (0, 1, 2)
  const stack1Cols = [0, 1, 2];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [stack1Cols[i], stack1Cols[j]] = [stack1Cols[j], stack1Cols[i]];
  }
  const stack2Cols = [3, 4, 5];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [stack2Cols[i], stack2Cols[j]] = [stack2Cols[j], stack2Cols[i]];
  }
  const newCols = [...stack1Cols, ...stack2Cols];
  grid = grid.map(row => newCols.map(c => row[c]));

  // 4. Randomly swap stacks
  if (Math.random() > 0.5) {
    grid = grid.map(row => [row[3], row[4], row[5], row[0], row[1], row[2]]);
  }

  // 5. Randomly swap bands
  const bands = [0, 1, 2];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bands[i], bands[j]] = [bands[j], bands[i]];
  }
  const newGrid: number[][] = [];
  bands.forEach(b => {
    newGrid.push([...grid[b * 2]]);
    newGrid.push([...grid[b * 2 + 1]]);
  });
  grid = newGrid;

  return grid;
}

// Function to generate puzzle by removing numbers
function createSudokuPuzzle(size: SudokuSize, difficulty: SudokuDifficulty = 'easy'): { initial: number[][]; solution: number[][] } {
  const is4x4 = size === '4x4';
  const solution = is4x4 ? generateValid4x4() : generateValid6x6();
  const initial = solution.map(row => [...row]);

  const totalCells = is4x4 ? 16 : 36;
  
  // Clues count:
  // 4x4: Easy: 9 clues, Medium: 7 clues, Hard: 5 clues
  // 6x6: Easy: 20 clues, Medium: 16 clues, Hard: 12 clues
  let cluesToKeep = 0;
  if (is4x4) {
    cluesToKeep = difficulty === 'easy' ? 9 : difficulty === 'medium' ? 7 : 5;
  } else {
    cluesToKeep = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 16 : 12;
  }

  const cellsToRemove = totalCells - cluesToKeep;
  const positions: [number, number][] = [];
  const dim = is4x4 ? 4 : 6;
  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      positions.push([r, c]);
    }
  }

  // Shuffle positions
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  for (let i = 0; i < cellsToRemove; i++) {
    const [r, c] = positions[i];
    initial[r][c] = 0;
  }

  return { initial, solution };
}

export const SudokuGame: React.FC<SudokuGameProps> = ({
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students = [],
  currentGrade = 2,
  selectedStudentIds = [],
  onSelectStudentForPlayer,
  onOpenRosterModal,
  onQuestionAnswered,
  onGameCompleted
}) => {
  // Mode: 1 = Tek Kişilik, 2 = 2 Kişilik Kapışma
  const [playerMode, setPlayerMode] = useState<1 | 2>(1);
  const [selectedDockGrade, setSelectedDockGrade] = useState<number>(currentGrade || 2);

  useEffect(() => {
    if (currentGrade && [1, 2, 3, 4].includes(currentGrade)) {
      setSelectedDockGrade(currentGrade);
    }
  }, [currentGrade]);
  const [size, setSize] = useState<SudokuSize>('4x4');
  const [difficulty, setDifficulty] = useState<SudokuDifficulty>('easy');

  // Shared puzzle boards
  const [initialBoard, setInitialBoard] = useState<number[][]>([]);
  const [solutionBoard, setSolutionBoard] = useState<number[][]>([]);

  // Player 1 state
  const [board1, setBoard1] = useState<number[][]>([]);
  const [selectedCell1, setSelectedCell1] = useState<[number, number] | null>(null);
  const [score1, setScore1] = useState<number>(0);
  const [isCompleted1, setIsCompleted1] = useState<boolean>(false);

  // Player 2 state (for 2-Player mode)
  const [board2, setBoard2] = useState<number[][]>([]);
  const [selectedCell2, setSelectedCell2] = useState<[number, number] | null>(null);
  const [score2, setScore2] = useState<number>(0);
  const [isCompleted2, setIsCompleted2] = useState<boolean>(false);

  // 100-Second Continuous Countdown Timer
  const [timeLeft, setTimeLeft] = useState<number>(100);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [winner, setWinner] = useState<number | 'draw' | null>(null);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);

  const dim = size === '4x4' ? 4 : 6;
  const boxRows = 2;
  const boxCols = size === '4x4' ? 2 : 3;

  const triggerSound = useCallback((src: string) => {
    if (playMp3) playMp3(src);
  }, [playMp3]);

  // Assigned students
  const p1Student = selectedStudentIds[0] ? students.find(s => s.id === selectedStudentIds[0]) : null;
  const p2Student = selectedStudentIds[1] ? students.find(s => s.id === selectedStudentIds[1]) : null;

  // Initialize new game / puzzle
  const startNewGame = useCallback((targetSize = size, targetDiff = difficulty) => {
    const { initial, solution } = createSudokuPuzzle(targetSize, targetDiff);
    setInitialBoard(initial.map(r => [...r]));
    setSolutionBoard(solution.map(r => [...r]));

    setBoard1(initial.map(r => [...r]));
    setBoard2(initial.map(r => [...r]));

    setSelectedCell1(null);
    setSelectedCell2(null);

    setScore1(0);
    setScore2(0);

    setIsCompleted1(false);
    setIsCompleted2(false);

    setTimeLeft(100);
    setGameOver(false);
    setWinner(null);

    triggerSound('/op.mp3');
  }, [size, difficulty, triggerSound]);

  // Initial load & when size changes
  useEffect(() => {
    startNewGame(size, difficulty);
  }, [size, difficulty]);

  // 100-Second Countdown Timer effect
  useEffect(() => {
    if (gameOver) return;

    if (timeLeft <= 0) {
      triggerSound('/hata.mp3');
      setGameOver(true);

      // Determine winner based on score / correct cells
      if (playerMode === 1) {
        setWinner(0);
        onGameCompleted?.(0, 1);
      } else {
        if (score1 > score2) {
          setWinner(0);
          onGameCompleted?.(0, 2);
        } else if (score2 > score1) {
          setWinner(1);
          onGameCompleted?.(1, 2);
        } else {
          setWinner('draw');
          onGameCompleted?.(null, 2);
        }
      }
      return;
    }

    if (timeLeft <= 3 && timeLeft >= 1 && playMp3) {
      playMp3('/tek.mp3');
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [gameOver, timeLeft, playerMode, score1, score2, playMp3, triggerSound, onGameCompleted]);

  // Check if player board matches solution
  const checkIsBoardFullAndValid = (b: number[][]): boolean => {
    if (!solutionBoard.length) return false;
    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        if (b[r]?.[c] !== solutionBoard[r]?.[c]) {
          return false;
        }
      }
    }
    return true;
  };

  // Count correct filled cells
  const countFilledCorrect = (b: number[][]): number => {
    if (!solutionBoard.length) return 0;
    let count = 0;
    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        if (initialBoard[r]?.[c] === 0 && b[r]?.[c] === solutionBoard[r]?.[c]) {
          count++;
        }
      }
    }
    return count;
  };

  const totalEmptyCells = useMemo(() => {
    let count = 0;
    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        if (initialBoard[r]?.[c] === 0) count++;
      }
    }
    return count;
  }, [initialBoard, dim]);

  // Handle digit input for player
  const handleDigitInput = (playerIndex: 0 | 1, digit: number) => {
    if (gameOver) return;

    const selected = playerIndex === 0 ? selectedCell1 : selectedCell2;
    if (!selected) {
      triggerSound('/op.mp3');
      return;
    }

    const [r, c] = selected;

    // Locked initial clue
    if (initialBoard[r]?.[c] > 0) {
      triggerSound('/hata.mp3');
      return;
    }

    const isP1 = playerIndex === 0;
    const currentBoard = isP1 ? board1 : board2;
    const expected = solutionBoard[r]?.[c];
    const isCorrect = digit === expected;

    const newBoard = currentBoard.map(row => [...row]);
    newBoard[r][c] = digit;

    if (isCorrect) {
      triggerSound('/coin.mp3');
      onQuestionAnswered?.(true, playerIndex);

      if (isP1) {
        setBoard1(newBoard);
        setScore1(prev => prev + 10);
      } else {
        setBoard2(newBoard);
        setScore2(prev => prev + 10);
      }

      // Check for completion
      if (checkIsBoardFullAndValid(newBoard)) {
        triggerSound('/para.mp3');
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });

        if (isP1) {
          setIsCompleted1(true);
          setScore1(prev => prev + 50); // bonus for finishing first
          setWinner(0);
          setGameOver(true);
          onGameCompleted?.(0, playerMode);
        } else {
          setIsCompleted2(true);
          setScore2(prev => prev + 50);
          setWinner(1);
          setGameOver(true);
          onGameCompleted?.(1, playerMode);
        }
      }
    } else {
      triggerSound('/hata.mp3');
      onQuestionAnswered?.(false, playerIndex);

      // Still place digit or highlight error
      if (isP1) {
        setBoard1(newBoard);
      } else {
        setBoard2(newBoard);
      }
    }
  };

  // Handle erase cell
  const handleErase = (playerIndex: 0 | 1) => {
    if (gameOver) return;
    const selected = playerIndex === 0 ? selectedCell1 : selectedCell2;
    if (!selected) return;

    const [r, c] = selected;
    if (initialBoard[r]?.[c] > 0) return;

    triggerSound('/op.mp3');
    if (playerIndex === 0) {
      setBoard1(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = 0;
        return next;
      });
    } else {
      setBoard2(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = 0;
        return next;
      });
    }
  };

  // Render a player's Sudoku grid
  const renderSudokuGrid = (
    playerIndex: 0 | 1,
    board: number[][],
    selectedCell: [number, number] | null,
    onSelectCell: (r: number, c: number) => void
  ) => {
    const isP1 = playerIndex === 0;
    const themeBorder = isP1 ? 'border-[#3B82F6]' : 'border-[#F97316]';
    const themeSelected = isP1
      ? 'bg-[#DBEAFE] text-[#1D4ED8] ring-2 ring-[#1A73F8] border-2 border-[#1A73F8]'
      : 'bg-[#FFEDD5] text-[#C2410C] ring-2 ring-[#FF6B00] border-2 border-[#FF6B00]';

    return (
      <div className={`relative p-1.5 sm:p-2 rounded-2xl bg-white border-[2.5px] ${themeBorder} shadow-[0_10px_28px_rgba(15,23,42,0.14)] flex flex-col items-center justify-center shrink-0`}>
        <div
          className={`grid gap-1 sm:gap-1.5 p-1.5 sm:p-2 rounded-xl border ${
            isP1 ? 'bg-[#EFF6FF] border-[#BFDBFE]' : 'bg-[#FFF7ED] border-[#FED7AA]'
          }`}
          style={{
            gridTemplateColumns: `repeat(${dim}, minmax(0, 1fr))`
          }}
        >
          {Array.from({ length: dim }).map((_, r) =>
            Array.from({ length: dim }).map((_, c) => {
              const val = board[r]?.[c] || 0;
              const isLocked = initialBoard[r]?.[c] > 0;
              const isSelected = selectedCell?.[0] === r && selectedCell?.[1] === c;
              const isError = val > 0 && !isLocked && val !== solutionBoard[r]?.[c];
              const isCorrectFilled = val > 0 && !isLocked && val === solutionBoard[r]?.[c];

              // Box border classes
              const isRightBoxBorder = (c + 1) % boxCols === 0 && c + 1 < dim;
              const isBottomBoxBorder = (r + 1) % boxRows === 0 && r + 1 < dim;

              const cellSizes = dim === 4
                ? 'w-11 h-11 xs:w-12 xs:h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-xl sm:text-2xl md:text-3xl'
                : 'w-8 h-8 xs:w-9 xs:h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 text-base sm:text-lg md:text-xl';

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => onSelectCell(r, c)}
                  className={`relative flex items-center justify-center font-black rounded-lg transition-all cursor-pointer font-mono select-none ${cellSizes} ${
                    isSelected
                      ? themeSelected
                      : isLocked
                      ? isP1
                        ? 'bg-[#DBEAFE] text-[#14213D] border border-[#93C5FD] shadow-xs'
                        : 'bg-[#FFEDD5] text-[#14213D] border border-[#FDBA74] shadow-xs'
                      : isError
                      ? 'bg-rose-100 text-rose-700 border-2 border-rose-500 animate-pulse'
                      : isCorrectFilled
                      ? isP1
                        ? 'bg-[#1A73F8]/15 text-[#1D4ED8] border-2 border-[#3B82F6]'
                        : 'bg-[#FF6B00]/15 text-[#C2410C] border-2 border-[#F97316]'
                      : 'bg-white text-[#14213D] border border-[#CBD5E1] hover:bg-[#F3F8FF]'
                  } ${isRightBoxBorder ? (isP1 ? 'mr-1 sm:mr-1.5 border-r-[3px] border-r-[#3B82F6]' : 'mr-1 sm:mr-1.5 border-r-[3px] border-r-[#F97316]') : ''} ${
                    isBottomBoxBorder ? (isP1 ? 'mb-1 sm:mb-1.5 border-b-[3px] border-b-[#3B82F6]' : 'mb-1 sm:mb-1.5 border-b-[3px] border-b-[#F97316]') : ''
                  }`}
                >
                  {val > 0 ? val : ''}
                  {isLocked && (
                    <span className="absolute top-0.5 right-0.5 text-[8px] sm:text-[9px] opacity-45">
                      🔒
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // Render keypad for a player
  const renderKeypad = (playerIndex: 0 | 1) => {
    const isP1 = playerIndex === 0;
    const digits = Array.from({ length: dim }, (_, i) => i + 1);

    const btnColor = isP1
      ? 'bg-[#1A73F8] hover:bg-[#155FE0] border-[#60A5FA]'
      : 'bg-[#FF6B00] hover:bg-[#EA580C] border-[#FDBA74]';

    return (
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-2 flex-wrap max-w-sm">
        {digits.map(num => (
          <button
            key={num}
            type="button"
            onClick={() => handleDigitInput(playerIndex, num)}
            className={`w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-xl ${btnColor} text-white font-black text-base sm:text-lg md:text-xl shadow-md border active:scale-95 transition-transform flex items-center justify-center cursor-pointer`}
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleErase(playerIndex)}
          className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs sm:text-sm shadow-sm border-2 border-rose-300 active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
          title="Sil"
        >
          <Eraser size={18} />
        </button>
      </div>
    );
  };

  return (
    <div
      style={{ top: 'var(--app-header-height, 74px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] z-[200] flex flex-col font-sans select-none overflow-hidden bg-sky-100 text-[#14213D]"
    >
      {/* ÇOCUKLAR İÇİN CANLI, EĞLENCELİ ETKİNLİK ARKA PLANI (DOĞA GÖRSELİMİZ) */}
      <ActivityBackground theme="doga" />

      {/* 2. TOP HEADER BAR */}
      <header className="relative z-20 px-2 sm:px-4 py-1.5 bg-white/95 border-b-2 border-[#93C5FD] flex items-center justify-between shrink-0 shadow-sm gap-2">
        {/* LEFT: PREV, BACK, HOME, NEXT & TITLE */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onPrevActivity && (
            <button
              onClick={onPrevActivity}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#BFDBFE] transition cursor-pointer shadow-xs shrink-0"
              title="Önceki Etkinlik"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          <button
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#BFDBFE] transition cursor-pointer shadow-xs shrink-0"
            title="Geri Dön"
          >
            <ArrowLeft size={18} />
          </button>
          {onGoHome && (
            <button
              onClick={onGoHome}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#00B84B] hover:bg-[#16A34A] active:scale-95 text-white flex items-center justify-center border border-[#86EFAC] transition cursor-pointer shadow-sm shrink-0"
              title="Ana Sayfaya Dön"
            >
              <img src="/ana.webp" alt="Ana Sayfa" className="w-5 h-5 object-contain" />
            </button>
          )}
          {onNextActivity && (
            <button
              onClick={onNextActivity}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] flex items-center justify-center border border-[#BFDBFE] transition cursor-pointer shadow-xs shrink-0"
              title="Sonraki Etkinlik"
            >
              <ChevronRight size={18} />
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3F8FF] p-0.5 flex items-center justify-center shadow-xs border border-[#93C5FD] shrink-0">
              <img src="/MENUIKON/grid_icon_19.webp" alt="Sudoku" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col min-w-0">
              <h2 className="text-xs sm:text-sm font-black text-[#1D4ED8] tracking-wide uppercase truncate">
                Sudoku Zeka Oyunu
              </h2>
              <span className="text-[10px] text-slate-600 font-bold truncate hidden xs:inline-block">
                {size} • {playerMode === 1 ? '1 Oyuncu Tek' : '2 Oyuncu Kapışma'}
              </span>
            </div>
          </div>
        </div>

        {/* CENTER: MODE & SIZE CONTROLS & 100S TIMER */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Mode Switcher: 1P vs 2P */}
          <div className="flex items-center bg-[#F3F8FF] p-0.5 rounded-xl border border-[#BFDBFE] shrink-0">
            <button
              type="button"
              onClick={() => {
                if (playerMode !== 1) {
                  setPlayerMode(1);
                  startNewGame(size, difficulty);
                }
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-black transition-all flex items-center gap-1 cursor-pointer ${
                playerMode === 1
                  ? 'bg-[#1A73F8] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#1D4ED8]'
              }`}
            >
              <User size={13} />
              <span>1 Oyuncu</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (playerMode !== 2) {
                  setPlayerMode(2);
                  startNewGame(size, difficulty);
                }
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-black transition-all flex items-center gap-1 cursor-pointer ${
                playerMode === 2
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#EA580C]'
              }`}
            >
              <Users size={13} />
              <span>2 Oyuncu</span>
            </button>
          </div>

          {/* Size Switcher: 4x4 vs 6x6 */}
          <div className="flex items-center bg-[#F3F8FF] p-0.5 rounded-xl border border-[#BFDBFE] shrink-0">
            <button
              type="button"
              onClick={() => setSize('4x4')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                size === '4x4'
                  ? 'bg-[#1A73F8] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#1D4ED8]'
              }`}
            >
              4x4
            </button>
            <button
              type="button"
              onClick={() => setSize('6x6')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                size === '6x6'
                  ? 'bg-[#1A73F8] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#1D4ED8]'
              }`}
            >
              6x6
            </button>
          </div>

          {/* 100-Second Countdown Timer Capsule */}
          <div className={`px-2.5 sm:px-3 py-1 rounded-full font-mono font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-sm shrink-0 transition-all ${
            timeLeft <= 10
              ? 'bg-rose-600 text-white ring-2 ring-rose-300 animate-pulse'
              : 'bg-[#1E293B] text-white'
          }`}>
            <Clock size={14} className={timeLeft <= 10 ? 'text-white animate-spin' : 'text-sky-300'} />
            <span>{timeLeft}s</span>
          </div>
        </div>

        {/* RIGHT: REPLAY & HELP */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => startNewGame(size, difficulty)}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] active:scale-95 text-white flex items-center justify-center transition cursor-pointer shadow-sm"
            title="Yeniden Başlat (100s)"
          >
            <RotateCcw size={16} />
          </button>
          <button
            onClick={() => setShowRulesModal(true)}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3F8FF] hover:bg-[#DBEAFE] active:scale-95 text-[#1D4ED8] border border-[#BFDBFE] flex items-center justify-center transition cursor-pointer shadow-xs"
            title="Kurallar"
          >
            <HelpCircle size={16} />
          </button>
        </div>
      </header>

      {/* 3. MAIN ARENA */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-2 sm:p-4 overflow-y-auto no-scrollbar">
        {playerMode === 1 ? (
          /* 1 OYUNCU (TEK KİŞİLİK) ARENA */
          <div className="flex flex-col items-center justify-center gap-2.5 max-w-lg w-full my-auto rounded-3xl bg-[#F3F8FF]/95 border-[2.5px] border-[#3B82F6] shadow-[0_10px_28px_rgba(15,23,42,0.16)] p-3 sm:p-4">
            {/* Top Info pill with student details */}
            <div className="flex items-center justify-between w-full px-3 py-1.5 rounded-xl bg-white border border-[#BFDBFE] shadow-xs text-xs font-bold gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                {p1Student ? (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${p1Student.avatarBg || 'from-blue-500 to-sky-600'} text-white font-black text-xs flex items-center justify-center border border-[#93C5FD] shrink-0`}>
                      {p1Student.avatar}
                    </div>
                    <span className="text-[#1D4ED8] font-black truncate max-w-[130px] sm:max-w-[160px]">
                      {p1Student.name}
                    </span>
                  </div>
                ) : (
                  <span className="text-slate-600 text-[11px] font-bold flex items-center gap-1">
                    <User size={13} className="text-[#1A73F8]" />
                    <span>Öğrenci Seçin</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                <span className="text-emerald-700 flex items-center gap-1 text-[11px] font-bold">
                  <span>Kalan:</span>
                  <b className="text-[#14213D] font-mono text-xs">{totalEmptyCells - countFilledCorrect(board1)}</b>
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-white border-2 border-[#1E293B] text-[#1D4ED8] font-mono font-black text-xs">
                  {score1} P
                </span>
              </div>
            </div>

            {/* Sudoku Board */}
            {renderSudokuGrid(0, board1, selectedCell1, (r, c) => setSelectedCell1([r, c]))}

            {/* Numeric Keypad */}
            {renderKeypad(0)}
          </div>
        ) : (
          /* 2 OYUNCU KAPIŞMA YARIŞI ARENA */
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4 sm:gap-6 w-full max-w-5xl my-auto">
            {/* PLAYER 1 (SOL: MAVİ - 1. GRUP) */}
            <div className="flex-1 flex flex-col items-center p-2.5 sm:p-3.5 rounded-3xl bg-[#F3F8FF]/95 border-[2.5px] border-[#3B82F6] shadow-[0_10px_28px_rgba(15,23,42,0.16)] w-full max-w-md">
              <div className="flex items-center justify-between w-full mb-2 pb-1.5 border-b border-[#BFDBFE]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#1A73F8] text-white font-black flex items-center justify-center text-xs shadow-sm">
                    1
                  </div>
                  <div>
                    <h3 className="font-black text-xs sm:text-sm text-[#1D4ED8] uppercase tracking-wide">
                      {p1Student ? p1Student.name : '1. GRUP'}
                    </h3>
                    <p className="text-[10px] text-slate-600 font-bold">Mavi Takım</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-white border-2 border-[#1E293B] text-[#1D4ED8] font-mono font-black text-xs">
                    {score1} Puan
                  </span>
                  <span className="text-[11px] font-black text-slate-600">
                    {countFilledCorrect(board1)}/{totalEmptyCells}
                  </span>
                </div>
              </div>

              {renderSudokuGrid(0, board1, selectedCell1, (r, c) => setSelectedCell1([r, c]))}
              {renderKeypad(0)}
            </div>

            {/* VS CENTER BADGE */}
            <div className="shrink-0 flex lg:flex-col items-center justify-center gap-1">
              <div className="w-10 h-10 rounded-full bg-[#FF6B00] text-white font-black text-xs flex items-center justify-center shadow-md border-2 border-white">
                VS
              </div>
              <span className="text-[10px] text-[#14213D] bg-white/90 px-2 py-0.5 rounded-full border border-[#93C5FD] font-black uppercase tracking-wider hidden lg:block">
                Yarış
              </span>
            </div>

            {/* PLAYER 2 (SAĞ: TURUNCU - 2. GRUP) */}
            <div className="flex-1 flex flex-col items-center p-2.5 sm:p-3.5 rounded-3xl bg-[#FFF8EE]/95 border-[2.5px] border-[#F97316] shadow-[0_10px_28px_rgba(15,23,42,0.16)] w-full max-w-md">
              <div className="flex items-center justify-between w-full mb-2 pb-1.5 border-b border-[#FED7AA]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#FF6B00] text-white font-black flex items-center justify-center text-xs shadow-sm">
                    2
                  </div>
                  <div>
                    <h3 className="font-black text-xs sm:text-sm text-[#C2410C] uppercase tracking-wide">
                      {p2Student ? p2Student.name : '2. GRUP'}
                    </h3>
                    <p className="text-[10px] text-slate-600 font-bold">Turuncu Takım</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-white border-2 border-[#1E293B] text-[#C2410C] font-mono font-black text-xs">
                    {score2} Puan
                  </span>
                  <span className="text-[11px] font-black text-slate-600">
                    {countFilledCorrect(board2)}/{totalEmptyCells}
                  </span>
                </div>
              </div>

              {renderSudokuGrid(1, board2, selectedCell2, (r, c) => setSelectedCell2([r, c]))}
              {renderKeypad(1)}
            </div>
          </div>
        )}
      </main>

      {/* 4. ALT TARAFTA SINIF VE ÖĞRENCİ LİSTESİ DOCK */}
      <div className="w-full shrink-0 z-20 px-1 sm:px-2 pb-1 pt-0.5 mt-auto">
        {/* Sınıf Seçim Çubuğu (1, 2, 3, 4. Sınıf) */}
        <div className="flex items-center justify-between px-2.5 py-1 mb-1 max-w-7xl mx-auto flex-wrap gap-1 rounded-xl bg-white/90 border border-[#93C5FD] shadow-xs">
          <div className="flex items-center gap-1 sm:gap-1.5">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider mr-1 hidden xs:inline">Sınıf Listesi:</span>
            {[1, 2, 3, 4].map((g) => {
              const count = students.filter(s => s.grade === g).length;
              const isSelected = selectedDockGrade === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    triggerSound('/op.mp3');
                    setSelectedDockGrade(g);
                  }}
                  className={`px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-black transition-all cursor-pointer flex items-center gap-1 border ${
                    isSelected
                      ? 'bg-[#1A73F8] text-white border-[#1A73F8] shadow-sm'
                      : 'bg-[#F3F8FF] text-[#14213D] border-[#BFDBFE] hover:bg-[#DBEAFE]'
                  }`}
                  title={`${g}. Sınıf Öğrenci Listesini Göster`}
                >
                  <span>{g}. Sınıf</span>
                  {count > 0 && (
                    <span className={`text-[9px] px-1 py-0.1 rounded-full ${isSelected ? 'bg-white/25 text-white font-black' : 'bg-white text-[#1D4ED8] border border-[#BFDBFE]'}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {onOpenRosterModal && (
            <button
              type="button"
              onClick={() => {
                triggerSound('/op.mp3');
                onOpenRosterModal(selectedDockGrade);
              }}
              className="text-[10px] text-[#1D4ED8] hover:text-white font-black flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F3F8FF] hover:bg-[#1A73F8] border border-[#93C5FD] transition cursor-pointer"
              title="Öğrenci Listesini Düzenle"
            >
              <span>⚙️ {selectedDockGrade}. Sınıf Listesini Düzenle</span>
            </button>
          )}
        </div>

        <StudentAvatarDock
          students={students}
          currentGrade={selectedDockGrade}
          playerCount={playerMode}
          selectedStudentIds={selectedStudentIds}
          onSelectStudentForPlayer={onSelectStudentForPlayer || ((_pIdx, _sId) => {})}
          onOpenRosterModal={onOpenRosterModal}
          playMp3={triggerSound}
        />
      </div>

      {/* 5. GAME OVER & VICTORY MODAL */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-white border-[2.5px] border-[#3B82F6] shadow-[0_18px_48px_rgba(15,23,42,0.28)] p-6 flex flex-col items-center text-center text-[#14213D]">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FF6B00] flex items-center justify-center text-3xl sm:text-4xl shadow-md border-4 border-[#FED7AA] mb-3 animate-bounce">
              🏆
            </div>

            {/* Winning student badge */}
            {playerMode === 1 && p1Student && isCompleted1 && (
              <div className="flex items-center gap-2 mb-2 px-3 py-1 rounded-full bg-[#F3F8FF] border border-[#93C5FD]">
                <span className="text-base">{p1Student.avatar}</span>
                <span className="text-xs sm:text-sm font-black text-[#1D4ED8]">{p1Student.name}</span>
              </div>
            )}

            {playerMode === 2 && winner !== 'draw' && (
              <div className="flex items-center gap-2 mb-2 px-3 py-1 rounded-full bg-[#FFF8EE] border border-[#FDBA74]">
                <span className="text-base">{winner === 0 ? p1Student?.avatar || '🥇' : p2Student?.avatar || '🥈'}</span>
                <span className="text-xs sm:text-sm font-black text-[#C2410C]">
                  {winner === 0 ? (p1Student?.name || '1. GRUP (Mavi)') : (p2Student?.name || '2. GRUP (Turuncu)')}
                </span>
              </div>
            )}

            <h3 className="text-xl sm:text-2xl font-black text-[#14213D] tracking-wide uppercase">
              {playerMode === 1
                ? (isCompleted1 ? 'Tebrikler! Sudoku Tamamlandı!' : 'Süre Doldu!')
                : (winner === 'draw' ? 'Berabere!' : `${winner === 0 ? (p1Student ? p1Student.name : '1. GRUP') : (p2Student ? p2Student.name : '2. GRUP')} Kazandı!`)}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-bold mt-1 mb-4">
              {playerMode === 1
                ? `Toplam Skor: ${score1} Puan • ${100 - timeLeft} saniyede çözüldü`
                : `${p1Student ? p1Student.name : '1. Grup'}: ${score1} Puan • ${p2Student ? p2Student.name : '2. Grup'}: ${score2} Puan`}
            </p>

            <div className="flex items-center gap-3 w-full">
              <button
                type="button"
                onClick={() => startNewGame(size, difficulty)}
                className="flex-1 py-3 rounded-2xl bg-[#00B84B] hover:bg-[#16A34A] text-white font-black text-sm uppercase tracking-wider shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={16} />
                <span>Tekrar Oyna</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-2xl bg-[#F3F8FF] hover:bg-[#DBEAFE] text-[#1D4ED8] font-black text-sm uppercase tracking-wider border border-[#BFDBFE] transition active:scale-95 cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. RULES MODAL */}
      {showRulesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-md rounded-3xl bg-white border-[2.5px] border-[#3B82F6] p-5 sm:p-6 shadow-2xl text-left text-[#14213D]">
            <h3 className="text-lg font-black text-[#1D4ED8] mb-2 flex items-center gap-2">
              <HelpCircle size={20} className="text-[#1A73F8]" />
              <span>Sudoku Nasıl Oynanır?</span>
            </h3>
            <ul className="text-xs sm:text-sm text-slate-700 space-y-2 mb-5 list-disc pl-5 font-medium">
              <li><b>4x4 Modu:</b> Her satır, sütun ve 2x2'lik kutuda <b>1, 2, 3 ve 4</b> sayıları tam birer kez bulunmalıdır.</li>
              <li><b>6x6 Modu:</b> Her satır, sütun ve 2x3'lük kutuda <b>1, 2, 3, 4, 5 ve 6</b> sayıları tam birer kez bulunmalıdır.</li>
              <li><b>2 Kişilik Kapışma:</b> İki oyuncu aynı bulmaca üzerinde eş zamanlı yarışır! Doğru hücreler +10 puan, bulmacayı ilk bitiren +50 puan bonus alır.</li>
              <li><b>100 Saniye:</b> Süre dolmadan en çok doğru hücreyi yerleştiren veya bulmacayı tamamlayan şampiyon olur!</li>
            </ul>
            <button
              type="button"
              onClick={() => setShowRulesModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#1A73F8] hover:bg-[#155FE0] text-white font-black text-xs uppercase tracking-wider shadow cursor-pointer transition active:scale-95"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

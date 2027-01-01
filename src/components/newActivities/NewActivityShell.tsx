import React from 'react';
import { ChevronLeft, ChevronRight, Home, RotateCcw } from 'lucide-react';
import type { Student } from '../../types/student';
import { StudentAvatarDock } from '../StudentAvatarDock';
import { ActivityBackground } from '../ActivityBackground';

interface NewActivityShellProps {
  title: string;
  subject: string;
  grade: number;
  score?: number;
  progressLabel?: string;
  onClose: () => void;
  onGoHome: () => void;
  onPrevActivity?: () => void;
  onNextActivity?: () => void;
  onReset?: () => void;
  headerCenter?: React.ReactNode;
  headerRight?: React.ReactNode;
  students?: Student[];
  selectedStudentIds?: (string | null)[];
  onSelectStudentForPlayer?: (pIdx: number, id: string | null) => void;
  onOpenRoster?: () => void;
  backgroundClassName?: string;
  maxWidthClassName?: string;
  children: React.ReactNode;
}

export const NewActivityShell: React.FC<NewActivityShellProps> = ({
  title,
  subject,
  grade,
  score,
  progressLabel,
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  onReset,
  headerCenter,
  headerRight,
  students = [],
  selectedStudentIds = [null, null, null],
  onSelectStudentForPlayer,
  onOpenRoster,
  maxWidthClassName = 'max-w-6xl',
  children,
}) => {
  return (
    <div
      style={{ top: 'var(--app-header-height, 68px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] md:top-[68px] z-30 flex flex-col overflow-hidden select-none"
    >
      <ActivityBackground theme="doga" />

      {/* Ana Zihinden Toplama çerçeveli etkinlik kartı */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col px-2 sm:px-4 pt-2 pb-1.5 overflow-hidden">
        <div
          className={`${maxWidthClassName} w-full mx-auto flex-1 min-h-0 flex flex-col rounded-2xl sm:rounded-3xl bg-[#F3F8FF] border-[2.5px] border-[#3B82F6] shadow-[0_10px_28px_rgba(15,23,42,0.16)] overflow-hidden`}
        >
          {/* Beyaz Üst Şerit */}
          <header className="relative z-20 shrink-0 bg-white border-b-2 border-[#93C5FD] px-2.5 sm:px-4 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-2">
            {/* Sol gezinme + başlık */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              {onPrevActivity && (
                <button
                  type="button"
                  onClick={onPrevActivity}
                  className="p-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] transition cursor-pointer"
                  title="Önceki Etkinlik"
                  aria-label="Önceki Etkinlik"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-2.5 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] font-extrabold text-xs sm:text-sm flex items-center gap-1 transition cursor-pointer"
                title="Menüye Dön"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Geri</span>
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="p-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] transition cursor-pointer"
                title="Ana Sayfa"
                aria-label="Ana Sayfa"
              >
                <Home className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              {onNextActivity && (
                <button
                  type="button"
                  onClick={onNextActivity}
                  className="p-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] transition cursor-pointer"
                  title="Sonraki Etkinlik"
                  aria-label="Sonraki Etkinlik"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}

              <div className="pl-2 border-l-2 border-[#DBEAFE] min-w-0 hidden md:block">
                <h1 className="text-sm lg:text-base font-black text-[#1D4ED8] leading-tight truncate">
                  {title}
                </h1>
                <p className="text-[11px] font-bold text-slate-500 leading-tight">
                  {`${grade}. Sınıf · ${subject}`}
                </p>
              </div>
            </div>

            {/* Orta özel sekmeler / kontroller */}
            {headerCenter && <div className="flex items-center gap-1.5 flex-wrap">{headerCenter}</div>}

            {/* Sağ skor, ilerleme, sıfırla */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {headerRight}
              {progressLabel && (
                <span className="px-2.5 py-1 rounded-full bg-[#1E293B] text-white text-xs sm:text-sm font-black tabular-nums">
                  {progressLabel}
                </span>
              )}
              {typeof score === 'number' && (
                <div className="bg-white border-2 border-[#1E293B] rounded-lg px-2.5 py-0.5 flex flex-col items-center justify-center min-w-[46px] shadow-xs">
                  <span className="text-[8px] font-black uppercase tracking-wider text-slate-500 leading-none">PUAN</span>
                  <span className="text-sm sm:text-base font-black leading-tight text-[#1D4ED8] tabular-nums">{score}</span>
                </div>
              )}
              {onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  className="p-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] transition cursor-pointer"
                  title="Yeniden Başlat"
                  aria-label="Yeniden Başlat"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </header>

          {/* Ana içerik — ferah açık zemin */}
          <main className="relative z-10 flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-2.5 sm:py-3 text-[#14213D]">
            <div className="h-full">{children}</div>
          </main>
        </div>
      </div>

      {/* Sınıf öğrenci avatar seçici */}
      {onSelectStudentForPlayer && (
        <div className="relative z-20 w-full shrink-0 px-1 sm:px-2 pb-0.5">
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
    </div>
  );
};

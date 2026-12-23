import React from 'react';
import { ChevronLeft, ChevronRight, Home, RotateCcw, Trophy } from 'lucide-react';
import type { Student } from '../../types/student';
import { StudentAvatarDock } from '../StudentAvatarDock';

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
  backgroundClassName = 'bg-slate-50',
  maxWidthClassName = 'max-w-6xl',
  children,
}) => {
  return (
    <div
      style={{ top: 'var(--app-header-height, 68px)' }}
      className={`fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] md:top-[68px] z-30 flex flex-col overflow-hidden select-none ${backgroundClassName}`}
    >
      {/* Üst araç çubuğu */}
      <header className="relative z-20 shrink-0 px-2 sm:px-4 pt-2 pb-1.5">
        <div className={`${maxWidthClassName} mx-auto bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-2.5 sm:px-4 py-1.5 sm:py-2 shadow-sm flex flex-wrap items-center justify-between gap-2`}>
          {/* Sol gezinme + başlık */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            {onPrevActivity && (
              <button
                type="button"
                onClick={onPrevActivity}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
                title="Önceki Etkinlik"
                aria-label="Önceki Etkinlik"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs sm:text-sm flex items-center gap-1 transition cursor-pointer"
              title="Menüye Dön"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Geri</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="p-2 rounded-xl bg-slate-100 hover:bg-amber-50 text-amber-600 border border-slate-200 hover:border-amber-300 transition cursor-pointer"
              title="Ana Sayfa"
              aria-label="Ana Sayfa"
            >
              <Home className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            {onNextActivity && (
              <button
                type="button"
                onClick={onNextActivity}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
                title="Sonraki Etkinlik"
                aria-label="Sonraki Etkinlik"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            <div className="pl-2 border-l border-slate-200 min-w-0 hidden md:block">
              <h1 className="text-sm lg:text-base font-black text-slate-900 leading-tight truncate">
                {title}
              </h1>
              <p className="text-[11px] font-semibold text-slate-500 leading-tight">
                {`${grade}. Sınıf · ${subject}`}
              </p>
            </div>
          </div>

          {/* Orta özel sekmeler / kontroller */}
          {headerCenter && <div className="flex items-center gap-1.5 flex-wrap">{headerCenter}</div>}

          {/* Sağ skor, ilerleme, sıfırla */}
          <div className="flex items-center gap-2 sm:gap-3">
            {headerRight}
            {progressLabel && (
              <span className="text-xs sm:text-sm font-black text-slate-700 tabular-nums">
                {progressLabel}
              </span>
            )}
            {typeof score === 'number' && (
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-black text-amber-600 tabular-nums">
                <Trophy className="w-4 h-4" />
                {score}
              </span>
            )}
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
                title="Yeniden Başlat"
                aria-label="Yeniden Başlat"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Ana içerik */}
      <main className="relative z-10 flex-1 overflow-y-auto px-2 sm:px-4 pb-4 pt-1">
        <div className={`${maxWidthClassName} mx-auto h-full`}>{children}</div>
      </main>

      {/* Sınıf öğrenci avatar seçici (varsa) */}
      {students.length > 0 && onSelectStudentForPlayer && (
        <div className="fixed bottom-3 left-3 z-30 hidden lg:block">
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

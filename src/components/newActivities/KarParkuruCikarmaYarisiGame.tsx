import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Maximize2,
  Minimize2,
  RotateCcw,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { StudentAvatarDock } from '../StudentAvatarDock';
import { useAppLanguage } from '../../utils/appLanguage';
import type { NewActivityCommonProps } from './newActivitiesRegistry';

const GAME_IFRAME_BASE = '/assets/aistudio/cikarma-yarisi_9477a1a6.html';
const LITE_MODE_STORAGE_KEY = 'kar_parkuru_lite_mode';

const formatShortStudentName = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  const secondInitial = Array.from(parts[1])[0]?.toLocaleUpperCase('tr') || '';
  return secondInitial ? `${parts[0]} ${secondInitial}.` : parts[0];
};

export const KarParkuruCikarmaYarisiGame: React.FC<NewActivityCommonProps> = ({
  grade = 2,
  onClose,
  onGoHome,
  onPrevActivity,
  onNextActivity,
  playMp3,
  students = [],
  selectedStudentIds = [null, null, null],
  onSelectStudentForPlayer,
  onOpenRoster,
  onAnswerRecorded,
  onGameCompleted,
}) => {
  const { lang } = useAppLanguage();
  const isEn = lang === 'en';

  const [playerCount, setPlayerCount] = useState<1 | 2 | 3>(3);
  const [liteMode, setLiteMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LITE_MODE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [resetKey, setResetKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const playerNames = useMemo<[string, string, string]>(() => {
    const resolveName = (idx: number): string => {
      const sid = selectedStudentIds[idx];
      if (!sid) return '';
      const found = students.find((s) => s.id === sid);
      return found ? formatShortStudentName(found.name) : '';
    };
    return [resolveName(0), resolveName(1), resolveName(2)];
  }, [selectedStudentIds, students]);

  const hasSelectedStudents = useMemo(
    () => selectedStudentIds.slice(0, playerCount).some(Boolean),
    [selectedStudentIds, playerCount]
  );

  const latestSyncRef = useRef({ playerCount, playerNames, liteMode });
  latestSyncRef.current = { playerCount, playerNames, liteMode };

  const iframeSrc = useMemo(() => {
    const { playerCount: cnt, playerNames: names, liteMode: lite } = latestSyncRef.current;
    const params = new URLSearchParams();
    params.set('cnt', String(cnt));
    if (lite) params.set('lite', '1');
    names.forEach((n, i) => {
      if (n) params.set(`n${i}`, n);
    });
    return `${GAME_IFRAME_BASE}?${params.toString()}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const syncToIframe = useCallback(
    (cnt: 1 | 2 | 3, names: [string, string, string], lite: boolean) => {
      try {
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: 'KAR_PARKURU_SYNC',
            cnt,
            names,
            lite,
          },
          '*'
        );
      } catch {
        // Ignore cross-frame messaging issues if iframe is not ready yet
      }
    },
    []
  );

  const focusGameFrame = useCallback(() => {
    try {
      iframeRef.current?.contentWindow?.focus();
    } catch {
      // Ignore cross-frame focus issues if any
    }
  }, []);

  useEffect(() => {
    syncToIframe(playerCount, playerNames, liteMode);
  }, [playerCount, playerNames, liteMode, syncToIframe]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'KAR_PARKURU_READY') {
        syncToIframe(
          latestSyncRef.current.playerCount,
          latestSyncRef.current.playerNames,
          latestSyncRef.current.liteMode
        );
      } else if (data.type === 'KAR_PARKURU_ANSWER') {
        const pIdx = typeof data.playerIdx === 'number' ? data.playerIdx : 0;
        onAnswerRecorded?.(Boolean(data.isCorrect), pIdx);
      } else if (data.type === 'KAR_PARKURU_COMPLETE') {
        const winnerIdx = typeof data.winnerIdx === 'number' ? data.winnerIdx : -1;
        const pCount =
          typeof data.playerCount === 'number'
            ? data.playerCount
            : latestSyncRef.current.playerCount;
        onGameCompleted?.(winnerIdx, pCount);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [syncToIframe, onAnswerRecorded, onGameCompleted]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(focusGameFrame, 80);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, [focusGameFrame]);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await stageRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked inside embedded preview iframes
    }
  }, []);

  const handleRestart = useCallback(() => {
    playMp3?.('/op.mp3');
    setResetKey((prev) => prev + 1);
  }, [playMp3]);

  const handlePlayerCountChange = useCallback(
    (cnt: 1 | 2 | 3) => {
      playMp3?.('/op.mp3');
      setPlayerCount(cnt);
    },
    [playMp3]
  );

  const handleToggleLiteMode = useCallback(() => {
    playMp3?.('/op.mp3');
    setLiteMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LITE_MODE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, [playMp3]);

  const handleClearSelectedStudents = useCallback(() => {
    if (!onSelectStudentForPlayer) return;
    playMp3?.('/op.mp3');
    onSelectStudentForPlayer(0, null);
    onSelectStudentForPlayer(1, null);
    onSelectStudentForPlayer(2, null);
  }, [onSelectStudentForPlayer, playMp3]);

  const handleIframeLoad = useCallback(() => {
    syncToIframe(
      latestSyncRef.current.playerCount,
      latestSyncRef.current.playerNames,
      latestSyncRef.current.liteMode
    );
    focusGameFrame();
  }, [syncToIframe, focusGameFrame]);

  return (
    <div
      style={{ top: 'var(--app-header-height, 68px)' }}
      className="fixed inset-x-0 bottom-0 top-[52px] sm:top-[60px] md:top-[68px] z-30 flex flex-col overflow-hidden select-none bg-gradient-to-b from-sky-200 via-sky-100 to-slate-100"
    >
      {/* Üst Kontrol Çubuğu */}
      <header className="relative z-20 shrink-0 px-2 sm:px-3 pt-1.5 pb-1">
        <div className="w-full max-w-[1680px] mx-auto bg-white/95 border border-slate-200 rounded-2xl px-2 sm:px-3.5 py-1.5 shadow-sm flex items-center justify-between gap-2">
          {/* Sol: Gezinme + Başlık */}
          <div className="flex items-center gap-1.5 min-w-0">
            {onPrevActivity && (
              <button
                type="button"
                onClick={onPrevActivity}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
                title={isEn ? 'Previous Activity' : 'Önceki Etkinlik'}
                aria-label={isEn ? 'Previous Activity' : 'Önceki Etkinlik'}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-xs flex items-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Back' : 'Geri'}</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-amber-50 text-amber-600 border border-slate-200 hover:border-amber-300 transition cursor-pointer shrink-0"
              title={isEn ? 'Home' : 'Ana Sayfa'}
              aria-label={isEn ? 'Home' : 'Ana Sayfa'}
            >
              <Home className="w-4 h-4" />
            </button>
            {onNextActivity && (
              <button
                type="button"
                onClick={onNextActivity}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-700 border border-slate-200 transition cursor-pointer shrink-0"
                title={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
                aria-label={isEn ? 'Next Activity' : 'Sonraki Etkinlik'}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <div className="hidden xl:flex items-center gap-2 pl-2.5 ml-1 border-l border-slate-200 min-w-0">
              <span className="text-lg leading-none" aria-hidden="true">
                ⛷️
              </span>
              <h1 className="text-sm xl:text-base font-extrabold text-slate-900 truncate">
                {isEn ? 'Snow Track: Subtraction Race' : 'Kar Parkuru: Çıkarma Yarışı'}
              </h1>
            </div>
          </div>

          {/* Orta: Üstten 1, 2, 3 Kişi Seçimi + İsimleri Temizle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-xl p-0.5 gap-0.5"
              role="group"
              aria-label={isEn ? 'Player count' : 'Oyuncu sayısı'}
            >
              {([1, 2, 3] as const).map((cnt) => {
                const active = playerCount === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => handlePlayerCountChange(cnt)}
                    aria-pressed={active}
                    className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                    }`}
                  >
                    {cnt === 1 ? (
                      <User className="w-3.5 h-3.5" />
                    ) : (
                      <Users className="w-3.5 h-3.5" />
                    )}
                    <span>{isEn ? `${cnt}P` : `${cnt} Kişi`}</span>
                  </button>
                );
              })}
            </div>

            {onSelectStudentForPlayer && hasSelectedStudents && (
              <button
                type="button"
                onClick={handleClearSelectedStudents}
                className="px-2 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs flex items-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
                title={isEn ? 'Clear selected students' : 'Seçili öğrenci isimlerini temizle'}
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {isEn ? 'Clear Names' : 'İsimleri Temizle'}
                </span>
              </button>
            )}
          </div>

          {/* Sağ: Hafif Mod (Akıllı Tahta), Tam Ekran & Yeniden Başlat */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleLiteMode}
              aria-pressed={liteMode}
              className={`px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 border ${
                liteMode
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 shadow-sm'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
              }`}
              title={
                isEn
                  ? 'Lite Mode for Smartboards (reduces animations for higher FPS)'
                  : 'Pardus / Akıllı Tahta Hafif Modu (ağaç/kar efektlerini kapatır, akıcılığı artırır)'
              }
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isEn
                  ? liteMode
                    ? 'Lite: ON'
                    : 'Lite Mode'
                  : liteMode
                    ? 'Hafif Mod: Açık'
                    : 'Hafif Mod'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
              title={isFullscreen ? (isEn ? 'Exit Fullscreen' : 'Tam Ekrandan Çık') : (isEn ? 'Fullscreen' : 'Tam Ekran')}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? (isEn ? 'Exit' : 'Küçült') : (isEn ? 'Fullscreen' : 'Tam Ekran')}
              </span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
              title={isEn ? 'Restart Game' : 'Oyunu Yeniden Başlat'}
              aria-label={isEn ? 'Restart Game' : 'Oyunu Yeniden Başlat'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Restart' : 'Yenile'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Oyun Alanı */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-[1680px] mx-auto px-2 sm:px-3 pb-1 pt-0.5 flex flex-col">
        <div
          ref={stageRef}
          onClick={focusGameFrame}
          className="relative flex-1 min-h-0 w-full rounded-2xl sm:rounded-3xl overflow-hidden border-2 border-sky-300/90 bg-[#8fd0f5] shadow-[0_10px_28px_rgba(15,23,42,0.18)]"
        >
          <iframe
            key={resetKey}
            ref={iframeRef}
            src={iframeSrc}
            title="Kar Parkuru: Çıkarma Yarışı"
            onLoad={handleIframeLoad}
            allow="fullscreen; autoplay"
            className="w-full h-full border-0 block"
          />
        </div>
      </main>

      {/* En Altta Sınıf Öğrenci Listesi (1–3 karakter için sırayla seçim) */}
      {onSelectStudentForPlayer && (
        <div className="relative z-20 w-full shrink-0 px-1.5 sm:px-2.5 pb-1">
          <StudentAvatarDock
            students={students}
            currentGrade={grade}
            selectedStudentIds={selectedStudentIds}
            onSelectStudentForPlayer={onSelectStudentForPlayer}
            onOpenRosterModal={() => onOpenRoster?.()}
            playerCount={playerCount}
            playMp3={playMp3}
          />
        </div>
      )}
    </div>
  );
};

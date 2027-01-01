import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ChevronDown,
  ChevronUp,
  Star,
  Trash2,
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
} from 'lucide-react';
import { Student } from '../types/student';
import { User } from '../firebase';
import {
  ClassBehaviorState,
  computeGradeBehaviorSummaries,
  loadClassBehaviorFromCloud,
  loadClassBehaviorLocal,
  saveClassBehaviorLocal,
  subscribeClassBehaviorLocalUpdates,
} from '../utils/classBehaviorStore';
import { MonsterAvatarSVG, getStudentMonsterAvatar } from '../data/classAvatarIcons';
import {
  CustomAvatarLibrary,
  getCustomAvatarLibrarySync,
  hydrateCustomAvatarLibrary,
  subscribeCustomClassAvatars,
} from '../utils/customClassAvatars';

interface ClassBehaviorStatsPanelProps {
  currentGrade: number;
  gradeStudents: Student[];
  currentUser?: User | null;
  onOpenClassBehavior?: (grade: number) => void;
}

export const ClassBehaviorStatsPanel: React.FC<ClassBehaviorStatsPanelProps> = ({
  currentGrade,
  gradeStudents,
  currentUser,
  onOpenClassBehavior,
}) => {
  const [behaviorState, setBehaviorState] = useState<ClassBehaviorState>(() =>
    loadClassBehaviorLocal(currentUser?.uid)
  );
  const [expandedArchiveId, setExpandedArchiveId] = useState<string | null>(null);
  const [confirmDeleteArchiveId, setConfirmDeleteArchiveId] = useState<string | null>(null);
  const [customAvatarLibrary, setCustomAvatarLibrary] = useState<CustomAvatarLibrary>(() =>
    getCustomAvatarLibrarySync()
  );

  useEffect(() => {
    setBehaviorState(loadClassBehaviorLocal(currentUser?.uid));
    if (currentUser?.uid) {
      void loadClassBehaviorFromCloud(currentUser.uid, currentUser.email).then((remote) => {
        if (remote) setBehaviorState(remote);
      });
    }
    let active = true;
    void hydrateCustomAvatarLibrary().then((lib) => {
      if (active) setCustomAvatarLibrary(lib);
    });
    const unsubAvatars = subscribeCustomClassAvatars((lib) => {
      if (active) setCustomAvatarLibrary(lib);
    });
    const unsubBehavior = subscribeClassBehaviorLocalUpdates((updated) => {
      setBehaviorState(updated);
    });
    return () => {
      active = false;
      unsubAvatars();
      unsubBehavior();
    };
  }, [currentUser?.uid, currentUser?.email]);

  const liveSummary = useMemo(
    () => computeGradeBehaviorSummaries(behaviorState.events, gradeStudents, currentGrade),
    [behaviorState.events, gradeStudents, currentGrade]
  );

  const sortedLiveList = useMemo(
    () =>
      liveSummary.list
        .slice()
        .sort((a, b) => b.netPoints - a.netPoints || a.studentName.localeCompare(b.studentName, 'tr')),
    [liveSummary.list]
  );

  const gradeArchives = useMemo(
    () =>
      behaviorState.archives
        .filter((a) => a.grade === currentGrade)
        .slice()
        .sort((a, b) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime()),
    [behaviorState.archives, currentGrade]
  );

  // İlk arşivi otomatik açık göster
  useEffect(() => {
    if (gradeArchives.length > 0 && !expandedArchiveId) {
      setExpandedArchiveId(gradeArchives[0].id);
    }
  }, [gradeArchives, expandedArchiveId]);

  const handleDeleteArchive = (archiveId: string) => {
    const nextState: ClassBehaviorState = {
      ...behaviorState,
      archives: behaviorState.archives.filter((a) => a.id !== archiveId),
      updatedAt: new Date().toISOString(),
    };
    setBehaviorState(nextState);
    saveClassBehaviorLocal(nextState, currentUser?.uid);
    setConfirmDeleteArchiveId(null);
    if (expandedArchiveId === archiveId) setExpandedArchiveId(null);
  };

  return (
    <div className="space-y-4 pb-3">
      {/* ÜST ÖZET KARTLARI */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="bg-gradient-to-b from-violet-950/90 to-slate-950/95 border border-violet-400/50 rounded-xl p-2.5 text-center shadow">
          <div className="flex items-center justify-center gap-1 text-violet-300 font-bold text-[10px] sm:text-xs">
            <Star size={13} className="text-amber-300" />
            <span>Aktif Sınıf Net Puanı</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white tabular-nums mt-0.5">
            {liveSummary.totalNetPoints}
          </div>
        </div>

        <div className="bg-gradient-to-b from-emerald-950/90 to-slate-950/95 border border-emerald-400/50 rounded-xl p-2.5 text-center shadow">
          <div className="flex items-center justify-center gap-1 text-emerald-300 font-bold text-[10px] sm:text-xs">
            <TrendingUp size={13} />
            <span>Aktif Artı Puan</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-300 tabular-nums mt-0.5">
            +{liveSummary.totalPositivePoints}
          </div>
        </div>

        <div className="bg-gradient-to-b from-rose-950/90 to-slate-950/95 border border-rose-400/50 rounded-xl p-2.5 text-center shadow">
          <div className="flex items-center justify-center gap-1 text-rose-300 font-bold text-[10px] sm:text-xs">
            <TrendingDown size={13} />
            <span>Aktif Eksi Puan</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-rose-300 tabular-nums mt-0.5">
            -{liveSummary.totalNegativePoints}
          </div>
        </div>

        <div className="bg-gradient-to-b from-amber-950/90 to-slate-950/95 border border-amber-400/50 rounded-xl p-2.5 text-center shadow">
          <div className="flex items-center justify-center gap-1 text-amber-300 font-bold text-[10px] sm:text-xs">
            <Archive size={13} />
            <span>Kaydedilen Eski Dönem</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-300 tabular-nums mt-0.5">
            {gradeArchives.length}
          </div>
        </div>
      </div>

      {/* BÖLÜM 1: SIFIRLANAN ESKİ DÖNEM ARŞİVLERİ */}
      <div className="rounded-2xl bg-slate-950/75 border border-amber-400/35 p-3 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Archive size={16} className="text-amber-300 shrink-0" />
            <h3 className="font-black text-xs sm:text-sm text-amber-200">
              {currentGrade}. Sınıf Sıfırlanan Eski Puan Arşivi ({gradeArchives.length})
            </h3>
          </div>
          {onOpenClassBehavior && (
            <button
              type="button"
              onClick={() => onOpenClassBehavior(currentGrade)}
              className="px-3 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Users size={13} />
              <span>Sınıf Ekranına Git</span>
            </button>
          )}
        </div>

        {gradeArchives.length === 0 ? (
          <div className="rounded-xl bg-slate-900/70 border border-slate-700/60 p-4 text-center text-xs sm:text-sm text-purple-200/75">
            Henüz sıfırlanmış eski dönem kaydı yok. Sınıf ekranında{' '}
            <strong className="text-amber-300">Puanlar → Puanları Sıfırla &amp; Arşivle</strong>{' '}
            dediğinizde tüm öğrencilerin eski puanları burada saklanır.
          </div>
        ) : (
          <div className="space-y-2">
            {gradeArchives.map((arch) => {
              const isOpen = expandedArchiveId === arch.id;
              const dateFormatted = new Date(arch.archivedAt).toLocaleString('tr-TR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={arch.id}
                  className="rounded-xl bg-slate-900/85 border border-purple-400/25 overflow-hidden"
                >
                  <div className="px-3 py-2.5 flex items-center justify-between gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedArchiveId((prev) => (prev === arch.id ? null : arch.id))
                      }
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                        <Calendar size={15} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs sm:text-sm text-white truncate">
                          {arch.label}
                        </div>
                        <div className="text-[10px] sm:text-xs text-purple-200/70 flex items-center gap-2 flex-wrap tabular-nums">
                          <span>{dateFormatted}</span>
                          <span>·</span>
                          <span>{arch.studentSnapshots.length} öğrenci</span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="text-xs font-extrabold text-emerald-300">
                        +{arch.totalPositivePoints}
                      </span>
                      <span className="text-xs font-extrabold text-rose-300">
                        -{arch.totalNegativePoints}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-violet-600/80 text-white text-xs font-black">
                        Net: {arch.totalNetPoints}
                      </span>

                      {confirmDeleteArchiveId === arch.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteArchive(arch.id)}
                            className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Sil
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteArchiveId(null)}
                            className="px-2 py-0.5 rounded bg-slate-700 text-slate-200 text-[10px] font-bold cursor-pointer"
                          >
                            İptal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteArchiveId(arch.id)}
                          className="p-1 rounded-lg text-purple-300/60 hover:text-rose-400 cursor-pointer"
                          title="Bu arşivi sil"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedArchiveId((prev) => (prev === arch.id ? null : arch.id))
                        }
                        className="p-1 rounded-lg text-purple-200 hover:bg-white/10 cursor-pointer"
                      >
                        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-purple-400/20 px-3 py-2.5 bg-slate-950/60 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="text-purple-200/70 border-b border-purple-400/20">
                            <th className="py-1.5 pr-2 font-bold">#</th>
                            <th className="py-1.5 pr-2 font-bold">Öğrenci</th>
                            <th className="py-1.5 px-2 font-bold text-right">Artı (+)</th>
                            <th className="py-1.5 px-2 font-bold text-right">Eksi (-)</th>
                            <th className="py-1.5 px-2 font-bold text-right">Net Puan</th>
                            <th className="py-1.5 pl-3 font-bold">Beceri Özeti</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-400/10">
                          {arch.studentSnapshots.map((st, idx) => (
                            <tr key={st.studentId} className="hover:bg-white/5">
                              <td className="py-1.5 pr-2 text-purple-300/70 font-bold tabular-nums">
                                {idx + 1}
                              </td>
                              <td className="py-1.5 pr-2 font-extrabold text-white whitespace-nowrap">
                                {st.studentName}
                              </td>
                              <td className="py-1.5 px-2 text-right font-bold text-emerald-300 tabular-nums">
                                +{st.positivePoints}
                              </td>
                              <td className="py-1.5 px-2 text-right font-bold text-rose-300 tabular-nums">
                                -{st.negativePoints}
                              </td>
                              <td className="py-1.5 px-2 text-right font-black tabular-nums">
                                <span
                                  className={
                                    st.netPoints > 0
                                      ? 'text-emerald-300'
                                      : st.netPoints < 0
                                      ? 'text-rose-300'
                                      : 'text-slate-400'
                                  }
                                >
                                  {st.netPoints}
                                </span>
                              </td>
                              <td className="py-1.5 pl-3 text-purple-100/80">
                                {st.skillBreakdown.length === 0 ? (
                                  <span className="text-slate-500">—</span>
                                ) : (
                                  <div className="flex items-center gap-2 flex-wrap">
                                    {st.skillBreakdown.slice(0, 4).map((b) => (
                                      <span
                                        key={b.skillId}
                                        className="text-[11px] whitespace-nowrap"
                                      >
                                        {b.emoji} {b.name} ({b.count}×)
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* BÖLÜM 2: AKTİF DÖNEM CANLI ÖĞRENCİ PUANLARI */}
      <div className="rounded-2xl bg-slate-950/75 border border-purple-400/30 p-3 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star size={16} className="text-emerald-300 shrink-0" />
            <h3 className="font-black text-xs sm:text-sm text-white">
              {currentGrade}. Sınıf Aktif Dönem Puan Tablosu ({sortedLiveList.length} Öğrenci)
            </h3>
          </div>
        </div>

        {sortedLiveList.length === 0 ? (
          <div className="rounded-xl bg-slate-900/60 p-4 text-center text-xs text-purple-200/70">
            Bu sınıfta kayıtlı öğrenci bulunmuyor.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-purple-200/70 border-b border-purple-400/20">
                  <th className="py-1.5 pr-2 font-bold">#</th>
                  <th className="py-1.5 pr-2 font-bold">Öğrenci</th>
                  <th className="py-1.5 px-2 font-bold text-right">Artı (+)</th>
                  <th className="py-1.5 px-2 font-bold text-right">Eksi (-)</th>
                  <th className="py-1.5 px-2 font-bold text-right">Net Puan</th>
                  <th className="py-1.5 pl-3 font-bold">Son Beceriler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-400/10">
                {sortedLiveList.map((st, idx) => {
                  const av = getStudentMonsterAvatar(
                    st.studentId,
                    st.studentName,
                    behaviorState.studentAvatarMap,
                    customAvatarLibrary
                  );
                  return (
                    <tr key={st.studentId} className="hover:bg-white/5">
                      <td className="py-2 pr-2 font-bold text-purple-300/70 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2 pr-2">
                        <div className="flex items-center gap-2">
                          <MonsterAvatarSVG avatar={av} size={28} className="shrink-0" />
                          <span className="font-extrabold text-white whitespace-nowrap">
                            {st.studentName}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 px-2 text-right font-bold text-emerald-300 tabular-nums">
                        +{st.positivePoints}
                      </td>
                      <td className="py-2 px-2 text-right font-bold text-rose-300 tabular-nums">
                        -{st.negativePoints}
                      </td>
                      <td className="py-2 px-2 text-right font-black tabular-nums">
                        <span
                          className={`inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full text-xs ${
                            st.netPoints > 0
                              ? 'bg-emerald-600/80 text-white'
                              : st.netPoints < 0
                              ? 'bg-rose-600/80 text-white'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {st.netPoints}
                        </span>
                      </td>
                      <td className="py-2 pl-3 text-purple-100/80">
                        {st.skillBreakdown.length === 0 ? (
                          <span className="text-slate-500">Henüz puan yok</span>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            {st.skillBreakdown.slice(0, 4).map((b) => (
                              <span key={b.skillId} className="text-[11px] whitespace-nowrap">
                                {b.emoji} {b.name} ({b.count}×)
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

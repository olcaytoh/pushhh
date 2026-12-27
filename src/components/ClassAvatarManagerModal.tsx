import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  FolderOpen,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Student } from '../types/student';
import {
  ClassMonsterAvatar,
  MonsterAvatarSVG,
  getCustomClassMonsterAvatars,
  getEffectiveBuiltInAvatars,
  getStudentMonsterAvatar,
} from '../data/classAvatarIcons';
import {
  CANONICAL_AVATAR_SIZE,
  CustomAvatarLibrary,
  addCustomAvatarsFromFiles,
  deleteCustomAvatar,
  deleteCustomAvatarFolder,
  replaceBuiltInAvatarImage,
  replaceCustomAvatarImage,
  resetAllBuiltInAvatarOverrides,
  resetBuiltInAvatarOverride,
} from '../utils/customClassAvatars';
import { formatStudentGivenName } from '../utils/classBehaviorStore';

interface ClassAvatarManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  classLabel: string;
  students: Student[];
  studentAvatarMap: Record<string, string>;
  classAvatarMap: Record<string, ClassMonsterAvatar>;
  customLibrary: CustomAvatarLibrary;
  initialStudentId?: string | null;
  onAssignStudentAvatar: (studentId: string, avatarId: string) => void;
  onBulkAssignAvatars: (assignments: Record<string, string>) => void;
  onResetClassAvatars: () => void;
  playMp3?: (path: string) => void;
}

type SourceFilter = 'all' | 'custom' | 'builtin' | `folder:${string}`;

export const ClassAvatarManagerModal: React.FC<ClassAvatarManagerModalProps> = ({
  isOpen,
  onClose,
  classLabel,
  students,
  studentAvatarMap,
  classAvatarMap,
  customLibrary,
  initialStudentId,
  onAssignStudentAvatar,
  onBulkAssignAvatars,
  onResetClassAvatars,
  playMp3,
}) => {
  const [focusedStudentId, setFocusedStudentId] = useState<string | null>(
    initialStudentId || students[0]?.id || null
  );
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [autoDistributeOnFolder, setAutoDistributeOnFolder] = useState(true);
  const [processingState, setProcessingState] = useState<{
    label: string;
    done: number;
    total: number;
  } | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [replaceTarget, setReplaceTarget] = useState<{
    id: string;
    isCustom: boolean;
    label: string;
  } | null>(null);

  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const filesInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const quickStudentUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialStudentId && students.some((s) => s.id === initialStudentId)) {
      setFocusedStudentId(initialStudentId);
    } else if (!focusedStudentId || !students.some((s) => s.id === focusedStudentId)) {
      setFocusedStudentId(students[0]?.id || null);
    }
    setStatusNotice(null);
  }, [isOpen, initialStudentId, students]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const customAvatars = useMemo(
    () => getCustomClassMonsterAvatars(customLibrary),
    [customLibrary]
  );

  const builtInAvatars = useMemo(
    () => getEffectiveBuiltInAvatars(customLibrary),
    [customLibrary]
  );

  const folderNames = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of customLibrary.customAvatars) {
      if (item.folderName && !seen.has(item.folderName)) {
        seen.add(item.folderName);
        list.push(item.folderName);
      }
    }
    return list;
  }, [customLibrary.customAvatars]);

  const visibleAvatars = useMemo(() => {
    if (sourceFilter === 'custom') return customAvatars;
    if (sourceFilter === 'builtin') return builtInAvatars;
    if (sourceFilter.startsWith('folder:')) {
      const targetFolder = sourceFilter.slice('folder:'.length);
      return customAvatars.filter((a) => a.folderName === targetFolder);
    }
    return [...customAvatars, ...builtInAvatars];
  }, [sourceFilter, customAvatars, builtInAvatars]);

  const focusedStudent = useMemo(
    () => students.find((s) => s.id === focusedStudentId) || null,
    [students, focusedStudentId]
  );

  const focusedStudentAvatar = useMemo(() => {
    if (!focusedStudent) return null;
    return (
      classAvatarMap[focusedStudent.id] ||
      getStudentMonsterAvatar(
        focusedStudent.id,
        focusedStudent.name,
        studentAvatarMap,
        customLibrary
      )
    );
  }, [focusedStudent, classAvatarMap, studentAvatarMap, customLibrary]);

  const overriddenBuiltInCount = Object.keys(customLibrary.builtInOverrides).length;

  const showNotice = (kind: 'success' | 'error', text: string) => {
    setStatusNotice({ kind, text });
  };

  const distributeAvatarsToClass = (
    pool: ClassMonsterAvatar[],
    shuffleOrder = false
  ) => {
    if (students.length === 0 || pool.length === 0) return;
    const source = shuffleOrder
      ? [...pool].sort(() => Math.random() - 0.5)
      : pool;
    const assignments: Record<string, string> = {};
    students.forEach((stu, idx) => {
      assignments[stu.id] = source[idx % source.length].id;
    });
    onBulkAssignAvatars(assignments);
    playMp3?.('/dogru.mp3');
  };

  const handleFolderSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    e.target.value = '';

    // İlk dosyanın göreli yolundan klasör adını al (ör. "Hayvanlar/01.png" -> "Hayvanlar")
    const firstRel = (files[0] as File & { webkitRelativePath?: string }).webkitRelativePath || '';
    const extractedFolder = firstRel.includes('/')
      ? firstRel.split('/')[0].trim()
      : `Klasör ${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
    const folderName = extractedFolder || 'Seçilen Klasör';

    setProcessingState({
      label: `"${folderName}" klasöründeki görseller ${CANONICAL_AVATAR_SIZE}×${CANONICAL_AVATAR_SIZE} boyutuna uyarlanıyor...`,
      done: 0,
      total: files.length,
    });

    try {
      const { added, skipped } = await addCustomAvatarsFromFiles(files, {
        folderName,
        onProgress: (done, total) => {
          setProcessingState({
            label: `"${folderName}" klasöründeki görseller eşit boyuta uyarlanıyor...`,
            done,
            total,
          });
        },
      });

      if (added.length === 0) {
        showNotice(
          'error',
          'Seçilen klasörde desteklenen görsel (PNG, JPG, WebP) bulunamadı.'
        );
        return;
      }

      setSourceFilter(`folder:${folderName}`);

      if (autoDistributeOnFolder && students.length > 0) {
        const assignments: Record<string, string> = {};
        students.forEach((stu, idx) => {
          assignments[stu.id] = added[idx % added.length].id;
        });
        onBulkAssignAvatars(assignments);
        playMp3?.('/dogru.mp3');
        showNotice(
          'success',
          `"${folderName}" klasöründen ${added.length} görsel eşit boyutta eklendi ve ${students.length} öğrenciye otomatik atandı.${
            skipped > 0 ? ` (${skipped} görsel olmayan dosya atlandı)` : ''
          }`
        );
      } else {
        playMp3?.('/dogru.mp3');
        showNotice(
          'success',
          `"${folderName}" klasöründen ${added.length} görsel otomatik boyutlandırılarak eklendi.`
        );
      }
    } catch {
      showNotice('error', 'Klasördeki görseller işlenirken bir hata oluştu.');
    } finally {
      setProcessingState(null);
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    e.target.value = '';

    setProcessingState({
      label: `Görseller ${CANONICAL_AVATAR_SIZE}×${CANONICAL_AVATAR_SIZE} standart boyuta uyarlanıyor...`,
      done: 0,
      total: files.length,
    });

    try {
      const { added, skipped } = await addCustomAvatarsFromFiles(files, {
        onProgress: (done, total) => {
          setProcessingState({
            label: `Görseller standart boyuta uyarlanıyor...`,
            done,
            total,
          });
        },
      });

      if (added.length === 0) {
        showNotice('error', 'Seçilen dosya geçerli bir görsel olarak okunamadı.');
        return;
      }

      // Tek görsel seçildiyse ve aktif öğrenci varsa hemen o öğrenciye ata
      if (added.length === 1 && focusedStudent) {
        onAssignStudentAvatar(focusedStudent.id, added[0].id);
        playMp3?.('/dogru.mp3');
        showNotice(
          'success',
          `Görsel otomatik boyutlandırıldı ve ${formatStudentGivenName(focusedStudent.name)} için atandı.`
        );
      } else {
        setSourceFilter('custom');
        playMp3?.('/dogru.mp3');
        showNotice(
          'success',
          `${added.length} görsel otomatik boyutlandırılarak karakter kütüphanesine eklendi.${
            skipped > 0 ? ` (${skipped} dosya atlandı)` : ''
          }`
        );
      }
    } catch {
      showNotice('error', 'Görseller yüklenirken hata oluştu.');
    } finally {
      setProcessingState(null);
    }
  };

  const handleQuickStudentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !focusedStudent) return;

    setProcessingState({
      label: `${formatStudentGivenName(focusedStudent.name)} için görsel boyutlandırılıyor...`,
      done: 0,
      total: 1,
    });

    try {
      const { added } = await addCustomAvatarsFromFiles([file]);
      if (added.length > 0) {
        onAssignStudentAvatar(focusedStudent.id, added[0].id);
        playMp3?.('/dogru.mp3');
        showNotice(
          'success',
          `${formatStudentGivenName(focusedStudent.name)} karakteri yeni görselle (otomatik eşit boyutta) değiştirildi.`
        );
      } else {
        showNotice('error', 'Görsel okunamadı. PNG, JPG veya WebP dosyası seçin.');
      }
    } catch {
      showNotice('error', 'Görsel işlenirken bir hata oluştu.');
    } finally {
      setProcessingState(null);
    }
  };

  const handleReplaceExistingSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !replaceTarget) return;

    setProcessingState({
      label: `"${replaceTarget.label}" görseli güncelleniyor...`,
      done: 0,
      total: 1,
    });

    try {
      if (replaceTarget.isCustom) {
        await replaceCustomAvatarImage(replaceTarget.id, file);
      } else {
        await replaceBuiltInAvatarImage(replaceTarget.id, file);
      }
      playMp3?.('/dogru.mp3');
      showNotice(
        'success',
        `"${replaceTarget.label}" görseli otomatik eşit boyuta uyarlanarak değiştirildi.`
      );
    } catch {
      showNotice('error', 'Görsel değiştirilemedi. Geçerli bir görsel seçin.');
    } finally {
      setReplaceTarget(null);
      setProcessingState(null);
    }
  };

  if (!isOpen) return null;

  const activeFolderFilter = sourceFilter.startsWith('folder:')
    ? sourceFilter.slice('folder:'.length)
    : null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 top-[var(--app-header-height,60px)] z-[165] bg-slate-950/60 flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[88vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gizli dosya/klasör seçiciler */}
        <input
          ref={folderInputRef}
          type="file"
          accept="image/*"
          multiple
          {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
          onChange={(e) => void handleFolderSelected(e)}
          className="hidden"
        />
        <input
          ref={filesInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => void handleFilesSelected(e)}
          className="hidden"
        />
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => void handleReplaceExistingSelected(e)}
          className="hidden"
        />
        <input
          ref={quickStudentUploadRef}
          type="file"
          accept="image/*"
          onChange={(e) => void handleQuickStudentUpload(e)}
          className="hidden"
        />

        {/* ÜST BAŞLIK */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 bg-gradient-to-r from-violet-50 via-white to-sky-50 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
              Sınıf Karakterleri · Klasörden &amp; Bilgisayardan Değiştir
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Eklenen her görsel otomatik olarak{' '}
              <span className="font-bold text-violet-700">
                {CANONICAL_AVATAR_SIZE}×{CANONICAL_AVATAR_SIZE} px
              </span>{' '}
              standart karakter boyutuna ve hizasına uyarlanır.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            aria-label="Kapat"
          >
            <X size={18} />
          </button>
        </div>

        {/* YÜKLEME VE KLASÖR AKSİYON ÇUBUĞU */}
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={Boolean(processingState)}
              onClick={() => {
                playMp3?.('/op.mp3');
                folderInputRef.current?.click();
              }}
              className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <FolderOpen size={16} />
              <span>Klasörden Karakter Seti Seç</span>
            </button>

            <button
              type="button"
              disabled={Boolean(processingState)}
              onClick={() => {
                playMp3?.('/op.mp3');
                filesInputRef.current?.click();
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <ImagePlus size={16} />
              <span>Bilgisayardan Görsel Ekle</span>
            </button>

            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoDistributeOnFolder}
                onChange={(e) => setAutoDistributeOnFolder(e.target.checked)}
                className="w-4 h-4 rounded accent-violet-600 cursor-pointer"
              />
              <span>Klasör seçilince {classLabel} öğrencilerine otomatik dağıt</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            {overriddenBuiltInCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  void resetAllBuiltInAvatarOverrides();
                  playMp3?.('/op.mp3');
                  showNotice('success', 'Değiştirilen hazır karakter görselleri orijinaline döndürüldü.');
                }}
                className="px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Bilgisayardan değiştirilmiş hazır karakterleri orijinaline döndür"
              >
                <RotateCcw size={13} />
                <span>Hazırları Sıfırla ({overriddenBuiltInCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onResetClassAvatars();
                playMp3?.('/op.mp3');
                showNotice('success', `${classLabel} karakter dağılımı varsayılan haline döndürüldü.`);
              }}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Aktif sınıftaki öğrencilerin karakter atamalarını varsayılana döndür"
            >
              <RotateCcw size={13} />
              <span>Sınıfı Varsayılana Döndür</span>
            </button>
          </div>
        </div>

        {/* İLERLEME / BİLDİRİM BANDI */}
        {processingState && (
          <div className="px-5 py-2.5 bg-violet-50 border-b border-violet-200 flex items-center justify-between gap-3 text-xs font-bold text-violet-900 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <RefreshCw size={14} className="animate-spin text-violet-600 shrink-0" />
              <span className="truncate">{processingState.label}</span>
            </div>
            <span className="tabular-nums shrink-0">
              {processingState.done} / {processingState.total}
            </span>
          </div>
        )}

        {statusNotice && !processingState && (
          <div
            className={`px-5 py-2 border-b flex items-center justify-between gap-2 text-xs font-bold shrink-0 ${
              statusNotice.kind === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <span>{statusNotice.text}</span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="p-0.5 rounded hover:bg-black/5 cursor-pointer"
              aria-label="Mesajı kapat"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* AKTİF SINIF ÖĞRENCİ SEÇİM ŞERİDİ */}
        {students.length > 0 && (
          <div className="px-5 py-2.5 border-b border-slate-200 bg-white shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-extrabold text-slate-800">
                  1. Öğrenci seçin, 2. aşağıdan karaktere dokunun:
                </span>
                {focusedStudent && focusedStudentAvatar && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 text-xs font-extrabold">
                    <MonsterAvatarSVG avatar={focusedStudentAvatar} size={20} />
                    <span>{formatStudentGivenName(focusedStudent.name)}</span>
                  </span>
                )}
              </div>

              {focusedStudent && (
                <button
                  type="button"
                  disabled={Boolean(processingState)}
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    quickStudentUploadRef.current?.click();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Upload size={13} />
                  <span>
                    {formatStudentGivenName(focusedStudent.name)} için Bilgisayardan Seç
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {students.map((stu) => {
                const av =
                  classAvatarMap[stu.id] ||
                  getStudentMonsterAvatar(stu.id, stu.name, studentAvatarMap, customLibrary);
                const selected = focusedStudentId === stu.id;
                return (
                  <button
                    key={stu.id}
                    type="button"
                    onClick={() => {
                      playMp3?.('/op.mp3');
                      setFocusedStudentId(stu.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl border inline-flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                      selected
                        ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-violet-300 hover:bg-violet-50'
                    }`}
                  >
                    <MonsterAvatarSVG avatar={av} size={24} />
                    <span className="text-xs font-bold whitespace-nowrap">
                      {formatStudentGivenName(stu.name)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* KAYNAK / KLASÖR FİLTRELERİ + TOPLU DAĞITIM */}
        <div className="px-5 py-2.5 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                sourceFilter === 'all'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Tümü ({customAvatars.length + builtInAvatars.length})
            </button>

            <button
              type="button"
              onClick={() => setSourceFilter('custom')}
              className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                sourceFilter === 'custom'
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-emerald-50'
              }`}
            >
              Eklenenler ({customAvatars.length})
            </button>

            {folderNames.map((fn) => {
              const count = customAvatars.filter((a) => a.folderName === fn).length;
              const filterId: SourceFilter = `folder:${fn}`;
              return (
                <button
                  key={fn}
                  type="button"
                  onClick={() => setSourceFilter(filterId)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    sourceFilter === filterId
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'bg-white border-violet-200 text-violet-800 hover:bg-violet-50'
                  }`}
                >
                  <FolderOpen size={12} />
                  <span className="max-w-[140px] truncate">{fn}</span>
                  <span>({count})</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSourceFilter('builtin')}
              className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                sourceFilter === 'builtin'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Hazır Karakterler ({builtInAvatars.length})
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {visibleAvatars.length > 0 && students.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    distributeAvatarsToClass(visibleAvatars, false);
                    showNotice(
                      'success',
                      `Listelenen ${visibleAvatars.length} karakter ${classLabel} öğrencilerine sırayla dağıtıldı.`
                    );
                  }}
                  className="px-3 py-1 rounded-lg bg-violet-100 hover:bg-violet-200 text-violet-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Check size={13} />
                  <span>Bu Seti Sınıfa Dağıt</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    distributeAvatarsToClass(visibleAvatars, true);
                    showNotice(
                      'success',
                      `Listelenen karakterler ${classLabel} öğrencilerine rastgele dağıtıldı.`
                    );
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  title="Rastgele dağıt"
                >
                  <Shuffle size={13} />
                  <span>Karıştır</span>
                </button>
              </>
            )}

            {activeFolderFilter && (
              <button
                type="button"
                onClick={() => {
                  void deleteCustomAvatarFolder(activeFolderFilter);
                  setSourceFilter('all');
                  playMp3?.('/op.mp3');
                  showNotice('success', `"${activeFolderFilter}" klasör seti silindi.`);
                }}
                className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                title="Bu klasördeki tüm eklenen karakterleri sil"
              >
                <Trash2 size={13} />
                <span>Klasörü Sil</span>
              </button>
            )}
          </div>
        </div>

        {/* KARAKTER IZGARASI */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 bg-slate-50/30">
          {visibleAvatars.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center mb-3">
                <FolderOpen size={26} />
              </div>
              <p className="text-sm font-bold text-slate-700">
                Henüz bu bölümde yüklenmiş görsel yok.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Yukarıdaki &ldquo;Klasörden Karakter Seti Seç&rdquo; veya &ldquo;Bilgisayardan Görsel Ekle&rdquo; butonlarıyla ekleyebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-2.5">
              {visibleAvatars.map((av) => {
                const isSelectedForStudent = focusedStudentAvatar?.id === av.id;
                return (
                  <div
                    key={av.id}
                    className={`group relative rounded-2xl border p-2 flex flex-col items-center justify-between transition-all bg-white ${
                      isSelectedForStudent
                        ? 'border-violet-600 bg-violet-50/70 ring-2 ring-violet-300 shadow-sm'
                        : 'border-slate-200 hover:border-violet-300 hover:shadow-xs'
                    }`}
                  >
                    {/* Ana tıklama: odaklanan öğrenciye ata */}
                    <button
                      type="button"
                      onClick={() => {
                        if (focusedStudent) {
                          onAssignStudentAvatar(focusedStudent.id, av.id);
                          playMp3?.('/op.mp3');
                          showNotice(
                            'success',
                            `${formatStudentGivenName(focusedStudent.name)} → "${av.label}" olarak güncellendi.`
                          );
                        }
                      }}
                      className="w-full flex flex-col items-center cursor-pointer"
                      title={
                        focusedStudent
                          ? `${formatStudentGivenName(focusedStudent.name)} için "${av.label}" karakterini seç`
                          : av.label
                      }
                    >
                      <div className="w-full flex items-center justify-center pt-1 pb-1">
                        <MonsterAvatarSVG avatar={av} size={64} />
                      </div>
                      <span className="w-full text-[11px] font-bold text-slate-700 truncate text-center leading-tight">
                        {av.label}
                      </span>
                    </button>

                    {/* Alt mini butonlar: Görseli Bilgisayardan Değiştir + Sil / Sıfırla */}
                    <div className="w-full mt-1.5 pt-1.5 border-t border-slate-100 flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceTarget({
                            id: av.id,
                            isCustom: Boolean(av.isCustom),
                            label: av.label,
                          });
                          replaceInputRef.current?.click();
                        }}
                        className="flex-1 py-1 px-1.5 rounded-lg bg-slate-100 hover:bg-violet-100 text-slate-600 hover:text-violet-700 text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        title="Bu karakterin görselini bilgisayardan yeni görselle değiştir"
                      >
                        <Upload size={10} />
                        <span>Değiştir</span>
                      </button>

                      {av.isCustom ? (
                        <button
                          type="button"
                          onClick={() => {
                            void deleteCustomAvatar(av.id);
                            playMp3?.('/op.mp3');
                          }}
                          className="p-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer transition-colors"
                          title="Karakteri sil"
                          aria-label={`${av.label} sil`}
                        >
                          <Trash2 size={11} />
                        </button>
                      ) : av.isOverridden ? (
                        <button
                          type="button"
                          onClick={() => {
                            void resetBuiltInAvatarOverride(av.id);
                            playMp3?.('/op.mp3');
                          }}
                          className="p-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer transition-colors"
                          title="Orijinal görsele dön"
                          aria-label={`${av.label} sıfırla`}
                        >
                          <RotateCcw size={11} />
                        </button>
                      ) : null}
                    </div>

                    {isSelectedForStudent && (
                      <span
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center shadow"
                        title="Seçili öğrencinin aktif karakteri"
                      >
                        <Check size={11} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

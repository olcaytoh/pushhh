import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FolderOpen,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  Trash2,
  Upload,
  Users,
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
  const [studentQuery, setStudentQuery] = useState('');
  const [autoAdvanceStudent, setAutoAdvanceStudent] = useState(true);
  const [mobileStudentsExpanded, setMobileStudentsExpanded] = useState(true);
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
  const studentListScrollRef = useRef<HTMLDivElement | null>(null);
  const avatarGridScrollRef = useRef<HTMLDivElement | null>(null);
  const studentBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialStudentId && students.some((s) => s.id === initialStudentId)) {
      setFocusedStudentId(initialStudentId);
    } else if (!focusedStudentId || !students.some((s) => s.id === focusedStudentId)) {
      setFocusedStudentId(students[0]?.id || null);
    }
    setStudentQuery('');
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

  // Odaklanan öğrenciyi dikey öğrenci listesinde görünür tut
  useEffect(() => {
    if (!isOpen || !focusedStudentId) return;
    const btn = studentBtnRefs.current[focusedStudentId];
    if (btn) {
      btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [isOpen, focusedStudentId]);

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

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return students;
    return students.filter((s) => s.name.toLocaleLowerCase('tr-TR').includes(q));
  }, [students, studentQuery]);

  const focusedStudentIndex = useMemo(
    () => students.findIndex((s) => s.id === focusedStudentId),
    [students, focusedStudentId]
  );

  const focusedStudent = useMemo(
    () => (focusedStudentIndex >= 0 ? students[focusedStudentIndex] : null),
    [students, focusedStudentIndex]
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

  const stepFocusedStudent = (delta: -1 | 1) => {
    if (students.length === 0) return;
    playMp3?.('/op.mp3');
    const currentIdx = focusedStudentIndex >= 0 ? focusedStudentIndex : 0;
    const nextIdx = (currentIdx + delta + students.length) % students.length;
    setFocusedStudentId(students[nextIdx].id);
  };

  const advanceToNextStudentIfEnabled = (assignedStudentId: string) => {
    if (!autoAdvanceStudent || students.length <= 1) return;
    const idx = students.findIndex((s) => s.id === assignedStudentId);
    if (idx >= 0 && idx < students.length - 1) {
      setFocusedStudentId(students[idx + 1].id);
    }
  };

  const scrollContainerBy = (
    ref: React.RefObject<HTMLDivElement | null>,
    deltaY: number
  ) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ top: deltaY, behavior: 'smooth' });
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
        const assignedStudent = focusedStudent;
        onAssignStudentAvatar(assignedStudent.id, added[0].id);
        advanceToNextStudentIfEnabled(assignedStudent.id);
        playMp3?.('/dogru.mp3');
        showNotice(
          'success',
          `Görsel otomatik boyutlandırıldı ve ${formatStudentGivenName(assignedStudent.name)} için atandı.`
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

    const assignedStudent = focusedStudent;
    setProcessingState({
      label: `${formatStudentGivenName(assignedStudent.name)} için görsel boyutlandırılıyor...`,
      done: 0,
      total: 1,
    });

    try {
      const { added } = await addCustomAvatarsFromFiles([file]);
      if (added.length > 0) {
        onAssignStudentAvatar(assignedStudent.id, added[0].id);
        advanceToNextStudentIfEnabled(assignedStudent.id);
        playMp3?.('/dogru.mp3');
        showNotice(
          'success',
          `${formatStudentGivenName(assignedStudent.name)} karakteri yeni görselle (otomatik eşit boyutta) değiştirildi.`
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
      className="fixed inset-x-0 bottom-0 top-[var(--app-header-height,60px)] z-[165] bg-slate-950/60 flex items-center justify-center p-2 sm:p-3.5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl h-[90vh] max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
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
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3 bg-gradient-to-r from-violet-50 via-white to-sky-50 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
              Sınıf Karakterleri · {classLabel}
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Eklenen her görsel otomatik olarak{' '}
              <span className="font-bold text-violet-700">
                {CANONICAL_AVATAR_SIZE}×{CANONICAL_AVATAR_SIZE} px
              </span>{' '}
              standart karakter boyutuna uyarlanır.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            aria-label="Kapat"
          >
            <X size={20} />
          </button>
        </div>

        {/* YÜKLEME VE KLASÖR AKSİYON ÇUBUĞU */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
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
              <span>Klasör seçilince sınıfa otomatik dağıt</span>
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
              <span>Varsayılana Döndür</span>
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

        {/* ANA İKİ BÖLMELİ ALAN (YATAY KAYDIRMA YOK — AKILLI TAHTA DOSTU) */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* SOL PANEL: ÖĞRENCİLER (ÇOK SATIRLI IZGARA + ÖNCEKİ/SONRAKİ + YUKARI/AŞAĞI) */}
          {students.length > 0 && (
            <aside className="w-full md:w-[330px] lg:w-[370px] shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/70 flex flex-col min-h-0 max-h-[36vh] md:max-h-none">
              {/* Öğrenci paneli başlık & hızlı Önceki/Sonraki */}
              <div className="px-3.5 py-2.5 border-b border-slate-200 bg-white shrink-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                    <Users size={15} className="text-violet-600" />
                    <span>Öğrenciler ({students.length})</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {focusedStudentIndex >= 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 text-[11px] font-extrabold tabular-nums">
                        {focusedStudentIndex + 1} / {students.length}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setMobileStudentsExpanded((v) => !v)}
                      className="md:hidden px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{mobileStudentsExpanded ? 'Gizle' : 'Listeyi Aç'}</span>
                      {mobileStudentsExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>
                </div>

                {/* Akıllı tahta için büyük Önceki / Sonraki öğrenci butonları */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepFocusedStudent(-1)}
                    className="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-violet-100 active:bg-violet-200 text-slate-800 hover:text-violet-900 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <ChevronLeft size={16} />
                    <span>Önceki Öğrenci</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepFocusedStudent(1)}
                    className="py-2 px-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-xs"
                  >
                    <span>Sonraki Öğrenci</span>
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Seçince otomatik sonrakine geç + arama */}
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoAdvanceStudent}
                      onChange={(e) => setAutoAdvanceStudent(e.target.checked)}
                      className="w-4 h-4 rounded accent-violet-600 cursor-pointer"
                    />
                    <span>Karakter seçince sonrakine geç</span>
                  </label>
                </div>

                {students.length > 8 && (
                  <div className="relative">
                    <Search
                      size={14}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                      type="text"
                      value={studentQuery}
                      onChange={(e) => setStudentQuery(e.target.value)}
                      placeholder="Öğrenci ara..."
                      className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-violet-500"
                    />
                    {studentQuery && (
                      <button
                        type="button"
                        onClick={() => setStudentQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label="Aramayı temizle"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* ÇOK SATIRLI DİKEY ÖĞRENCİ IZGARASI (ASLA YANA KAYDIRMA YOK) */}
              <div
                ref={studentListScrollRef}
                className={`${
                  mobileStudentsExpanded ? 'block' : 'hidden md:block'
                } flex-1 min-h-0 overflow-y-auto p-2.5`}
              >
                {filteredStudents.length === 0 ? (
                  <p className="text-xs font-semibold text-slate-400 text-center py-6">
                    Aramaya uygun öğrenci bulunamadı.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-1.5">
                    {filteredStudents.map((stu) => {
                      const originalIndex = students.findIndex((s) => s.id === stu.id);
                      const av =
                        classAvatarMap[stu.id] ||
                        getStudentMonsterAvatar(stu.id, stu.name, studentAvatarMap, customLibrary);
                      const selected = focusedStudentId === stu.id;
                      return (
                        <button
                          key={stu.id}
                          ref={(el) => {
                            studentBtnRefs.current[stu.id] = el;
                          }}
                          type="button"
                          onClick={() => {
                            playMp3?.('/op.mp3');
                            setFocusedStudentId(stu.id);
                          }}
                          className={`px-2 py-2 rounded-xl border text-left flex items-center gap-2 min-w-0 transition-all cursor-pointer ${
                            selected
                              ? 'bg-violet-600 border-violet-600 text-white shadow-sm ring-2 ring-violet-300'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-violet-300 hover:bg-violet-50/70'
                          }`}
                        >
                          <div className="relative shrink-0">
                            <MonsterAvatarSVG avatar={av} size={30} />
                            <span
                              className={`absolute -top-1.5 -left-1.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center tabular-nums ${
                                selected
                                  ? 'bg-white text-violet-700'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {originalIndex + 1}
                            </span>
                          </div>
                          <span className="text-xs font-bold truncate leading-tight">
                            {formatStudentGivenName(stu.name)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Akıllı tahta için öğrenci listesi Yukarı / Aşağı kaydırma butonları */}
              {filteredStudents.length > 10 && (
                <div
                  className={`${
                    mobileStudentsExpanded ? 'grid' : 'hidden md:grid'
                  } grid-cols-2 gap-1.5 p-2 border-t border-slate-200 bg-white shrink-0`}
                >
                  <button
                    type="button"
                    onClick={() => scrollContainerBy(studentListScrollRef, -240)}
                    className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <ChevronUp size={16} />
                    <span>Yukarı</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollContainerBy(studentListScrollRef, 240)}
                    className="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <ChevronDown size={16} />
                    <span>Aşağı</span>
                  </button>
                </div>
              )}
            </aside>
          )}

          {/* SAĞ PANEL: AKTİF ÖĞRENCİ + KAYNAK FİLTRELERİ + KARAKTER IZGARASI */}
          <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
            {/* Aktif Öğrenci Özet Şeridi */}
            {focusedStudent && focusedStudentAvatar && (
              <div className="px-4 py-2.5 border-b border-slate-200 bg-violet-50/70 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-white border border-violet-200 shadow-xs flex items-center justify-center shrink-0">
                    <MonsterAvatarSVG avatar={focusedStudentAvatar} size={38} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-violet-700 uppercase tracking-wide">
                      Seçili Öğrenci ({focusedStudentIndex + 1}/{students.length})
                    </div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                      {formatStudentGivenName(focusedStudent.name)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={Boolean(processingState)}
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    quickStudentUploadRef.current?.click();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                >
                  <Upload size={14} />
                  <span>
                    {formatStudentGivenName(focusedStudent.name)} için Bilgisayardan Seç
                  </span>
                </button>
              </div>
            )}

            {/* KAYNAK / KLASÖR FİLTRELERİ + TOPLU DAĞITIM */}
            <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/60 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSourceFilter('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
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
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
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
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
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
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                    sourceFilter === 'builtin'
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Hazır ({builtInAvatars.length})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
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
                      className="px-3 py-1.5 rounded-lg bg-violet-100 hover:bg-violet-200 text-violet-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Check size={13} />
                      <span>Seti Sınıfa Dağıt</span>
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
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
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
                    className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    title="Bu klasördeki tüm eklenen karakterleri sil"
                  >
                    <Trash2 size={13} />
                    <span>Klasörü Sil</span>
                  </button>
                )}
              </div>
            </div>

            {/* KARAKTER IZGARASI */}
            <div
              ref={avatarGridScrollRef}
              className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 bg-slate-50/30"
            >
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
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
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
                              const assignedStudent = focusedStudent;
                              onAssignStudentAvatar(assignedStudent.id, av.id);
                              advanceToNextStudentIfEnabled(assignedStudent.id);
                              playMp3?.('/op.mp3');
                              showNotice(
                                'success',
                                `${formatStudentGivenName(assignedStudent.name)} → "${av.label}" olarak güncellendi.`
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
                            <MonsterAvatarSVG avatar={av} size={66} />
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
                            className="flex-1 py-1.5 px-1.5 rounded-lg bg-slate-100 hover:bg-violet-100 text-slate-600 hover:text-violet-700 text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            title="Bu karakterin görselini bilgisayardan yeni görselle değiştir"
                          >
                            <Upload size={11} />
                            <span>Değiştir</span>
                          </button>

                          {av.isCustom ? (
                            <button
                              type="button"
                              onClick={() => {
                                void deleteCustomAvatar(av.id);
                                playMp3?.('/op.mp3');
                              }}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer transition-colors"
                              title="Karakteri sil"
                              aria-label={`${av.label} sil`}
                            >
                              <Trash2 size={12} />
                            </button>
                          ) : av.isOverridden ? (
                            <button
                              type="button"
                              onClick={() => {
                                void resetBuiltInAvatarOverride(av.id);
                                playMp3?.('/op.mp3');
                              }}
                              className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer transition-colors"
                              title="Orijinal görsele dön"
                              aria-label={`${av.label} sıfırla`}
                            >
                              <RotateCcw size={12} />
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

            {/* Akıllı tahta için karakter listesi Yukarı / Aşağı kaydırma çubuğu */}
            {visibleAvatars.length > 12 && (
              <div className="px-4 py-2 border-t border-slate-200 bg-white flex items-center justify-between gap-2 shrink-0">
                <span className="text-[11px] font-semibold text-slate-500">
                  Toplam {visibleAvatars.length} karakter
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollContainerBy(avatarGridScrollRef, -280)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ChevronUp size={16} />
                    <span>Yukarı</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollContainerBy(avatarGridScrollRef, 280)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ChevronDown size={16} />
                    <span>Aşağı</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

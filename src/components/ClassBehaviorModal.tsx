import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Star,
  Plus,
  X,
  Check,
  RotateCcw,
  Shuffle,
  BarChart3,
  Pencil,
  Trash2,
  Users,
  CheckSquare,
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  History,
  Undo2,
  Sparkles,
  GripVertical,
  RefreshCw,
  ImagePlus,
  FolderOpen,
  Upload,
} from 'lucide-react';
import classMeadowBg from '../assets/images/class_meadow_bg_1798143643617.jpg';
import { Student } from '../types/student';
import { User } from '../firebase';
import {
  CLASS_MONSTER_AVATARS,
  ClassGroupAvatarSVG,
  MonsterAvatarSVG,
  buildClassAvatarAssignments,
  getAllClassAvatars,
  getAvatarNameKey,
  getStudentMonsterAvatar,
} from '../data/classAvatarIcons';
import {
  CustomAvatarLibrary,
  addCustomAvatarsFromFiles,
  getCustomAvatarLibrarySync,
  hydrateCustomAvatarLibrary,
  subscribeCustomClassAvatars,
} from '../utils/customClassAvatars';
import { ClassAvatarManagerModal } from './ClassAvatarManagerModal';
import {
  BehaviorPointEvent,
  BehaviorSkill,
  BehaviorSkillType,
  ClassBehaviorState,
  ClassroomGroup,
  SKILL_EMOJI_OPTIONS_NEGATIVE,
  SKILL_EMOJI_OPTIONS_POSITIVE,
  archiveAndResetGradeBehavior,
  computeGradeBehaviorSummaries,
  extractRegisteredClasses,
  fetchClassBehaviorFromCloudDetailed,
  flushPendingClassBehaviorCloudSync,
  formatStudentGivenName,
  loadClassBehaviorFromCloud,
  loadClassBehaviorLocal,
  loadLastSelectedClass,
  saveClassBehaviorLocal,
  saveLastSelectedClass,
  scheduleClassBehaviorCloudSync,
} from '../utils/classBehaviorStore';
import { AVATAR_OPTIONS } from '../utils/studentStore';

const ARTI_SOUND_URL = '/assets/aistudio/arti_c87c6df7.mp3';
const EKSI_SOUND_URL = '/assets/aistudio/eksi_0f8a2a31.mp3';

interface ClassBehaviorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGrade?: number | null;
  students: Student[];
  onStudentsUpdated: (updated: Student[]) => void;
  currentUser?: User | null;
  playMp3?: (path: string) => void;
  onOpenStatsWithClassPoints?: (grade: number) => void;
}

type AwardTarget =
  | { kind: 'student'; student: Student }
  | { kind: 'whole_class' }
  | { kind: 'multi'; studentIds: string[] }
  | { kind: 'group'; group: ClassroomGroup };

const GROUP_COLORS = [
  { id: 'violet', bg: 'bg-violet-50', border: 'border-violet-200', badge: 'bg-violet-600' },
  { id: 'sky', bg: 'bg-sky-50', border: 'border-sky-200', badge: 'bg-sky-600' },
  { id: 'emerald', bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'bg-emerald-600' },
  { id: 'amber', bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-600' },
  { id: 'rose', bg: 'bg-rose-50', border: 'border-rose-200', badge: 'bg-rose-600' },
];

const GROUP_EMOJIS = ['🦁', '🚀', '🌟', '🦊', '🐬', '🏆', '🎨', '⚡', '🐼', '🌈'];

const GRID_COLS_CLASS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
  7: 'grid-cols-7',
  8: 'grid-cols-8',
  9: 'grid-cols-9',
  10: 'grid-cols-10',
  11: 'grid-cols-11',
  12: 'grid-cols-12',
  13: 'grid-cols-[repeat(13,minmax(0,1fr))]',
  14: 'grid-cols-[repeat(14,minmax(0,1fr))]',
};

export const ClassBehaviorModal: React.FC<ClassBehaviorModalProps> = ({
  isOpen,
  onClose,
  initialGrade,
  students,
  onStudentsUpdated,
  currentUser,
  playMp3,
  onOpenStatsWithClassPoints,
}) => {
  const resolveInitialClassSelection = (): { grade: number; className: string | null } => {
    if (initialGrade && [1, 2, 3, 4].includes(initialGrade)) {
      const saved = loadLastSelectedClass(currentUser?.uid);
      if (saved && saved.grade === initialGrade) {
        return saved;
      }
      return { grade: initialGrade, className: null };
    }
    const saved = loadLastSelectedClass(currentUser?.uid);
    if (saved) return saved;
    const registered = extractRegisteredClasses(students);
    if (registered.length > 0) {
      return { grade: registered[0].grade, className: registered[0].className };
    }
    return { grade: 2, className: null };
  };

  const [selectedGrade, setSelectedGrade] = useState<number>(
    () => resolveInitialClassSelection().grade
  );
  const [selectedClassName, setSelectedClassName] = useState<string | null>(
    () => resolveInitialClassSelection().className
  );
  const [activeView, setActiveView] = useState<'ogrenciler' | 'gruplar'>('ogrenciler');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [behaviorState, setBehaviorState] = useState<ClassBehaviorState>(() =>
    loadClassBehaviorLocal(currentUser?.uid)
  );

  // Çoklu seçim modu
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedMultiIds, setSelectedMultiIds] = useState<string[]>([]);

  // Puanlar dropdown menüsü
  const [pointsMenuOpen, setPointsMenuOpen] = useState(false);
  const pointsMenuRef = useRef<HTMLDivElement | null>(null);

  // Sağ tarafta tıklanınca açılan Puan Geçmişi paneli
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'positive' | 'negative'>('all');

  // Beceri / puan verme modalı
  const [awardTarget, setAwardTarget] = useState<AwardTarget | null>(null);
  const [skillTab, setSkillTab] = useState<BehaviorSkillType>('positive');
  const [isEditingSkills, setIsEditingSkills] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  // Özel karakter kütüphanesi (klasörden / bilgisayardan yüklenen 220×220 karakterler)
  const [customAvatarLibrary, setCustomAvatarLibrary] = useState<CustomAvatarLibrary>(() =>
    getCustomAvatarLibrarySync()
  );
  const [avatarManagerOpen, setAvatarManagerOpen] = useState(false);
  const [avatarManagerStudentId, setAvatarManagerStudentId] = useState<string | null>(null);
  const [uploadingSingleAvatar, setUploadingSingleAvatar] = useState(false);
  const studentQuickAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const addStudentAvatarInputRef = useRef<HTMLInputElement | null>(null);

  // Beceri kartlarını sürükleyerek sıralama (fare + dokunmatik)
  const [draggedSkillId, setDraggedSkillId] = useState<string | null>(null);
  const [dragOverSkillId, setDragOverSkillId] = useState<string | null>(null);
  const didDragSkillRef = useRef(false);
  const touchDragSourceRef = useRef<string | null>(null);
  const touchDragOverRef = useRef<string | null>(null);

  // Beceri ekleme / düzenleme formu
  const [skillFormOpen, setSkillFormOpen] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillFormName, setSkillFormName] = useState('');
  const [skillFormPoints, setSkillFormPoints] = useState<number>(1);
  const [skillFormEmoji, setSkillFormEmoji] = useState<string>('⭐');

  // Öğrenci ekleme modalı
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentClassName, setNewStudentClassName] = useState('');
  const [newStudentMonsterId, setNewStudentMonsterId] = useState<string>(
    CLASS_MONSTER_AVATARS[0].id
  );

  // Grup ekleme / düzenleme modalı
  const [groupFormOpen, setGroupFormOpen] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupFormName, setGroupFormName] = useState('');
  const [groupFormEmoji, setGroupFormEmoji] = useState('🚀');
  const [groupFormColor, setGroupFormColor] = useState('violet');
  const [groupFormMembers, setGroupFormMembers] = useState<string[]>([]);

  // Sıfırlama & Arşivleme onay modalı
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetPeriodLabel, setResetPeriodLabel] = useState('');

  // Anlık bildirim toast
  const [toast, setToast] = useState<{
    message: string;
    delta: number;
    eventIds: string[];
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isRefreshingCloud, setIsRefreshingCloud] = useState(false);

  // Rastgele seçilen öğrenci vurgusu
  const [highlightedStudentId, setHighlightedStudentId] = useState<string | null>(null);

  // Öğrenci ızgarasının en fazla 3 sıraya sığması için canlı kapsayıcı ölçümü
  const gridContainerRef = useRef<HTMLElement | null>(null);
  const [gridViewport, setGridViewport] = useState<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? Math.max(640, window.innerWidth - 230) : 1120,
    height: typeof window !== 'undefined' ? Math.max(460, window.innerHeight - 130) : 640,
  });

  useEffect(() => {
    if (!isOpen) return;
    const el = gridContainerRef.current;
    if (!el) return;

    const updateSize = () => {
      if (!gridContainerRef.current) return;
      setGridViewport({
        width: gridContainerRef.current.clientWidth,
        height: gridContainerRef.current.clientHeight,
      });
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [isOpen, activeView]);

  const [cloudBehaviorHydrated, setCloudBehaviorHydrated] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCloudBehaviorHydrated(false);
      return;
    }
    let active = true;
    const loaded = loadClassBehaviorLocal(currentUser?.uid);
    setBehaviorState(loaded);

    // Kota optimizasyonu: Sürekli canlı onSnapshot yerine açılışta en fazla 3 dakikada bir tek okuma yapılır.
    // Manuel "Buluttan Yenile" butonu istendiğinde anında sunucudan çeker.
    if (currentUser?.uid) {
      setCloudBehaviorHydrated(false);
      void loadClassBehaviorFromCloud(currentUser.uid, currentUser.email, {
        forceServer: false,
        clearQuotaLock: false,
      })
        .then((remote) => {
          if (active && remote) setBehaviorState(remote);
        })
        .finally(() => {
          if (active) setCloudBehaviorHydrated(true);
        });
    } else {
      setCloudBehaviorHydrated(true);
    }
    // Artı ve eksi seslerini anında çalması için önceden yükle
    try {
      const a1 = new Audio(ARTI_SOUND_URL);
      a1.preload = 'auto';
      const a2 = new Audio(EKSI_SOUND_URL);
      a2.preload = 'auto';
    } catch {}

    // Özel karakter kütüphanesini IndexedDB'den yükle ve değişiklikleri canlı dinle
    void hydrateCustomAvatarLibrary().then((lib) => {
      if (active) setCustomAvatarLibrary(lib);
    });
    const unsubCustomAvatars = subscribeCustomClassAvatars((lib) => {
      if (active) setCustomAvatarLibrary(lib);
    });

    return () => {
      active = false;
      unsubCustomAvatars();
      // Modal kapanırken bekleyen tüm puan değişikliklerini tek seferde buluta yaz
      flushPendingClassBehaviorCloudSync();
    };
  }, [isOpen, currentUser?.uid, currentUser?.email]);

  useEffect(() => {
    if (!isOpen) return;
    const resolved = resolveInitialClassSelection();
    setSelectedGrade(resolved.grade);
    // Eğer kayıtlı şube artık o sınıfta yoksa tüm sınıfı göster
    if (resolved.className) {
      const hasBranch = students.some(
        (s) =>
          s.grade === resolved.grade &&
          ((s.className || '').trim() || `${s.grade}. Sınıf`) === resolved.className
      );
      setSelectedClassName(hasBranch ? resolved.className : null);
    } else {
      setSelectedClassName(null);
    }
  }, [isOpen, initialGrade, currentUser?.uid]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (pointsMenuRef.current && !pointsMenuRef.current.contains(e.target as Node)) {
        setPointsMenuOpen(false);
      }
    };
    if (pointsMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [pointsMenuOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (avatarManagerOpen) {
          setAvatarManagerOpen(false);
        } else if (skillFormOpen) {
          setSkillFormOpen(false);
        } else if (avatarPickerOpen) {
          setAvatarPickerOpen(false);
        } else if (awardTarget) {
          setAwardTarget(null);
        } else if (addStudentOpen) {
          setAddStudentOpen(false);
        } else if (groupFormOpen) {
          setGroupFormOpen(false);
        } else if (resetModalOpen) {
          setResetModalOpen(false);
        } else if (historyOpen) {
          setHistoryOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    isOpen,
    avatarManagerOpen,
    skillFormOpen,
    avatarPickerOpen,
    awardTarget,
    addStudentOpen,
    groupFormOpen,
    resetModalOpen,
    historyOpen,
    onClose,
  ]);

  const persistState = (next: ClassBehaviorState, immediateCloud = false) => {
    setBehaviorState(next);
    saveClassBehaviorLocal(next, currentUser?.uid, immediateCloud);
  };

  const registeredClasses = useMemo(() => extractRegisteredClasses(students), [students]);

  const handleSelectGradeAndBranch = (grade: number, className: string | null) => {
    setSelectedGrade(grade);
    setSelectedClassName(className);
    setSelectedMultiIds([]);
    setMultiSelectMode(false);
    saveLastSelectedClass({ grade, className }, currentUser?.uid);
  };

  const gradeStudents = useMemo(() => {
    return students
      .filter((s) => {
        if (s.grade !== selectedGrade) return false;
        if (!selectedClassName) return true;
        const cn = (s.className || '').trim() || `${s.grade}. Sınıf`;
        return cn === selectedClassName;
      })
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  }, [students, selectedGrade, selectedClassName]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    if (!q) return gradeStudents;
    return gradeStudents.filter((s) => s.name.toLocaleLowerCase('tr').includes(q));
  }, [gradeStudents, searchQuery]);

  // Sınıftaki her öğrenciye referans görseldeki 25 karakteri (veya özel/klasör karakterlerini) dağıt
  const classAvatarMap = useMemo(
    () =>
      buildClassAvatarAssignments(
        gradeStudents,
        behaviorState.studentAvatarMap,
        customAvatarLibrary
      ),
    [gradeStudents, behaviorState.studentAvatarMap, customAvatarLibrary]
  );

  // Atanmış her öğrencinin karakterini kalıcı olarak kilitle ki yeni öğrenci eklendiğinde,
  // tek bir öğrencinin karakteri değiştiğinde veya liste sıralandığında diğerlerinin karakteri ASLA kaymasın.
  useEffect(() => {
    if (!isOpen || !cloudBehaviorHydrated || gradeStudents.length === 0) return;
    const currentMap = behaviorState.studentAvatarMap || {};
    let changed = false;
    const nextMap: Record<string, string> = { ...currentMap };

    for (const stu of gradeStudents) {
      const assigned = classAvatarMap[stu.id];
      if (!assigned) continue;
      const nameKey = getAvatarNameKey(stu.name);
      if (!nextMap[stu.id]) {
        nextMap[stu.id] = assigned.id;
        changed = true;
      }
      if (nameKey && !nextMap[nameKey]) {
        nextMap[nameKey] = nextMap[stu.id] || assigned.id;
        changed = true;
      }
    }

    if (changed) {
      persistState({
        ...behaviorState,
        studentAvatarMap: nextMap,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [isOpen, cloudBehaviorHydrated, gradeStudents, classAvatarMap, behaviorState]);

  const allAvailableAvatars = useMemo(
    () => getAllClassAvatars(customAvatarLibrary),
    [customAvatarLibrary]
  );

  const customAvatarBadgeCount =
    customAvatarLibrary.customAvatars.length +
    Object.keys(customAvatarLibrary.builtInOverrides).length;

  // Kart büyüklüklerini ve sütun sayısını en fazla 3 sıraya sığacak şekilde otomatik hesapla
  const gridLayout = useMemo(() => {
    const hasWholeClassCard = !searchQuery.trim();
    const totalCards = (hasWholeClassCard ? 1 : 0) + filteredStudents.length + 1;
    const maxRows = totalCards <= 5 ? 1 : totalCards <= 12 ? 2 : 3;
    const isNarrowMobile = gridViewport.width > 0 && gridViewport.width < 560;

    const cols = isNarrowMobile
      ? Math.min(4, Math.max(2, Math.ceil(totalCards / 3)))
      : Math.min(14, Math.max(1, Math.ceil(totalCards / maxRows)));
    const rows = Math.max(1, Math.ceil(totalCards / cols));

    const padX = isNarrowMobile ? 20 : 36;
    const padY = isNarrowMobile ? 20 : 24;
    const usableW = Math.max(300, (gridViewport.width || 1100) - padX);
    const usableH = Math.max(340, (gridViewport.height || 620) - padY);

    const gapX = cols >= 10 ? 6 : cols >= 8 ? 10 : 14;
    const gapY = rows >= 3 ? 8 : 16;

    const cellW = (usableW - gapX * (cols - 1)) / cols;
    const cellH = (usableH - gapY * (rows - 1)) / rows;

    const nameReserveH = cellW < 95 ? 36 : cellW < 120 ? 42 : 48;
    const cardPadReserve = cellH < 175 ? 10 : 18;
    const rawAvatar = Math.min(cellW - 12, cellH - nameReserveH - cardPadReserve);
    const baseAvatar = Math.max(46, Math.min(144, rawAvatar));
    const avatarSize = Math.floor(baseAvatar * 0.75);

    const badgeSize: 'sm' | 'md' | 'lg' =
      avatarSize < 58 ? 'sm' : avatarSize < 88 ? 'md' : 'lg';

    const nameTextClass =
      cellW >= 140 && baseAvatar >= 102
        ? 'text-[15px]'
        : cellW >= 112 && baseAvatar >= 84
        ? 'text-[13px]'
        : cellW >= 92 && baseAvatar >= 66
        ? 'text-[12px]'
        : 'text-[11px]';

    const gapClass =
      cols >= 10
        ? 'gap-x-1.5 gap-y-2'
        : cols >= 8
        ? 'gap-x-2.5 gap-y-2.5'
        : 'gap-x-3.5 gap-y-3.5';

    const cardPaddingClass =
      avatarSize < 56 ? 'px-1 py-1.5' : avatarSize < 78 ? 'px-1.5 py-2' : 'px-2 py-2.5';

    return {
      cols,
      rows,
      isNarrowMobile,
      gridColsClass: GRID_COLS_CLASS[cols] || 'grid-cols-9',
      avatarSize,
      badgeSize,
      nameTextClass,
      gapClass,
      cardPaddingClass,
    };
  }, [filteredStudents.length, searchQuery, gridViewport.width, gridViewport.height]);

  const gradeBehaviorStats = useMemo(
    () => computeGradeBehaviorSummaries(behaviorState.events, gradeStudents, selectedGrade),
    [behaviorState.events, gradeStudents, selectedGrade]
  );

  // Sınıfta en yüksek pozitif puana sahip ilk 5 öğrencinin sıralaması (1., 2., ..., 5.)
  const topFiveRankByStudentId = useMemo(() => {
    const ranked = gradeStudents
      .map((s) => ({
        id: s.id,
        points: gradeBehaviorStats.byStudentId[s.id]?.netPoints ?? 0,
      }))
      .filter((item) => item.points > 0)
      .sort((a, b) => b.points - a.points);

    const map: Record<string, number> = {};
    let prevPoints: number | null = null;
    let currentRank = 0;

    for (let i = 0; i < ranked.length; i++) {
      const item = ranked[i];
      if (prevPoints === null || item.points < prevPoints) {
        currentRank = i + 1;
        prevPoints = item.points;
      }
      if (currentRank > 5) break;
      map[item.id] = currentRank;
    }

    return map;
  }, [gradeStudents, gradeBehaviorStats]);

  // Seçili sınıfa ait kronolojik puan geçmişi (en yeni üstte)
  const classHistoryEvents = useMemo(() => {
    const activeIds = new Set(gradeStudents.map((s) => s.id));
    return behaviorState.events
      .filter((ev) => {
        if (ev.grade !== selectedGrade) return false;
        if (selectedClassName && activeIds.size > 0) {
          return activeIds.has(ev.studentId);
        }
        return true;
      })
      .slice()
      .reverse();
  }, [behaviorState.events, gradeStudents, selectedGrade, selectedClassName]);

  const filteredHistoryGroups = useMemo(() => {
    if (!historyOpen) return [];
    const list = classHistoryEvents.filter((ev) => {
      if (historyFilter === 'positive') return ev.delta > 0;
      if (historyFilter === 'negative') return ev.delta < 0;
      return true;
    });

    const today = new Date();
    const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;

    const groups: { key: string; label: string; items: BehaviorPointEvent[] }[] = [];
    const groupMap = new Map<string, { key: string; label: string; items: BehaviorPointEvent[] }>();

    for (const ev of list) {
      const d = new Date(ev.timestamp);
      const valid = !Number.isNaN(d.getTime());
      const dayKey = valid ? `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` : 'unknown';
      let dayLabel = 'Geçmiş';
      if (valid) {
        if (dayKey === todayKey) {
          dayLabel = 'Bugün';
        } else if (dayKey === yesterdayKey) {
          dayLabel = 'Dün';
        } else {
          dayLabel = d.toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
        }
      }
      let bucket = groupMap.get(dayKey);
      if (!bucket) {
        bucket = { key: dayKey, label: dayLabel, items: [] };
        groupMap.set(dayKey, bucket);
        groups.push(bucket);
      }
      bucket.items.push(ev);
    }
    return groups;
  }, [historyOpen, classHistoryEvents, historyFilter]);

  const gradeArchivesCount = useMemo(
    () => behaviorState.archives.filter((a) => a.grade === selectedGrade).length,
    [behaviorState.archives, selectedGrade]
  );

  const gradeGroups = useMemo(
    () => behaviorState.groups.filter((g) => g.grade === selectedGrade),
    [behaviorState.groups, selectedGrade]
  );

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    if (!q) return gradeGroups;
    return gradeGroups.filter((g) => g.name.toLocaleLowerCase('tr').includes(q));
  }, [gradeGroups, searchQuery]);

  const positiveSkills = useMemo(
    () => behaviorState.skills.filter((s) => s.type === 'positive'),
    [behaviorState.skills]
  );

  const negativeSkills = useMemo(
    () => behaviorState.skills.filter((s) => s.type === 'negative'),
    [behaviorState.skills]
  );

  const gradeCountsByLevel = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    students.forEach((s) => {
      if (counts[s.grade] !== undefined) counts[s.grade] += 1;
    });
    return counts;
  }, [students]);

  const showFeedbackToast = (message: string, delta: number, eventIds: string[]) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, delta, eventIds });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const handleRefreshFromCloud = async () => {
    if (!currentUser?.uid || isRefreshingCloud) return;
    setIsRefreshingCloud(true);
    playMp3?.('/op.mp3');
    try {
      const res = await fetchClassBehaviorFromCloudDetailed(
        currentUser.uid,
        currentUser.email,
        {
          forceServer: true,
          forceReplaceLocal: true,
          clearQuotaLock: true,
        }
      );
      if (res.status === 'loaded' && res.state) {
        setBehaviorState(res.state);
        const dateStr = res.updatedAt
          ? new Date(res.updatedAt).toLocaleString('tr-TR', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'bilinmiyor';
        showFeedbackToast(
          `Buluttan yenilendi: ${res.eventCount} puan kaydı (Son kayıt: ${dateStr})`,
          1,
          []
        );
      } else if (res.status === 'empty') {
        showFeedbackToast(
          'Bulutta bu hesap için kayıtlı sınıf puanı bulunamadı.',
          -1,
          []
        );
      } else {
        showFeedbackToast(
          res.errorMessage || 'Buluttan puanlar okunamadı. İnternet bağlantısını kontrol edin.',
          -1,
          []
        );
      }
    } finally {
      setIsRefreshingCloud(false);
    }
  };

  const handleAwardSkill = (skill: BehaviorSkill) => {
    if (!awardTarget) return;

    let targets: Student[] = [];
    let label = '';

    if (awardTarget.kind === 'student') {
      targets = [awardTarget.student];
      label = formatStudentGivenName(awardTarget.student.name);
    } else if (awardTarget.kind === 'whole_class') {
      targets = gradeStudents;
      label = `${selectedGrade}. Sınıf (Tüm Sınıf)`;
    } else if (awardTarget.kind === 'multi') {
      const idSet = new Set(awardTarget.studentIds);
      targets = gradeStudents.filter((s) => idSet.has(s.id));
      label = `${targets.length} Öğrenci`;
    } else if (awardTarget.kind === 'group') {
      const idSet = new Set(awardTarget.group.memberIds);
      targets = gradeStudents.filter((s) => idSet.has(s.id));
      label = awardTarget.group.name;
    }

    if (targets.length === 0) return;

    const nowIso = new Date().toISOString();
    const batchBase = Date.now();
    const newEvents: BehaviorPointEvent[] = targets.map((stu, idx) => ({
      id: `bev_${batchBase}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      studentId: stu.id,
      studentName: stu.name,
      grade: selectedGrade,
      skillId: skill.id,
      skillName: skill.name,
      skillEmoji: skill.emoji,
      delta: skill.points,
      timestamp: nowIso,
    }));

    const nextState: ClassBehaviorState = {
      ...behaviorState,
      events: [...behaviorState.events, ...newEvents],
      updatedAt: nowIso,
    };
    // Kota tasarrufu: Yerelde anında kaydedilir, buluta 10 sn içinde tek paket halinde (veya pencere kapanınca) yazılır
    persistState(nextState, false);

    const soundUrl = skill.points > 0 ? ARTI_SOUND_URL : EKSI_SOUND_URL;
    if (playMp3) {
      playMp3(soundUrl);
    } else {
      try {
        const audio = new Audio(soundUrl);
        void audio.play();
      } catch {}
    }

    const signStr = skill.points > 0 ? `+${skill.points}` : `${skill.points}`;
    showFeedbackToast(
      `${label}: ${signStr} (${skill.name})`,
      skill.points,
      newEvents.map((e) => e.id)
    );

    setAwardTarget(null);
    setAvatarPickerOpen(false);
    setIsEditingSkills(false);
    setSkillFormOpen(false);
    if (multiSelectMode) {
      setSelectedMultiIds([]);
      setMultiSelectMode(false);
    }
  };

  const handleUndoEvents = (eventIds: string[]) => {
    if (!eventIds.length) return;
    const removeSet = new Set(eventIds);
    const nextState: ClassBehaviorState = {
      ...behaviorState,
      events: behaviorState.events.filter((e) => !removeSet.has(e.id)),
      updatedAt: new Date().toISOString(),
    };
    persistState(nextState, false);
    if (toast && toast.eventIds.some((id) => removeSet.has(id))) {
      setToast(null);
    }
    playMp3?.('/op.mp3');
  };

  const handleUndoLatestGradeEvent = () => {
    const gradeEvents = behaviorState.events.filter((e) => e.grade === selectedGrade);
    if (gradeEvents.length === 0) return;
    const last = gradeEvents[gradeEvents.length - 1];
    handleUndoEvents([last.id]);
    setPointsMenuOpen(false);
  };

  const handleReorderSkills = (
    sourceId: string,
    targetId: string,
    tab: BehaviorSkillType
  ) => {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const tabSkills = behaviorState.skills.filter((s) => s.type === tab);
    const otherSkills = behaviorState.skills.filter((s) => s.type !== tab);
    const fromIdx = tabSkills.findIndex((s) => s.id === sourceId);
    const toIdx = tabSkills.findIndex((s) => s.id === targetId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

    const reordered = [...tabSkills];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);

    const nextSkills =
      tab === 'positive'
        ? [...reordered, ...otherSkills]
        : [...otherSkills, ...reordered];

    persistState({
      ...behaviorState,
      skills: nextSkills,
      updatedAt: new Date().toISOString(),
    });
    playMp3?.('/op.mp3');
  };

  const openAddSkillForm = (type: BehaviorSkillType) => {
    setEditingSkillId(null);
    setSkillTab(type);
    setSkillFormName('');
    setSkillFormPoints(type === 'positive' ? 1 : -1);
    setSkillFormEmoji(type === 'positive' ? '⭐' : '👎');
    setSkillFormOpen(true);
  };

  const openEditSkillForm = (skill: BehaviorSkill) => {
    setEditingSkillId(skill.id);
    setSkillTab(skill.type);
    setSkillFormName(skill.name);
    setSkillFormPoints(skill.points);
    setSkillFormEmoji(skill.emoji);
    setSkillFormOpen(true);
  };

  const handleSaveSkillForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = skillFormName.trim();
    if (!trimmed) return;
    const normalizedPoints =
      skillTab === 'positive'
        ? Math.max(1, Math.min(20, Math.abs(skillFormPoints) || 1))
        : -Math.max(1, Math.min(20, Math.abs(skillFormPoints) || 1));

    let nextSkills: BehaviorSkill[];
    if (editingSkillId) {
      nextSkills = behaviorState.skills.map((s) =>
        s.id === editingSkillId
          ? { ...s, name: trimmed, points: normalizedPoints, emoji: skillFormEmoji, type: skillTab }
          : s
      );
    } else {
      const newSkill: BehaviorSkill = {
        id: `sk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        type: skillTab,
        points: normalizedPoints,
        emoji: skillFormEmoji,
      };
      nextSkills = [...behaviorState.skills, newSkill];
    }

    persistState({
      ...behaviorState,
      skills: nextSkills,
      updatedAt: new Date().toISOString(),
    });
    playMp3?.('/op.mp3');
    setSkillFormOpen(false);
    setEditingSkillId(null);
  };

  const handleDeleteSkill = (skillId: string) => {
    const nextSkills = behaviorState.skills.filter((s) => s.id !== skillId);
    persistState({
      ...behaviorState,
      skills: nextSkills,
      updatedAt: new Date().toISOString(),
    });
    playMp3?.('/op.mp3');
  };

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStudentName.trim();
    if (!trimmed) return;

    const randomAppAvatar =
      AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)] || AVATAR_OPTIONS[0];
    const newId = `stu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newStudent: Student = {
      id: newId,
      name: trimmed,
      avatar: randomAppAvatar.emoji,
      avatarBg: randomAppAvatar.bg,
      grade: selectedGrade,
      className: newStudentClassName.trim() || `${selectedGrade}-A`,
      totalCorrect: 0,
      totalWrong: 0,
      gamesPlayed: 0,
      gamesWon: 0,
      topicStats: {},
      createdAt: new Date().toISOString(),
    };

    onStudentsUpdated([...students, newStudent]);

    const newNameKey = getAvatarNameKey(newStudent.name);
    persistState({
      ...behaviorState,
      studentAvatarMap: {
        ...behaviorState.studentAvatarMap,
        [newId]: newStudentMonsterId,
        ...(newNameKey ? { [newNameKey]: newStudentMonsterId } : {}),
      },
      updatedAt: new Date().toISOString(),
    }, true);

    playMp3?.('/dogru.mp3');
    setNewStudentName('');
    setAddStudentOpen(false);
  };

  const handleChangeStudentMonster = (studentId: string, monsterId: string) => {
    const stu = students.find((s) => s.id === studentId);
    const nameKey = stu ? getAvatarNameKey(stu.name) : '';
    persistState({
      ...behaviorState,
      studentAvatarMap: {
        ...behaviorState.studentAvatarMap,
        [studentId]: monsterId,
        ...(nameKey ? { [nameKey]: monsterId } : {}),
      },
      updatedAt: new Date().toISOString(),
    }, true);
    setAvatarPickerOpen(false);
    playMp3?.('/op.mp3');
  };

  const handleBulkAssignStudentAvatars = (assignments: Record<string, string>) => {
    const withNameKeys: Record<string, string> = { ...assignments };
    Object.entries(assignments).forEach(([stuId, avId]) => {
      const stu = students.find((s) => s.id === stuId);
      const nameKey = stu ? getAvatarNameKey(stu.name) : '';
      if (nameKey) withNameKeys[nameKey] = avId;
    });
    persistState({
      ...behaviorState,
      studentAvatarMap: {
        ...behaviorState.studentAvatarMap,
        ...withNameKeys,
      },
      updatedAt: new Date().toISOString(),
    }, true);
  };

  const handleResetGradeStudentAvatars = () => {
    const nextMap = { ...behaviorState.studentAvatarMap };
    gradeStudents.forEach((stu) => {
      delete nextMap[stu.id];
      const nameKey = getAvatarNameKey(stu.name);
      if (nameKey) delete nextMap[nameKey];
    });
    persistState({
      ...behaviorState,
      studentAvatarMap: nextMap,
      updatedAt: new Date().toISOString(),
    }, true);
  };

  const handleQuickUploadForStudent = async (
    studentId: string,
    studentName: string,
    file: File
  ) => {
    setUploadingSingleAvatar(true);
    try {
      const { added } = await addCustomAvatarsFromFiles([file]);
      if (added.length > 0) {
        handleChangeStudentMonster(studentId, added[0].id);
        showFeedbackToast(
          `${formatStudentGivenName(studentName)} karakteri eşit boyuta uyarlanıp güncellendi.`,
          1,
          []
        );
      } else {
        showFeedbackToast('Görsel okunamadı. PNG, JPG veya WebP dosyası seçin.', -1, []);
      }
    } catch {
      showFeedbackToast('Görsel yüklenirken bir hata oluştu.', -1, []);
    } finally {
      setUploadingSingleAvatar(false);
    }
  };

  const handleUploadForNewStudent = async (file: File) => {
    setUploadingSingleAvatar(true);
    try {
      const { added } = await addCustomAvatarsFromFiles([file]);
      if (added.length > 0) {
        setNewStudentMonsterId(added[0].id);
        playMp3?.('/dogru.mp3');
      } else {
        showFeedbackToast('Görsel okunamadı. PNG, JPG veya WebP dosyası seçin.', -1, []);
      }
    } catch {
      showFeedbackToast('Görsel yüklenirken bir hata oluştu.', -1, []);
    } finally {
      setUploadingSingleAvatar(false);
    }
  };

  const openGroupForm = (group?: ClassroomGroup) => {
    if (group) {
      setEditingGroupId(group.id);
      setGroupFormName(group.name);
      setGroupFormEmoji(group.emoji);
      setGroupFormColor(group.color);
      setGroupFormMembers(group.memberIds);
    } else {
      setEditingGroupId(null);
      setGroupFormName('');
      setGroupFormEmoji(GROUP_EMOJIS[gradeGroups.length % GROUP_EMOJIS.length]);
      setGroupFormColor(GROUP_COLORS[gradeGroups.length % GROUP_COLORS.length].id);
      setGroupFormMembers([]);
    }
    setGroupFormOpen(true);
  };

  const handleSaveGroupForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = groupFormName.trim();
    if (!trimmed) return;

    let nextGroups: ClassroomGroup[];
    if (editingGroupId) {
      nextGroups = behaviorState.groups.map((g) =>
        g.id === editingGroupId
          ? {
              ...g,
              name: trimmed,
              emoji: groupFormEmoji,
              color: groupFormColor,
              memberIds: groupFormMembers,
            }
          : g
      );
    } else {
      const newGroup: ClassroomGroup = {
        id: `grp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        grade: selectedGrade,
        name: trimmed,
        emoji: groupFormEmoji,
        color: groupFormColor,
        memberIds: groupFormMembers,
      };
      nextGroups = [...behaviorState.groups, newGroup];
    }

    persistState({
      ...behaviorState,
      groups: nextGroups,
      updatedAt: new Date().toISOString(),
    });
    playMp3?.('/op.mp3');
    setGroupFormOpen(false);
    setEditingGroupId(null);
  };

  const handleDeleteGroup = (groupId: string) => {
    persistState({
      ...behaviorState,
      groups: behaviorState.groups.filter((g) => g.id !== groupId),
      updatedAt: new Date().toISOString(),
    });
    playMp3?.('/op.mp3');
  };

  const handlePickRandomStudent = () => {
    if (gradeStudents.length === 0) return;
    playMp3?.('/op.mp3');
    const chosen = gradeStudents[Math.floor(Math.random() * gradeStudents.length)];
    setHighlightedStudentId(chosen.id);
    setTimeout(() => {
      setHighlightedStudentId(null);
      setSkillTab('positive');
      setAwardTarget({ kind: 'student', student: chosen });
    }, 550);
  };

  const handleOpenResetModal = () => {
    const dateStr = new Date().toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    setResetPeriodLabel(`${selectedGrade}. Sınıf · ${dateStr}`);
    setPointsMenuOpen(false);
    setResetModalOpen(true);
  };

  const handleConfirmResetAndArchive = () => {
    const nextState = archiveAndResetGradeBehavior(
      behaviorState,
      selectedGrade,
      gradeStudents,
      resetPeriodLabel
    );
    persistState(nextState, true);
    playMp3?.('/op.mp3');
    setResetModalOpen(false);
    showFeedbackToast(
      `${selectedGrade}. Sınıf puanları İstatistik arşivine kaydedildi ve sıfırlandı`,
      1,
      []
    );
  };

  const renderScoreBadge = (points: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const colorClass =
      points > 0
        ? 'bg-[#16803c] text-white'
        : points < 0
        ? 'bg-[#dc2626] text-white'
        : 'bg-slate-200 text-slate-600';

    const sizeClass =
      size === 'lg'
        ? 'min-w-[36px] h-[36px] px-2 text-sm'
        : size === 'sm'
        ? 'min-w-[24px] h-[24px] px-1 text-[11px]'
        : 'min-w-[30px] h-[30px] px-1.5 text-[12px]';

    return (
      <span
        className={`inline-flex items-center justify-center rounded-full font-extrabold tabular-nums shadow-sm border-2 border-white ${colorClass} ${sizeClass}`}
      >
        {points}
      </span>
    );
  };

  const renderTopRankTag = (rank: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClass =
      size === 'lg'
        ? 'h-[22px] min-w-[22px] px-1 text-[11px]'
        : size === 'sm'
        ? 'h-[18px] min-w-[18px] px-0.5 text-[9px]'
        : 'h-[20px] min-w-[20px] px-1 text-[10px]';

    return (
      <span
        className={`inline-flex items-center justify-center rounded-full bg-white/95 border border-red-200 text-red-600 font-black tabular-nums leading-none shadow-2xs ${sizeClass}`}
        title={`Sınıf ${rank}. sırası`}
      >
        {rank}.
      </span>
    );
  };

  // Tekil öğrenci modalında son işlemler (memoize)
  const targetStudentId = awardTarget?.kind === 'student' ? awardTarget.student.id : null;
  const targetStudentRecentEvents = useMemo(() => {
    if (!targetStudentId) return [];
    const res: BehaviorPointEvent[] = [];
    for (let i = behaviorState.events.length - 1; i >= 0 && res.length < 5; i--) {
      const e = behaviorState.events[i];
      if (e.studentId === targetStudentId && e.grade === selectedGrade) {
        res.push(e);
      }
    }
    return res;
  }, [behaviorState.events, targetStudentId, selectedGrade]);

  // Öğrenci ızgarasını memoize et: puan modalı açılıp kapandığında veya sekme değiştiğinde
  // arkadaki 25+ öğrenci kartı hiç yeniden render edilmez (akıllı tahtada sıfır kasma).
  const studentGridSection = useMemo(() => {
    if (gradeStudents.length === 0 && !searchQuery.trim()) {
      return (
        <div className="max-w-lg mx-auto my-12 text-center bg-white/95 border border-white shadow-lg rounded-3xl p-8">
          <div className="flex justify-center mb-3">
            <ClassGroupAvatarSVG size={88} />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {selectedClassName || `${selectedGrade}. Sınıf`} — Henüz Öğrenci Yok
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Aşağıdaki butondan yeni öğrenci ekleyebilir veya sol taraftan kayıtlı
            sınıfınızı seçebilirsiniz.
          </p>
          <button
            type="button"
            onClick={() => {
              playMp3?.('/op.mp3');
              setNewStudentClassName(selectedClassName || `${selectedGrade}-A`);
              setAddStudentOpen(true);
            }}
            className="mt-5 px-5 py-2.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
          >
            <Plus size={18} />
            <span>{selectedGrade}. Sınıfa Öğrenci Ekle</span>
          </button>
        </div>
      );
    }

    return (
      <div className={`grid ${gridLayout.gridColsClass} ${gridLayout.gapClass} items-stretch`}>
        {/* 1. KART: TÜM SINIF ("Sınıf") */}
        {!searchQuery.trim() && (
          <button
            type="button"
            onClick={() => {
              playMp3?.('/op.mp3');
              setSkillTab('positive');
              setIsEditingSkills(false);
              setSkillFormOpen(false);
              setAwardTarget({ kind: 'whole_class' });
            }}
            className={`group relative flex flex-col items-center justify-start ${gridLayout.cardPaddingClass} rounded-2xl border border-transparent hover:border-white/90 hover:bg-white/70 transition-colors duration-75 cursor-pointer touch-manipulation`}
            title="Tüm sınıfa toplu puan ver"
          >
            <div className="relative inline-flex items-center justify-center shrink-0">
              <ClassGroupAvatarSVG size={gridLayout.avatarSize} />
              <div className="absolute -top-1 -right-1">
                {renderScoreBadge(gradeBehaviorStats.totalNetPoints, gridLayout.badgeSize)}
              </div>
            </div>
            <span
              className={`mt-1.5 inline-block px-2 py-0.5 rounded-full bg-white/92 shadow-2xs font-extrabold ${gridLayout.nameTextClass} text-slate-900 tracking-tight leading-tight text-center`}
            >
              Sınıf
            </span>
          </button>
        )}

        {/* ÖĞRENCİ KARTLARI */}
        {filteredStudents.map((stu) => {
          const summary = gradeBehaviorStats.byStudentId[stu.id];
          const netPoints = summary?.netPoints ?? 0;
          const topRank = topFiveRankByStudentId[stu.id];
          const monsterAvatar =
            classAvatarMap[stu.id] ||
            getStudentMonsterAvatar(
              stu.id,
              stu.name,
              behaviorState.studentAvatarMap,
              customAvatarLibrary
            );
          const displayGivenName = formatStudentGivenName(stu.name);
          const isChecked = selectedMultiIds.includes(stu.id);
          const isHighlighted = highlightedStudentId === stu.id;

          return (
            <button
              key={stu.id}
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                if (multiSelectMode) {
                  setSelectedMultiIds((prev) =>
                    prev.includes(stu.id)
                      ? prev.filter((id) => id !== stu.id)
                      : [...prev, stu.id]
                  );
                } else {
                  setSkillTab('positive');
                  setIsEditingSkills(false);
                  setSkillFormOpen(false);
                  setAvatarPickerOpen(false);
                  setAwardTarget({ kind: 'student', student: stu });
                }
              }}
              title={stu.name}
              className={`group relative flex flex-col items-center justify-start ${gridLayout.cardPaddingClass} rounded-2xl border transition-colors duration-75 cursor-pointer touch-manipulation ${
                isHighlighted
                  ? 'border-violet-500 bg-violet-50/95 ring-4 ring-violet-300/70 shadow-md'
                  : isChecked
                  ? 'border-violet-400 bg-white/85 shadow-xs'
                  : 'border-transparent hover:border-white/90 hover:bg-white/70'
              }`}
            >
              {/* Çoklu seçim yuvarlak kutucuğu */}
              {multiSelectMode && (
                <span
                  className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors z-10 ${
                    isChecked
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {isChecked && <Check size={12} strokeWidth={3} />}
                </span>
              )}

              <div className="relative inline-flex items-center justify-center shrink-0">
                <MonsterAvatarSVG avatar={monsterAvatar} size={gridLayout.avatarSize} />
                <div className="absolute -top-1 -right-1 flex items-center gap-0.5">
                  {topRank !== undefined && renderTopRankTag(topRank, gridLayout.badgeSize)}
                  {renderScoreBadge(netPoints, gridLayout.badgeSize)}
                </div>
              </div>

              <div className="mt-1.5 text-center leading-tight max-w-full px-0.5">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full bg-white/92 shadow-2xs font-extrabold ${gridLayout.nameTextClass} text-slate-900 tracking-tight line-clamp-2 break-words`}
                >
                  {displayGivenName}
                </span>
              </div>
            </button>
          );
        })}

        {/* SON KART: + Öğrenci ekle */}
        <button
          type="button"
          onClick={() => {
            playMp3?.('/op.mp3');
            setNewStudentName('');
            setNewStudentClassName(selectedClassName || `${selectedGrade}-A`);
            setNewStudentMonsterId(
              CLASS_MONSTER_AVATARS[gradeStudents.length % CLASS_MONSTER_AVATARS.length].id
            );
            setAddStudentOpen(true);
          }}
          className={`group flex flex-col items-center justify-center ${gridLayout.cardPaddingClass} rounded-2xl bg-white/90 hover:bg-white border border-violet-200/80 shadow-2xs h-full transition-colors duration-75 cursor-pointer touch-manipulation`}
        >
          <div
            className={`${
              gridLayout.avatarSize < 74 ? 'w-8 h-8' : 'w-10 h-10'
            } rounded-full bg-violet-600 group-hover:bg-violet-700 text-white flex items-center justify-center shadow-sm transition-colors`}
          >
            <Plus size={gridLayout.avatarSize < 74 ? 18 : 22} strokeWidth={2.75} />
          </div>
          <span
            className={`mt-1.5 ${gridLayout.nameTextClass} font-bold text-violet-700 text-center leading-tight`}
          >
            Öğrenci ekle
          </span>
        </button>
      </div>
    );
  }, [
    gradeStudents.length,
    searchQuery,
    selectedClassName,
    selectedGrade,
    gridLayout,
    gradeBehaviorStats,
    topFiveRankByStudentId,
    filteredStudents,
    classAvatarMap,
    behaviorState.studentAvatarMap,
    customAvatarLibrary,
    selectedMultiIds,
    highlightedStudentId,
    multiSelectMode,
    playMp3,
  ]);

  if (!isOpen) return null;

  const activeSkillsForTab = skillTab === 'positive' ? positiveSkills : negativeSkills;

  return (
    <div className="fixed inset-x-0 bottom-0 top-[var(--app-header-height,60px)] z-[260] bg-white text-slate-900 flex flex-col md:flex-row overflow-hidden select-none">
      {/* ================================================================= */}
      {/* SOL PANEL: SINIFLAR LİSTESİ (Varsayılan olarak son seçilen açık)  */}
      {/* ================================================================= */}
      <aside className="w-full md:w-52 lg:w-56 shrink-0 bg-[#F7F8FC] border-b md:border-b-0 md:border-r border-slate-200 flex flex-col z-20">
        {/* Sol Üst: Geri Butonu ve Sınıflar Başlığı */}
        <div className="px-3 sm:px-4 py-3 border-b border-slate-200/80 flex items-center justify-between gap-2 bg-white md:bg-transparent">
          <button
            type="button"
            onClick={() => {
              playMp3?.('/op.mp3');
              onClose();
            }}
            className="h-9 px-3 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-2xs"
            title="Anasayfaya Dön"
          >
            <ArrowLeft size={15} />
            <span>Geri</span>
          </button>
          <span className="text-xs sm:text-sm font-extrabold text-slate-800 tracking-tight">
            Sınıflar
          </span>
        </div>

        {/* Sınıflar Listesi (Mobilde yatay kaydırma, tablet/masaüstünde dikey liste) */}
        <div className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto px-3 py-2.5 md:py-3 flex-1 min-h-0">
          {/* İstatistikte Kayıtlı Sınıflar (Örn: 2-C, 3-C, 2-A) */}
          {registeredClasses.length > 0 && (
            <div className="flex md:flex-col gap-1.5 shrink-0">
              <div className="hidden md:block px-2 pt-0.5 pb-1 text-[11px] font-bold text-slate-400">
                Kayıtlı Sınıflarım
              </div>
              {registeredClasses.map((cls) => {
                const isActive =
                  selectedGrade === cls.grade && selectedClassName === cls.className;
                return (
                  <button
                    key={`${cls.grade}_${cls.className}`}
                    type="button"
                    onClick={() => {
                      playMp3?.('/op.mp3');
                      handleSelectGradeAndBranch(cls.grade, cls.className);
                    }}
                    className={`px-3 py-2.5 rounded-2xl text-left transition-all cursor-pointer shrink-0 flex items-center justify-between gap-2 border ${
                      isActive
                        ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                        : 'bg-white border-slate-200/90 text-slate-800 hover:border-violet-300 hover:bg-violet-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-violet-100 text-violet-700'
                        }`}
                      >
                        {cls.grade}
                      </span>
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm leading-tight truncate">
                          {cls.className}
                        </div>
                        <div
                          className={`text-[11px] font-semibold mt-0.5 tabular-nums ${
                            isActive ? 'text-violet-100' : 'text-slate-400'
                          }`}
                        >
                          {cls.count} öğrenci
                        </div>
                      </div>
                    </div>
                    {isActive && (
                      <span className="w-5 h-5 rounded-full bg-white/25 text-white flex items-center justify-center shrink-0">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Ayırıcı */}
          {registeredClasses.length > 0 && (
            <div className="hidden md:block my-2 border-t border-slate-200/80" />
          )}

          {/* 1., 2., 3., 4. Sınıf Seviyeleri */}
          <div className="flex md:flex-col gap-1.5 shrink-0">
            <div className="hidden md:block px-2 pt-0.5 pb-1 text-[11px] font-bold text-slate-400">
              Tüm Sınıf Seviyeleri
            </div>
            {[1, 2, 3, 4].map((grade) => {
              const isActive = selectedGrade === grade && selectedClassName === null;
              const count = gradeCountsByLevel[grade] || 0;
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    handleSelectGradeAndBranch(grade, null);
                  }}
                  className={`px-3 py-2 rounded-2xl text-left transition-all cursor-pointer shrink-0 flex items-center justify-between gap-2 border ${
                    isActive
                      ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                      : 'bg-white border-slate-200/80 text-slate-700 hover:border-violet-300 hover:bg-violet-50/40'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {grade}
                    </span>
                    <span className="font-bold text-xs sm:text-sm whitespace-nowrap">
                      {grade}. Sınıf
                    </span>
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 ${
                      isActive ? 'text-violet-100' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* SAĞ ANA ALAN: ÜST BAR + ÖĞRENCİ IZGARASI + ALT BUTON ÇUBUĞU       */}
      {/* ================================================================= */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden bg-white">
        {/* ÜST BAR: Arama + Aktif Sınıf + Öğrenciler/Gruplar */}
        <header className="w-full bg-white border-b border-slate-200/90 px-4 sm:px-6 py-2.5 shrink-0 z-20">
          <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-3">
            {/* SOL: Arama + Aktif Sınıf Adı */}
            <div className="flex items-center gap-2.5 min-w-0">
              {searchOpen ? (
                <div className="flex items-center h-10 bg-slate-100 border border-slate-300 rounded-full px-3 gap-1.5">
                  <Search size={15} className="text-slate-500 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Öğrenci ara..."
                    autoFocus
                    className="bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none w-28 sm:w-44"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchOpen(false);
                    }}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Aramayı kapat"
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    setSearchOpen(true);
                  }}
                  className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-2xs"
                  title="Öğrenci Ara"
                  aria-label="Öğrenci Ara"
                >
                  <Search size={17} />
                </button>
              )}

              <div className="min-w-0 hidden sm:block">
                <h1 className="font-extrabold text-sm sm:text-base text-slate-900 truncate leading-tight">
                  {selectedClassName ? selectedClassName : `${selectedGrade}. Sınıf`}
                </h1>
                <div className="text-[11px] font-semibold text-slate-400 tabular-nums">
                  {gradeStudents.length} öğrenci · Net {gradeBehaviorStats.totalNetPoints} puan
                </div>
              </div>
            </div>

            {/* ORTA: Öğrenciler | Gruplar (Referans Görsel 1 ortadaki sekme) */}
            <div className="flex items-center bg-[#EBECEF] p-1 rounded-full shrink-0">
              <button
                type="button"
                onClick={() => {
                  playMp3?.('/op.mp3');
                  setActiveView('ogrenciler');
                }}
                className={`px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeView === 'ogrenciler'
                    ? 'bg-white text-slate-950 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Öğrenciler
              </button>
              <button
                type="button"
                onClick={() => {
                  playMp3?.('/op.mp3');
                  setActiveView('gruplar');
                  setMultiSelectMode(false);
                  setSelectedMultiIds([]);
                }}
                className={`px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeView === 'gruplar'
                    ? 'bg-white text-slate-950 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Gruplar
              </button>
            </div>

            {/* SAĞ: Buluttan Yenile + Puan Geçmişi + Kapat */}
            <div className="flex items-center justify-end gap-2 shrink-0">
              {currentUser?.uid && (
                <button
                  type="button"
                  onClick={() => void handleRefreshFromCloud()}
                  disabled={isRefreshingCloud}
                  className="h-10 px-3 rounded-full border border-slate-200 bg-white hover:bg-sky-50 hover:border-sky-300 text-slate-700 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0 disabled:opacity-60"
                  title="Buluttaki son puanları indir (buluttaki veriyi değiştirmez)"
                >
                  <RefreshCw
                    size={15}
                    className={`shrink-0 text-sky-600 ${isRefreshingCloud ? 'animate-spin' : ''}`}
                  />
                  <span className="hidden md:inline">
                    {isRefreshingCloud ? 'Çekiliyor...' : 'Buluttan Yenile'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  playMp3?.('/op.mp3');
                  setAvatarManagerStudentId(gradeStudents[0]?.id || null);
                  setAvatarManagerOpen(true);
                }}
                className={`h-10 px-3 sm:px-3.5 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                  avatarManagerOpen
                    ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 text-slate-700'
                }`}
                title="Karakterleri klasörden veya bilgisayardan seçip değiştir"
              >
                <ImagePlus size={16} className="shrink-0 text-emerald-600" />
                <span className="hidden sm:inline">Karakterler</span>
                {customAvatarBadgeCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-extrabold tabular-nums inline-flex items-center justify-center bg-emerald-100 text-emerald-800">
                    {customAvatarBadgeCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playMp3?.('/op.mp3');
                  setHistoryOpen((prev) => !prev);
                }}
                className={`h-10 px-3 sm:px-3.5 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                  historyOpen
                    ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 hover:bg-violet-50 hover:border-violet-300 text-slate-700'
                }`}
                title="Puan geçmişini aç / kapat"
              >
                <History size={16} className="shrink-0" />
                <span className="hidden sm:inline">Geçmiş</span>
                {classHistoryEvents.length > 0 && (
                  <span
                    className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-extrabold tabular-nums inline-flex items-center justify-center ${
                      historyOpen
                        ? 'bg-white/25 text-white'
                        : 'bg-violet-100 text-violet-700'
                    }`}
                  >
                    {classHistoryEvents.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playMp3?.('/op.mp3');
                  onClose();
                }}
                className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                title="Kapat"
                aria-label="Kapat"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* ANA İÇERİK ALANI + AÇIK RENKLİ ÇİÇEK/YEŞİLLİK/GÖKYÜZÜ ARKA PLAN + SAĞ PUAN GEÇMİŞİ */}
        <div className="relative flex-1 min-h-0 flex overflow-hidden">
          {/* Açık renkli suluboya gökyüzü, yeşillik ve kır çiçekleri arka planı */}
          <img
            src={classMeadowBg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
          />
          <div
            className="absolute inset-0 bg-white/25 pointer-events-none"
            aria-hidden="true"
          />

          <main
            ref={gridContainerRef}
            className={`relative z-10 flex-1 min-w-0 min-h-0 [contain:layout_style_paint] ${
              activeView === 'ogrenciler' && !gridLayout.isNarrowMobile
                ? 'overflow-hidden px-3 sm:px-5 py-2.5 sm:py-3 flex flex-col justify-center'
                : 'overflow-y-auto px-3 sm:px-6 py-4 sm:py-6'
            }`}
          >
            <div className="w-full max-w-[1600px] mx-auto">
              {activeView === 'ogrenciler' ? (
                studentGridSection
              ) : (
            /* GRUPLAR SEKMESİ */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredGroups.map((grp) => {
                const members = gradeStudents.filter((s) => grp.memberIds.includes(s.id));
                const groupNet = members.reduce(
                  (sum, m) => sum + (gradeBehaviorStats.byStudentId[m.id]?.netPoints ?? 0),
                  0
                );
                const theme =
                  GROUP_COLORS.find((c) => c.id === grp.color) || GROUP_COLORS[0];

                return (
                  <div
                    key={grp.id}
                    className={`relative rounded-3xl border ${theme.border} ${theme.bg} p-5 flex flex-col justify-between transition-all hover:shadow-md`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playMp3?.('/op.mp3');
                          setSkillTab('positive');
                          setIsEditingSkills(false);
                          setSkillFormOpen(false);
                          setAwardTarget({ kind: 'group', group: grp });
                        }}
                        className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-3xl shadow-2xs shrink-0">
                          {grp.emoji}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-base text-slate-900 truncate">
                            {grp.name}
                          </h3>
                          <p className="text-xs font-medium text-slate-500 mt-0.5">
                            {members.length} öğrenci
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {renderScoreBadge(groupNet)}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center flex-wrap gap-1.5">
                      {members.length === 0 ? (
                        <span className="text-xs text-slate-400">Henüz üye seçilmedi</span>
                      ) : (
                        members.slice(0, 6).map((m) => (
                          <span
                            key={m.id}
                            className="text-xs font-semibold text-slate-700 bg-white/90 border border-slate-200 rounded-lg px-2 py-0.5"
                          >
                            {m.name}
                          </span>
                        ))
                      )}
                      {members.length > 6 && (
                        <span className="text-xs font-bold text-slate-500">
                          +{members.length - 6}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playMp3?.('/op.mp3');
                          setSkillTab('positive');
                          setIsEditingSkills(false);
                          setSkillFormOpen(false);
                          setAwardTarget({ kind: 'group', group: grp });
                        }}
                        disabled={members.length === 0}
                        className="px-3.5 py-1.5 rounded-full bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer transition-colors"
                      >
                        Gruba Puan Ver
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openGroupForm(grp)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-violet-700 hover:bg-white cursor-pointer transition-colors"
                          title="Grubu Düzenle"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGroup(grp.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-white cursor-pointer transition-colors"
                          title="Grubu Sil"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* + Grup ekle kartı */}
              <button
                type="button"
                onClick={() => {
                  playMp3?.('/op.mp3');
                  openGroupForm();
                }}
                className="group flex flex-col items-center justify-center p-6 rounded-3xl bg-[#F4F1FF] hover:bg-[#EAE3FF] border border-violet-100 min-h-[180px] transition-all cursor-pointer active:scale-95"
              >
                <div className="w-11 h-11 rounded-full bg-violet-600 group-hover:bg-violet-700 text-white flex items-center justify-center shadow-sm transition-colors">
                  <Plus size={24} strokeWidth={2.75} />
                </div>
                <span className="mt-3 text-sm font-bold text-violet-700">Grup ekle</span>
              </button>
              </div>
            )}
            </div>
          </main>

          {/* SAĞ KENAR TIKLANINCA AÇILAN PUAN GEÇMİŞİ KULAKÇIĞI */}
          {!historyOpen && (
            <button
              type="button"
              onClick={() => {
                playMp3?.('/op.mp3');
                setHistoryOpen(true);
              }}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1.5 py-3.5 px-2 rounded-l-2xl bg-white/92 hover:bg-white border border-r-0 border-slate-200/90 shadow-lg text-slate-700 hover:text-violet-700 transition-all cursor-pointer group"
              title="Puan geçmişini aç"
            >
              <ChevronLeft
                size={16}
                className="text-violet-600 group-hover:-translate-x-0.5 transition-transform"
              />
              <History size={16} className="text-violet-600" />
              <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-extrabold tracking-wide">
                Puan Geçmişi
              </span>
              {classHistoryEvents.length > 0 && (
                <span className="min-w-[20px] h-5 px-1 rounded-full bg-violet-600 text-white text-[10px] font-extrabold tabular-nums flex items-center justify-center">
                  {classHistoryEvents.length}
                </span>
              )}
            </button>
          )}

          {/* SAĞ TARAFTA AÇILAN PUAN GEÇMİŞİ PANELİ */}
          {historyOpen && (
            <aside className="absolute right-0 top-0 bottom-0 w-full sm:w-80 lg:w-[360px] z-30 bg-white border-l border-slate-200/90 shadow-xl flex flex-col [contain:layout_style_paint]">
              {/* Panel Üst Başlık */}
              <div className="px-4 py-3 border-b border-slate-200/90 flex items-center justify-between gap-2 bg-white">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                    <History size={16} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-extrabold text-slate-900 leading-tight truncate">
                      Puan Geçmişi
                    </h2>
                    <div className="text-[11px] font-semibold text-slate-500 tabular-nums truncate">
                      {selectedClassName || `${selectedGrade}. Sınıf`} · +{gradeBehaviorStats.totalPositivePoints} / -
                      {gradeBehaviorStats.totalNegativePoints}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    setHistoryOpen(false);
                  }}
                  className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                  title="Puan geçmişini kapat"
                  aria-label="Puan geçmişini kapat"
                >
                  <ChevronRight size={17} />
                </button>
              </div>

              {/* Filtre Sekmeleri: Tümü | Artı (+) | Eksi (-) */}
              <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/70 flex items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `Tümü (${classHistoryEvents.length})` },
                    {
                      id: 'positive',
                      label: `Artı (${classHistoryEvents.filter((e) => e.delta > 0).length})`,
                    },
                    {
                      id: 'negative',
                      label: `Eksi (${classHistoryEvents.filter((e) => e.delta < 0).length})`,
                    },
                  ] as const
                ).map((tab) => {
                  const active = historyFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        playMp3?.('/op.mp3');
                        setHistoryFilter(tab.id);
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer tabular-nums ${
                        active
                          ? tab.id === 'positive'
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : tab.id === 'negative'
                            ? 'bg-red-600 text-white shadow-2xs'
                            : 'bg-violet-600 text-white shadow-2xs'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Kronolojik İşlem Listesi */}
              <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 space-y-4">
                {filteredHistoryGroups.length === 0 ? (
                  <div className="py-12 text-center px-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                      <History size={22} />
                    </div>
                    <p className="text-sm font-bold text-slate-700">
                      Henüz puan kaydı yok
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Öğrencilere artı veya eksi puan verdiğinizde burada tarih ve saat
                      sırasıyla listelenir.
                    </p>
                  </div>
                ) : (
                  filteredHistoryGroups.map((group) => (
                    <div key={group.key} className="space-y-2">
                      <div className="sticky top-0 z-10 py-1 bg-white">
                        <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                          {group.label}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {group.items.map((ev) => {
                          const isPos = ev.delta > 0;
                          const av =
                            classAvatarMap[ev.studentId] ||
                            getStudentMonsterAvatar(
                              ev.studentId,
                              ev.studentName,
                              behaviorState.studentAvatarMap,
                              customAvatarLibrary
                            );
                          const timeStr = (() => {
                            const d = new Date(ev.timestamp);
                            if (Number.isNaN(d.getTime())) return '';
                            return d.toLocaleTimeString('tr-TR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            });
                          })();

                          return (
                            <div
                              key={ev.id}
                              className="group flex items-center gap-2.5 p-2 rounded-2xl bg-slate-50/90 hover:bg-slate-100/90 border border-slate-200/70 transition-colors"
                            >
                              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shrink-0 overflow-hidden">
                                <MonsterAvatarSVG avatar={av} size={32} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-extrabold text-slate-900 truncate">
                                    {formatStudentGivenName(ev.studentName)}
                                  </span>
                                  {timeStr && (
                                    <span className="text-[10px] font-semibold text-slate-400 tabular-nums shrink-0">
                                      {timeStr}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-semibold text-slate-600 truncate mt-0.5 flex items-center gap-1">
                                  <span>{ev.skillEmoji}</span>
                                  <span className="truncate">{ev.skillName}</span>
                                </div>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-extrabold tabular-nums shrink-0 ${
                                  isPos
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {isPos ? `+${ev.delta}` : ev.delta}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUndoEvents([ev.id])}
                                className="w-7 h-7 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                                title="Bu puanı geri al"
                                aria-label="Bu puanı geri al"
                              >
                                <Undo2 size={13} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Alt Kısım: Arşivlenmiş Dönemler Kısayolu */}
              {onOpenStatsWithClassPoints && (
                <div className="px-3.5 py-2.5 border-t border-slate-200 bg-slate-50/80">
                  <button
                    type="button"
                    onClick={() => {
                      playMp3?.('/op.mp3');
                      onOpenStatsWithClassPoints(selectedGrade);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-white hover:bg-violet-50 border border-slate-200 hover:border-violet-300 text-xs font-bold text-slate-700 hover:text-violet-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <BarChart3 size={14} className="text-violet-600" />
                    <span>
                      İstatistik Arşivi
                      {gradeArchivesCount > 0 ? ` (${gradeArchivesCount} dönem)` : ''}
                    </span>
                  </button>
                </div>
              )}
            </aside>
          )}
        </div>

        {/* ALT ARAÇ ÇUBUĞU: ÇOKLU SEÇ, RASTGELE VE PUANLAR */}
        <footer className="w-full bg-white border-t border-slate-200 px-4 sm:px-6 py-3 shrink-0 z-30">
          <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-2.5 flex-wrap">
            {/* SOL / ORTA: Çoklu Seç + Seçili Öğrenci İşlemleri + Rastgele */}
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
              {activeView === 'ogrenciler' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playMp3?.('/op.mp3');
                      setMultiSelectMode((prev) => {
                        if (prev) setSelectedMultiIds([]);
                        return !prev;
                      });
                    }}
                    className={`h-10 px-4 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      multiSelectMode
                        ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                        : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-800'
                    }`}
                    title="Birden fazla öğrenci seçip toplu puan ver"
                  >
                    <CheckSquare size={16} />
                    <span>Çoklu Seç</span>
                  </button>

                  {multiSelectMode && (
                    <div className="flex items-center gap-2 bg-slate-900 text-white px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold">
                      <span className="tabular-nums">{selectedMultiIds.length} seçili</span>
                      <button
                        type="button"
                        onClick={() => setSelectedMultiIds(gradeStudents.map((s) => s.id))}
                        className="text-violet-300 hover:text-white cursor-pointer"
                      >
                        Tümünü Seç
                      </button>
                      <button
                        type="button"
                        disabled={selectedMultiIds.length === 0}
                        onClick={() => {
                          playMp3?.('/op.mp3');
                          setSkillTab('positive');
                          setIsEditingSkills(false);
                          setSkillFormOpen(false);
                          setAwardTarget({ kind: 'multi', studentIds: selectedMultiIds });
                        }}
                        className="px-3 py-1 rounded-full bg-violet-500 hover:bg-violet-400 disabled:opacity-40 text-white font-extrabold cursor-pointer transition-colors"
                      >
                        Puan Ver
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMultiIds([]);
                          setMultiSelectMode(false);
                        }}
                        className="text-slate-400 hover:text-white cursor-pointer"
                        aria-label="Çoklu seçimi kapat"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handlePickRandomStudent}
                    disabled={gradeStudents.length === 0}
                    className="h-10 px-4 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                    title="Sınıftan rastgele bir öğrenci seç"
                  >
                    <Shuffle size={16} />
                    <span>Rastgele</span>
                  </button>
                </>
              )}
            </div>

            {/* SAĞ: ⭐ Puanlar Menüsü (Yukarı doğru açılır) */}
            <div className="relative" ref={pointsMenuRef}>
              <button
                type="button"
                onClick={() => {
                  playMp3?.('/op.mp3');
                  setPointsMenuOpen((prev) => !prev);
                }}
                className="h-10 px-4 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-2xs transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Star size={15} className="fill-slate-900 text-slate-900 shrink-0" />
                <span>Puanlar</span>
                <ChevronDown
                  size={14}
                  className={`text-slate-500 transition-transform ${
                    pointsMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {pointsMenuOpen && (
                <div className="absolute right-0 bottom-full mb-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50">
                  <div className="px-3.5 py-2 border-b border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                    <span>{selectedClassName || `${selectedGrade}. Sınıf`} Toplamı</span>
                    <span className="font-extrabold text-emerald-700 tabular-nums">
                      +{gradeBehaviorStats.totalPositivePoints} / -
                      {gradeBehaviorStats.totalNegativePoints} · Net{' '}
                      {gradeBehaviorStats.totalNetPoints}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenResetModal}
                    className="w-full px-3.5 py-2.5 text-left text-sm font-semibold text-slate-800 hover:bg-violet-50 hover:text-violet-700 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw size={16} className="text-violet-600 shrink-0" />
                    <span>Puanları Sıfırla &amp; Arşivle</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleUndoLatestGradeEvent}
                    disabled={gradeBehaviorStats.totalEvents === 0}
                    className="w-full px-3.5 py-2.5 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <Undo2 size={16} className="text-amber-600 shrink-0" />
                    <span>Son Puanı Geri Al</span>
                  </button>

                  {onOpenStatsWithClassPoints && (
                    <button
                      type="button"
                      onClick={() => {
                        playMp3?.('/op.mp3');
                        setPointsMenuOpen(false);
                        onOpenStatsWithClassPoints(selectedGrade);
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2.5 cursor-pointer transition-colors border-t border-slate-100 mt-1 pt-2.5"
                    >
                      <BarChart3 size={16} className="text-emerald-600 shrink-0" />
                      <span>İstatistiklerde Gör (Arşiv)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </footer>
      </div>

      {/* ANLIK PUAN BİLDİRİMİ (TOAST + GERİ AL) */}
      {toast && (
        <div
          className={`fixed bottom-20 right-5 z-[165] px-4 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 text-sm font-bold ${
            toast.delta >= 0
              ? 'bg-emerald-700 border-emerald-500 text-white'
              : 'bg-red-700 border-red-500 text-white'
          }`}
        >
          <Sparkles size={17} className="shrink-0" />
          <span>{toast.message}</span>
          {toast.eventIds.length > 0 && (
            <button
              type="button"
              onClick={() => handleUndoEvents(toast.eventIds)}
              className="ml-1 px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-extrabold cursor-pointer transition-colors"
            >
              Geri Al
            </button>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* ÖĞRENCİ / SINIF BECERİ & PUAN VERME MODALI (Referans Görsel 2 & 3) */}
      {/* ================================================================= */}
      {awardTarget && (
        <div
          className="fixed inset-x-0 bottom-0 top-[var(--app-header-height,60px)] z-[155] bg-slate-950/55 flex items-center justify-center p-3 sm:p-4"
          onClick={() => {
            setAwardTarget(null);
            setSkillFormOpen(false);
            setAvatarPickerOpen(false);
          }}
        >
          <div
            className="w-full max-w-[675px] max-h-[84vh] mx-auto my-auto bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden [contain:layout_style_paint]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Üst Başlık: Hedef Öğrenci/Sınıf + Puan Özeti + Kapat */}
            <div className="px-4 sm:px-5 pt-3.5 pb-2.5 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {awardTarget.kind === 'student' ? (
                  <button
                    type="button"
                    onClick={() => setAvatarPickerOpen((prev) => !prev)}
                    className="relative group shrink-0 rounded-xl p-0.5 hover:bg-violet-50 transition-colors cursor-pointer"
                    title="Öğrencinin karakter ikonunu değiştir"
                  >
                    <MonsterAvatarSVG
                      avatar={
                        classAvatarMap[awardTarget.student.id] ||
                        getStudentMonsterAvatar(
                          awardTarget.student.id,
                          awardTarget.student.name,
                          behaviorState.studentAvatarMap,
                          customAvatarLibrary
                        )
                      }
                      size={44}
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-violet-600">
                      <Pencil size={10} />
                    </span>
                  </button>
                ) : awardTarget.kind === 'whole_class' ? (
                  <ClassGroupAvatarSVG size={44} className="shrink-0" />
                ) : awardTarget.kind === 'group' ? (
                  <div className="w-11 h-11 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center text-2xl shrink-0">
                    {awardTarget.group.emoji}
                  </div>
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                    <Users size={20} />
                  </div>
                )}

                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate leading-tight">
                    {awardTarget.kind === 'student'
                      ? formatStudentGivenName(awardTarget.student.name)
                      : awardTarget.kind === 'whole_class'
                      ? `${selectedGrade}. Sınıf (Tüm Sınıf)`
                      : awardTarget.kind === 'group'
                      ? awardTarget.group.name
                      : `${awardTarget.studentIds.length} Seçili Öğrenci`}
                  </h2>

                  {awardTarget.kind === 'student' && (() => {
                    const st = gradeBehaviorStats.byStudentId[awardTarget.student.id];
                    const pos = st?.positivePoints ?? 0;
                    const neg = st?.negativePoints ?? 0;
                    const net = st?.netPoints ?? 0;
                    return (
                      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 mt-0.5 tabular-nums">
                        <span className="text-emerald-700">+{pos} Artı</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-red-600">-{neg} Eksi</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-extrabold text-slate-900">Toplam: {net}</span>
                      </div>
                    );
                  })()}

                  {awardTarget.kind === 'whole_class' && (
                    <div className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">
                      {gradeStudents.length} öğrenciye aynı anda puan verilir
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditingSkills((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 border transition-colors cursor-pointer ${
                    isEditingSkills
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Pencil size={11} />
                  <span>{isEditingSkills ? 'Bitti' : 'Becerileri Düzenle'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAwardTarget(null);
                    setSkillFormOpen(false);
                    setAvatarPickerOpen(false);
                  }}
                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Kapat"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Öğrenci İkon Değiştirme Çekmecesi (Bilgisayardan / Klasörden / Hazır Karakterler) */}
            {avatarPickerOpen && awardTarget.kind === 'student' && (
              <div className="mx-4 sm:mx-5 mb-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  ref={studentQuickAvatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file && awardTarget.kind === 'student') {
                      void handleQuickUploadForStudent(
                        awardTarget.student.id,
                        awardTarget.student.name,
                        file
                      );
                    }
                  }}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold text-slate-700">
                    Karakter İkonu Seç ({formatStudentGivenName(awardTarget.student.name)})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={uploadingSingleAvatar}
                      onClick={() => studentQuickAvatarInputRef.current?.click()}
                      className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Upload size={11} />
                      <span>{uploadingSingleAvatar ? 'Boyutlanıyor...' : 'Bilgisayardan Seç'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarManagerStudentId(awardTarget.student.id);
                        setAvatarPickerOpen(false);
                        setAwardTarget(null);
                        setAvatarManagerOpen(true);
                      }}
                      className="px-2 py-1 rounded-lg bg-violet-100 hover:bg-violet-200 text-violet-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <FolderOpen size={11} />
                      <span>Klasörden Seç</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAvatarPickerOpen(false)}
                      className="text-[11px] font-bold text-slate-400 hover:text-slate-700 cursor-pointer pl-1"
                    >
                      Kapat
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5 max-h-52 overflow-y-auto pr-1">
                  {allAvailableAvatars.map((av) => {
                    const currentAv =
                      classAvatarMap[awardTarget.student.id] ||
                      getStudentMonsterAvatar(
                        awardTarget.student.id,
                        awardTarget.student.name,
                        behaviorState.studentAvatarMap,
                        customAvatarLibrary
                      );
                    const selected = currentAv.id === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() =>
                          handleChangeStudentMonster(awardTarget.student.id, av.id)
                        }
                        className={`p-1.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                          selected
                            ? 'border-violet-600 bg-violet-100 ring-2 ring-violet-300'
                            : av.isCustom
                            ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-400'
                            : 'border-slate-200 bg-white hover:border-violet-300'
                        }`}
                        title={av.folderName ? `${av.label} (${av.folderName})` : av.label}
                      >
                        <MonsterAvatarSVG avatar={av} size={40} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SEKMELER: Olumlu | Geliştirmesi gerek (Referans Görsel 2 & 3 birebir) */}
            <div className="px-4 sm:px-5 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    setSkillTab('positive');
                    setSkillFormOpen(false);
                    setDraggedSkillId(null);
                    setDragOverSkillId(null);
                  }}
                  className={`relative py-2 text-xs sm:text-[14px] font-bold transition-colors cursor-pointer ${
                    skillTab === 'positive'
                      ? 'text-[#7C3AED]'
                      : 'text-slate-900 hover:text-violet-700'
                  }`}
                >
                  Olumlu
                  {skillTab === 'positive' && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-[#7C3AED]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playMp3?.('/op.mp3');
                    setSkillTab('negative');
                    setSkillFormOpen(false);
                    setDraggedSkillId(null);
                    setDragOverSkillId(null);
                  }}
                  className={`relative py-2 text-xs sm:text-[14px] font-bold transition-colors cursor-pointer ${
                    skillTab === 'negative'
                      ? 'text-[#7C3AED]'
                      : 'text-slate-900 hover:text-violet-700'
                  }`}
                >
                  Geliştirmesi gerek
                  {skillTab === 'negative' && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-[#7C3AED]" />
                  )}
                </button>
              </div>

              {!skillFormOpen && activeSkillsForTab.length > 1 && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                  <GripVertical size={11} />
                  <span>Sürükleyerek sırala</span>
                </span>
              )}
            </div>

            {/* BECERİ KARTLARI IZGARASI VEYA BECERİ EKLEME FORMU */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-5">
              {skillFormOpen ? (
                <form
                  onSubmit={handleSaveSkillForm}
                  className="max-w-md mx-auto bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {editingSkillId
                        ? 'Beceriyi Düzenle'
                        : skillTab === 'positive'
                        ? 'Yeni Olumlu Beceri Ekle'
                        : 'Yeni Geliştirmesi Gerek Becerisi Ekle'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSkillFormOpen(false)}
                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Beceri Adı
                    </label>
                    <input
                      type="text"
                      value={skillFormName}
                      onChange={(e) => setSkillFormName(e.target.value)}
                      placeholder={
                        skillTab === 'positive'
                          ? 'Örn: Ödevini tam yaptı'
                          : 'Örn: Dersi dinlemedi'
                      }
                      maxLength={50}
                      required
                      autoFocus
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-200"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Puan Değeri
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(skillTab === 'positive'
                        ? [1, 2, 3, 4, 5, 10]
                        : [-1, -2, -3, -4, -5, -10]
                      ).map((val) => {
                        const selected = skillFormPoints === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setSkillFormPoints(val)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold tabular-nums border transition-all cursor-pointer ${
                              selected
                                ? val > 0
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                                  : 'bg-red-600 border-red-600 text-white shadow-sm'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                            }`}
                          >
                            {val > 0 ? `+${val}` : val}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      İkon Seç
                    </label>
                    <div className="grid grid-cols-7 sm:grid-cols-10 gap-1">
                      {(skillTab === 'positive'
                        ? SKILL_EMOJI_OPTIONS_POSITIVE
                        : SKILL_EMOJI_OPTIONS_NEGATIVE
                      ).map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setSkillFormEmoji(em)}
                          className={`h-8 rounded-lg text-lg flex items-center justify-center border transition-all cursor-pointer ${
                            skillFormEmoji === em
                              ? 'bg-violet-100 border-violet-600 ring-2 ring-violet-300'
                              : 'bg-white border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1.5">
                    <button
                      type="button"
                      onClick={() => setSkillFormOpen(false)}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                    >
                      Kaydet
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3">
                  {activeSkillsForTab.map((skill) => {
                    const isPositive = skill.points > 0;
                    const isDragging = draggedSkillId === skill.id;
                    const isDragOver =
                      dragOverSkillId === skill.id &&
                      draggedSkillId !== null &&
                      draggedSkillId !== skill.id;

                    return (
                      <div
                        key={skill.id}
                        data-skill-id={skill.id}
                        draggable
                        onDragStart={(e) => {
                          didDragSkillRef.current = true;
                          setDraggedSkillId(skill.id);
                          e.dataTransfer.effectAllowed = 'move';
                          try {
                            e.dataTransfer.setData('text/plain', skill.id);
                          } catch {}
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (draggedSkillId && draggedSkillId !== skill.id) {
                            setDragOverSkillId(skill.id);
                          }
                        }}
                        onDragLeave={() => {
                          if (dragOverSkillId === skill.id) {
                            setDragOverSkillId(null);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const sourceId =
                            draggedSkillId || e.dataTransfer.getData('text/plain');
                          if (sourceId && sourceId !== skill.id) {
                            handleReorderSkills(sourceId, skill.id, skillTab);
                          }
                          setDraggedSkillId(null);
                          setDragOverSkillId(null);
                        }}
                        onDragEnd={() => {
                          setDraggedSkillId(null);
                          setDragOverSkillId(null);
                          setTimeout(() => {
                            didDragSkillRef.current = false;
                          }, 80);
                        }}
                        className={`relative group ${
                          isDragging
                            ? 'opacity-45'
                            : isDragOver
                            ? 'ring-2 ring-violet-400 rounded-xl'
                            : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (didDragSkillRef.current) return;
                            if (isEditingSkills) {
                              openEditSkillForm(skill);
                            } else {
                              handleAwardSkill(skill);
                            }
                          }}
                          className={`w-full min-h-[110px] sm:min-h-[116px] rounded-xl bg-white border transition-colors duration-75 p-2.5 flex flex-col items-center justify-between cursor-grab active:cursor-grabbing touch-manipulation ${
                            isDragOver
                              ? 'border-violet-500 bg-violet-50/70'
                              : isEditingSkills
                              ? 'border-violet-300 bg-violet-50/30 hover:border-violet-500'
                              : isPositive
                              ? 'border-slate-200/90 hover:border-emerald-400 hover:bg-emerald-50/40'
                              : 'border-slate-200/90 hover:border-red-400 hover:bg-red-50/40'
                          }`}
                        >
                          {/* Üst satır: sol sürükleme tutamacı + sağ puan değeri */}
                          <div className="w-full flex items-center justify-between">
                            <span
                              onTouchStart={(e) => {
                                e.stopPropagation();
                                didDragSkillRef.current = true;
                                touchDragSourceRef.current = skill.id;
                                touchDragOverRef.current = skill.id;
                                setDraggedSkillId(skill.id);
                              }}
                              onTouchMove={(e) => {
                                if (!touchDragSourceRef.current) return;
                                const t = e.touches[0];
                                if (!t) return;
                                const hit = document
                                  .elementFromPoint(t.clientX, t.clientY)
                                  ?.closest('[data-skill-id]') as HTMLElement | null;
                                const overId = hit?.dataset.skillId || null;
                                if (overId && overId !== touchDragOverRef.current) {
                                  touchDragOverRef.current = overId;
                                  setDragOverSkillId(
                                    overId === touchDragSourceRef.current ? null : overId
                                  );
                                }
                              }}
                              onTouchEnd={(e) => {
                                e.stopPropagation();
                                const src = touchDragSourceRef.current;
                                const dst = touchDragOverRef.current;
                                if (src && dst && src !== dst) {
                                  handleReorderSkills(src, dst, skillTab);
                                }
                                touchDragSourceRef.current = null;
                                touchDragOverRef.current = null;
                                setDraggedSkillId(null);
                                setDragOverSkillId(null);
                                setTimeout(() => {
                                  didDragSkillRef.current = false;
                                }, 80);
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="touch-none -ml-0.5 -mt-0.5 p-0.5 rounded text-slate-300 group-hover:text-slate-500 hover:text-violet-600 transition-colors cursor-grab active:cursor-grabbing"
                              title="Sürükleyerek sırasını değiştir"
                            >
                              <GripVertical size={12} />
                            </span>

                            <span
                              className={`text-xs sm:text-[13px] font-extrabold tabular-nums leading-none ${
                                isPositive ? 'text-[#15803d]' : 'text-[#b91c1c]'
                              }`}
                            >
                              {isPositive ? `+${skill.points}` : skill.points}
                            </span>
                          </div>

                          {/* Orta büyük ikon */}
                          <div className="text-[34px] sm:text-[37px] leading-none my-0.5 select-none pointer-events-none">
                            {skill.imageUrl ? (
                              <img
                                src={skill.imageUrl}
                                alt={skill.name}
                                className="w-9 h-9 object-contain"
                              />
                            ) : (
                              skill.emoji
                            )}
                          </div>

                          {/* Alt beceri adı */}
                          <span className="text-[11px] sm:text-xs font-semibold text-slate-900 text-center leading-tight line-clamp-2 pointer-events-none">
                            {skill.name}
                          </span>
                        </button>

                        {isEditingSkills && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSkill(skill.id);
                            }}
                            className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-sm cursor-pointer z-10"
                            title="Beceriyi Sil"
                          >
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {/* + Beceri ekle kartı (Referans Görsel 2 & 3 sağ alt kart) */}
                  <button
                    type="button"
                    onClick={() => openAddSkillForm(skillTab)}
                    className="w-full min-h-[110px] sm:min-h-[116px] rounded-xl bg-white hover:bg-violet-50/60 border border-slate-200/90 hover:border-violet-400 transition-colors duration-75 p-2.5 flex flex-col items-center justify-center gap-2 cursor-pointer touch-manipulation"
                  >
                    <div className="w-9 h-9 rounded-full border-2 border-dashed border-[#7C3AED] text-[#7C3AED] flex items-center justify-center">
                      <Plus size={17} strokeWidth={2.5} />
                    </div>
                    <span className="text-xs font-bold text-[#7C3AED]">Beceri ekle</span>
                  </button>
                </div>
              )}
            </div>

            {/* Tekil Öğrenci Son Puan Geçmişi (Geri Al destekli) */}
            {awardTarget.kind === 'student' && targetStudentRecentEvents.length > 0 && !skillFormOpen && (
              <div className="px-4 sm:px-5 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-slate-500">Son İşlemler:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {targetStudentRecentEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-slate-700"
                    >
                      <span>{ev.skillEmoji}</span>
                      <span className="max-w-[95px] truncate">{ev.skillName}</span>
                      <span
                        className={`font-extrabold tabular-nums ${
                          ev.delta > 0 ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {ev.delta > 0 ? `+${ev.delta}` : ev.delta}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUndoEvents([ev.id])}
                        className="text-slate-400 hover:text-red-600 ml-0.5 cursor-pointer"
                        title="Bu puanı geri al"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ÖĞRENCİ EKLEME MODALI                                             */}
      {/* ================================================================= */}
      {addStudentOpen && (
        <div
          className="fixed inset-x-0 bottom-0 top-[var(--app-header-height,60px)] z-[160] bg-slate-950/55 flex items-center justify-center p-4"
          onClick={() => setAddStudentOpen(false)}
        >
          <form
            onSubmit={handleAddStudentSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {selectedGrade}. Sınıfa Öğrenci Ekle
              </h3>
              <button
                type="button"
                onClick={() => setAddStudentOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Öğrenci Adı Soyadı
              </label>
              <input
                type="text"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Örn: AYBÜKE"
                required
                autoFocus
                maxLength={50}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-semibold focus:outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Şube (İsteğe bağlı)
              </label>
              <input
                type="text"
                value={newStudentClassName}
                onChange={(e) => setNewStudentClassName(e.target.value)}
                placeholder={`Örn: ${selectedGrade}-A`}
                maxLength={15}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-semibold focus:outline-none focus:border-violet-600"
              />
            </div>

            <div>
              <input
                ref={addStudentAvatarInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void handleUploadForNewStudent(file);
                }}
                className="hidden"
              />
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Karakter İkonu Seç
                </label>
                <button
                  type="button"
                  disabled={uploadingSingleAvatar}
                  onClick={() => addStudentAvatarInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ImagePlus size={12} />
                  <span>{uploadingSingleAvatar ? 'Boyutlanıyor...' : 'Bilgisayardan Ekle'}</span>
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5 max-h-56 overflow-y-auto pr-1">
                {allAvailableAvatars.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setNewStudentMonsterId(av.id)}
                    className={`p-1.5 rounded-xl border flex items-center justify-center cursor-pointer transition-all ${
                      newStudentMonsterId === av.id
                        ? 'border-violet-600 bg-violet-100 ring-2 ring-violet-300'
                        : av.isCustom
                        ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-400'
                        : 'border-slate-200 bg-white hover:border-violet-300'
                    }`}
                    title={av.folderName ? `${av.label} (${av.folderName})` : av.label}
                  >
                    <MonsterAvatarSVG avatar={av} size={44} />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddStudentOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-100 cursor-pointer"
              >
                İptal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold shadow-sm cursor-pointer"
              >
                Öğrenci Ekle
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================================================================= */}
      {/* GRUP EKLEME / DÜZENLEME MODALI                                    */}
      {/* ================================================================= */}
      {groupFormOpen && (
        <div
          className="fixed inset-x-0 bottom-0 top-[var(--app-header-height,60px)] z-[160] bg-slate-950/55 flex items-center justify-center p-4"
          onClick={() => setGroupFormOpen(false)}
        >
          <form
            onSubmit={handleSaveGroupForm}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            <div className="px-6 pt-5 pb-3 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingGroupId ? 'Grubu Düzenle' : `${selectedGrade}. Sınıf Yeni Grup`}
              </h3>
              <button
                type="button"
                onClick={() => setGroupFormOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Grup Adı</label>
                <input
                  type="text"
                  value={groupFormName}
                  onChange={(e) => setGroupFormName(e.target.value)}
                  placeholder="Örn: Yıldızlar Masa Grubu"
                  required
                  autoFocus
                  maxLength={40}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-semibold focus:outline-none focus:border-violet-600"
                />
              </div>

              <div className="flex items-center gap-4 flex-wrap">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Simge</label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {GROUP_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setGroupFormEmoji(em)}
                        className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border cursor-pointer ${
                          groupFormEmoji === em
                            ? 'bg-violet-100 border-violet-600'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Grup Üyelerini Seç ({groupFormMembers.length} seçili)
                </label>
                {gradeStudents.length === 0 ? (
                  <p className="text-xs text-slate-400">Bu sınıfta henüz öğrenci yok.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                    {gradeStudents.map((stu) => {
                      const active = groupFormMembers.includes(stu.id);
                      return (
                        <button
                          key={stu.id}
                          type="button"
                          onClick={() =>
                            setGroupFormMembers((prev) =>
                              prev.includes(stu.id)
                                ? prev.filter((id) => id !== stu.id)
                                : [...prev, stu.id]
                            )
                          }
                          className={`px-2.5 py-2 rounded-xl border text-left text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                            active
                              ? 'bg-violet-600 border-violet-600 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate flex-1">{stu.name}</span>
                          {active && <Check size={14} className="shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setGroupFormOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-100 cursor-pointer"
              >
                İptal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold shadow-sm cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================================================================= */}
      {/* PUANLARI SIFIRLA & İSTATİSTİĞE ARŞİVLE MODALI                     */}
      {/* ================================================================= */}
      {resetModalOpen && (
        <div
          className="fixed inset-x-0 bottom-0 top-[var(--app-header-height,60px)] z-[160] bg-slate-950/55 flex items-center justify-center p-4"
          onClick={() => setResetModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {selectedGrade}. Sınıf Puanlarını Sıfırla
              </h3>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Mevcut puanlar sıfırlanmadan önce <strong>İstatistik</strong> sayfasındaki{' '}
              <strong>Sınıf Puanları</strong> bölümüne kalıcı olarak arşivlenir. Böylece eski
              puanları istediğiniz zaman görebilirsiniz.
            </p>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between text-xs sm:text-sm font-bold tabular-nums">
              <span className="text-emerald-700">
                +{gradeBehaviorStats.totalPositivePoints} Artı
              </span>
              <span className="text-red-600">
                -{gradeBehaviorStats.totalNegativePoints} Eksi
              </span>
              <span className="text-slate-900">
                Net: {gradeBehaviorStats.totalNetPoints} Puan
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Arşiv Dönem Adı
              </label>
              <input
                type="text"
                value={resetPeriodLabel}
                onChange={(e) => setResetPeriodLabel(e.target.value)}
                placeholder="Örn: 1. Hafta / Aralık Ayı"
                maxLength={60}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-semibold focus:outline-none focus:border-violet-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-100 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleConfirmResetAndArchive}
                className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Arşivle ve Sıfırla</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* KARAKTER YÖNETİCİSİ (KLASÖRDEN & BİLGİSAYARDAN EKLE / DEĞİŞTİR)   */}
      {/* ================================================================= */}
      <ClassAvatarManagerModal
        isOpen={avatarManagerOpen}
        onClose={() => setAvatarManagerOpen(false)}
        classLabel={selectedClassName ? selectedClassName : `${selectedGrade}. Sınıf`}
        students={gradeStudents}
        studentAvatarMap={behaviorState.studentAvatarMap}
        classAvatarMap={classAvatarMap}
        customLibrary={customAvatarLibrary}
        initialStudentId={avatarManagerStudentId}
        onAssignStudentAvatar={(studentId, avatarId) => {
          const stu = students.find((s) => s.id === studentId);
          const nameKey = stu ? getAvatarNameKey(stu.name) : '';
          persistState({
            ...behaviorState,
            studentAvatarMap: {
              ...behaviorState.studentAvatarMap,
              [studentId]: avatarId,
              ...(nameKey ? { [nameKey]: avatarId } : {}),
            },
            updatedAt: new Date().toISOString(),
          }, true);
        }}
        onBulkAssignAvatars={handleBulkAssignStudentAvatars}
        onResetClassAvatars={handleResetGradeStudentAvatars}
        playMp3={playMp3}
      />
    </div>
  );
};

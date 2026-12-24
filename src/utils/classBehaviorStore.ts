import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { isFirestoreQuotaExceeded } from '../services/cloudSyncService';
import { Student } from '../types/student';

export type BehaviorSkillType = 'positive' | 'negative';

export interface BehaviorSkill {
  id: string;
  name: string;
  type: BehaviorSkillType;
  /** Olumlu becerilerde pozitif (+1, +2, +3, +5), geliştirilmesi gerekenlerde negatif (-1, -3, -5) */
  points: number;
  emoji: string;
  /** İleride özel görsel atanmak istenirse */
  imageUrl?: string;
}

export interface BehaviorPointEvent {
  id: string;
  studentId: string;
  studentName: string;
  grade: number;
  skillId: string;
  skillName: string;
  skillEmoji: string;
  delta: number;
  timestamp: string;
}

export interface SkillBreakdownItem {
  skillId: string;
  name: string;
  emoji: string;
  delta: number;
  count: number;
  totalPoints: number;
}

export interface StudentBehaviorSummary {
  studentId: string;
  studentName: string;
  positivePoints: number;
  negativePoints: number;
  netPoints: number;
  eventCount: number;
  skillBreakdown: SkillBreakdownItem[];
}

export interface ClassBehaviorArchive {
  id: string;
  grade: number;
  label: string;
  archivedAt: string;
  totalNetPoints: number;
  totalPositivePoints: number;
  totalNegativePoints: number;
  totalEvents: number;
  studentSnapshots: StudentBehaviorSummary[];
}

export interface ClassroomGroup {
  id: string;
  grade: number;
  name: string;
  emoji: string;
  color: string;
  memberIds: string[];
}

export interface ClassBehaviorState {
  skills: BehaviorSkill[];
  events: BehaviorPointEvent[];
  archives: ClassBehaviorArchive[];
  groups: ClassroomGroup[];
  studentAvatarMap: Record<string, string>;
  updatedAt: string;
}

export const DEFAULT_POSITIVE_SKILLS: BehaviorSkill[] = [
  { id: 'pos_help', name: 'Başkalarına yardım etme', type: 'positive', points: 1, emoji: '❤️' },
  { id: 'pos_teamwork', name: 'Ekip çalışması', type: 'positive', points: 1, emoji: '🤝' },
  { id: 'pos_handwriting', name: 'GÜZEL YAZI', type: 'positive', points: 2, emoji: '✍️' },
  { id: 'pos_task', name: 'Göreve bağlılık', type: 'positive', points: 1, emoji: '👍' },
  { id: 'pos_persistence', name: 'Kararlılık', type: 'positive', points: 1, emoji: '🏔️' },
  { id: 'pos_participate', name: 'Katılımcılık', type: 'positive', points: 1, emoji: '💡' },
  { id: 'pos_hardwork', name: 'Sıkı çalışma', type: 'positive', points: 1, emoji: '🏅' },
  { id: 'pos_bravo', name: 'aferin', type: 'positive', points: 5, emoji: '👏' },
  { id: 'pos_super', name: 'süper', type: 'positive', points: 3, emoji: '🌟' },
];

export const DEFAULT_NEGATIVE_SKILLS: BehaviorSkill[] = [
  { id: 'neg_lesson', name: 'DERS', type: 'negative', points: -1, emoji: '👎' },
  { id: 'neg_book', name: 'kitap', type: 'negative', points: -5, emoji: '📢' },
  { id: 'neg_rules', name: 'kurallara uy', type: 'negative', points: -3, emoji: '👎' },
];

export const DEFAULT_BEHAVIOR_SKILLS: BehaviorSkill[] = [
  ...DEFAULT_POSITIVE_SKILLS,
  ...DEFAULT_NEGATIVE_SKILLS,
];

export const SKILL_EMOJI_OPTIONS_POSITIVE = [
  '❤️', '🤝', '✍️', '👍', '🏔️', '💡', '🏅', '👏', '🌟',
  '⭐', '🏆', '🎯', '📚', '🎨', '🧠', '🌈', '🚀', '💎', '🦋', '🌻',
];

export const SKILL_EMOJI_OPTIONS_NEGATIVE = [
  '👎', '📢', '🤫', '⏰', '📵', '⚠️', '📝', '🎒', '💬', '🛑', '🔔', '📖',
];

const STORAGE_PREFIX = 'olcico_class_behavior_v1';
const LAST_CLASS_STORAGE_PREFIX = 'olcico_last_selected_class_v1';
const UPDATE_EVENT_NAME = 'olcico_class_behavior_updated';

export interface LastSelectedClassPref {
  grade: number;
  className: string | null;
}

export interface RegisteredClassOption {
  grade: number;
  className: string;
  count: number;
}

function getLastClassStorageKey(userId?: string | null): string {
  const uid = userId || auth?.currentUser?.uid || 'guest';
  return `${LAST_CLASS_STORAGE_PREFIX}_${uid}`;
}

export function loadLastSelectedClass(userId?: string | null): LastSelectedClassPref | null {
  try {
    const raw =
      localStorage.getItem(getLastClassStorageKey(userId)) ||
      (userId && userId !== 'guest'
        ? localStorage.getItem(`${LAST_CLASS_STORAGE_PREFIX}_guest`)
        : null);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const grade = Number(parsed?.grade);
    if (![1, 2, 3, 4].includes(grade)) return null;
    const className =
      typeof parsed?.className === 'string' && parsed.className.trim()
        ? parsed.className.trim()
        : null;
    return { grade, className };
  } catch {
    return null;
  }
}

export function saveLastSelectedClass(
  pref: LastSelectedClassPref,
  userId?: string | null
): void {
  if (![1, 2, 3, 4].includes(pref.grade)) return;
  try {
    const payload = JSON.stringify({
      grade: pref.grade,
      className: pref.className ? pref.className.trim() : null,
    });
    localStorage.setItem(getLastClassStorageKey(userId), payload);
    localStorage.setItem(`${LAST_CLASS_STORAGE_PREFIX}_guest`, payload);
  } catch {}
}

export function extractRegisteredClasses(students: Student[]): RegisteredClassOption[] {
  const map = new Map<string, RegisteredClassOption>();
  for (const s of students) {
    if (![1, 2, 3, 4].includes(s.grade)) continue;
    const cn = (s.className || '').trim() || `${s.grade}. Sınıf`;
    const key = `${s.grade}__${cn.toLocaleLowerCase('tr')}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, { grade: s.grade, className: cn, count: 1 });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => a.grade - b.grade || a.className.localeCompare(b.className, 'tr')
  );
}

function getStorageKey(userId?: string | null): string {
  const uid = userId || auth?.currentUser?.uid || 'guest';
  return `${STORAGE_PREFIX}_${uid}`;
}

export function createDefaultClassBehaviorState(): ClassBehaviorState {
  return {
    skills: DEFAULT_BEHAVIOR_SKILLS.map((s) => ({ ...s })),
    events: [],
    archives: [],
    groups: [],
    studentAvatarMap: {},
    updatedAt: new Date().toISOString(),
  };
}

function normalizeState(raw: any): ClassBehaviorState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultClassBehaviorState();
  }
  const skills: BehaviorSkill[] =
    Array.isArray(raw.skills) && raw.skills.length > 0
      ? raw.skills
          .filter((s: any) => s && typeof s.id === 'string' && typeof s.name === 'string')
          .map((s: any) => ({
            id: String(s.id),
            name: String(s.name).slice(0, 60),
            type: s.type === 'negative' ? 'negative' : 'positive',
            points:
              s.type === 'negative'
                ? -Math.max(1, Math.min(20, Math.abs(Number(s.points) || 1)))
                : Math.max(1, Math.min(20, Math.abs(Number(s.points) || 1))),
            emoji: typeof s.emoji === 'string' && s.emoji ? s.emoji : s.type === 'negative' ? '👎' : '⭐',
            ...(typeof s.imageUrl === 'string' && s.imageUrl ? { imageUrl: s.imageUrl } : {}),
          }))
      : DEFAULT_BEHAVIOR_SKILLS.map((s) => ({ ...s }));

  const events: BehaviorPointEvent[] = Array.isArray(raw.events)
    ? raw.events
        .filter((e: any) => e && typeof e.id === 'string' && typeof e.studentId === 'string')
        .slice(-2500)
    : [];

  const archives: ClassBehaviorArchive[] = Array.isArray(raw.archives)
    ? raw.archives
        .filter((a: any) => a && typeof a.id === 'string' && Array.isArray(a.studentSnapshots))
        .slice(-120)
    : [];

  const groups: ClassroomGroup[] = Array.isArray(raw.groups)
    ? raw.groups.filter((g: any) => g && typeof g.id === 'string' && typeof g.name === 'string')
    : [];

  const studentAvatarMap: Record<string, string> =
    raw.studentAvatarMap && typeof raw.studentAvatarMap === 'object' ? { ...raw.studentAvatarMap } : {};

  return {
    skills,
    events,
    archives,
    groups,
    studentAvatarMap,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

export function loadClassBehaviorLocal(userId?: string | null): ClassBehaviorState {
  try {
    const key = getStorageKey(userId);
    const raw = localStorage.getItem(key);
    if (raw) {
      return normalizeState(JSON.parse(raw));
    }
    // Misafir modundan giriş yapan öğretmen için önceki yerel kayıt varsa koru
    if (userId && userId !== 'guest') {
      const guestRaw = localStorage.getItem(`${STORAGE_PREFIX}_guest`);
      if (guestRaw) {
        const parsed = normalizeState(JSON.parse(guestRaw));
        if (parsed.events.length > 0 || parsed.archives.length > 0 || parsed.groups.length > 0) {
          return parsed;
        }
      }
    }
  } catch (err) {
    console.warn('Class behavior local load error:', err);
  }
  return createDefaultClassBehaviorState();
}

let cloudSaveTimer: ReturnType<typeof setTimeout> | null = null;

export function saveClassBehaviorLocal(state: ClassBehaviorState, userId?: string | null): void {
  const stamped: ClassBehaviorState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  try {
    const key = getStorageKey(userId);
    localStorage.setItem(key, JSON.stringify(stamped));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT_NAME, { detail: stamped }));
  } catch (err) {
    console.warn('Class behavior local save error:', err);
  }

  const effectiveUid = userId || auth?.currentUser?.uid;
  if (effectiveUid && effectiveUid !== 'guest') {
    scheduleClassBehaviorCloudSync(effectiveUid, stamped);
  }
}

export function subscribeClassBehaviorLocalUpdates(
  cb: (state: ClassBehaviorState) => void
): () => void {
  const handler = (ev: Event) => {
    const custom = ev as CustomEvent<ClassBehaviorState>;
    if (custom.detail) cb(custom.detail);
  };
  window.addEventListener(UPDATE_EVENT_NAME, handler);
  return () => window.removeEventListener(UPDATE_EVENT_NAME, handler);
}

export function scheduleClassBehaviorCloudSync(
  userId: string,
  state: ClassBehaviorState,
  immediate = false
): void {
  if (!userId || userId === 'guest' || isFirestoreQuotaExceeded()) return;

  if (cloudSaveTimer) {
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = null;
  }

  const performWrite = async () => {
    try {
      if (isFirestoreQuotaExceeded()) return;
      const ref = doc(db, 'users', userId, 'data', 'class_behavior');
      await setDoc(
        ref,
        {
          userId,
          payloadJson: JSON.stringify(state),
          updatedAt: state.updatedAt || new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (error) {
      console.warn('Firestore class_behavior sync error:', {
        operationType: 'write',
        path: `users/${userId}/data/class_behavior`,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  };

  if (immediate) {
    void performWrite();
  } else {
    cloudSaveTimer = setTimeout(() => {
      cloudSaveTimer = null;
      void performWrite();
    }, 1500);
  }
}

function mergeBehaviorStates(local: ClassBehaviorState, remote: ClassBehaviorState): ClassBehaviorState {
  const localTs = new Date(local.updatedAt || 0).getTime();
  const remoteTs = new Date(remote.updatedAt || 0).getTime();

  // Arşivleri ID'ye göre birleştir (hiçbir geçmiş dönem kaybolmasın)
  const archiveMap = new Map<string, ClassBehaviorArchive>();
  for (const a of remote.archives) archiveMap.set(a.id, a);
  for (const a of local.archives) archiveMap.set(a.id, a);
  const mergedArchives = Array.from(archiveMap.values()).sort(
    (a, b) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime()
  );

  // En güncel aktif durumu temel al
  const newer = remoteTs >= localTs ? remote : local;
  const older = remoteTs >= localTs ? local : remote;

  return {
    skills: newer.skills.length > 0 ? newer.skills : older.skills,
    events: newer.events,
    archives: mergedArchives,
    groups: newer.groups.length > 0 ? newer.groups : older.groups,
    studentAvatarMap: {
      ...older.studentAvatarMap,
      ...newer.studentAvatarMap,
    },
    updatedAt: newer.updatedAt || new Date().toISOString(),
  };
}

export async function loadClassBehaviorFromCloud(userId: string): Promise<ClassBehaviorState | null> {
  if (!userId || userId === 'guest' || isFirestoreQuotaExceeded()) return null;
  try {
    const ref = doc(db, 'users', userId, 'data', 'class_behavior');
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data();
    if (data && typeof data.payloadJson === 'string') {
      const remote = normalizeState(JSON.parse(data.payloadJson));
      const local = loadClassBehaviorLocal(userId);
      const merged = mergeBehaviorStates(local, remote);
      try {
        localStorage.setItem(getStorageKey(userId), JSON.stringify(merged));
      } catch {}
      return merged;
    }
  } catch (error) {
    console.warn('Firestore class_behavior load error:', {
      operationType: 'get',
      path: `users/${userId}/data/class_behavior`,
      error: error instanceof Error ? error.message : String(error),
    });
  }
  return null;
}

export function computeStudentBehaviorSummary(
  events: BehaviorPointEvent[],
  studentId: string,
  studentName: string,
  grade: number
): StudentBehaviorSummary {
  let positivePoints = 0;
  let negativePoints = 0;
  let eventCount = 0;
  const skillMap = new Map<string, SkillBreakdownItem>();

  for (const ev of events) {
    if (ev.studentId !== studentId || ev.grade !== grade) continue;
    eventCount += 1;
    if (ev.delta >= 0) {
      positivePoints += ev.delta;
    } else {
      negativePoints += Math.abs(ev.delta);
    }
    const existing = skillMap.get(ev.skillId);
    if (existing) {
      existing.count += 1;
      existing.totalPoints += ev.delta;
    } else {
      skillMap.set(ev.skillId, {
        skillId: ev.skillId,
        name: ev.skillName,
        emoji: ev.skillEmoji,
        delta: ev.delta,
        count: 1,
        totalPoints: ev.delta,
      });
    }
  }

  return {
    studentId,
    studentName,
    positivePoints,
    negativePoints,
    netPoints: positivePoints - negativePoints,
    eventCount,
    skillBreakdown: Array.from(skillMap.values()).sort(
      (a, b) => Math.abs(b.totalPoints) - Math.abs(a.totalPoints)
    ),
  };
}

export function computeGradeBehaviorSummaries(
  events: BehaviorPointEvent[],
  gradeStudents: Student[],
  grade: number
): {
  byStudentId: Record<string, StudentBehaviorSummary>;
  list: StudentBehaviorSummary[];
  totalNetPoints: number;
  totalPositivePoints: number;
  totalNegativePoints: number;
  totalEvents: number;
} {
  const byStudentId: Record<string, StudentBehaviorSummary> = {};
  const list: StudentBehaviorSummary[] = [];

  let totalPositivePoints = 0;
  let totalNegativePoints = 0;
  let totalEvents = 0;

  for (const stu of gradeStudents) {
    const summary = computeStudentBehaviorSummary(events, stu.id, stu.name, grade);
    byStudentId[stu.id] = summary;
    list.push(summary);
    totalPositivePoints += summary.positivePoints;
    totalNegativePoints += summary.negativePoints;
    totalEvents += summary.eventCount;
  }

  // Öğrenci listesinde olmayıp geçmiş etkinlikte puanı kalmış öğrenci varsa ekle
  const knownIds = new Set(gradeStudents.map((s) => s.id));
  const extraIds = new Map<string, string>();
  for (const ev of events) {
    if (ev.grade === grade && !knownIds.has(ev.studentId) && !extraIds.has(ev.studentId)) {
      extraIds.set(ev.studentId, ev.studentName);
    }
  }
  extraIds.forEach((stuName, stuId) => {
    const summary = computeStudentBehaviorSummary(events, stuId, stuName, grade);
    byStudentId[stuId] = summary;
    list.push(summary);
    totalPositivePoints += summary.positivePoints;
    totalNegativePoints += summary.negativePoints;
    totalEvents += summary.eventCount;
  });

  return {
    byStudentId,
    list,
    totalNetPoints: totalPositivePoints - totalNegativePoints,
    totalPositivePoints,
    totalNegativePoints,
    totalEvents,
  };
}

export function archiveAndResetGradeBehavior(
  state: ClassBehaviorState,
  grade: number,
  gradeStudents: Student[],
  customLabel?: string
): ClassBehaviorState {
  const stats = computeGradeBehaviorSummaries(state.events, gradeStudents, grade);
  const nowIso = new Date().toISOString();
  const dateLabel = new Date().toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const label = (customLabel || '').trim() || `${grade}. Sınıf · ${dateLabel}`;

  const shouldArchive = stats.totalEvents > 0 || stats.list.some((s) => s.eventCount > 0);

  const nextArchives = shouldArchive
    ? [
        {
          id: `arch_${grade}_${Date.now()}`,
          grade,
          label,
          archivedAt: nowIso,
          totalNetPoints: stats.totalNetPoints,
          totalPositivePoints: stats.totalPositivePoints,
          totalNegativePoints: stats.totalNegativePoints,
          totalEvents: stats.totalEvents,
          studentSnapshots: stats.list
            .slice()
            .sort((a, b) => b.netPoints - a.netPoints || a.studentName.localeCompare(b.studentName, 'tr')),
        },
        ...state.archives,
      ]
    : state.archives;

  const remainingEvents = state.events.filter((e) => e.grade !== grade);

  return {
    ...state,
    events: remainingEvents,
    archives: nextArchives,
    updatedAt: nowIso,
  };
}

const KNOWN_TURKISH_SURNAMES = new Set<string>([
  'yılmaz', 'kaya', 'demir', 'çelik', 'şahin', 'yıldız', 'yıldırım', 'öztürk',
  'aydın', 'özdemir', 'arslan', 'aslan', 'doğan', 'kılıç', 'çetin', 'kara', 'koç',
  'kurt', 'özkan', 'şimşek', 'polat', 'korkmaz', 'çakır', 'erdoğan', 'yaylak',
  'topkara', 'karaca', 'gökhan', 'yörükoğlu', 'tekin', 'deri', 'toprak', 'karadoğan',
  'gökcan', 'kütük', 'öcel', 'fidan', 'can', 'aksoy', 'ak', 'al', 'şen', 'yücel',
  'güneş', 'bal', 'taş', 'bulut', 'gül', 'türk', 'avcı', 'bozkurt', 'duman',
  'kaplan', 'keskin', 'sarı', 'uysal', 'yavuz', 'turan', 'acar', 'ateş', 'çiftçi',
  'güler', 'karahan', 'mutlu', 'öz', 'sönmez', 'temel', 'tunç', 'uzun', 'varol',
  'yalçın', 'ünal', 'türkmen', 'doğru', 'coşkun', 'kocaman', 'kalkan', 'bayram',
  'ergün', 'kök', 'karakuş', 'aktaş', 'altun', 'ay', 'baş', 'bilgin', 'çalışkan',
  'dağ', 'ekinci', 'gündüz', 'ışık', 'kahraman', 'karaman', 'koca', 'küçük',
  'mert', 'oral', 'özel', 'sağlam', 'sezer', 'şener', 'tan', 'taşkın', 'tosun',
  'uludağ', 'ünlü', 'yüksel', 'zengin',
]);

const KNOWN_TURKISH_SECOND_GIVEN_NAMES = new Set<string>([
  // Yaygın kız 2. isimleri
  'kübra', 'su', 'nur', 'nisa', 'sare', 'defne', 'selda', 'masal', 'havsa', 'liya',
  'ada', 'naz', 'sena', 'zeynep', 'elif', 'beril', 'ecrin', 'azra', 'melek', 'ela',
  'mina', 'hira', 'esma', 'ayşe', 'fatma', 'betül', 'merve', 'buse', 'duru', 'nil',
  'ipek', 'nehir', 'yağmur', 'damla', 'beren', 'ceren', 'irem', 'selin', 'melis',
  'asya', 'mira', 'lina', 'nisanur', 'zümra', 'meryem', 'zehra', 'ravza', 'eslem',
  'buğlem', 'sudem', 'zilan', 'aybüke', 'hatice', 'hacer', 'mihrimah', 'bahar',
  'deren', 'almina', 'belinay', 'busenur', 'edanur', 'feyza', 'öykü', 'alya',
  'ceylin', 'cemre', 'ece', 'eda', 'eylül', 'ilayda', 'lara', 'liva', 'maya',
  'melisa', 'miray', 'nazlı', 'rana', 'rüya', 'sude', 'şevval', 'yaren', 'erva',
  // Yaygın erkek 2. isimleri
  'sefa', 'asaf', 'faruk', 'emir', 'ali', 'eymen', 'hilmi', 'samet', 'ibrahim',
  'yusuf', 'yiğit', 'raşit', 'halis', 'ertuğrul', 'ahmet', 'mehmet', 'mustafa',
  'ömer', 'kerem', 'kaan', 'ege', 'emirhan', 'alperen', 'arda', 'çınar', 'poyraz',
  'kuzey', 'yaman', 'doruk', 'alp', 'berat', 'hamza', 'enes', 'talha', 'furkan',
  'bilal', 'salih', 'taha', 'yasin', 'osman', 'hasan', 'hüseyin', 'ismail', 'burak',
  'emre', 'efe', 'miraç', 'metehan', 'yağız', 'atlas', 'ayaz', 'rüzgar', 'tuna',
  'barış', 'utku', 'berk', 'berke', 'onur', 'serkan', 'volkan', 'sinan', 'tarık',
  'kemal', 'cengiz', 'orhan', 'murat', 'hakan', 'erhan', 'cihan', 'kadir', 'ensar',
  'eren', 'kağan', 'sarp', 'çağan', 'umut', 'kayra', 'aras', 'batuhan', 'caner',
  'egemen', 'emin', 'eray', 'fatih', 'göktuğ', 'halit', 'kerim', 'melih', 'mete',
  'mirza', 'musa', 'oğuz', 'oğuzhan', 'ozan', 'recep', 'selim', 'semih', 'süleyman',
  'tahir', 'tunahan', 'uğur', 'yahya', 'yakup', 'yunus', 'zafer',
]);

/**
 * Ekranda sadece öğrencinin adını (varsa 2. adını) büyük harfle döndürür; soyadı göstermez.
 */
export function formatStudentGivenName(fullName: string): string {
  const clean = (fullName || '')
    .replace(/^[\s•·\-*]+/, '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!clean) return 'ÖĞRENCİ';

  const parts = clean.split(' ').filter(Boolean);
  if (parts.length <= 1) {
    return parts[0].toLocaleUpperCase('tr');
  }

  // 3 veya daha fazla kelime: son kelime soyaddır (Örn: "Betül Sare Topkara" -> "BETÜL SARE")
  if (parts.length >= 3) {
    return parts.slice(0, 2).join(' ').toLocaleUpperCase('tr');
  }

  // 2 kelime: ikinci kelime bilinen bir 2. ad veya baş harf ("E.") ise ikisini de göster;
  // soyad ise sadece 1. adı göster (Örn: "Aybüke Yaylak" -> "AYBÜKE", "Hatice Kübra" -> "HATİCE KÜBRA")
  const secondRaw = parts[1];
  const secondNorm = secondRaw.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '');

  if (secondRaw.endsWith('.') && secondNorm.length === 1) {
    return `${parts[0]} ${secondRaw}`.toLocaleUpperCase('tr');
  }

  if (KNOWN_TURKISH_SURNAMES.has(secondNorm)) {
    return parts[0].toLocaleUpperCase('tr');
  }

  if (KNOWN_TURKISH_SECOND_GIVEN_NAMES.has(secondNorm)) {
    return `${parts[0]} ${parts[1]}`.toLocaleUpperCase('tr');
  }

  // Bilinmeyen 2. kelimeyi varsayılan olarak soyad kabul edip gizle
  return parts[0].toLocaleUpperCase('tr');
}

export function splitStudentDisplayName(fullName: string): { primary: string; secondary?: string } {
  return { primary: formatStudentGivenName(fullName) };
}


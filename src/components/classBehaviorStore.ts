import { doc, getDoc, getDocFromServer, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  clearFirestoreQuotaExceeded,
  isFirestoreQuotaExceeded,
  safeSetDocWithQuotaGuard,
  setFirestoreQuotaExceeded,
} from '../services/cloudSyncService';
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
    // Boş varsayılan durum asla buluttaki gerçek kayıtların önüne geçmesin
    updatedAt: '',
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
  } catch (err) {
    console.warn('Class behavior local load error:', err);
  }
  return createDefaultClassBehaviorState();
}

const BEHAVIOR_CLOUD_DEBOUNCE_MS = 10000; // 10 sn: art arda puan vermeleri tek yazmada birleştirir
const BEHAVIOR_CLOUD_MAX_WAIT_MS = 35000; // Kesintisiz puan vermede en geç 35 sn'de bir buluta kaydeder
const BEHAVIOR_CLOUD_READ_COOLDOWN_MS = 180000; // 3 dk: ekranı açıp kapamada gereksiz okuma yapmaz

let cloudSaveTimer: ReturnType<typeof setTimeout> | null = null;
let cloudMaxWaitTimer: ReturnType<typeof setTimeout> | null = null;
let pendingCloudWrite: { userId: string; state: ClassBehaviorState } | null = null;
let unloadListenerRegistered = false;
const lastSyncedBehaviorSigByUser = new Map<string, string>();
const lastCloudReadAtByUser = new Map<string, number>();

function isQuotaOrResourceExhausted(error: unknown): boolean {
  const code = String((error as any)?.code || '').toLowerCase();
  const msg = String((error as any)?.message || '').toLowerCase();
  return (
    code.includes('resource-exhausted') ||
    msg.includes('resource-exhausted') ||
    msg.includes('quota exceeded') ||
    msg.includes('quota')
  );
}

/**
 * Buluta yazılacak sınıf davranış verisini gereksiz ağırlıklardan (ör. dev base64 görsel URL) arındırır;
 * hiçbir puanı, etkinliği veya arşivi eksiltmez.
 */
function compactBehaviorStateForCloud(state: ClassBehaviorState): ClassBehaviorState {
  const cleanSkills = state.skills.map((s) => {
    if (s.imageUrl && s.imageUrl.startsWith('data:') && s.imageUrl.length > 512) {
      const { imageUrl: _omit, ...rest } = s;
      return rest;
    }
    return s;
  });

  return {
    skills: cleanSkills,
    events: state.events.slice(-2500),
    archives: state.archives.slice(-60),
    groups: state.groups,
    studentAvatarMap: state.studentAvatarMap,
    updatedAt: state.updatedAt || new Date().toISOString(),
  };
}

function computeBehaviorContentSignature(state: ClassBehaviorState): string {
  return JSON.stringify({
    skills: state.skills,
    events: state.events,
    archives: state.archives,
    groups: state.groups,
    studentAvatarMap: state.studentAvatarMap,
  });
}

async function writeBehaviorStateToCloud(
  userId: string,
  state: ClassBehaviorState
): Promise<boolean> {
  if (!userId || userId === 'guest' || isFirestoreQuotaExceeded()) return false;

  const compact = compactBehaviorStateForCloud(state);
  const sig = computeBehaviorContentSignature(compact);
  if (lastSyncedBehaviorSigByUser.get(userId) === sig) {
    return true;
  }

  try {
    const ref = doc(db, 'users', userId, 'data', 'class_behavior');
    const written = await safeSetDocWithQuotaGuard(
      ref,
      {
        userId,
        payloadJson: JSON.stringify(compact),
        updatedAt: compact.updatedAt,
      },
      { merge: true }
    );
    if (written) {
      lastSyncedBehaviorSigByUser.set(userId, sig);
    }
    return written;
  } catch (error) {
    if (isQuotaOrResourceExhausted(error)) {
      setFirestoreQuotaExceeded();
    }
    console.warn('Firestore class_behavior sync error:', {
      operationType: 'write',
      path: `users/${userId}/data/class_behavior`,
      error: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

export function flushPendingClassBehaviorCloudSync(): void {
  if (cloudSaveTimer) {
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = null;
  }
  if (cloudMaxWaitTimer) {
    clearTimeout(cloudMaxWaitTimer);
    cloudMaxWaitTimer = null;
  }
  if (!pendingCloudWrite) return;
  const { userId, state } = pendingCloudWrite;
  pendingCloudWrite = null;
  void writeBehaviorStateToCloud(userId, state);
}

function ensureUnloadFlushRegistered(): void {
  if (unloadListenerRegistered || typeof window === 'undefined') return;
  unloadListenerRegistered = true;
  window.addEventListener('pagehide', flushPendingClassBehaviorCloudSync);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushPendingClassBehaviorCloudSync();
    }
  });
}

export function saveClassBehaviorLocal(
  state: ClassBehaviorState,
  userId?: string | null,
  immediateCloud = false
): void {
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

  if (userId && userId !== 'guest') {
    scheduleClassBehaviorCloudSync(userId, stamped, immediateCloud);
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
  ensureUnloadFlushRegistered();

  if (cloudSaveTimer) {
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = null;
  }

  if (immediate) {
    if (cloudMaxWaitTimer) {
      clearTimeout(cloudMaxWaitTimer);
      cloudMaxWaitTimer = null;
    }
    pendingCloudWrite = null;
    void writeBehaviorStateToCloud(userId, state);
    return;
  }

  pendingCloudWrite = { userId, state };
  cloudSaveTimer = setTimeout(() => {
    flushPendingClassBehaviorCloudSync();
  }, BEHAVIOR_CLOUD_DEBOUNCE_MS);

  if (!cloudMaxWaitTimer) {
    cloudMaxWaitTimer = setTimeout(() => {
      flushPendingClassBehaviorCloudSync();
    }, BEHAVIOR_CLOUD_MAX_WAIT_MS);
  }
}

function applyRemoteBehaviorStateLocally(
  userId: string,
  remote: ClassBehaviorState
): ClassBehaviorState {
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(remote));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT_NAME, { detail: remote }));
  } catch {}
  return remote;
}

export interface LoadClassBehaviorCloudOptions {
  forceServer?: boolean;
  forceReplaceLocal?: boolean;
  clearQuotaLock?: boolean;
}

export interface ClassBehaviorCloudFetchResult {
  state: ClassBehaviorState | null;
  status: 'loaded' | 'empty' | 'quota_locked' | 'error';
  updatedAt: string | null;
  eventCount: number;
  keptNewerLocal?: boolean;
  errorMessage?: string;
}

function shouldApplyRemoteOverLocal(
  local: ClassBehaviorState,
  remote: ClassBehaviorState,
  forceReplaceLocal: boolean
): boolean {
  if (forceReplaceLocal) return true;
  const localHasAnyData =
    local.events.length > 0 ||
    local.archives.length > 0 ||
    Object.keys(local.studentAvatarMap || {}).length > 0;
  if (!localHasAnyData) return true;
  if (!local.updatedAt) return true;
  if (!remote.updatedAt) return false;
  return remote.updatedAt >= local.updatedAt;
}

function mergeAvatarMapsPreservingLocked(
  localMap: Record<string, string> | undefined,
  remoteMap: Record<string, string> | undefined,
  forceReplaceLocal: boolean
): Record<string, string> {
  if (forceReplaceLocal) {
    return { ...(remoteMap || {}) };
  }
  return {
    ...(localMap || {}),
    ...(remoteMap || {}),
  };
}

function isBetterRemoteCandidate(
  candidate: ClassBehaviorState,
  currentBest: ClassBehaviorState | null
): boolean {
  if (!currentBest) return true;
  const candTs = candidate.updatedAt || '';
  const bestTs = currentBest.updatedAt || '';
  if (candTs !== bestTs) return candTs > bestTs;
  return candidate.events.length > currentBest.events.length;
}

/**
 * Buluttaki sınıf davranış verisini SADECE OKUR (asla bulutu ezmez).
 * Sunucudan güncel kopyayı çeker, hem UID hem e-posta yolunu kontrol ederek en yeni kaydı seçer.
 */
export async function fetchClassBehaviorFromCloudDetailed(
  userId: string,
  userEmail?: string | null,
  options: LoadClassBehaviorCloudOptions = {}
): Promise<ClassBehaviorCloudFetchResult> {
  if (!userId || userId === 'guest') {
    return { state: null, status: 'empty', updatedAt: null, eventCount: 0 };
  }

  const isForced = Boolean(options.forceServer || options.forceReplaceLocal || options.clearQuotaLock);

  if (options.clearQuotaLock) {
    await clearFirestoreQuotaExceeded();
  } else if (isFirestoreQuotaExceeded()) {
    return {
      state: null,
      status: 'quota_locked',
      updatedAt: null,
      eventCount: 0,
      errorMessage: 'Bulut bağlantı kilidi aktif.',
    };
  }

  // Otomatik ekran açılışlarında 3 dakika içinde tekrar okuma yapma (kota tasarrufu)
  const lastReadAt = lastCloudReadAtByUser.get(userId) || 0;
  if (!isForced && Date.now() - lastReadAt < BEHAVIOR_CLOUD_READ_COOLDOWN_MS) {
    const localCached = loadClassBehaviorLocal(userId);
    return {
      state: localCached,
      status: localCached.events.length > 0 || localCached.archives.length > 0 ? 'loaded' : 'empty',
      updatedAt: localCached.updatedAt || null,
      eventCount: localCached.events.length,
    };
  }

  const candidatePaths: string[] = [userId];
  const cleanEmail = (userEmail || '').trim().toLowerCase();
  if (cleanEmail && cleanEmail !== userId.toLowerCase()) {
    candidatePaths.push(cleanEmail);
  }

  let bestRemote: ClassBehaviorState | null = null;
  let lastErrorMessage: string | undefined;

  for (let i = 0; i < candidatePaths.length; i++) {
    // Birincil UID kaydı zaten bulunduysa eski e-posta yolunu okuyup ekstra kota harcama
    if (i > 0 && bestRemote) break;

    const ownerKey = candidatePaths[i];
    try {
      const ref = doc(db, 'users', ownerKey, 'data', 'class_behavior');
      let snap;
      if (options.forceServer) {
        try {
          snap = await getDocFromServer(ref);
        } catch (serverErr) {
          if (isQuotaOrResourceExhausted(serverErr)) {
            throw serverErr;
          }
          snap = await getDoc(ref);
        }
      } else {
        snap = await getDoc(ref);
      }

      if (!snap.exists()) continue;
      const data = snap.data();
      if (data && typeof data.payloadJson === 'string') {
        const parsed = normalizeState(JSON.parse(data.payloadJson));
        if (isBetterRemoteCandidate(parsed, bestRemote)) {
          bestRemote = parsed;
        }
      }
    } catch (error) {
      if (isQuotaOrResourceExhausted(error)) {
        setFirestoreQuotaExceeded();
        return {
          state: null,
          status: 'quota_locked',
          updatedAt: null,
          eventCount: 0,
          errorMessage: 'Firebase günlük okuma/yazma kotası geçici olarak doldu.',
        };
      }
      lastErrorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Firestore class_behavior load error:', {
        operationType: 'get',
        path: `users/${ownerKey}/data/class_behavior`,
        error: lastErrorMessage,
      });
    }
  }

  lastCloudReadAtByUser.set(userId, Date.now());

  if (!bestRemote) {
    if (lastErrorMessage) {
      return {
        state: null,
        status: 'error',
        updatedAt: null,
        eventCount: 0,
        errorMessage: lastErrorMessage,
      };
    }
    return { state: null, status: 'empty', updatedAt: null, eventCount: 0 };
  }

  // Buluttan okunan içerik imzasını kaydet; hemen ardından gereksiz geri yazım yapılmasın
  lastSyncedBehaviorSigByUser.set(
    userId,
    computeBehaviorContentSignature(compactBehaviorStateForCloud(bestRemote))
  );

  const local = loadClassBehaviorLocal(userId);
  const forceReplace = Boolean(options.forceReplaceLocal);
  if (shouldApplyRemoteOverLocal(local, bestRemote, forceReplace)) {
    const mergedRemote: ClassBehaviorState = {
      ...bestRemote,
      studentAvatarMap: mergeAvatarMapsPreservingLocked(
        local.studentAvatarMap,
        bestRemote.studentAvatarMap,
        forceReplace
      ),
    };
    const applied = applyRemoteBehaviorStateLocally(userId, mergedRemote);
    return {
      state: applied,
      status: 'loaded',
      updatedAt: applied.updatedAt || null,
      eventCount: applied.events.length,
    };
  }

  return {
    state: local,
    status: 'loaded',
    updatedAt: bestRemote.updatedAt || null,
    eventCount: bestRemote.events.length,
    keptNewerLocal: true,
  };
}

/**
 * Buluttaki sınıf davranış verisini SADECE OKUR (asla bulutu ezmez).
 * Bulutta kayıt varsa cihazdaki eski/boş yerel önbelleği buluttaki gerçek kayıtla günceller.
 */
export async function loadClassBehaviorFromCloud(
  userId: string,
  userEmail?: string | null,
  options: LoadClassBehaviorCloudOptions = {}
): Promise<ClassBehaviorState | null> {
  const result = await fetchClassBehaviorFromCloudDetailed(userId, userEmail, options);
  return result.state;
}

/**
 * Sınıf ekranı açıkken buluttaki (ör. okul akıllı tahtasındaki) güncellemeleri canlı dinler.
 * Asla onSnapshot içinde geri yazma yapmaz.
 */
export function subscribeClassBehaviorFromCloud(
  userId: string,
  onUpdate: (state: ClassBehaviorState) => void
): Unsubscribe {
  if (!userId || userId === 'guest' || isFirestoreQuotaExceeded()) {
    return () => {};
  }
  const ref = doc(db, 'users', userId, 'data', 'class_behavior');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (!snap.exists()) return;
      const data = snap.data();
      if (data && typeof data.payloadJson === 'string') {
        try {
          const remote = normalizeState(JSON.parse(data.payloadJson));
          const local = loadClassBehaviorLocal(userId);
          if (shouldApplyRemoteOverLocal(local, remote, false)) {
            const mergedRemote: ClassBehaviorState = {
              ...remote,
              studentAvatarMap: mergeAvatarMapsPreservingLocked(
                local.studentAvatarMap,
                remote.studentAvatarMap,
                false
              ),
            };
            applyRemoteBehaviorStateLocally(userId, mergedRemote);
            onUpdate(mergedRemote);
          }
        } catch (parseErr) {
          console.warn('Firestore class_behavior snapshot parse error:', parseErr);
        }
      }
    },
    (error) => {
      if (isQuotaOrResourceExhausted(error)) {
        setFirestoreQuotaExceeded();
      }
      console.warn('Firestore class_behavior snapshot error:', {
        operationType: 'get',
        path: `users/${userId}/data/class_behavior`,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  );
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

  const knownIds = new Set(gradeStudents.map((s) => s.id));
  const normalizeName = (n: string) => n.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr');

  // Cihazlar arası öğrenci ID'si farklılaşmışsa benzersiz isim eşleşmesiyle puanları doğru öğrenciye bağla
  const uniqueNameToStudentId = new Map<string, string>();
  const duplicateNames = new Set<string>();
  for (const stu of gradeStudents) {
    const norm = normalizeName(stu.name);
    if (uniqueNameToStudentId.has(norm)) {
      duplicateNames.add(norm);
    } else {
      uniqueNameToStudentId.set(norm, stu.id);
    }
  }
  duplicateNames.forEach((n) => uniqueNameToStudentId.delete(n));

  const resolvedEvents = events.map((ev) => {
    if (ev.grade !== grade || knownIds.has(ev.studentId)) return ev;
    const matchedId = uniqueNameToStudentId.get(normalizeName(ev.studentName || ''));
    return matchedId ? { ...ev, studentId: matchedId } : ev;
  });

  for (const stu of gradeStudents) {
    const summary = computeStudentBehaviorSummary(resolvedEvents, stu.id, stu.name, grade);
    byStudentId[stu.id] = summary;
    list.push(summary);
    totalPositivePoints += summary.positivePoints;
    totalNegativePoints += summary.negativePoints;
    totalEvents += summary.eventCount;
  }

  // Öğrenci listesinde olmayıp geçmiş etkinlikte puanı kalmış öğrenci varsa ekle
  const extraIds = new Map<string, string>();
  for (const ev of resolvedEvents) {
    if (ev.grade === grade && !knownIds.has(ev.studentId) && !extraIds.has(ev.studentId)) {
      extraIds.set(ev.studentId, ev.studentName);
    }
  }
  extraIds.forEach((stuName, stuId) => {
    const summary = computeStudentBehaviorSummary(resolvedEvents, stuId, stuName, grade);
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


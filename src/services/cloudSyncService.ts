import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  browserPopupRedirectResolver,
  signOut, 
  onAuthStateChanged, 
  db, 
  User 
} from '../firebase';
import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  Unsubscribe,
  disableNetwork,
  enableNetwork,
  DocumentReference,
  SetOptions
} from 'firebase/firestore';
import { Student } from '../types/student';
import { StatRecord, GroupStatsRecord, SinglePlayerStatsRecord } from '../types';
import { ClassCountersData, loadCounters, sanitizeCountersForUser } from '../utils/counterStorage';
import { StudentHomeworkData } from '../types/homeworkAquarium';
import { loadHomeworkData, calculateTotalHomework, sanitizeHomeworkForUser } from '../utils/homeworkStore';
import { 
  mergeStudentLists, 
  calculateStudentListTotalSolved, 
  saveToMultiUserVault, 
  loadFromMultiUserVault,
  sanitizeStudentsForUser,
  deduplicateStudents
} from '../utils/studentStore';

export interface CloudClassroomData {
  userId: string;
  students: Student[];
  counters: ClassCountersData;
  selectedStudentIds?: (string | null)[] | Record<string, any>;
  homeworkData?: Record<string, StudentHomeworkData>;
  singleStatsData?: SinglePlayerStatsRecord;
  statsData?: Record<string, StatRecord>;
  groupStatsData?: GroupStatsRecord;
  lastSyncedAt: string;
}

export function loadLocalGameStats(): {
  singleStats: SinglePlayerStatsRecord;
  statsData: Record<string, StatRecord>;
  groupStats: GroupStatsRecord;
} {
  let singleStats: SinglePlayerStatsRecord = { dogru: 0, yanlis: 0, wins: 0, topicStats: {} };
  let statsData: Record<string, StatRecord> = {};
  let groupStats: GroupStatsRecord = {};

  try {
    const rawSingle = localStorage.getItem('mathGameSingleStats_v1');
    if (rawSingle) singleStats = JSON.parse(rawSingle);
  } catch {}

  try {
    const rawStats = localStorage.getItem('mathGameStats_v1');
    if (rawStats) statsData = JSON.parse(rawStats);
  } catch {}

  try {
    const rawGroup = localStorage.getItem('mathGameGroupStats_v1');
    if (rawGroup) groupStats = JSON.parse(rawGroup);
  } catch {}

  return { singleStats, statsData, groupStats };
}

export function mergeSingleStats(
  a: SinglePlayerStatsRecord | undefined,
  b: SinglePlayerStatsRecord | undefined
): SinglePlayerStatsRecord {
  if (!a) return b || { dogru: 0, yanlis: 0, wins: 0, topicStats: {} };
  if (!b) return a;

  const mergedTopicStats: Record<string, StatRecord> = { ...(a.topicStats || {}) };
  if (b.topicStats) {
    Object.entries(b.topicStats).forEach(([key, statB]) => {
      const statA = mergedTopicStats[key];
      if (!statA) {
        mergedTopicStats[key] = { ...statB };
      } else {
        mergedTopicStats[key] = {
          dogru: Math.max(statA.dogru || 0, statB.dogru || 0),
          yanlis: Math.max(statA.yanlis || 0, statB.yanlis || 0)
        };
      }
    });
  }

  let totalDogru = 0;
  let totalYanlis = 0;
  Object.values(mergedTopicStats).forEach(s => {
    totalDogru += s.dogru || 0;
    totalYanlis += s.yanlis || 0;
  });

  return {
    dogru: Math.max(totalDogru, Math.max(a.dogru || 0, b.dogru || 0)),
    yanlis: Math.max(totalYanlis, Math.max(a.yanlis || 0, b.yanlis || 0)),
    wins: Math.max(a.wins || 0, b.wins || 0),
    topicStats: mergedTopicStats
  };
}

export function mergeStatsRecords(
  a: Record<string, StatRecord> | undefined,
  b: Record<string, StatRecord> | undefined
): Record<string, StatRecord> {
  const result: Record<string, StatRecord> = { ...(a || {}) };
  if (!b) return result;
  Object.entries(b).forEach(([key, statB]) => {
    const statA = result[key];
    if (!statA) {
      result[key] = { ...statB };
    } else {
      result[key] = {
        dogru: Math.max(statA.dogru || 0, statB.dogru || 0),
        yanlis: Math.max(statA.yanlis || 0, statB.yanlis || 0)
      };
    }
  });
  return result;
}

export function mergeGroupStats(
  a: GroupStatsRecord | undefined,
  b: GroupStatsRecord | undefined
): GroupStatsRecord {
  const result: GroupStatsRecord = { ...(a || {}) };
  if (!b) return result;
  Object.entries(b).forEach(([grpKey, grpB]) => {
    const grpA = result[grpKey];
    if (!grpA) {
      result[grpKey] = { ...grpB };
    } else {
      const mergedTopics: Record<string, any> = { ...(grpA.topicStats || {}) };
      if (grpB.topicStats) {
        Object.entries(grpB.topicStats).forEach(([topKey, tB]) => {
          const tA = mergedTopics[topKey];
          if (!tA) {
            mergedTopics[topKey] = { ...tB };
          } else {
            mergedTopics[topKey] = {
              dogru: Math.max(tA.dogru || 0, tB.dogru || 0),
              yanlis: Math.max(tA.yanlis || 0, tB.yanlis || 0)
            };
          }
        });
      }
      result[grpKey] = {
        ...grpA,
        dogru: Math.max(grpA.dogru || 0, grpB.dogru || 0),
        yanlis: Math.max(grpA.yanlis || 0, grpB.yanlis || 0),
        wins: Math.max(grpA.wins || 0, grpB.wins || 0),
        topicStats: mergedTopics
      };
    }
  });
  return result;
}

export interface SyncStatus {
  isLoggedIn: boolean;
  user: User | null;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  error: string | null;
}

const LAST_SYNCED_STORAGE_KEY = 'olcico_last_cloud_synced_at';

export function getLocalLastSyncedAt(userId?: string | null): string | null {
  try {
    const key = userId ? `${LAST_SYNCED_STORAGE_KEY}_${userId}` : LAST_SYNCED_STORAGE_KEY;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setLocalLastSyncedAt(timestamp: string, userId?: string | null): void {
  try {
    const key = userId ? `${LAST_SYNCED_STORAGE_KEY}_${userId}` : LAST_SYNCED_STORAGE_KEY;
    localStorage.setItem(key, timestamp);
  } catch {
    // Ignore storage errors
  }
}

const QUOTA_EXCEEDED_STORAGE_KEY = 'olcico_firestore_quota_exceeded_until';
const MIN_ROUTINE_WRITE_INTERVAL_MS = 90000; // 90 sn: rutin sınıf etkinliklerini tek yazmada birleştirir
const MAX_SAFE_PAYLOAD_BYTES = 750000;
const MAX_CLOUD_DAILY_HISTORY_DAYS = 45;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const quotaListeners = new Set<() => void>();

export function onFirestoreQuotaExceeded(listener: () => void): () => void {
  quotaListeners.add(listener);
  return () => {
    quotaListeners.delete(listener);
  };
}

export function isQuotaError(err: any): boolean {
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'resource-exhausted' ||
    code.includes('resource-exhausted') ||
    msg.includes('quota') ||
    msg.includes('bandwidth') ||
    msg.includes('maximum backoff') ||
    msg.includes('resource-exhausted')
  );
}

export function isPermissionError(err: any): boolean {
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return code.includes('permission-denied') || msg.includes('missing or insufficient permissions');
}

export function isFirestoreQuotaExceeded(): boolean {
  try {
    const raw = localStorage.getItem(QUOTA_EXCEEDED_STORAGE_KEY);
    if (!raw) return false;
    const expiry = Number(raw);
    if (Date.now() < expiry) {
      return true;
    }
    localStorage.removeItem(QUOTA_EXCEEDED_STORAGE_KEY);
    return false;
  } catch {
    return false;
  }
}

export function setFirestoreQuotaExceeded(durationMs: number = 3600000 * 2): void {
  try {
    localStorage.setItem(QUOTA_EXCEEDED_STORAGE_KEY, String(Date.now() + durationMs));
  } catch {}
  clearPendingRoutineSyncs();
  // Terminate Firestore's internal WriteStream backoff retry loop immediately
  disableNetwork(db).catch(() => {});
  quotaListeners.forEach((listener) => {
    try {
      listener();
    } catch {}
  });
}

export async function clearFirestoreQuotaExceeded(): Promise<void> {
  try {
    localStorage.removeItem(QUOTA_EXCEEDED_STORAGE_KEY);
  } catch {}
  await enableNetwork(db).catch(() => {});
}

// Serialize all Firestore writes sequentially so concurrent mutations never saturate WriteStream bandwidth
let writeQueue: Promise<any> = Promise.resolve();

/**
 * Wraps setDoc so that writes run sequentially and if Firestore's WriteStream hits
 * resource-exhausted (daily write quota or write bandwidth limit) and enters exponential backoff,
 * we detect the stall quickly, trip the quota breaker, and call disableNetwork(db) to halt retries.
 */
export async function safeSetDocWithQuotaGuard(
  ref: DocumentReference,
  data: Record<string, any>,
  options: SetOptions = { merge: true },
  timeoutMs: number = 12000
): Promise<boolean> {
  if (isFirestoreQuotaExceeded()) return false;

  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  if (!isOnline) {
    return false;
  }

  try {
    const approxBytes = JSON.stringify(data).length;
    if (approxBytes > MAX_SAFE_PAYLOAD_BYTES) {
      console.warn(`Firestore write skipped: payload (${approxBytes} bytes) exceeds safe limit.`);
      return false;
    }
  } catch {}

  const task = writeQueue.then(async (): Promise<boolean> => {
    if (isFirestoreQuotaExceeded()) return false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const writePromise = setDoc(ref, data, options).then(() => 'ok' as const);
      const timeoutPromise = new Promise<'timeout'>((resolve) => {
        timer = setTimeout(() => resolve('timeout'), timeoutMs);
      });

      const outcome = await Promise.race([writePromise, timeoutPromise]);
      if (outcome === 'timeout') {
        console.warn('Firestore yazma isteği yavaş bağlantı nedeniyle zaman aşımına uğradı; sonraki işlemde tekrar denenecek.');
        return false;
      }
      return true;
    } catch (err: any) {
      if (isQuotaError(err)) {
        setFirestoreQuotaExceeded();
        console.warn('Firebase yazma kotası/bant genişliği limiti aşıldı. Veriler yerel hafızada güvenle tutuluyor.');
        return false;
      }
      if (isPermissionError(err)) {
        handleFirestoreError(err, OperationType.WRITE, ref.path);
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  });

  writeQueue = task.catch(() => false);
  return task;
}

let isSignInInProgress = false;
let activeSignInAttemptId = 0;

const REDIRECT_PENDING_STORAGE_KEY = 'olcico_google_redirect_pending';

export function resetGoogleSignInLock(): void {
  activeSignInAttemptId += 1;
  isSignInInProgress = false;
}

export async function recordUserProfile(user: User): Promise<void> {
  if (!user || isFirestoreQuotaExceeded()) return;
  const profileSig = `${user.email || ''}|${user.displayName || 'Öğretmen'}|${user.photoURL || ''}`;
  const sigStorageKey = `olcico_profile_sig_${user.uid}`;
  try {
    if (localStorage.getItem(sigStorageKey) === profileSig) {
      return;
    }
  } catch {}

  try {
    const userRef = doc(db, 'users', user.uid);
    const ok = await safeSetDocWithQuotaGuard(userRef, {
      id: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'Öğretmen',
      photoURL: user.photoURL || '',
      updatedAt: new Date().toISOString()
    }, { merge: true });
    if (ok) {
      try {
        localStorage.setItem(sigStorageKey, profileSig);
      } catch {}
    }
  } catch (profileErr: any) {
    if (isQuotaError(profileErr)) {
      setFirestoreQuotaExceeded();
      console.warn('Firestore write quota limit reached. Using local persistence.');
    }
  }
}

/**
 * Checks for a redirect sign-in result on page load/mount.
 * Only invokes getRedirectResult when a redirect was actually initiated (or OAuth params exist)
 * so we never wedge Firebase's hidden auth iframe during normal page loads.
 */
export async function checkRedirectResult(): Promise<User | null> {
  let hasPendingRedirect = false;
  try {
    hasPendingRedirect = sessionStorage.getItem(REDIRECT_PENDING_STORAGE_KEY) === '1';
  } catch {
    hasPendingRedirect = false;
  }

  const hasAuthUrlHints =
    typeof window !== 'undefined' &&
    /[?&#](code|state|apiKey|authType|oauthToken)=/i.test(
      `${window.location.search}${window.location.hash}`
    );

  if (!hasPendingRedirect && !hasAuthUrlHints) {
    return null;
  }

  try {
    sessionStorage.removeItem(REDIRECT_PENDING_STORAGE_KEY);
  } catch {}

  try {
    const result = await getRedirectResult(auth, browserPopupRedirectResolver);
    if (result && result.user) {
      clearFirestoreQuotaExceeded().catch(() => {});
      return result.user;
    }
    return null;
  } catch (error: any) {
    console.warn('Redirect result check:', error);
    return null;
  }
}

/**
 * Sign in with Google Redirect (Bypasses popup blockers & popup iframe hangs completely)
 */
export async function signInWithRedirectGoogle(): Promise<void> {
  resetGoogleSignInLock();

  // Google refuses to render accounts.google.com inside a cross-origin iframe
  try {
    if (typeof window !== 'undefined' && window.self !== window.top) {
      throw new Error(
        'Sayfa içi önizleme çerçevesinde yönlendirme yapılamıyor. Lütfen siteyi yeni bir Chrome sekmesinde açın veya "Google ile Giriş Yap" (pop-up) butonunu kullanın.'
      );
    }
  } catch (frameErr: any) {
    if (frameErr?.message?.includes('önizleme')) {
      throw frameErr;
    }
  }

  try {
    try {
      sessionStorage.setItem(REDIRECT_PENDING_STORAGE_KEY, '1');
    } catch {}
    await signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);
  } catch (error: any) {
    try {
      sessionStorage.removeItem(REDIRECT_PENDING_STORAGE_KEY);
    } catch {}
    console.error('Google Redirect Girişi Hatası:', error);
    const code = error?.code || '';
    if (code === 'auth/unauthorized-domain' || String(error?.message || '').includes('unauthorized-domain')) {
      const err: any = new Error('auth/unauthorized-domain');
      err.code = 'auth/unauthorized-domain';
      throw err;
    }
    if (code === 'auth/network-request-failed') {
      throw new Error(
        'Google giriş servisine ulaşılamadı. İnternet bağlantınızı veya reklam/izleyici engelleyici eklentinizi kontrol edip tekrar deneyin.'
      );
    }
    throw new Error(error?.message || 'Google yönlendirmesi başlatılamadı.');
  }
}

/**
 * Sign in with Google Popup (with stall watchdog so Chrome never spins forever without opening a popup)
 */
export async function signInWithGoogle(): Promise<User> {
  const attemptId = ++activeSignInAttemptId;
  isSignInInProgress = true;

  let windowBlurred = false;
  let stallTimer: ReturnType<typeof setTimeout> | null = null;

  const onWindowBlur = () => {
    windowBlurred = true;
  };
  const onVisibilityChange = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      windowBlurred = true;
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('blur', onWindowBlur, { once: true });
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  const cleanupListeners = () => {
    if (stallTimer) {
      clearTimeout(stallTimer);
      stallTimer = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('blur', onWindowBlur);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    }
  };

  try {
    const popupPromise = signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);

    // Watchdog: if 16s pass and the Chrome tab NEVER lost focus (no popup opened at all),
    // break out of the infinite spinner with an actionable Turkish message.
    const stallGuardPromise = new Promise<never>((_resolve, reject) => {
      stallTimer = setTimeout(() => {
        if (activeSignInAttemptId !== attemptId) return;
        if (!windowBlurred) {
          const err: any = new Error(
            'Chrome pop-up penceresi açılamadı (reklam/izleyici engelleyici veya üçüncü taraf çerez kısıtlaması apis.google.com bağlantısını bekletiyor olabilir). Aşağıdaki "Sayfayı Yönlendirerek Giriş Yap" butonu ile doğrudan giriş yapabilirsiniz.'
          );
          err.code = 'auth/popup-stalled';
          reject(err);
        }
      }, 16000);
    });

    const result = await Promise.race([popupPromise, stallGuardPromise]);
    const user = result.user;
    // Do not block sign-in completion if Firestore enableNetwork is slow
    clearFirestoreQuotaExceeded().catch(() => {});
    return user;
  } catch (error: any) {
    console.error('Google Girişi Hatası:', error);
    const code = error?.code || '';
    const msg = error?.message || '';

    if (code === 'auth/popup-stalled') {
      throw error;
    } else if (code === 'auth/popup-blocked') {
      const err: any = new Error('Giriş penceresi (pop-up) tarayıcınız tarafından engellendi. Pop-up izni verin veya "Sayfayı Yönlendirerek Giriş Yap" seçeneğini kullanın.');
      err.code = 'auth/popup-blocked';
      throw err;
    } else if (code === 'auth/popup-closed-by-user') {
      const err: any = new Error('Giriş penceresi kapatıldı veya tarayıcınız tarafından engellendi. "Sayfayı Yönlendirerek Giriş Yap" butonuna basarak pop-up olmadan doğrudan giriş yapabilirsiniz.');
      err.code = 'auth/popup-closed-by-user';
      throw err;
    } else if (code === 'auth/cancelled-popup-request') {
      const err: any = new Error('Önceki giriş isteği iptal edildi. Lütfen tekrar tıklayın veya "Sayfayı Yönlendirerek Giriş Yap" butonunu kullanın.');
      err.code = 'auth/cancelled-popup-request';
      throw err;
    } else if (code === 'auth/network-request-failed') {
      const err: any = new Error('Google giriş servisi (apis.google.com / firebaseapp.com) yanıt vermedi. Reklam engelleyiciyi kapatıp tekrar deneyin veya "Sayfayı Yönlendirerek Giriş Yap" butonunu kullanın.');
      err.code = 'auth/network-request-failed';
      throw err;
    } else if (code === 'auth/web-storage-unsupported') {
      const err: any = new Error('Tarayıcınızda üçüncü taraf çerezleri veya site depolama engelli görünüyor. Chrome gizlilik ayarlarından izin verin veya "Sayfayı Yönlendirerek Giriş Yap" butonunu kullanın.');
      err.code = 'auth/web-storage-unsupported';
      throw err;
    } else if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
      const err: any = new Error('auth/unauthorized-domain');
      err.code = 'auth/unauthorized-domain';
      throw err;
    }
    throw new Error(error?.message || 'Google ile giriş yapılırken bir sorun oluştu.');
  } finally {
    cleanupListeners();
    if (activeSignInAttemptId === attemptId) {
      isSignInInProgress = false;
    }
  }
}

/**
 * Sign out current user
 */
export async function signOutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Çıkış Hatası:', error);
    throw error;
  }
}

export type CloudSyncMode = 'smart' | 'manual';

const SYNC_MODE_KEY = 'olcico_cloud_sync_mode';

export function getCloudSyncMode(): CloudSyncMode {
  try {
    const mode = localStorage.getItem(SYNC_MODE_KEY);
    return mode === 'manual' ? 'manual' : 'smart';
  } catch {
    return 'smart';
  }
}

export function setCloudSyncMode(mode: CloudSyncMode): void {
  try {
    localStorage.setItem(SYNC_MODE_KEY, mode);
  } catch {}
}

type CloudFieldSnapshot = {
  studentsJson?: string;
  countersJson?: string;
  selectedStudentIdsJson?: string;
  singleStatsJson?: string;
  statsJson?: string;
  groupStatsJson?: string;
  homeworkJson?: string;
};

let lastSyncedDataSignature: string | null = null;
const lastSyncedFieldsByUser = new Map<string, CloudFieldSnapshot>();
const lastCloudWriteAtByUser = new Map<string, number>();
const pendingRoutineTimersByUser = new Map<string, ReturnType<typeof setTimeout>>();
const pendingRoutineArgsByUser = new Map<
  string,
  {
    userId: string;
    students: Student[];
    counters: ClassCountersData;
    selectedStudentIds?: (string | null)[] | Record<string, any>;
    userEmail?: string | null;
    homeworkData?: Record<string, StudentHomeworkData>;
    extraStats?: {
      singleStats?: SinglePlayerStatsRecord;
      statsData?: Record<string, StatRecord>;
      groupStats?: GroupStatsRecord;
    };
  }
>();

let classroomUnloadFlushRegistered = false;

export function flushPendingClassroomCloudSync(): void {
  if (isFirestoreQuotaExceeded()) {
    clearPendingRoutineSyncs();
    return;
  }
  const entries = Array.from(pendingRoutineArgsByUser.entries());
  clearPendingRoutineSyncs();
  for (const [, latest] of entries) {
    void saveUserDataToCloud(
      latest.userId,
      latest.students,
      latest.counters,
      latest.selectedStudentIds,
      latest.userEmail,
      latest.homeworkData,
      true,
      latest.extraStats
    ).catch(() => {});
  }
}

function ensureClassroomUnloadFlushRegistered(): void {
  if (classroomUnloadFlushRegistered || typeof window === 'undefined') return;
  classroomUnloadFlushRegistered = true;
  window.addEventListener('pagehide', flushPendingClassroomCloudSync);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushPendingClassroomCloudSync();
    }
  });
}

function clearPendingRoutineSyncs(userId?: string): void {
  if (userId) {
    const t = pendingRoutineTimersByUser.get(userId);
    if (t) clearTimeout(t);
    pendingRoutineTimersByUser.delete(userId);
    pendingRoutineArgsByUser.delete(userId);
    return;
  }
  pendingRoutineTimersByUser.forEach((t) => clearTimeout(t));
  pendingRoutineTimersByUser.clear();
  pendingRoutineArgsByUser.clear();
}

function compactStudentsForCloud(students: Student[]): Student[] {
  return students.map((s) => {
    if (!s.dailyHistory) return s;
    const keys = Object.keys(s.dailyHistory);
    if (keys.length <= MAX_CLOUD_DAILY_HISTORY_DAYS) return s;
    const keptKeys = keys.sort().slice(-MAX_CLOUD_DAILY_HISTORY_DAYS);
    const trimmedHistory: typeof s.dailyHistory = {};
    keptKeys.forEach((k) => {
      trimmedHistory[k] = s.dailyHistory![k];
    });
    return {
      ...s,
      dailyHistory: trimmedHistory,
    };
  });
}

export function setLastSyncedDataSignature(sig: string | null): void {
  lastSyncedDataSignature = sig;
}

/**
 * Saves classroom data (students, stats/counters, selected students, and all game stats) to Firestore cloud.
 * Uses per-field diffing + cooldown coalescing so only changed fields are sent and routine writes
 * never exceed Firestore write bandwidth limits.
 */
export async function saveUserDataToCloud(
  userId: string,
  students: Student[],
  counters: ClassCountersData,
  selectedStudentIds?: (string | null)[] | Record<string, any>,
  userEmail?: string | null,
  homeworkData?: Record<string, StudentHomeworkData>,
  force: boolean = false,
  extraStats?: {
    singleStats?: SinglePlayerStatsRecord;
    statsData?: Record<string, StatRecord>;
    groupStats?: GroupStatsRecord;
  }
): Promise<string> {
  const timestamp = new Date().toISOString();

  // Direct persistence of the active roster in local vault first (zero network cost)
  const studentsToPersist = deduplicateStudents(students, userEmail);
  saveToMultiUserVault(userId, studentsToPersist, { userId, userEmail: userEmail || undefined });
  if (userEmail) {
    saveToMultiUserVault(userEmail.toLowerCase(), studentsToPersist, { userId, userEmail });
  }

  // If quota was already exceeded, avoid spamming Firestore network requests
  if (isFirestoreQuotaExceeded()) {
    setLocalLastSyncedAt(timestamp, userId);
    return timestamp;
  }

  // Coalesce rapid non-forced saves so routine classroom gameplay writes at most once every 90s
  if (!force) {
    ensureClassroomUnloadFlushRegistered();
    const lastWriteAt = lastCloudWriteAtByUser.get(userId) || 0;
    const elapsed = Date.now() - lastWriteAt;
    if (elapsed < MIN_ROUTINE_WRITE_INTERVAL_MS) {
      pendingRoutineArgsByUser.set(userId, {
        userId,
        students: studentsToPersist,
        counters,
        selectedStudentIds,
        userEmail,
        homeworkData,
        extraStats,
      });
      if (!pendingRoutineTimersByUser.has(userId)) {
        const waitMs = Math.max(1000, MIN_ROUTINE_WRITE_INTERVAL_MS - elapsed + 250);
        const timer = setTimeout(() => {
          pendingRoutineTimersByUser.delete(userId);
          const latest = pendingRoutineArgsByUser.get(userId);
          pendingRoutineArgsByUser.delete(userId);
          if (!latest || isFirestoreQuotaExceeded()) return;
          void saveUserDataToCloud(
            latest.userId,
            latest.students,
            latest.counters,
            latest.selectedStudentIds,
            latest.userEmail,
            latest.homeworkData,
            false,
            latest.extraStats
          ).catch(() => {});
        }, waitMs);
        pendingRoutineTimersByUser.set(userId, timer);
      }
      return getLocalLastSyncedAt(userId) || timestamp;
    }
  } else {
    clearPendingRoutineSyncs(userId);
  }

  const classroomRef = doc(db, 'users', userId, 'data', 'classroom');

  // Load and bundle all game statistics so other open devices see solved questions
  const localStats = loadLocalGameStats();
  const singleStatsToPersist = extraStats?.singleStats || localStats.singleStats;
  const statsDataToPersist = extraStats?.statsData || localStats.statsData;
  const groupStatsToPersist = extraStats?.groupStats || localStats.groupStats;

  const cloudStudents = compactStudentsForCloud(studentsToPersist);
  const candidateFields: CloudFieldSnapshot = {
    studentsJson: JSON.stringify(cloudStudents),
    countersJson: JSON.stringify(counters),
    selectedStudentIdsJson: selectedStudentIds ? JSON.stringify(selectedStudentIds) : '[]',
    singleStatsJson: JSON.stringify(singleStatsToPersist),
    statsJson: JSON.stringify(statsDataToPersist),
    groupStatsJson: JSON.stringify(groupStatsToPersist),
  };

  // Ödev akvaryumu verilerini belirle ve hesaba göre izole et
  const rawHw = homeworkData !== undefined ? homeworkData : loadHomeworkData(userId, userEmail);
  const hwToSave = sanitizeHomeworkForUser(rawHw, userEmail);
  const hwKeysLength = hwToSave ? Object.keys(hwToSave).length : 0;
  const hwCount = calculateTotalHomework(hwToSave);

  if (hwToSave && hwKeysLength > 0 && (hwCount > 0 || homeworkData !== undefined)) {
    candidateFields.homeworkJson = JSON.stringify(hwToSave);
  }

  // Dirty-Checking (Alan Bazlı Fark Kontrolü - Kota & Bant Genişliği Tasarrufu)
  // Not: selectedStudentIdsJson yalnızca bu cihaza özgü UI seçimidir, buluta yazma tetiklemez.
  const currentSignature = `${userId}::${candidateFields.studentsJson}::${candidateFields.singleStatsJson}::${candidateFields.statsJson}::${candidateFields.groupStatsJson}::${candidateFields.homeworkJson || ''}`;
  const prevFields = lastSyncedFieldsByUser.get(userId);

  const diffPayload: Record<string, any> = {
    userId,
    userEmail: userEmail || '',
    lastSyncedAt: timestamp,
  };

  const changedKeys: (keyof CloudFieldSnapshot)[] = [];
  (Object.keys(candidateFields) as (keyof CloudFieldSnapshot)[]).forEach((key) => {
    const val = candidateFields[key];
    if (val === undefined) return;
    if (!prevFields || prevFields[key] !== val) {
      diffPayload[key] = val;
      changedKeys.push(key);
    }
  });

  if (changedKeys.length === 0) {
    return getLocalLastSyncedAt(userId) || timestamp;
  }

  // Rutin kayıtlarda sadece aktif öğrenci seçimi veya sayaçlar değiştiyse tüm dev belgeyi yeniden yazma
  const onlyLowPriorityFields = changedKeys.every(
    (k) => k === 'selectedStudentIdsJson' || k === 'countersJson'
  );
  if (!force && onlyLowPriorityFields) {
    return getLocalLastSyncedAt(userId) || timestamp;
  }

  try {
    lastCloudWriteAtByUser.set(userId, Date.now());
    const written = await safeSetDocWithQuotaGuard(classroomRef, diffPayload, { merge: true });
    if (written) {
      lastSyncedDataSignature = currentSignature;
      lastSyncedFieldsByUser.set(userId, {
        ...(prevFields || {}),
        ...candidateFields,
      });
      setLocalLastSyncedAt(timestamp, userId);
    }
  } catch (err: any) {
    if (isQuotaError(err)) {
      setFirestoreQuotaExceeded();
      setLocalLastSyncedAt(timestamp, userId);
      console.warn('Firebase günlük yazma kotası aşıldı. Veriler yerel hafızada güvenle tutuluyor.');
      return timestamp;
    }
    throw err;
  }

  return timestamp;
}

/**
 * Loads classroom data from Firestore cloud.
 * Thoroughly searches UID doc, Email doc, Root user doc, and Root email doc,
 * intelligently merging all discovered student rosters, game statistics, and homework data.
 */
export async function loadUserDataFromCloud(
  userId: string, 
  userEmail?: string | null
): Promise<CloudClassroomData | null> {
  const cleanEmail = userEmail ? userEmail.trim().toLowerCase() : null;
  const candidateRefs: any[] = [];

  // 1. Primary UID classroom subcollection
  candidateRefs.push(doc(db, 'users', userId, 'data', 'classroom'));

  // 2. Email classroom subcollection
  if (cleanEmail) {
    candidateRefs.push(doc(db, 'users', cleanEmail, 'data', 'classroom'));
  }

  // 3. Fallback to root user docs (in case data was stored at root)
  candidateRefs.push(doc(db, 'users', userId));
  if (cleanEmail) {
    candidateRefs.push(doc(db, 'users', cleanEmail));
  }

  if (isFirestoreQuotaExceeded()) {
    const localStudentsFromVault =
      loadFromMultiUserVault(userId) ||
      (cleanEmail ? loadFromMultiUserVault(cleanEmail) : null) ||
      [];
    if (localStudentsFromVault.length === 0) return null;
    return {
      userId,
      students: deduplicateStudents(sanitizeStudentsForUser(localStudentsFromVault, cleanEmail), cleanEmail),
      counters: loadCounters(cleanEmail),
      lastSyncedAt: getLocalLastSyncedAt(userId) || new Date().toISOString()
    };
  }

  let mergedStudents: Student[] = [];
  let mergedCounters: ClassCountersData | null = null;
  let mergedSelectedStudentIds: (string | null)[] | undefined = undefined;
  let mergedHomeworkData: Record<string, StudentHomeworkData> = {};
  let mergedSingleStats: SinglePlayerStatsRecord = { dogru: 0, yanlis: 0, wins: 0, topicStats: {} };
  let mergedStatsData: Record<string, StatRecord> = {};
  let mergedGroupStats: GroupStatsRecord = {};
  let latestTimestamp = '';
  let foundAnyDoc = false;

  for (let i = 0; i < candidateRefs.length; i++) {
    // Primary UID classroom doc already found with students -> skip legacy fallback reads to save quota
    if (i > 0 && foundAnyDoc && mergedStudents.length > 0) break;

    const ref = candidateRefs[i];
    let snap: any = null;
    try {
      snap = await getDoc(ref);
    } catch (readErr: any) {
      if (isQuotaError(readErr)) {
        setFirestoreQuotaExceeded();
        break;
      }
      if (isPermissionError(readErr)) {
        handleFirestoreError(readErr, OperationType.GET, ref.path);
      }
    }

    if (!snap || !snap.exists()) continue;
    foundAnyDoc = true;
    const data = snap.data();

    // Parse students (supports both studentsJson string and students array)
    try {
      let docStudents: Student[] = [];
      if (data.studentsJson) {
        docStudents = JSON.parse(data.studentsJson);
      } else if (Array.isArray(data.students)) {
        docStudents = data.students;
      }
      if (Array.isArray(docStudents) && docStudents.length > 0) {
        if (mergedStudents.length === 0) {
          mergedStudents = deduplicateStudents(docStudents, cleanEmail);
        } else {
          mergedStudents = mergeStudentLists(mergedStudents, docStudents, cleanEmail);
        }
      }
    } catch (e) {
      console.warn('Could not parse cloud students', e);
    }

    // Parse counters
    try {
      if (!mergedCounters) {
        if (data.countersJson) {
          mergedCounters = JSON.parse(data.countersJson);
        } else if (data.counters && typeof data.counters === 'object') {
          mergedCounters = data.counters;
        }
      }

      if (mergedCounters) {
        mergedCounters = sanitizeCountersForUser(mergedCounters, cleanEmail);
      }
    } catch (e) {
      console.warn('Could not parse cloud counters', e);
    }

    // Parse selected students
    try {
      if (!mergedSelectedStudentIds) {
        if (data.selectedStudentIdsJson) {
          const parsedIds = JSON.parse(data.selectedStudentIdsJson);
          if (Array.isArray(parsedIds)) mergedSelectedStudentIds = parsedIds;
        } else if (Array.isArray(data.selectedStudentIds)) {
          mergedSelectedStudentIds = data.selectedStudentIds;
        }
      }
    } catch (e) {
      console.warn('Could not parse cloud selectedStudentIds', e);
    }

    // Parse single player stats
    try {
      if (data.singleStatsJson) {
        const parsed = JSON.parse(data.singleStatsJson);
        if (parsed && typeof parsed === 'object') {
          mergedSingleStats = mergeSingleStats(mergedSingleStats, parsed);
        }
      }
    } catch (e) {
      console.warn('Could not parse cloud singleStats', e);
    }

    // Parse global statsData
    try {
      if (data.statsJson) {
        const parsed = JSON.parse(data.statsJson);
        if (parsed && typeof parsed === 'object') {
          mergedStatsData = mergeStatsRecords(mergedStatsData, parsed);
        }
      }
    } catch (e) {
      console.warn('Could not parse cloud statsData', e);
    }

    // Parse group stats
    try {
      if (data.groupStatsJson) {
        const parsed = JSON.parse(data.groupStatsJson);
        if (parsed && typeof parsed === 'object') {
          mergedGroupStats = mergeGroupStats(mergedGroupStats, parsed);
        }
      }
    } catch (e) {
      console.warn('Could not parse cloud groupStats', e);
    }

    // Parse homework data
    try {
      let docHw: Record<string, StudentHomeworkData> | null = null;
      if (data.homeworkJson) {
        docHw = JSON.parse(data.homeworkJson);
      } else if (data.homeworkData && typeof data.homeworkData === 'object') {
        docHw = data.homeworkData;
      }
      if (docHw && Object.keys(docHw).length > 0) {
        const cleanedHw = sanitizeHomeworkForUser(docHw, cleanEmail);
        mergedHomeworkData = { ...mergedHomeworkData, ...cleanedHw };
      }
    } catch (e) {
      console.warn('Could not parse cloud homework data', e);
    }

    if (data.lastSyncedAt && (!latestTimestamp || data.lastSyncedAt > latestTimestamp)) {
      latestTimestamp = data.lastSyncedAt;
    }
  }

  // Also merge with multi-user vault for this user so nothing is missed
  const fromVaultUid = loadFromMultiUserVault(userId);
  if (fromVaultUid) mergedStudents = mergeStudentLists(mergedStudents, sanitizeStudentsForUser(fromVaultUid, cleanEmail), cleanEmail);
  if (cleanEmail) {
    const fromVaultEmail = loadFromMultiUserVault(cleanEmail);
    if (fromVaultEmail) mergedStudents = mergeStudentLists(mergedStudents, sanitizeStudentsForUser(fromVaultEmail, cleanEmail), cleanEmail);
  }

  // Final sanitization check
  mergedStudents = sanitizeStudentsForUser(mergedStudents, cleanEmail);

  if (mergedStudents.length > 0) {
    saveToMultiUserVault(userId, mergedStudents, { userId, userEmail: userEmail || undefined });
    if (cleanEmail) {
      saveToMultiUserVault(cleanEmail, mergedStudents, { userId, userEmail: cleanEmail });
    }
  }

  if (!foundAnyDoc && mergedStudents.length === 0) {
    return null;
  }

  const finalDedupedStudents = deduplicateStudents(mergedStudents, cleanEmail);
  const finalHw = Object.keys(mergedHomeworkData).length > 0 ? mergedHomeworkData : undefined;
  const finalSingle =
    mergedSingleStats.dogru > 0 ||
    mergedSingleStats.yanlis > 0 ||
    Object.keys(mergedSingleStats.topicStats || {}).length > 0
      ? mergedSingleStats
      : undefined;
  const finalStats = Object.keys(mergedStatsData).length > 0 ? mergedStatsData : undefined;
  const finalGroup = Object.keys(mergedGroupStats).length > 0 ? mergedGroupStats : undefined;

  // Seed per-field dirty-check snapshots so loading from cloud never immediately triggers a redundant write back
  const localStatsForSig = loadLocalGameStats();
  const seededStudentsJson = JSON.stringify(compactStudentsForCloud(finalDedupedStudents));
  const seededSingleJson = JSON.stringify(finalSingle || localStatsForSig.singleStats);
  const seededStatsJson = JSON.stringify(finalStats || localStatsForSig.statsData);
  const seededGroupJson = JSON.stringify(finalGroup || localStatsForSig.groupStats);
  const seededSelectedJson = mergedSelectedStudentIds ? JSON.stringify(mergedSelectedStudentIds) : '[]';
  const seededHwJson = finalHw ? JSON.stringify(finalHw) : undefined;
  const seededCountersJson = JSON.stringify(mergedCounters || loadCounters(cleanEmail));

  lastSyncedDataSignature = `${userId}::${seededStudentsJson}::${seededSingleJson}::${seededStatsJson}::${seededGroupJson}::${seededSelectedJson}::${
    seededHwJson || ''
  }`;
  lastSyncedFieldsByUser.set(userId, {
    studentsJson: seededStudentsJson,
    countersJson: seededCountersJson,
    selectedStudentIdsJson: seededSelectedJson,
    singleStatsJson: seededSingleJson,
    statsJson: seededStatsJson,
    groupStatsJson: seededGroupJson,
    ...(seededHwJson ? { homeworkJson: seededHwJson } : {}),
  });

  return {
    userId,
    students: finalDedupedStudents,
    counters: mergedCounters || loadCounters(cleanEmail),
    selectedStudentIds: mergedSelectedStudentIds,
    homeworkData: finalHw,
    singleStatsData: finalSingle,
    statsData: finalStats,
    groupStatsData: finalGroup,
    lastSyncedAt: latestTimestamp || new Date().toISOString()
  };
}

/**
 * Subscribes in real-time to Firestore classroom document changes.
 * Allows multiple open devices (e.g. school computer, smartboard, and home MacBook)
 * to instantly reflect questions solved on any device without requiring a manual refresh.
 */
export function subscribeToUserDataInCloud(
  userId: string,
  userEmail: string | null | undefined,
  onData: (data: CloudClassroomData) => void,
  onError?: (err: any) => void
): Unsubscribe {
  if (isFirestoreQuotaExceeded()) {
    return () => {};
  }

  const cleanEmail = userEmail ? userEmail.trim().toLowerCase() : null;
  const classroomRef = doc(db, 'users', userId, 'data', 'classroom');

  return onSnapshot(
    classroomRef,
    (snapshot) => {
      // Ignore local pending writes so our own saves don't echo back into React state
      if (snapshot.metadata.hasPendingWrites) return;
      if (!snapshot.exists()) return;
      const data = snapshot.data();
      if (!data) return;

      try {
        let docStudents: Student[] = [];
        if (data.studentsJson) {
          docStudents = JSON.parse(data.studentsJson);
        } else if (Array.isArray(data.students)) {
          docStudents = data.students;
        }
        const cleanedStudents = deduplicateStudents(sanitizeStudentsForUser(docStudents, cleanEmail), cleanEmail);

        let counters: ClassCountersData | null = null;
        if (data.countersJson) {
          counters = JSON.parse(data.countersJson);
        } else if (data.counters && typeof data.counters === 'object') {
          counters = data.counters;
        }
        const cleanedCounters = sanitizeCountersForUser(counters || loadCounters(cleanEmail), cleanEmail);

        let selectedStudentIds: (string | null)[] | undefined = undefined;
        if (data.selectedStudentIdsJson) {
          try {
            const parsed = JSON.parse(data.selectedStudentIdsJson);
            if (Array.isArray(parsed)) selectedStudentIds = parsed;
          } catch {}
        }

        let homeworkData: Record<string, StudentHomeworkData> | undefined = undefined;
        if (data.homeworkJson) {
          try {
            const parsedHw = JSON.parse(data.homeworkJson);
            if (parsedHw && typeof parsedHw === 'object') {
              homeworkData = sanitizeHomeworkForUser(parsedHw, cleanEmail);
            }
          } catch {}
        }

        let singleStatsData: SinglePlayerStatsRecord | undefined = undefined;
        if (data.singleStatsJson) {
          try {
            singleStatsData = JSON.parse(data.singleStatsJson);
          } catch {}
        }

        let statsData: Record<string, StatRecord> | undefined = undefined;
        if (data.statsJson) {
          try {
            statsData = JSON.parse(data.statsJson);
          } catch {}
        }

        let groupStatsData: GroupStatsRecord | undefined = undefined;
        if (data.groupStatsJson) {
          try {
            groupStatsData = JSON.parse(data.groupStatsJson);
          } catch {}
        }

        const existingSnapshot = lastSyncedFieldsByUser.get(userId) || {};
        lastSyncedFieldsByUser.set(userId, {
          ...existingSnapshot,
          ...(data.studentsJson ? { studentsJson: JSON.stringify(compactStudentsForCloud(cleanedStudents)) } : {}),
          ...(data.countersJson ? { countersJson: JSON.stringify(cleanedCounters) } : {}),
          ...(selectedStudentIds ? { selectedStudentIdsJson: JSON.stringify(selectedStudentIds) } : {}),
          ...(singleStatsData ? { singleStatsJson: JSON.stringify(singleStatsData) } : {}),
          ...(statsData ? { statsJson: JSON.stringify(statsData) } : {}),
          ...(groupStatsData ? { groupStatsJson: JSON.stringify(groupStatsData) } : {}),
          ...(homeworkData ? { homeworkJson: JSON.stringify(homeworkData) } : {}),
        });

        onData({
          userId,
          students: cleanedStudents,
          counters: cleanedCounters,
          selectedStudentIds,
          homeworkData,
          singleStatsData,
          statsData,
          groupStatsData,
          lastSyncedAt: data.lastSyncedAt || new Date().toISOString()
        });
      } catch (err) {
        console.warn('Realtime cloud sync parse error:', err);
      }
    },
    (error) => {
      if (isQuotaError(error)) {
        setFirestoreQuotaExceeded();
      }
      console.warn('Realtime cloud sync listener warning:', error);
      if (onError) onError(error);
    }
  );
}

/**
 * Formats ISO timestamp to human friendly Turkish date string
 */
export function formatFriendlyDate(isoString: string | null): string {
  if (!isoString) return 'Henüz senkronize edilmedi';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return isoString;
  }
}

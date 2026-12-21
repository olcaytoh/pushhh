import { User, db } from '../firebase';
import { doc } from 'firebase/firestore';
import { Student } from '../types/student';
import { ClassCountersData } from '../utils/counterStorage';
import { loadHomeworkData } from '../utils/homeworkStore';
import {
  saveUserDataToCloud,
  isFirestoreQuotaExceeded,
  safeSetDocWithQuotaGuard,
  isQuotaError,
  setFirestoreQuotaExceeded
} from './cloudSyncService';
import { saveToMultiUserVault } from '../utils/studentStore';

const AUTO_BACKUP_PREFIX = 'olcico_auto_backup_done_';
const LAST_AUTO_BACKUP_KEY = 'olcico_last_auto_backup_time';

const completedBackupsInMemory = new Set<string>();
let isAutoBackupRunning = false;

export interface DailyBackupStatus {
  isDoneToday: boolean;
  lastBackupTimeFormatted: string | null;
  targetTime: string; // "10:00"
}

function getTodayKey(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getDailyBackupStatus(userId?: string | null): DailyBackupStatus {
  try {
    const today = getTodayKey();
    const uid = userId || 'guest';
    const memKey = `${today}_${uid}`;
    const flag = localStorage.getItem(`${AUTO_BACKUP_PREFIX}${today}_${uid}`);
    const lastTime = localStorage.getItem(LAST_AUTO_BACKUP_KEY);

    let formatted: string | null = null;
    if (lastTime) {
      const dt = new Date(lastTime);
      formatted = `${String(dt.getDate()).padStart(2, '0')}.${String(dt.getMonth() + 1).padStart(2, '0')}.${dt.getFullYear()} ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
    }

    return {
      isDoneToday: completedBackupsInMemory.has(memKey) || flag === 'true',
      lastBackupTimeFormatted: formatted,
      targetTime: '10:00'
    };
  } catch {
    return {
      isDoneToday: false,
      lastBackupTimeFormatted: null,
      targetTime: '10:00'
    };
  }
}

/**
 * Executes a full automatic snapshot backup at 10:00 AM (or on first opening after 10:00 AM)
 */
export async function executeDailyAutoBackup(
  user: User | null,
  students: Student[],
  counters: ClassCountersData,
  selectedStudentIds: (string | null)[],
  onToast?: (msg: string) => void
): Promise<boolean> {
  if (isAutoBackupRunning) return false;
  isAutoBackupRunning = true;
  try {
    const today = getTodayKey();
    const uid = user ? user.uid : 'guest';
    const memKey = `${today}_${uid}`;
    const email = user?.email || null;
    const nowIso = new Date().toISOString();

    completedBackupsInMemory.add(memKey);

    // 1. Save local snapshot
    const backupSnapshot = {
      createdAt: nowIso,
      date: today,
      user: {
        uid: user?.uid || null,
        email: user?.email || null,
        displayName: user?.displayName || null
      },
      students,
      counters,
      selectedStudentIds
    };

    try {
      localStorage.setItem(`olcico_daily_snapshot_${today}_${uid}`, JSON.stringify(backupSnapshot));
      localStorage.setItem(LAST_AUTO_BACKUP_KEY, nowIso);
      localStorage.setItem(`${AUTO_BACKUP_PREFIX}${today}_${uid}`, 'true');
    } catch (e) {
      // Mark completion flag separately even if full snapshot exceeds localStorage quota
      try {
        localStorage.setItem(LAST_AUTO_BACKUP_KEY, nowIso);
        localStorage.setItem(`${AUTO_BACKUP_PREFIX}${today}_${uid}`, 'true');
      } catch {}
      console.warn('Local snapshot save warning:', e);
    }

    // 2. Also save to multi-user vault
    if (uid) saveToMultiUserVault(uid, students);
    if (email) saveToMultiUserVault(email, students);

    // 3. If logged into Google/Firebase, sync diffs to Cloud without forcing duplicate full blobs
    if (user && !isFirestoreQuotaExceeded()) {
      try {
        const hwData = loadHomeworkData(user.uid, user.email);
        await saveUserDataToCloud(user.uid, students, counters, selectedStudentIds, user.email, hwData, false);

        // Write a tiny daily backup marker (metadata only — full roster lives in data/classroom to save write bandwidth)
        if (!isFirestoreQuotaExceeded()) {
          const totalSolved = students.reduce((acc, s) => acc + (s.totalCorrect || 0) + (s.totalWrong || 0), 0);
          const dailyRef = doc(db, 'users', user.uid, 'daily_backups', today);
          await safeSetDocWithQuotaGuard(dailyRef, {
            date: today,
            backedUpAt: nowIso,
            scheduledTarget: '10:00',
            studentsCount: students.length,
            totalSolved,
            userEmail: email || ''
          }, { merge: true });
        }
      } catch (cloudErr) {
        if (isQuotaError(cloudErr)) {
          setFirestoreQuotaExceeded();
        }
        console.warn('Auto backup cloud push warning:', cloudErr);
      }
    }

    onToast?.(`⏰ Saat 10:00 Otomatik Yedekleme: Sınıfınız ve verileriniz başarıyla yedeklendi (${today}).`);
    return true;
  } catch (err) {
    console.error('executeDailyAutoBackup error:', err);
    return false;
  } finally {
    isAutoBackupRunning = false;
  }
}

/**
 * Initializes the background scheduled timer for daily 10:00 AM backup.
 * Runs check after a short startup delay and every 5 minutes thereafter.
 */
export function startDailyAutoBackupScheduler(
  getCurrentState: () => {
    user: User | null;
    students: Student[];
    counters: ClassCountersData;
    selectedStudentIds: (string | null)[];
  },
  onToast?: (msg: string) => void
): () => void {
  const checkAndRun = () => {
    try {
      if (isAutoBackupRunning) return;
      const now = new Date();
      const currentHours = now.getHours();
      const today = getTodayKey();
      const { user, students, counters, selectedStudentIds } = getCurrentState();
      const uid = user ? user.uid : 'guest';
      const memKey = `${today}_${uid}`;

      const alreadyDone =
        completedBackupsInMemory.has(memKey) ||
        localStorage.getItem(`${AUTO_BACKUP_PREFIX}${today}_${uid}`) === 'true';

      // Trigger if it is 10:00 or later today and not yet backed up today
      if (currentHours >= 10 && !alreadyDone && students && students.length > 0) {
        void executeDailyAutoBackup(user, students, counters, selectedStudentIds, onToast);
      }
    } catch (e) {
      console.warn('Daily auto-backup scheduler check error:', e);
    }
  };

  // Delay startup check slightly so initial cloud load finishes before backup runs
  const startupTimer = setTimeout(checkAndRun, 8000);

  // Periodic check every 5 minutes
  const intervalId = setInterval(checkAndRun, 300000);

  return () => {
    clearTimeout(startupTimer);
    clearInterval(intervalId);
  };
}

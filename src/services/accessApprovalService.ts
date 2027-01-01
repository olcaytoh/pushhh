import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, User } from '../firebase';
import {
  isFirestoreQuotaExceeded,
  isQuotaError,
  setFirestoreQuotaExceeded,
} from './cloudSyncService';

export const ADMIN_NOTIFY_EMAIL = 'olcaytoh@gmail.com';

export const ADMIN_EMAILS: readonly string[] = [
  'olcaytoh@gmail.com',
  'olcaytohokul@gmail.com',
  'merthayat8004@gmail.com',
];

const DEVICE_ID_STORAGE_KEY = 'olcico_device_id_v1';

export type AccessRequestStatus = 'pending' | 'approved' | 'rejected' | 'revoked';

export interface DeviceAccessRequest {
  requestId: string;
  userId: string;
  email: string;
  displayName: string;
  photoURL: string;
  deviceId: string;
  deviceLabel: string;
  note: string;
  status: AccessRequestStatus;
  createdAt: string;
  updatedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface DeviceAccessCheckResult {
  allowed: boolean;
  isAdmin: boolean;
  isExistingMember?: boolean;
  status: AccessRequestStatus | 'none' | 'error';
  deviceId: string;
  deviceLabel: string;
  request: DeviceAccessRequest | null;
  errorMessage?: string;
}

export function isApprovalAdmin(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return ADMIN_EMAILS.includes(clean);
}

function generateRandomHex(bytesLength: number): string {
  try {
    const arr = new Uint8Array(bytesLength);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 14)}`;
  }
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{10,48}$/.test(existing)) {
      return existing;
    }
    const created = `dev_${generateRandomHex(12)}`;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return `dev_${generateRandomHex(12)}`;
  }
}

export function getShortDeviceCode(deviceId: string): string {
  const clean = (deviceId || '').replace(/^dev_/i, '').toUpperCase();
  return `CHZ-${clean.slice(0, 6) || '000000'}`;
}

export function getDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Bilinmeyen Cihaz';
  const ua = navigator.userAgent || '';

  let os = 'Bilgisayar';
  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/iPad/i.test(ua)) os = 'iPad';
  else if (/iPhone/i.test(ua)) os = 'iPhone';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/CrOS/i.test(ua)) os = 'Chromebook';
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Tarayıcı';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';

  return `${os} • ${browser}`.slice(0, 80);
}

export function buildAccessRequestId(userId: string, deviceId: string): string {
  const safeUid = userId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  const safeDev = deviceId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return `${safeUid}__${safeDev}`;
}

export function buildAccessRequestMailtoUrl(params: {
  requesterEmail: string;
  requesterName: string;
  deviceId: string;
  deviceLabel: string;
  note?: string;
}): string {
  const shortCode = getShortDeviceCode(params.deviceId);
  const subject = encodeURIComponent(
    `[Giriş İzni Talebi] ${params.requesterName || params.requesterEmail} (${shortCode})`
  );
  const bodyLines = [
    'Merhaba,',
    '',
    'Siteye Google hesabımla giriş yapabilmek için onayınızı talep ediyorum:',
    '',
    `• Ad Soyad: ${params.requesterName || 'Belirtilmedi'}`,
    `• Gmail Hesabı: ${params.requesterEmail}`,
    `• Cihaz: ${params.deviceLabel}`,
    `• Cihaz Kodu: ${shortCode} (${params.deviceId})`,
    params.note?.trim() ? `• Not: ${params.note.trim()}` : '',
    '',
    'Onaylamak için sitede olcaytoh@gmail.com hesabınızla Google Bulut menüsündeki "Giriş İzinleri" panelini açabilirsiniz.',
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  const body = encodeURIComponent(bodyLines.join('\n'));
  return `mailto:${ADMIN_NOTIFY_EMAIL}?subject=${subject}&body=${body}`;
}

function normalizeRequestDoc(id: string, raw: any): DeviceAccessRequest | null {
  if (!raw || typeof raw !== 'object') return null;
  const status: AccessRequestStatus =
    raw.status === 'approved' || raw.status === 'rejected' || raw.status === 'revoked'
      ? raw.status
      : 'pending';
  return {
    requestId: id,
    userId: String(raw.userId || ''),
    email: String(raw.email || ''),
    displayName: String(raw.displayName || 'Kullanıcı'),
    photoURL: String(raw.photoURL || ''),
    deviceId: String(raw.deviceId || ''),
    deviceLabel: String(raw.deviceLabel || 'Tarayıcı'),
    note: String(raw.note || ''),
    status,
    createdAt: String(raw.createdAt || ''),
    updatedAt: String(raw.updatedAt || ''),
    ...(typeof raw.reviewedAt === 'string' ? { reviewedAt: raw.reviewedAt } : {}),
    ...(typeof raw.reviewedBy === 'string' ? { reviewedBy: raw.reviewedBy } : {}),
  };
}

async function hasExistingUserRecordInFirestore(user: User): Promise<boolean> {
  const cleanEmail = (user.email || '').trim().toLowerCase();
  const candidates = [
    doc(db, 'users', user.uid),
    doc(db, 'users', user.uid, 'data', 'classroom'),
    ...(cleanEmail ? [doc(db, 'users', cleanEmail, 'data', 'classroom'), doc(db, 'users', cleanEmail)] : []),
  ];

  for (const ref of candidates) {
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        return true;
      }
    } catch (err: any) {
      if (isQuotaError(err)) {
        throw err;
      }
    }
  }
  return false;
}

/**
 * Checks whether the signed-in Google user is allowed to use cloud login on THIS exact device.
 * 1) Admins always pass with 0 Firestore reads.
 * 2) Approved device request (/access_requests/{uid}__{deviceId} == approved) passes immediately.
 * 3) If user has NO /approved_users/{uid} record (not approval-managed / not revoked) AND already has
 *    a registered record in Firestore (/users/{uid} or /users/{uid}/data/classroom), they are
 *    grandfathered as an existing registered member and continue logging in automatically.
 * 4) All new accounts (or revoked accounts / unapproved second devices) require admin approval.
 */
export async function checkCurrentDeviceAccess(user: User): Promise<DeviceAccessCheckResult> {
  const deviceId = getOrCreateDeviceId();
  const deviceLabel = getDeviceLabel();

  if (isApprovalAdmin(user.email)) {
    return {
      allowed: true,
      isAdmin: true,
      status: 'approved',
      deviceId,
      deviceLabel,
      request: null,
    };
  }

  if (isFirestoreQuotaExceeded()) {
    return {
      allowed: false,
      isAdmin: false,
      status: 'error',
      deviceId,
      deviceLabel,
      request: null,
      errorMessage:
        'Günlük bulut kotası geçici olarak dolu olduğu için izin durumu kontrol edilemedi. Şimdilik tarayıcıda giriş yapmadan kullanabilirsiniz.',
    };
  }

  const requestId = buildAccessRequestId(user.uid, deviceId);
  try {
    const reqSnap = await getDoc(doc(db, 'access_requests', requestId));
    const parsedReq = reqSnap.exists() ? normalizeRequestDoc(reqSnap.id, reqSnap.data()) : null;

    if (
      parsedReq &&
      parsedReq.status === 'approved' &&
      parsedReq.userId === user.uid &&
      parsedReq.deviceId === deviceId
    ) {
      return {
        allowed: true,
        isAdmin: false,
        status: 'approved',
        deviceId,
        deviceLabel,
        request: parsedReq,
      };
    }

    // Check whether this account is managed by the approval system (approved on another device or revoked)
    const approvedUserSnap = await getDoc(doc(db, 'approved_users', user.uid));
    if (approvedUserSnap.exists()) {
      const approvedStatus = String(approvedUserSnap.data()?.status || '');
      return {
        allowed: false,
        isAdmin: false,
        status: approvedStatus === 'revoked' ? 'revoked' : parsedReq?.status || 'none',
        deviceId,
        deviceLabel,
        request: parsedReq,
      };
    }

    // Not approval-managed: if already registered in Firestore before the gate, grandfather seamlessly
    if (!parsedReq || parsedReq.status === 'pending') {
      const isExistingMember = await hasExistingUserRecordInFirestore(user);
      if (isExistingMember) {
        return {
          allowed: true,
          isAdmin: false,
          isExistingMember: true,
          status: 'approved',
          deviceId,
          deviceLabel,
          request: null,
        };
      }
    }

    return {
      allowed: false,
      isAdmin: false,
      status: parsedReq?.status || 'none',
      deviceId,
      deviceLabel,
      request: parsedReq,
    };
  } catch (err: any) {
    if (isQuotaError(err)) {
      setFirestoreQuotaExceeded();
      return {
        allowed: false,
        isAdmin: false,
        status: 'error',
        deviceId,
        deviceLabel,
        request: null,
        errorMessage:
          'Günlük bulut kotası dolduğu için giriş izni doğrulanamadı. Tarayıcı modunda devam edebilirsiniz.',
      };
    }
    return {
      allowed: false,
      isAdmin: false,
      status: 'error',
      deviceId,
      deviceLabel,
      request: null,
      errorMessage: err?.message || 'Giriş izni kontrol edilirken bir hata oluştu.',
    };
  }
}

export interface SubmitAccessRequestResult {
  request: DeviceAccessRequest;
  emailSent: boolean;
  emailReason?: string;
  mailtoUrl: string;
}

/**
 * Creates (or updates while pending) the device-bound access request in Firestore
 * and triggers the server email notification to olcaytoh@gmail.com.
 */
export async function submitDeviceAccessRequest(
  user: User,
  rawNote: string = ''
): Promise<SubmitAccessRequestResult> {
  const deviceId = getOrCreateDeviceId();
  const deviceLabel = getDeviceLabel();
  const requestId = buildAccessRequestId(user.uid, deviceId);
  const nowIso = new Date().toISOString();
  const note = (rawNote || '').trim().slice(0, 280);
  const email = (user.email || '').trim().toLowerCase();
  const displayName = (user.displayName || 'Öğretmen').trim().slice(0, 100);
  const photoURL = (user.photoURL || '').trim().slice(0, 400);

  const reqRef = doc(db, 'access_requests', requestId);
  const existingSnap = await getDoc(reqRef);

  if (existingSnap.exists()) {
    const existing = normalizeRequestDoc(existingSnap.id, existingSnap.data());
    if (existing && existing.status === 'approved') {
      return {
        request: existing,
        emailSent: false,
        emailReason: 'already_approved',
        mailtoUrl: buildAccessRequestMailtoUrl({
          requesterEmail: email,
          requesterName: displayName,
          deviceId,
          deviceLabel,
          note,
        }),
      };
    }
    if (existing && (existing.status === 'rejected' || existing.status === 'revoked')) {
      throw new Error(
        'Bu cihaz için giriş izni yönetici tarafından reddedilmiş veya iptal edilmiştir. Yalnızca yönetici tekrar onaylayabilir.'
      );
    }
    // Already pending -> update only note, deviceLabel, updatedAt
    await updateDoc(reqRef, {
      note,
      deviceLabel,
      updatedAt: nowIso,
    });
  } else {
    await setDoc(reqRef, {
      requestId,
      userId: user.uid,
      email,
      displayName,
      photoURL,
      deviceId,
      deviceLabel,
      note,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  const savedRequest: DeviceAccessRequest = {
    requestId,
    userId: user.uid,
    email,
    displayName,
    photoURL,
    deviceId,
    deviceLabel,
    note,
    status: 'pending',
    createdAt: existingSnap.exists()
      ? String(existingSnap.data()?.createdAt || nowIso)
      : nowIso,
    updatedAt: nowIso,
  };

  const mailtoUrl = buildAccessRequestMailtoUrl({
    requesterEmail: email,
    requesterName: displayName,
    deviceId,
    deviceLabel,
    note,
  });

  // Trigger automated email notification to olcaytoh@gmail.com via backend
  let emailSent = false;
  let emailReason: string | undefined;
  try {
    const idToken = await user.getIdToken();
    const res = await fetch('/api/access-request/notify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        deviceId,
        deviceLabel,
        note,
        appOrigin: typeof window !== 'undefined' ? window.location.origin : '',
      }),
    });
    const json = await res.json().catch(() => ({}));
    emailSent = Boolean(res.ok && json?.sent);
    emailReason = typeof json?.reason === 'string' ? json.reason : undefined;
  } catch {
    emailSent = false;
    emailReason = 'network_error';
  }

  return {
    request: savedRequest,
    emailSent,
    emailReason,
    mailtoUrl,
  };
}

/**
 * Admin only: Lists access requests (bounded to 100 docs for quota efficiency).
 */
export async function listAllAccessRequests(adminUser: User): Promise<DeviceAccessRequest[]> {
  if (!isApprovalAdmin(adminUser.email)) {
    throw new Error('Bu işlem yalnızca yönetici hesabı için yetkilidir.');
  }
  if (isFirestoreQuotaExceeded()) {
    throw new Error('Günlük Firestore kotası dolu.');
  }

  const q = query(collection(db, 'access_requests'), limit(100));
  const snap = await getDocs(q);
  const items: DeviceAccessRequest[] = [];
  snap.forEach((docSnap) => {
    const parsed = normalizeRequestDoc(docSnap.id, docSnap.data());
    if (parsed) items.push(parsed);
  });

  const priority: Record<AccessRequestStatus, number> = {
    pending: 0,
    approved: 1,
    rejected: 2,
    revoked: 3,
  };

  return items.sort((a, b) => {
    const pDiff = priority[a.status] - priority[b.status];
    if (pDiff !== 0) return pDiff;
    return (b.updatedAt || '').localeCompare(a.updatedAt || '');
  });
}

/**
 * Admin only: Approves, rejects, or revokes a specific (user, device) access request.
 * Atomically updates both /access_requests/{requestId} and /approved_users/{userId}.
 */
export async function reviewAccessRequest(
  adminUser: User,
  request: DeviceAccessRequest,
  decision: 'approved' | 'rejected' | 'revoked',
  allKnownRequests?: DeviceAccessRequest[]
): Promise<void> {
  if (!isApprovalAdmin(adminUser.email)) {
    throw new Error('Bu işlem yalnızca yönetici hesabı için yetkilidir.');
  }
  const nowIso = new Date().toISOString();
  const reviewer = (adminUser.email || adminUser.uid).toLowerCase();

  const batch = writeBatch(db);
  const reqRef = doc(db, 'access_requests', request.requestId);
  batch.update(reqRef, {
    status: decision,
    reviewedAt: nowIso,
    reviewedBy: reviewer,
    updatedAt: nowIso,
  });

  const approvedUserRef = doc(db, 'approved_users', request.userId);
  if (decision === 'approved') {
    batch.set(approvedUserRef, {
      userId: request.userId,
      email: request.email,
      approvedDeviceId: request.deviceId,
      status: 'approved',
      reviewedBy: reviewer,
      updatedAt: nowIso,
    });
  } else {
    const otherApproved = (allKnownRequests || []).find(
      (r) =>
        r.userId === request.userId &&
        r.requestId !== request.requestId &&
        r.status === 'approved'
    );
    if (otherApproved) {
      batch.set(approvedUserRef, {
        userId: request.userId,
        email: request.email,
        approvedDeviceId: otherApproved.deviceId,
        status: 'approved',
        reviewedBy: reviewer,
        updatedAt: nowIso,
      });
    } else {
      batch.set(approvedUserRef, {
        userId: request.userId,
        email: request.email,
        approvedDeviceId: request.deviceId,
        status: 'revoked',
        reviewedBy: reviewer,
        updatedAt: nowIso,
      });
    }
  }

  await batch.commit();
}

/**
 * Admin only: Deletes an old access request record.
 */
export async function deleteAccessRequest(
  adminUser: User,
  request: DeviceAccessRequest,
  allKnownRequests?: DeviceAccessRequest[]
): Promise<void> {
  if (!isApprovalAdmin(adminUser.email)) {
    throw new Error('Bu işlem yalnızca yönetici hesabı için yetkilidir.');
  }

  const nowIso = new Date().toISOString();
  const reviewer = (adminUser.email || adminUser.uid).toLowerCase();

  await deleteDoc(doc(db, 'access_requests', request.requestId));

  if (request.status === 'approved') {
    const otherApproved = (allKnownRequests || []).find(
      (r) =>
        r.userId === request.userId &&
        r.requestId !== request.requestId &&
        r.status === 'approved'
    );
    if (!otherApproved) {
      await setDoc(doc(db, 'approved_users', request.userId), {
        userId: request.userId,
        email: request.email,
        approvedDeviceId: request.deviceId,
        status: 'revoked',
        reviewedBy: reviewer,
        updatedAt: nowIso,
      }).catch(() => {});
    }
  }
}

export function getActiveAuthUser(): User | null {
  return auth.currentUser;
}

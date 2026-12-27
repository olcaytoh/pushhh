export interface CustomClassAvatar {
  id: string;
  label: string;
  imageUrl: string;
  folderName?: string;
  createdAt: string;
  width: number;
  height: number;
}

export interface CustomAvatarLibrary {
  customAvatars: CustomClassAvatar[];
  /** Built-in avatarId -> normalized 220x220 dataUrl */
  builtInOverrides: Record<string, string>;
}

/**
 * public/sinif2/*.png karakterleri ortalama ~185x220 boyutlarında ve
 * kare kutunun alt kenarına hizalı şeffaf PNG'lerdir.
 * Yüklenen tüm görseller bu standart 220x220 kanvas ölçüsüne otomatik ölçeklenir.
 */
export const CANONICAL_AVATAR_SIZE = 220;
const INNER_PADDING_X = 10;
const INNER_PADDING_TOP = 6;
const INNER_PADDING_BOTTOM = 2;
const ANALYSIS_MAX_DIM = 512;
const MAX_UPLOAD_BYTES = 18 * 1024 * 1024; // 18 MB raw safety guard

const IDB_NAME = 'olcico_class_avatars_db_v1';
const IDB_STORE = 'library';
const IDB_KEY = 'main';
const LS_FALLBACK_KEY = 'olcico_custom_class_avatars_v1';
const UPDATE_EVENT = 'olcico_custom_class_avatars_updated';

const IMAGE_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'webp',
  'gif',
  'avif',
  'bmp',
  'svg',
]);

let memoryLibrary: CustomAvatarLibrary = {
  customAvatars: [],
  builtInOverrides: {},
};
let hydrated = false;
let hydratingPromise: Promise<CustomAvatarLibrary> | null = null;

function cloneLibrary(lib: CustomAvatarLibrary): CustomAvatarLibrary {
  return {
    customAvatars: lib.customAvatars.map((item) => ({ ...item })),
    builtInOverrides: { ...lib.builtInOverrides },
  };
}

function normalizeLibraryPayload(raw: unknown): CustomAvatarLibrary {
  if (!raw || typeof raw !== 'object') {
    return { customAvatars: [], builtInOverrides: {} };
  }
  const obj = raw as Record<string, unknown>;
  const customAvatars: CustomClassAvatar[] = Array.isArray(obj.customAvatars)
    ? obj.customAvatars
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as Record<string, unknown>).id === 'string' &&
            typeof (item as Record<string, unknown>).imageUrl === 'string' &&
            String((item as Record<string, unknown>).imageUrl).startsWith('data:image/')
        )
        .map((item) => ({
          id: String(item.id),
          label:
            typeof item.label === 'string' && item.label.trim()
              ? item.label.trim().slice(0, 60)
              : 'Özel Karakter',
          imageUrl: String(item.imageUrl),
          ...(typeof item.folderName === 'string' && item.folderName.trim()
            ? { folderName: item.folderName.trim().slice(0, 60) }
            : {}),
          createdAt:
            typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
          width: CANONICAL_AVATAR_SIZE,
          height: CANONICAL_AVATAR_SIZE,
        }))
    : [];

  const builtInOverrides: Record<string, string> = {};
  if (obj.builtInOverrides && typeof obj.builtInOverrides === 'object') {
    for (const [k, v] of Object.entries(obj.builtInOverrides as Record<string, unknown>)) {
      if (typeof k === 'string' && typeof v === 'string' && v.startsWith('data:image/')) {
        builtInOverrides[k] = v;
      }
    }
  }

  return { customAvatars, builtInOverrides };
}

function openAvatarDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFromIndexedDb(): Promise<CustomAvatarLibrary | null> {
  const db = await openAvatarDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        db.close();
        if (req.result) {
          resolve(normalizeLibraryPayload(req.result));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      try {
        db.close();
      } catch {}
      resolve(null);
    }
  });
}

async function writeToIndexedDb(lib: CustomAvatarLibrary): Promise<boolean> {
  const db = await openAvatarDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(lib, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      try {
        db.close();
      } catch {}
      resolve(false);
    }
  });
}

function readFromLocalStorageFallback(): CustomAvatarLibrary {
  if (typeof window === 'undefined') {
    return { customAvatars: [], builtInOverrides: {} };
  }
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return { customAvatars: [], builtInOverrides: {} };
    return normalizeLibraryPayload(JSON.parse(raw));
  } catch {
    return { customAvatars: [], builtInOverrides: {} };
  }
}

function emitLibraryUpdate(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<CustomAvatarLibrary>(UPDATE_EVENT, {
      detail: cloneLibrary(memoryLibrary),
    })
  );
}

/** Senkron bellek içi kütüphaneyi döndürür (ilk açılışta localStorage'dan da hızlı yükler). */
export function getCustomAvatarLibrarySync(): CustomAvatarLibrary {
  if (!hydrated && typeof window !== 'undefined') {
    const ls = readFromLocalStorageFallback();
    if (
      ls.customAvatars.length > 0 ||
      Object.keys(ls.builtInOverrides).length > 0
    ) {
      memoryLibrary = ls;
    }
  }
  return memoryLibrary;
}

/** IndexedDB'den tüm özel karakterleri ve klasör paketlerini asenkron yükler. */
export async function hydrateCustomAvatarLibrary(): Promise<CustomAvatarLibrary> {
  if (hydrated) return memoryLibrary;
  if (hydratingPromise) return hydratingPromise;

  hydratingPromise = (async () => {
    const idbData = await readFromIndexedDb();
    if (idbData) {
      memoryLibrary = idbData;
    } else {
      memoryLibrary = readFromLocalStorageFallback();
    }
    hydrated = true;
    emitLibraryUpdate();
    return memoryLibrary;
  })();

  try {
    return await hydratingPromise;
  } finally {
    hydratingPromise = null;
  }
}

async function persistLibrary(next: CustomAvatarLibrary): Promise<void> {
  memoryLibrary = normalizeLibraryPayload(next);
  hydrated = true;
  emitLibraryUpdate();

  const savedIdb = await writeToIndexedDb(memoryLibrary);
  if (!savedIdb && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(memoryLibrary));
    } catch {
      // Depolama doluysa en azından oturum içinde bellekten çalışır
    }
  } else if (typeof window !== 'undefined') {
    // Küçük kütüphaneleri hızlı senkron açılış için localStorage'a da aynala (< 1.5 MB ise)
    try {
      const json = JSON.stringify(memoryLibrary);
      if (json.length < 1_500_000) {
        window.localStorage.setItem(LS_FALLBACK_KEY, json);
      } else {
        window.localStorage.removeItem(LS_FALLBACK_KEY);
      }
    } catch {
      try {
        window.localStorage.removeItem(LS_FALLBACK_KEY);
      } catch {}
    }
  }
}

export function subscribeCustomClassAvatars(
  cb: (library: CustomAvatarLibrary) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (ev: Event) => {
    const custom = ev as CustomEvent<CustomAvatarLibrary>;
    cb(custom.detail || cloneLibrary(memoryLibrary));
  };
  window.addEventListener(UPDATE_EVENT, handler);
  return () => window.removeEventListener(UPDATE_EVENT, handler);
}

/** Dosyanın desteklenen bir görsel olup olmadığını kontrol eder. */
export function isSupportedAvatarImageFile(file: File): boolean {
  if (!file || file.size <= 0 || file.size > MAX_UPLOAD_BYTES) return false;
  if (file.type && file.type.toLowerCase().startsWith('image/')) return true;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return IMAGE_EXTENSIONS.has(ext);
}

/** Dosya adından okunabilir karakter etiketi üretir (ör. "01_aslan_karakter.png" -> "Aslan Karakter"). */
export function cleanAvatarLabelFromFileName(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt
    .replace(/^\d+[\s._-]*/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const base = cleaned || withoutExt.trim() || 'Özel Karakter';
  return base
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1))
    .join(' ')
    .slice(0, 48);
}

function loadImageElementFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Görsel okunamadı: ${file.name}`));
    };
    img.src = objectUrl;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Herhangi bir bilgisayardan/klasörden seçilen görseli otomatik olarak
 * mevcut sınıf karakterleriyle AYNI boyutlara (220×220, tabana hizalı) getirir:
 * - Şeffaf PNG/WebP karakterlerde etraftaki boş şeffaf kenarları otomatik kırpar
 *   ve karakteri diğer 25 karakterle aynı görsel yüksekliğe ölçekler.
 * - Arka planı dolu (JPG/fotoğraf) görsellerde orantılı merkez kare kırpma ve
 *   yumuşak yuvarlatılmış çerçeve ile diğer karakterlerle aynı görsel alanda hizalar.
 */
export async function normalizeAvatarImageFile(file: File): Promise<string> {
  if (!isSupportedAvatarImageFile(file)) {
    throw new Error(`Desteklenmeyen görsel dosyası: ${file.name}`);
  }

  const img = await loadImageElementFromFile(file);
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  if (!naturalW || !naturalH) {
    throw new Error(`Geçersiz görsel boyutu: ${file.name}`);
  }

  // 1) Analiz kanvasına çiz (maksimum 512px) — şeffaflık ve sıkı sınır kutusu tespiti
  const analysisScale = Math.min(1, ANALYSIS_MAX_DIM / Math.max(naturalW, naturalH));
  const aw = Math.max(1, Math.round(naturalW * analysisScale));
  const ah = Math.max(1, Math.round(naturalH * analysisScale));

  const analysisCanvas = document.createElement('canvas');
  analysisCanvas.width = aw;
  analysisCanvas.height = ah;
  const aCtx = analysisCanvas.getContext('2d', { willReadFrequently: true });
  if (!aCtx) {
    throw new Error('Tarayıcı kanvas desteği kullanılamıyor.');
  }
  aCtx.imageSmoothingEnabled = true;
  aCtx.imageSmoothingQuality = 'high';
  aCtx.drawImage(img, 0, 0, aw, ah);

  let minX = aw;
  let minY = ah;
  let maxX = -1;
  let maxY = -1;
  let transparentEdgePixels = 0;
  let totalEdgePixels = 0;

  try {
    const imgData = aCtx.getImageData(0, 0, aw, ah).data;
    for (let y = 0; y < ah; y++) {
      const rowOffset = y * aw * 4;
      for (let x = 0; x < aw; x++) {
        const alpha = imgData[rowOffset + x * 4 + 3];
        if (y === 0 || y === ah - 1 || x === 0 || x === aw - 1) {
          totalEdgePixels++;
          if (alpha < 230) transparentEdgePixels++;
        }
        if (alpha > 14) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
  } catch {
    minX = 0;
    minY = 0;
    maxX = aw - 1;
    maxY = ah - 1;
  }

  const hasTransparency = totalEdgePixels > 0 && transparentEdgePixels / totalEdgePixels >= 0.08;

  // 2) Standart 220x220 hedef kanvasını oluştur
  const outCanvas = document.createElement('canvas');
  outCanvas.width = CANONICAL_AVATAR_SIZE;
  outCanvas.height = CANONICAL_AVATAR_SIZE;
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) {
    throw new Error('Çıktı kanvası oluşturulamadı.');
  }
  oCtx.clearRect(0, 0, CANONICAL_AVATAR_SIZE, CANONICAL_AVATAR_SIZE);
  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';

  const maxTargetW = CANONICAL_AVATAR_SIZE - INNER_PADDING_X * 2;
  const maxTargetH = CANONICAL_AVATAR_SIZE - INNER_PADDING_TOP - INNER_PADDING_BOTTOM;

  if (hasTransparency && maxX >= minX && maxY >= minY) {
    // Şeffaf PNG / WebP karakter: boş kenarları kırp, orijinal yüksek çözünürlükten ölçekle, alt merkeze oturt
    const sx = Math.max(0, Math.floor(minX / analysisScale));
    const sy = Math.max(0, Math.floor(minY / analysisScale));
    const sw = Math.max(1, Math.min(naturalW - sx, Math.ceil((maxX - minX + 1) / analysisScale)));
    const sh = Math.max(1, Math.min(naturalH - sy, Math.ceil((maxY - minY + 1) / analysisScale)));

    const scale = Math.min(maxTargetW / sw, maxTargetH / sh);
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    const dx = Math.round((CANONICAL_AVATAR_SIZE - dw) / 2);
    const dy = CANONICAL_AVATAR_SIZE - INNER_PADDING_BOTTOM - dh;

    oCtx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  } else {
    // Arka planı dolu fotoğraf / dikdörtgen görsel:
    // Merkezden kare kırpıp yumuşak yuvarlatılmış çerçeve ile diğer karakterlerle aynı ölçüde oturt
    const side = Math.min(naturalW, naturalH);
    const sx = Math.round((naturalW - side) / 2);
    // Portre fotoğraflarda yüzün kesilmemesi için hafif üst-merkez ağırlıklı kırpma
    const sy =
      naturalH > naturalW
        ? Math.round((naturalH - side) * 0.25)
        : Math.round((naturalH - side) / 2);

    const badgeSize = Math.min(maxTargetW, maxTargetH) - 6;
    const dx = Math.round((CANONICAL_AVATAR_SIZE - badgeSize) / 2);
    const dy = CANONICAL_AVATAR_SIZE - INNER_PADDING_BOTTOM - badgeSize - 2;

    oCtx.save();
    drawRoundedRectPath(oCtx, dx, dy, badgeSize, badgeSize, Math.round(badgeSize * 0.24));
    oCtx.clip();
    oCtx.drawImage(img, sx, sy, side, side, dx, dy, badgeSize, badgeSize);
    oCtx.restore();

    // Temiz ince dış kontur — açık renkli arka planlarda karakterle aynı görsel dengeyi sağlar
    oCtx.save();
    drawRoundedRectPath(oCtx, dx + 1, dy + 1, badgeSize - 2, badgeSize - 2, Math.round(badgeSize * 0.24));
    oCtx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    oCtx.lineWidth = 4;
    oCtx.stroke();
    oCtx.restore();
  }

  // WebP destekliyorsa hafif ve keskin WebP, değilse PNG üret
  const webpData = outCanvas.toDataURL('image/webp', 0.88);
  if (webpData.startsWith('data:image/webp')) {
    return webpData;
  }
  return outCanvas.toDataURL('image/png');
}

export async function addCustomAvatarsFromFiles(
  files: File[],
  options?: {
    folderName?: string;
    onProgress?: (done: number, total: number) => void;
  }
): Promise<{ added: CustomClassAvatar[]; skipped: number }> {
  await hydrateCustomAvatarLibrary();

  const validFiles = files
    .filter(isSupportedAvatarImageFile)
    .sort((a, b) => a.name.localeCompare(b.name, 'tr', { numeric: true, sensitivity: 'base' }));

  const skipped = files.length - validFiles.length;
  if (validFiles.length === 0) {
    return { added: [], skipped };
  }

  const added: CustomClassAvatar[] = [];
  let done = 0;

  for (const file of validFiles) {
    try {
      const normalizedUrl = await normalizeAvatarImageFile(file);
      const item: CustomClassAvatar = {
        id: `custom_av_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        label: cleanAvatarLabelFromFileName(file.name),
        imageUrl: normalizedUrl,
        ...(options?.folderName?.trim()
          ? { folderName: options.folderName.trim().slice(0, 60) }
          : {}),
        createdAt: new Date().toISOString(),
        width: CANONICAL_AVATAR_SIZE,
        height: CANONICAL_AVATAR_SIZE,
      };
      added.push(item);
    } catch {
      // Okunamayan dosyayı atla
    }
    done += 1;
    options?.onProgress?.(done, validFiles.length);
  }

  if (added.length > 0) {
    await persistLibrary({
      ...memoryLibrary,
      customAvatars: [...added, ...memoryLibrary.customAvatars],
    });
  }

  return { added, skipped: skipped + (validFiles.length - added.length) };
}

export async function replaceCustomAvatarImage(
  avatarId: string,
  file: File
): Promise<CustomClassAvatar | null> {
  await hydrateCustomAvatarLibrary();
  const normalizedUrl = await normalizeAvatarImageFile(file);
  const existingIdx = memoryLibrary.customAvatars.findIndex((a) => a.id === avatarId);
  if (existingIdx === -1) return null;

  const updatedItem: CustomClassAvatar = {
    ...memoryLibrary.customAvatars[existingIdx],
    imageUrl: normalizedUrl,
    width: CANONICAL_AVATAR_SIZE,
    height: CANONICAL_AVATAR_SIZE,
  };
  const nextList = memoryLibrary.customAvatars.slice();
  nextList[existingIdx] = updatedItem;

  await persistLibrary({
    ...memoryLibrary,
    customAvatars: nextList,
  });
  return updatedItem;
}

export async function replaceBuiltInAvatarImage(
  builtInId: string,
  file: File
): Promise<string> {
  await hydrateCustomAvatarLibrary();
  const normalizedUrl = await normalizeAvatarImageFile(file);
  await persistLibrary({
    ...memoryLibrary,
    builtInOverrides: {
      ...memoryLibrary.builtInOverrides,
      [builtInId]: normalizedUrl,
    },
  });
  return normalizedUrl;
}

export async function resetBuiltInAvatarOverride(builtInId: string): Promise<void> {
  await hydrateCustomAvatarLibrary();
  if (!memoryLibrary.builtInOverrides[builtInId]) return;
  const nextOverrides = { ...memoryLibrary.builtInOverrides };
  delete nextOverrides[builtInId];
  await persistLibrary({
    ...memoryLibrary,
    builtInOverrides: nextOverrides,
  });
}

export async function resetAllBuiltInAvatarOverrides(): Promise<void> {
  await hydrateCustomAvatarLibrary();
  if (Object.keys(memoryLibrary.builtInOverrides).length === 0) return;
  await persistLibrary({
    ...memoryLibrary,
    builtInOverrides: {},
  });
}

export async function deleteCustomAvatar(avatarId: string): Promise<void> {
  await hydrateCustomAvatarLibrary();
  const nextList = memoryLibrary.customAvatars.filter((a) => a.id !== avatarId);
  if (nextList.length === memoryLibrary.customAvatars.length) return;
  await persistLibrary({
    ...memoryLibrary,
    customAvatars: nextList,
  });
}

export async function deleteCustomAvatarFolder(folderName: string): Promise<void> {
  await hydrateCustomAvatarLibrary();
  const nextList = memoryLibrary.customAvatars.filter((a) => a.folderName !== folderName);
  if (nextList.length === memoryLibrary.customAvatars.length) return;
  await persistLibrary({
    ...memoryLibrary,
    customAvatars: nextList,
  });
}

import {
  DisplayShowcaseSlot,
  FigureProduct,
  OfflineStoreInfo,
  PhotoSlotValue,
  SiteSnapshot,
  ThemeSettings,
} from '../types/figure';
import {
  ensurePersistentPhotoSlot,
  recompressUrlForShare,
} from './imageHelpers';

const IDB_NAME = 'vocaloid_archive_db';
const IDB_VERSION = 1;
const IDB_STORE = 'snapshots';
const IDB_KEY = 'current';
const SHARE_HASH_PREFIX = '#share=';

// Max safe URL length for modern browsers; warn user if exceeded
export const SAFE_SHARE_URL_MAX_CHARS = 48000;

function openSnapshotDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB error'));
  });
}

export async function saveSnapshotToIndexedDB(
  snapshot: SiteSnapshot
): Promise<void> {
  try {
    const db = await openSnapshotDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(snapshot, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IDB write failed'));
    });
    db.close();
  } catch {
    // Ignore storage quota or private-browsing IndexedDB restrictions
  }
}

export async function loadSnapshotFromIndexedDB(): Promise<SiteSnapshot | null> {
  try {
    const db = await openSnapshotDb();
    const result = await new Promise<SiteSnapshot | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => resolve((req.result as SiteSnapshot) ?? null);
      req.onerror = () => reject(req.error ?? new Error('IDB read failed'));
    });
    db.close();
    if (result && Array.isArray(result.products)) {
      return result;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchStaticSiteSnapshot(): Promise<SiteSnapshot | null> {
  try {
    const res = await fetch('./site-data.json', { cache: 'no-cache' });
    if (!res.ok) return null;
    const text = await res.text();
    return parseSiteSnapshotJson(text);
  } catch {
    return null;
  }
}

export function parseSiteSnapshotJson(raw: string): SiteSnapshot | null {
  try {
    const parsed = JSON.parse(raw) as Partial<SiteSnapshot>;
    if (!parsed || !Array.isArray(parsed.products) || !parsed.storeInfo) {
      return null;
    }
    return {
      version: 1,
      savedAt:
        typeof parsed.savedAt === 'string'
          ? parsed.savedAt
          : new Date().toISOString(),
      products: parsed.products,
      showcaseSlots: Array.isArray(parsed.showcaseSlots)
        ? parsed.showcaseSlots
        : [],
      storeInfo: parsed.storeInfo,
      storePhoto: parsed.storePhoto ?? null,
      theme: parsed.theme,
    };
  } catch {
    return null;
  }
}

async function resolveSlotForPersistence(
  photo: PhotoSlotValue | null
): Promise<PhotoSlotValue | null> {
  return ensurePersistentPhotoSlot(photo);
}

export async function buildPersistentSnapshot(params: {
  products: FigureProduct[];
  showcaseSlots: DisplayShowcaseSlot[];
  storeInfo: OfflineStoreInfo;
  storePhoto: PhotoSlotValue | null;
  theme: ThemeSettings;
}): Promise<SiteSnapshot> {
  const persistentProducts = await Promise.all(
    params.products.map(async (prod) => ({
      ...prod,
      mainPhoto: await resolveSlotForPersistence(prod.mainPhoto),
      detailPhotos: {
        headSculpt: await resolveSlotForPersistence(
          prod.detailPhotos.headSculpt
        ),
        equipment: await resolveSlotForPersistence(prod.detailPhotos.equipment),
        basePaint: await resolveSlotForPersistence(prod.detailPhotos.basePaint),
      },
      boxPhoto: await resolveSlotForPersistence(prod.boxPhoto),
    }))
  );

  const persistentShowcase = await Promise.all(
    params.showcaseSlots.map(async (slot) => ({
      ...slot,
      photo: await resolveSlotForPersistence(slot.photo),
    }))
  );

  const persistentStorePhoto = await resolveSlotForPersistence(
    params.storePhoto
  );

  return {
    version: 1,
    savedAt: new Date().toISOString(),
    products: persistentProducts,
    showcaseSlots: persistentShowcase,
    storeInfo: params.storeInfo,
    storePhoto: persistentStorePhoto,
    theme: params.theme,
  };
}

function uint8ToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlToUint8(base64url: string): Uint8Array {
  const padded =
    base64url.replace(/-/g, '+').replace(/_/g, '/') +
    '==='.slice((base64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function gzipString(text: string): Promise<{
  mode: 'gz' | 'raw';
  payload: string;
}> {
  const rawBytes = new TextEncoder().encode(text);
  if (typeof CompressionStream === 'undefined') {
    return { mode: 'raw', payload: uint8ToBase64Url(rawBytes) };
  }

  try {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    await writer.write(rawBytes as BufferSource);
    await writer.close();
    const compressedBuf = await new Response(cs.readable).arrayBuffer();
    return {
      mode: 'gz',
      payload: uint8ToBase64Url(new Uint8Array(compressedBuf)),
    };
  } catch {
    return { mode: 'raw', payload: uint8ToBase64Url(rawBytes) };
  }
}

async function ungzipPayload(
  mode: 'gz' | 'raw',
  payload: string
): Promise<string> {
  const bytes = base64UrlToUint8(payload);
  if (mode === 'raw' || typeof DecompressionStream === 'undefined') {
    return new TextDecoder().decode(bytes);
  }
  const ds = new DecompressionStream('gzip');
  const writer = ds.writable.getWriter();
  await writer.write(bytes as BufferSource);
  await writer.close();
  return new Response(ds.readable).text();
}

async function compactPhotoForShare(
  photo: PhotoSlotValue | null,
  maxDim: number,
  quality: number
): Promise<PhotoSlotValue | null> {
  if (!photo) return null;
  const compactedUrl = await recompressUrlForShare(photo.url, maxDim, quality);
  return {
    ...photo,
    url: compactedUrl,
  };
}

export async function encodeSnapshotToShareUrl(
  snapshot: SiteSnapshot
): Promise<{
  url: string;
  length: number;
  withinSafeLimit: boolean;
}> {
  const baseHref = `${window.location.origin}${window.location.pathname}${window.location.search}`;

  // Try crisp share size first, then tighter compression if many photos
  const passes = [
    { maxDim: 420, quality: 0.65 },
    { maxDim: 280, quality: 0.52 },
  ];

  let bestUrl = baseHref;

  for (const pass of passes) {
    const compactProducts = await Promise.all(
      snapshot.products.map(async (prod) => ({
        ...prod,
        mainPhoto: await compactPhotoForShare(
          prod.mainPhoto,
          pass.maxDim,
          pass.quality
        ),
        detailPhotos: {
          headSculpt: await compactPhotoForShare(
            prod.detailPhotos.headSculpt,
            pass.maxDim,
            pass.quality
          ),
          equipment: await compactPhotoForShare(
            prod.detailPhotos.equipment,
            pass.maxDim,
            pass.quality
          ),
          basePaint: await compactPhotoForShare(
            prod.detailPhotos.basePaint,
            pass.maxDim,
            pass.quality
          ),
        },
        boxPhoto: await compactPhotoForShare(
          prod.boxPhoto,
          pass.maxDim,
          pass.quality
        ),
      }))
    );

    const compactShowcase = await Promise.all(
      snapshot.showcaseSlots.map(async (slot) => ({
        ...slot,
        photo: await compactPhotoForShare(
          slot.photo,
          pass.maxDim,
          pass.quality
        ),
      }))
    );

    const compactStorePhoto = await compactPhotoForShare(
      snapshot.storePhoto,
      pass.maxDim,
      pass.quality
    );

    const compactSnapshot: SiteSnapshot = {
      ...snapshot,
      products: compactProducts,
      showcaseSlots: compactShowcase,
      storePhoto: compactStorePhoto,
    };

    const json = JSON.stringify(compactSnapshot);
    const { mode, payload } = await gzipString(json);
    bestUrl = `${baseHref}${SHARE_HASH_PREFIX}${mode}:${payload}`;

    if (bestUrl.length <= SAFE_SHARE_URL_MAX_CHARS) {
      break;
    }
  }

  return {
    url: bestUrl,
    length: bestUrl.length,
    withinSafeLimit: bestUrl.length <= SAFE_SHARE_URL_MAX_CHARS,
  };
}

export async function decodeSnapshotFromUrlHash(
  hash: string
): Promise<SiteSnapshot | null> {
  if (!hash || !hash.startsWith(SHARE_HASH_PREFIX)) return null;
  try {
    const raw = hash.slice(SHARE_HASH_PREFIX.length);
    let mode: 'gz' | 'raw' = 'raw';
    let payload = raw;
    if (raw.startsWith('gz:')) {
      mode = 'gz';
      payload = raw.slice(3);
    } else if (raw.startsWith('raw:')) {
      mode = 'raw';
      payload = raw.slice(4);
    }
    const json = await ungzipPayload(mode, payload);
    return parseSiteSnapshotJson(json);
  } catch {
    return null;
  }
}

export function downloadSiteDataJson(snapshot: SiteSnapshot): void {
  const json = JSON.stringify(snapshot, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'site-data.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

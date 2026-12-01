import { PhotoSlotValue } from '../types/figure';

const ACCEPTED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp|avif|gif)$/i;

export function isValidImageFile(file: File): boolean {
  if (file.type && ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return true;
  }
  return ACCEPTED_EXTENSIONS.test(file.name);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function createPhotoSlotFromFile(
  file: File,
  previousUrl?: string | null,
  fitMode: 'cover' | 'contain' = 'cover'
): PhotoSlotValue {
  if (previousUrl && previousUrl.startsWith('blob:')) {
    URL.revokeObjectURL(previousUrl);
  }
  const url = URL.createObjectURL(file);
  return {
    url,
    fileName: file.name,
    fileSize: file.size,
    fitMode,
  };
}

export function revokePhotoSlotUrl(
  photo: PhotoSlotValue | null | undefined
): void {
  if (photo?.url && photo.url.startsWith('blob:')) {
    URL.revokeObjectURL(photo.url);
  }
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

function loadImageElementFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image decode error'));
    img.src = url;
  });
}

export async function compressImageBlobToDataUrl(
  blob: Blob,
  maxDimension = 960,
  quality = 0.82
): Promise<string> {
  // Keep small animated GIFs intact when possible
  if (blob.type === 'image/gif' && blob.size <= 450 * 1024) {
    return readBlobAsDataUrl(blob);
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImageElementFromUrl(objectUrl);
    const srcW = img.naturalWidth || img.width || 1;
    const srcH = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return readBlobAsDataUrl(blob);
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer WebP for best size/quality ratio, fallback to JPEG
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    return readBlobAsDataUrl(blob);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function fileToPersistentDataUrl(
  file: File,
  maxDimension = 960,
  quality = 0.82
): Promise<string> {
  return compressImageBlobToDataUrl(file, maxDimension, quality);
}

export async function recompressUrlForShare(
  url: string,
  maxDimension = 360,
  quality = 0.58
): Promise<string> {
  if (!url) return url;
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    return compressImageBlobToDataUrl(blob, maxDimension, quality);
  } catch {
    return url;
  }
}

export async function ensurePersistentPhotoSlot(
  photo: PhotoSlotValue | null
): Promise<PhotoSlotValue | null> {
  if (!photo) return null;
  if (photo.url.startsWith('data:')) return photo;
  try {
    const res = await fetch(photo.url);
    const blob = await res.blob();
    const dataUrl = await compressImageBlobToDataUrl(blob, 960, 0.82);
    return {
      ...photo,
      url: dataUrl,
    };
  } catch {
    return photo;
  }
}

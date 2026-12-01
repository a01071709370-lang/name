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

export function revokePhotoSlotUrl(photo: PhotoSlotValue | null | undefined): void {
  if (photo?.url && photo.url.startsWith('blob:')) {
    URL.revokeObjectURL(photo.url);
  }
}

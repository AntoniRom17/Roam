import imageCompression from 'browser-image-compression';
import type { StoredDocument, TripPhoto } from '../types/domain';

const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);
const DOCUMENT_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'text/plain']);

export async function preparePhoto(file: File): Promise<Pick<TripPhoto, 'mimeType' | 'size' | 'width' | 'height' | 'blob' | 'thumbnail'>> {
  if (!PHOTO_TYPES.has(file.type)) throw new Error('Choose a JPEG, PNG, WebP, HEIC, or HEIF photo.');
  if (file.size > 30 * 1024 * 1024) throw new Error('Choose a photo smaller than 30 MB.');
  let compressed: Blob;
  try {
    compressed = await imageCompression(file, { maxSizeMB: 2, maxWidthOrHeight: 2400, useWebWorker: true, fileType: 'image/jpeg', initialQuality: 0.84 });
  } catch {
    throw new Error('Roam could not process this photo. Try a JPEG or PNG instead.');
  }
  const bitmap = await createImageBitmap(compressed);
  const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Roam could not create a photo preview.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const thumbnail = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Roam could not create a photo preview.')), 'image/jpeg', 0.74));
  return { mimeType: 'image/jpeg', size: compressed.size, width: canvas.width / scale, height: canvas.height / scale, blob: compressed, thumbnail };
}

export function prepareDocument(file: File): Pick<StoredDocument, 'filename' | 'mimeType' | 'size' | 'blob'> {
  if (!DOCUMENT_TYPES.has(file.type)) throw new Error('Choose a PDF, image, or plain text document.');
  if (file.size > 20 * 1024 * 1024) throw new Error('Choose a document smaller than 20 MB.');
  return { filename: file.name, mimeType: file.type, size: file.size, blob: file };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = units[0];
  for (let index = 1; value >= 1024 && index < units.length; index += 1) {
    value /= 1024;
    unit = units[index];
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${unit}`;
}

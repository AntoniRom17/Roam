import { db } from '../db/database';

export interface StorageSnapshot {
  usage?: number;
  quota?: number;
  tripCount: number;
  recordCount: number;
  photoBytes: number;
  documentBytes: number;
}

export async function getStorageSnapshot(): Promise<StorageSnapshot> {
  const [estimate, tripCount, tableCounts, photos, documents] = await Promise.all([
    navigator.storage?.estimate?.() ?? Promise.resolve({}),
    db.trips.count(),
    Promise.all(db.tables.map((table) => table.count())),
    db.photos.toArray(),
    db.documents.toArray(),
  ]);
  return {
    usage: estimate.usage,
    quota: estimate.quota,
    tripCount,
    recordCount: tableCounts.reduce((sum, count) => sum + count, 0),
    photoBytes: photos.reduce((sum, photo) => sum + photo.blob.size + photo.thumbnail.size, 0),
    documentBytes: documents.reduce((sum, document) => sum + document.blob.size, 0),
  };
}

export async function clearRoamData(): Promise<void> {
  await db.transaction('rw', db.tables, async () => Promise.all(db.tables.map((table) => table.clear())));
}

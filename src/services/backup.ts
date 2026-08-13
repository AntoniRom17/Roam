import JSZip from 'jszip';
import { db } from '../db/database';
import { BACKUP_FORMAT_VERSION, DATABASE_SCHEMA_VERSION } from '../types/backup';
import type { BackupArchive, BackupData, BackupMetadata, BackupValidationIssue, BackupValidationResult, ImportMode } from '../types/backup';
import type { DomainTables, StoredDocument, TripPhoto } from '../types/domain';

const tableNames: (keyof DomainTables)[] = [
  'trips', 'itineraryItems', 'places', 'reservations', 'flights', 'lodging', 'transportation',
  'packingLists', 'packingItems', 'packingTemplates', 'packingTemplateItems', 'checklists',
  'checklistItems', 'notes', 'documents', 'photos', 'categories',
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function createMetadata(recordCount: number): BackupMetadata {
  return {
    app: 'Roam',
    appVersion: '1.0.0',
    backupFormatVersion: BACKUP_FORMAT_VERSION,
    databaseSchemaVersion: DATABASE_SCHEMA_VERSION,
    createdAt: new Date().toISOString(),
    recordCount,
  };
}

export async function exportBackup(): Promise<Blob> {
  const [trips, itineraryItems, places, reservations, flights, lodging, transportation, packingLists,
    packingItems, packingTemplates, packingTemplateItems, checklists, checklistItems, notes, documents,
    photos, categories] = await Promise.all([
    db.trips.toArray(), db.itineraryItems.toArray(), db.places.toArray(), db.reservations.toArray(),
    db.flights.toArray(), db.lodging.toArray(), db.transportation.toArray(), db.packingLists.toArray(),
    db.packingItems.toArray(), db.packingTemplates.toArray(), db.packingTemplateItems.toArray(),
    db.checklists.toArray(), db.checklistItems.toArray(), db.notes.toArray(), db.documents.toArray(),
    db.photos.toArray(), db.categories.toArray(),
  ]);
  const zip = new JSZip();
  const serializedDocuments = documents.map(({ blob, ...document }) => {
    const blobPath = `documents/${document.id}-${encodeURIComponent(document.filename)}`;
    zip.file(blobPath, blob);
    return { ...document, blobPath };
  });
  const serializedPhotos = photos.map(({ blob, thumbnail, ...photo }) => {
    const extension = photo.mimeType.split('/')[1] || 'jpg';
    const blobPath = `photos/${photo.id}.${extension}`;
    const thumbnailPath = `photos/${photo.id}-thumb.${extension}`;
    zip.file(blobPath, blob);
    zip.file(thumbnailPath, thumbnail);
    return { ...photo, blobPath, thumbnailPath };
  });
  const data: BackupData = {
    trips, itineraryItems, places, reservations, flights, lodging, transportation, packingLists,
    packingItems, packingTemplates, packingTemplateItems, checklists, checklistItems, notes,
    documents: serializedDocuments, photos: serializedPhotos, categories,
  };
  const recordCount = Object.values(data).reduce((total, records) => total + records.length, 0);
  zip.file('metadata.json', JSON.stringify(createMetadata(recordCount), null, 2));
  zip.file('data.json', JSON.stringify(data, null, 2));
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}

export function validateBackup(metadata: unknown, data: unknown, filePaths: Set<string> = new Set()): BackupValidationResult {
  const issues: BackupValidationIssue[] = [];
  if (!isObject(metadata)) issues.push({ path: 'metadata.json', message: 'Metadata is missing or malformed.' });
  if (!isObject(data)) issues.push({ path: 'data.json', message: 'Data is missing or malformed.' });
  if (issues.length) return { valid: false, issues, recordCount: 0 };
  const meta = metadata as Record<string, unknown>;
  if (meta.app !== 'Roam') issues.push({ path: 'metadata.app', message: 'This is not a Roam backup.' });
  if (meta.backupFormatVersion !== BACKUP_FORMAT_VERSION) issues.push({ path: 'metadata.backupFormatVersion', message: 'This backup format is not supported.' });
  if (typeof meta.databaseSchemaVersion !== 'number' || meta.databaseSchemaVersion > DATABASE_SCHEMA_VERSION) issues.push({ path: 'metadata.databaseSchemaVersion', message: 'This backup was created by a newer version of Roam.' });
  const records = data as Record<string, unknown>;
  for (const table of tableNames) if (!Array.isArray(records[table])) issues.push({ path: `data.${table}`, message: 'Expected a record list.' });
  const trips = Array.isArray(records.trips) ? records.trips : [];
  const tripIds = new Set(trips.filter(isObject).map((trip) => trip.id).filter((id): id is string => typeof id === 'string'));
  for (const table of tableNames.filter((name) => name !== 'trips' && name !== 'packingTemplates' && name !== 'packingTemplateItems' && name !== 'categories')) {
    const values = Array.isArray(records[table]) ? records[table] : [];
    values.filter(isObject).forEach((record, index) => {
      if (typeof record.id !== 'string') issues.push({ path: `data.${table}[${index}].id`, message: 'Record ID is missing.' });
      if (typeof record.tripId !== 'string' || !tripIds.has(record.tripId)) issues.push({ path: `data.${table}[${index}].tripId`, message: 'Trip reference is invalid.' });
      for (const key of ['blobPath', 'thumbnailPath']) {
        const path = record[key];
        if (typeof path === 'string' && filePaths.size && !filePaths.has(path)) issues.push({ path: `data.${table}[${index}].${key}`, message: 'Referenced file is missing.' });
      }
    });
  }
  const count = Object.values(records).reduce<number>((total, value) => total + (Array.isArray(value) ? value.length : 0), 0);
  return { valid: issues.length === 0, issues, metadata: meta as unknown as BackupMetadata, recordCount: count };
}

export async function parseBackup(file: Blob): Promise<BackupArchive> {
  const zip = await JSZip.loadAsync(file);
  const metadataFile = zip.file('metadata.json');
  const dataFile = zip.file('data.json');
  if (!metadataFile || !dataFile) throw new Error('This archive is missing Roam backup files.');
  const metadata: unknown = JSON.parse(await metadataFile.async('string'));
  const data: unknown = JSON.parse(await dataFile.async('string'));
  const paths = new Set(Object.keys(zip.files).filter((path) => !zip.files[path]?.dir));
  const validation = validateBackup(metadata, data, paths);
  if (!validation.valid) throw new Error(validation.issues[0]?.message || 'This Roam backup is not valid.');
  const blobs = new Map<string, Blob>();
  await Promise.all([...paths].filter((path) => path.startsWith('photos/') || path.startsWith('documents/')).map(async (path) => {
    const entry = zip.file(path);
    if (entry) blobs.set(path, await entry.async('blob'));
  }));
  return { metadata: metadata as BackupMetadata, data: data as BackupData, blobs };
}

export async function restoreBackup(archive: BackupArchive, mode: ImportMode): Promise<void> {
  const documents = archive.data.documents.map((record) => {
    const blob = record.blobPath ? archive.blobs.get(record.blobPath) : undefined;
    if (!blob) throw new Error(`A document file is missing for ${record.name}.`);
    const { blobPath: _blobPath, ...document } = record;
    return { ...document, blob } as StoredDocument;
  });
  const photos = archive.data.photos.map((record) => {
    const blob = record.blobPath ? archive.blobs.get(record.blobPath) : undefined;
    const thumbnail = record.thumbnailPath ? archive.blobs.get(record.thumbnailPath) : undefined;
    if (!blob || !thumbnail) throw new Error(`A photo file is missing for ${record.name}.`);
    const { blobPath: _blobPath, thumbnailPath: _thumbnailPath, ...photo } = record;
    return { ...photo, blob, thumbnail } as TripPhoto;
  });
  await db.transaction('rw', db.tables, async () => {
    if (mode === 'replace') await Promise.all(db.tables.map((table) => table.clear()));
    await db.trips.bulkPut(archive.data.trips);
    await db.itineraryItems.bulkPut(archive.data.itineraryItems);
    await db.places.bulkPut(archive.data.places);
    await db.reservations.bulkPut(archive.data.reservations);
    await db.flights.bulkPut(archive.data.flights);
    await db.lodging.bulkPut(archive.data.lodging);
    await db.transportation.bulkPut(archive.data.transportation);
    await db.packingLists.bulkPut(archive.data.packingLists);
    await db.packingItems.bulkPut(archive.data.packingItems);
    await db.packingTemplates.bulkPut(archive.data.packingTemplates);
    await db.packingTemplateItems.bulkPut(archive.data.packingTemplateItems);
    await db.checklists.bulkPut(archive.data.checklists);
    await db.checklistItems.bulkPut(archive.data.checklistItems);
    await db.notes.bulkPut(archive.data.notes);
    await db.documents.bulkPut(documents);
    await db.photos.bulkPut(photos);
    await db.categories.bulkPut(archive.data.categories);
  });
}

export function backupFilename(now = new Date()): string {
  return `roam-backup-${now.toISOString().slice(0, 10)}.zip`;
}

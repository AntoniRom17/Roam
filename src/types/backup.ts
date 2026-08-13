import type { DomainTables, ISODateTime } from './domain';

export const BACKUP_FORMAT_VERSION = 1;
export const DATABASE_SCHEMA_VERSION = 2;

export interface BackupMetadata {
  app: 'Roam';
  appVersion: string;
  backupFormatVersion: number;
  databaseSchemaVersion: number;
  createdAt: ISODateTime;
  recordCount: number;
}

type JsonRecord<T> = Omit<T, 'blob' | 'thumbnail'> & {
  blobPath?: string;
  thumbnailPath?: string;
};

export type BackupData = {
  [K in keyof DomainTables]: JsonRecord<DomainTables[K]>[];
};

export interface BackupArchive {
  metadata: BackupMetadata;
  data: BackupData;
  blobs: Map<string, Blob>;
}

export type ImportMode = 'merge' | 'replace';

export interface BackupValidationIssue {
  path: string;
  message: string;
}

export interface BackupValidationResult {
  valid: boolean;
  issues: BackupValidationIssue[];
  metadata?: BackupMetadata;
  recordCount: number;
}

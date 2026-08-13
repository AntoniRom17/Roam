import { describe, expect, it } from 'vitest';
import { BACKUP_FORMAT_VERSION, DATABASE_SCHEMA_VERSION } from '../types/backup';
import { validateBackup } from './backup';

const metadata = { app: 'Roam', appVersion: '1.0.0', backupFormatVersion: BACKUP_FORMAT_VERSION, databaseSchemaVersion: DATABASE_SCHEMA_VERSION, createdAt: '2026-08-12T12:00:00.000Z', recordCount: 1 };
const data = {
  trips: [{ id: 'trip', createdAt: '', updatedAt: '', name: 'Tokyo', startDate: '2026-12-04', endDate: '2026-12-09' }],
  itineraryItems: [], places: [], reservations: [], flights: [], lodging: [], transportation: [], packingLists: [],
  packingItems: [], packingTemplates: [], packingTemplateItems: [], checklists: [], checklistItems: [], notes: [], documents: [], photos: [], categories: [],
};

describe('backup validation', () => {
  it('accepts a supported complete backup', () => expect(validateBackup(metadata, data).valid).toBe(true));
  it('rejects foreign archives', () => expect(validateBackup({ ...metadata, app: 'Other' }, data).issues[0]?.message).toContain('not a Roam'));
  it('rejects newer schema versions', () => expect(validateBackup({ ...metadata, databaseSchemaVersion: DATABASE_SCHEMA_VERSION + 1 }, data).valid).toBe(false));
  it('detects orphan trip references', () => {
    const orphan = { ...data, notes: [{ id: 'note', tripId: 'missing', createdAt: '', updatedAt: '' }] };
    expect(validateBackup(metadata, orphan).issues.some((issue) => issue.path.includes('tripId'))).toBe(true);
  });
  it('detects missing blob files when paths are supplied', () => {
    const withDocument = { ...data, documents: [{ id: 'doc', tripId: 'trip', name: 'Ticket', createdAt: '', updatedAt: '', blobPath: 'documents/ticket.pdf' }] };
    expect(validateBackup(metadata, withDocument, new Set(['metadata.json', 'data.json'])).valid).toBe(false);
  });
});

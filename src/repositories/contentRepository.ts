import { db } from '../db/database';
import { createRecord, nowISO } from '../lib/records';
import type { Checklist, ChecklistItem, Id, StoredDocument, TripNote, TripPhoto } from '../types/domain';

export const contentRepository = {
  async addNote(tripId: Id, title: string, body: string): Promise<TripNote> {
    const note = createRecord<TripNote>({ tripId, title: title.trim() || 'Untitled note', body, pinned: false, favorite: false });
    await db.notes.add(note);
    return note;
  },
  async updateNote(id: Id, patch: Partial<Pick<TripNote, 'title' | 'body' | 'pinned' | 'favorite'>>): Promise<void> {
    await db.notes.update(id, { ...patch, updatedAt: nowISO() });
  },
  async removeNote(id: Id): Promise<void> {
    await db.notes.delete(id);
  },
  async ensureChecklist(tripId: Id): Promise<Checklist> {
    const existing = await db.checklists.where('tripId').equals(tripId).first();
    if (existing) return existing;
    const checklist = createRecord<Checklist>({ tripId, name: 'Before you go' });
    await db.checklists.add(checklist);
    return checklist;
  },
  async addChecklistItem(tripId: Id, title: string): Promise<ChecklistItem> {
    const checklist = await this.ensureChecklist(tripId);
    const siblings = await db.checklistItems.where('checklistId').equals(checklist.id).sortBy('rank');
    const item = createRecord<ChecklistItem>({
      tripId,
      checklistId: checklist.id,
      title: title.trim(),
      completed: false,
      rank: (siblings.at(-1)?.rank ?? 0) + 1024,
    });
    if (!item.title) throw new Error('Add a checklist item.');
    await db.checklistItems.add(item);
    return item;
  },
  async toggleChecklistItem(id: Id): Promise<void> {
    const item = await db.checklistItems.get(id);
    if (item) await db.checklistItems.update(id, { completed: !item.completed, updatedAt: nowISO() });
  },
  async addDocument(input: Omit<StoredDocument, 'id' | 'createdAt' | 'updatedAt'>): Promise<StoredDocument> {
    const document = createRecord<StoredDocument>(input);
    await db.documents.add(document);
    return document;
  },
  async removeDocument(id: Id): Promise<void> {
    await db.documents.delete(id);
  },
  async addPhoto(input: Omit<TripPhoto, 'id' | 'createdAt' | 'updatedAt'>): Promise<TripPhoto> {
    const photo = createRecord<TripPhoto>(input);
    await db.photos.add(photo);
    return photo;
  },
  async updatePhoto(id: Id, patch: Partial<Pick<TripPhoto, 'caption' | 'favorite' | 'takenAt'>>): Promise<void> {
    await db.photos.update(id, { ...patch, updatedAt: nowISO() });
  },
  async removePhoto(id: Id): Promise<void> {
    await db.photos.delete(id);
  },
};

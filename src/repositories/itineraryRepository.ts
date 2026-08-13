import { db } from '../db/database';
import { createRecord, nowISO } from '../lib/records';
import type { Id, ItineraryItem } from '../types/domain';

export type CreateItineraryInput = Omit<
  ItineraryItem,
  'id' | 'createdAt' | 'updatedAt' | 'rank' | 'favorite'
> & { rank?: number; favorite?: boolean };

function itineraryOrder(a: ItineraryItem, b: ItineraryItem): number {
  if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
  if (Boolean(a.startTime) !== Boolean(b.startTime)) return a.startTime ? 1 : -1;
  const timeComparison = (a.startTime ?? '').localeCompare(b.startTime ?? '');
  return timeComparison || a.rank - b.rank || a.createdAt.localeCompare(b.createdAt);
}

export const itineraryRepository = {
  async create(input: CreateItineraryInput): Promise<ItineraryItem> {
    if (!input.title.trim()) throw new Error('Add a title for this plan.');
    const last = await db.itineraryItems.where('[tripId+date]').equals([input.tripId, input.date]).sortBy('rank');
    const item = createRecord<ItineraryItem>({
      ...input,
      title: input.title.trim(),
      rank: input.rank ?? (last.at(-1)?.rank ?? 0) + 1024,
      favorite: input.favorite ?? false,
    });
    await db.itineraryItems.add(item);
    return item;
  },

  async update(id: Id, patch: Partial<Omit<ItineraryItem, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> {
    await db.itineraryItems.update(id, { ...patch, updatedAt: nowISO() });
  },

  async remove(id: Id): Promise<void> {
    const item = await db.itineraryItems.get(id);
    await db.transaction('rw', db.itineraryItems, db.reservations, async () => {
      if (item?.reservationId) await db.reservations.update(item.reservationId, { itineraryItemId: undefined });
      await db.itineraryItems.delete(id);
    });
  },

  async forTrip(tripId: Id): Promise<ItineraryItem[]> {
    const items = await db.itineraryItems.where('tripId').equals(tripId).toArray();
    return items.sort((a, b) => a.date.localeCompare(b.date) || itineraryOrder(a, b));
  },

  async forDate(tripId: Id, date: string): Promise<ItineraryItem[]> {
    const items = await db.itineraryItems.where('[tripId+date]').equals([tripId, date]).toArray();
    return items.sort(itineraryOrder);
  },

  async move(id: Id, direction: -1 | 1): Promise<void> {
    const item = await db.itineraryItems.get(id);
    if (!item) return;
    const siblings = await this.forDate(item.tripId, item.date);
    const index = siblings.findIndex((candidate) => candidate.id === id);
    const target = siblings[index + direction];
    if (!target) return;
    await db.transaction('rw', db.itineraryItems, async () => {
      await db.itineraryItems.update(item.id, { rank: target.rank, updatedAt: nowISO() });
      await db.itineraryItems.update(target.id, { rank: item.rank, updatedAt: nowISO() });
    });
  },
};

export { itineraryOrder };

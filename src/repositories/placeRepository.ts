import { db } from '../db/database';
import { createRecord, nowISO } from '../lib/records';
import type { Id, Place } from '../types/domain';

export type CreatePlaceInput = Omit<Place, 'id' | 'createdAt' | 'updatedAt' | 'visited' | 'favorite'> & {
  visited?: boolean;
  favorite?: boolean;
};

export const placeRepository = {
  async create(input: CreatePlaceInput): Promise<Place> {
    if (!input.name.trim()) throw new Error('Add a name for this place.');
    const place = createRecord<Place>({
      ...input,
      name: input.name.trim(),
      visited: input.visited ?? false,
      favorite: input.favorite ?? false,
    });
    await db.places.add(place);
    return place;
  },
  async update(id: Id, patch: Partial<Omit<Place, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> {
    await db.places.update(id, { ...patch, updatedAt: nowISO() });
  },
  async remove(id: Id): Promise<void> {
    await db.transaction('rw', db.places, db.itineraryItems, async () => {
      await db.itineraryItems.where('placeId').equals(id).modify({ placeId: undefined });
      await db.places.delete(id);
    });
  },
};

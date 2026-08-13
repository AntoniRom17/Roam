import { db } from '../db/database';
import { classifyTrip } from '../lib/dates';
import { createRecord, nowISO } from '../lib/records';
import type { Id, Trip, TripKind } from '../types/domain';

export interface CreateTripInput {
  name: string;
  startDate: string;
  endDate: string;
  timezone?: string;
  kind?: TripKind;
  secondaryDestinations?: string[];
  notes?: string;
}

export type UpdateTripInput = Partial<Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>>;

export const tripRepository = {
  async create(input: CreateTripInput): Promise<Trip> {
    const name = input.name.trim();
    if (!name) throw new Error('Add a destination or trip name.');
    if (!input.startDate || !input.endDate) throw new Error('Add start and end dates.');
    if (input.endDate < input.startDate) throw new Error('End date must be on or after the start date.');

    const trip = createRecord<Trip>({
      name,
      startDate: input.startDate,
      endDate: input.endDate,
      timezone: input.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      kind: input.kind || 'Solo',
      secondaryDestinations: input.secondaryDestinations ?? [],
      notes: input.notes?.trim() ?? '',
      favorite: false,
      archived: false,
    });
    await db.trips.add(trip);
    return trip;
  },

  async get(id: Id): Promise<Trip | undefined> {
    return db.trips.get(id);
  },

  async update(id: Id, patch: UpdateTripInput): Promise<Trip> {
    const current = await db.trips.get(id);
    if (!current) throw new Error('This trip no longer exists.');
    const next = { ...current, ...patch, updatedAt: nowISO() };
    if (!next.name.trim()) throw new Error('Add a destination or trip name.');
    if (next.endDate < next.startDate) throw new Error('End date must be on or after the start date.');
    await db.trips.put(next);
    return next;
  },

  async remove(id: Id): Promise<void> {
    await db.transaction('rw', db.tables, async () => {
      const tripScopedTables = db.tables.filter((table) => table.schema.indexes.some((index) => index.name === 'tripId'));
      await Promise.all(tripScopedTables.map((table) => table.where('tripId').equals(id).delete()));
      await db.trips.delete(id);
    });
  },

  async list(): Promise<Trip[]> {
    return db.trips.orderBy('startDate').toArray();
  },

  async byPhase(now = new Date()): Promise<Record<'current' | 'upcoming' | 'past', Trip[]>> {
    const trips = await this.list();
    const grouped = { current: [] as Trip[], upcoming: [] as Trip[], past: [] as Trip[] };
    for (const trip of trips) grouped[classifyTrip(trip, now)].push(trip);
    grouped.past.reverse();
    return grouped;
  },
};

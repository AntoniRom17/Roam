import { describe, expect, it } from 'vitest';
import { itineraryOrder } from './itineraryRepository';
import type { ItineraryItem } from '../types/domain';

function item(patch: Partial<ItineraryItem>): ItineraryItem {
  return {
    id: crypto.randomUUID(), createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    tripId: 'trip', title: 'Plan', date: '2026-12-05', allDay: false, category: 'Activity', favorite: false,
    rank: 1024, ...patch,
  };
}

describe('itinerary ordering', () => {
  it('places all-day and untimed plans before timed plans', () => {
    const values = [item({ title: 'Dinner', startTime: '19:00' }), item({ title: 'Wander' }), item({ title: 'Festival', allDay: true })].sort(itineraryOrder);
    expect(values.map((value) => value.title)).toEqual(['Festival', 'Wander', 'Dinner']);
  });

  it('sorts timed plans chronologically', () => {
    const values = [item({ startTime: '14:00' }), item({ startTime: '08:30' }), item({ startTime: '11:00' })].sort(itineraryOrder);
    expect(values.map((value) => value.startTime)).toEqual(['08:30', '11:00', '14:00']);
  });

  it('uses stable rank for equal times', () => {
    const values = [item({ startTime: '10:00', rank: 2048 }), item({ startTime: '10:00', rank: 1024 })].sort(itineraryOrder);
    expect(values.map((value) => value.rank)).toEqual([1024, 2048]);
  });
});

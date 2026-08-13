import { describe, expect, it } from 'vitest';
import { classifyTrip, daysUntilTrip, formatDateRange, tripDay, tripDates, tripLength } from './dates';

describe('trip date calculations', () => {
  const trip = { startDate: '2026-12-04', endDate: '2026-12-09' };

  it('classifies upcoming, current, and past travel', () => {
    expect(classifyTrip(trip, new Date(2026, 11, 1))).toBe('upcoming');
    expect(classifyTrip(trip, new Date(2026, 11, 6))).toBe('current');
    expect(classifyTrip(trip, new Date(2026, 11, 10))).toBe('past');
  });

  it('calculates inclusive trip day and length', () => {
    expect(tripDay(trip, new Date(2026, 11, 6))).toBe(3);
    expect(tripLength(trip)).toBe(6);
    expect(tripDates(trip)).toHaveLength(6);
  });

  it('keeps upcoming countdown non-negative', () => {
    expect(daysUntilTrip(trip, new Date(2026, 11, 1))).toBe(3);
    expect(daysUntilTrip(trip, new Date(2026, 11, 12))).toBe(0);
  });

  it('formats compact same-month date ranges', () => {
    expect(formatDateRange(trip.startDate, trip.endDate)).toBe('December 4–9, 2026');
  });
});

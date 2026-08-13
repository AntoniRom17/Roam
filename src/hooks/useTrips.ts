import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { classifyTrip } from '../lib/dates';
import type { Trip } from '../types/domain';
import { usePreferences } from '../app/AppProviders';

export function useTrips(): Trip[] | undefined {
  return useLiveQuery(() => db.trips.orderBy('startDate').toArray(), []);
}

export function useTrip(tripId: string | undefined): Trip | undefined {
  return useLiveQuery(() => tripId ? db.trips.get(tripId) : undefined, [tripId]);
}

export function useActiveTrip(): Trip | undefined {
  const trips = useTrips();
  const { preferences } = usePreferences();
  if (!trips) return undefined;
  const selected = trips.find((trip) => trip.id === preferences.activeTripId);
  if (selected && classifyTrip(selected) !== 'past') return selected;
  return trips.find((trip) => classifyTrip(trip) === 'current') ?? trips.find((trip) => classifyTrip(trip) === 'upcoming');
}

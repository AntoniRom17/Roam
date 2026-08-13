import { db } from '../db/database';
import type { BaseRecord, Id } from '../types/domain';

export type SearchKind =
  | 'Trip'
  | 'Itinerary'
  | 'Place'
  | 'Reservation'
  | 'Flight'
  | 'Stay'
  | 'Transport'
  | 'Packing'
  | 'Note';

export interface SearchResult {
  id: Id;
  tripId?: Id;
  kind: SearchKind;
  title: string;
  subtitle: string;
  route: string;
  keywords: string;
  favorite?: boolean;
  updatedAt: string;
  score?: number;
}

function text(...values: unknown[]): string {
  return values.filter((value): value is string | number => typeof value === 'string' || typeof value === 'number').join(' ');
}

function result(record: BaseRecord, value: Omit<SearchResult, 'id' | 'updatedAt' | 'keywords'> & { keywords?: string }): SearchResult {
  return { ...value, id: record.id, updatedAt: record.updatedAt, keywords: normalize(text(value.title, value.subtitle, value.keywords)) };
}

export function normalize(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function rankSearch(results: SearchResult[], query: string): SearchResult[] {
  const needle = normalize(query);
  if (!needle) return [];
  const tokens = needle.split(' ');
  return results
    .map((item) => {
      const title = normalize(item.title);
      const exact = title === needle ? 80 : 0;
      const prefix = title.startsWith(needle) ? 40 : 0;
      const titleMatch = title.includes(needle) ? 25 : 0;
      const tokenScore = tokens.reduce((score, token) => score + (item.keywords.includes(token) ? 8 : -30), 0);
      return { ...item, score: exact + prefix + titleMatch + tokenScore + (item.favorite ? 4 : 0) };
    })
    .filter((item) => (item.score ?? 0) > 0)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || b.updatedAt.localeCompare(a.updatedAt));
}

export async function buildSearchIndex(): Promise<SearchResult[]> {
  const [trips, itinerary, places, reservations, flights, lodging, transportation, packing, notes] = await Promise.all([
    db.trips.toArray(), db.itineraryItems.toArray(), db.places.toArray(), db.reservations.toArray(),
    db.flights.toArray(), db.lodging.toArray(), db.transportation.toArray(), db.packingItems.toArray(), db.notes.toArray(),
  ]);
  return [
    ...trips.map((item) => result(item, { kind: 'Trip', title: item.name, subtitle: text(item.startDate, item.endDate), route: `/trips/${item.id}`, keywords: text(item.notes, item.secondaryDestinations), favorite: item.favorite })),
    ...itinerary.map((item) => result(item, { tripId: item.tripId, kind: 'Itinerary', title: item.title, subtitle: text(item.date, item.startTime, item.category), route: `/trips/${item.tripId}/itinerary`, keywords: text(item.location, item.address, item.confirmationNumber, item.notes), favorite: item.favorite })),
    ...places.map((item) => result(item, { tripId: item.tripId, kind: 'Place', title: item.name, subtitle: text(item.category, item.neighborhood), route: `/trips/${item.tripId}/places`, keywords: text(item.address, item.notes, item.priority), favorite: item.favorite })),
    ...reservations.map((item) => result(item, { tripId: item.tripId, kind: 'Reservation', title: item.name, subtitle: text(item.date, item.time), route: `/trips/${item.tripId}/reservations`, keywords: text(item.type, item.location, item.confirmationNumber, item.notes) })),
    ...flights.map((item) => result(item, { tripId: item.tripId, kind: 'Flight', title: text(item.airline, item.flightNumber), subtitle: `${item.departureAirport} → ${item.arrivalAirport}`, route: `/trips/${item.tripId}/transport`, keywords: text(item.departureDate, item.departureTime, item.terminal, item.gate, item.seat, item.confirmationNumber, item.notes) })),
    ...lodging.map((item) => result(item, { tripId: item.tripId, kind: 'Stay', title: item.propertyName, subtitle: text(item.checkInDate, item.checkOutDate), route: `/trips/${item.tripId}/stays`, keywords: text(item.address, item.confirmationNumber, item.roomDetails, item.notes) })),
    ...transportation.map((item) => result(item, { tripId: item.tripId, kind: 'Transport', title: `${item.origin} → ${item.destination}`, subtitle: text(item.mode, item.date, item.departureTime), route: `/trips/${item.tripId}/transport`, keywords: text(item.provider, item.confirmationNumber, item.notes) })),
    ...packing.map((item) => result(item, { tripId: item.tripId, kind: 'Packing', title: item.name, subtitle: item.category, route: `/trips/${item.tripId}/packing`, keywords: text(item.notes) })),
    ...notes.map((item) => result(item, { tripId: item.tripId, kind: 'Note', title: item.title, subtitle: item.body.slice(0, 80), route: `/trips/${item.tripId}/notes`, keywords: item.body, favorite: item.favorite })),
  ];
}

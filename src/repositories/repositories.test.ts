import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db/database';
import { tripRepository } from './tripRepository';
import { itineraryRepository } from './itineraryRepository';
import { travelRepository } from './travelRepository';
import { packingRepository } from './packingRepository';

describe('IndexedDB repositories', () => {
  beforeEach(async () => { await db.delete(); await db.open(); });
  afterAll(async () => { await db.delete(); });

  it('creates and edits a trip', async () => {
    const trip = await tripRepository.create({ name: 'Tokyo', startDate: '2026-12-04', endDate: '2026-12-09' });
    await tripRepository.update(trip.id, { name: 'Tokyo & Kyoto', favorite: true });
    expect(await db.trips.get(trip.id)).toMatchObject({ name: 'Tokyo & Kyoto', favorite: true });
  });

  it('persists and queries itinerary dates in order', async () => {
    const trip = await tripRepository.create({ name: 'Tokyo', startDate: '2026-12-04', endDate: '2026-12-09' });
    await itineraryRepository.create({ tripId: trip.id, title: 'Dinner', date: '2026-12-05', startTime: '19:00', allDay: false, category: 'Restaurant' });
    await itineraryRepository.create({ tripId: trip.id, title: 'Coffee', date: '2026-12-05', startTime: '09:00', allDay: false, category: 'Coffee' });
    expect((await itineraryRepository.forDate(trip.id, '2026-12-05')).map((item) => item.title)).toEqual(['Coffee', 'Dinner']);
  });

  it('links reservations to one itinerary item', async () => {
    const trip = await tripRepository.create({ name: 'Tokyo', startDate: '2026-12-04', endDate: '2026-12-09' });
    const reservation = await travelRepository.createReservation({ tripId: trip.id, name: 'Sushi Kondo', type: 'Restaurant', date: '2026-12-05', time: '19:30', confirmationNumber: 'ABC123' });
    const stored = await db.reservations.get(reservation.id);
    const itinerary = await db.itineraryItems.where('reservationId').equals(reservation.id).toArray();
    expect(stored?.itineraryItemId).toBe(itinerary[0]?.id);
    expect(itinerary[0]?.confirmationNumber).toBe('ABC123');
  });

  it('persists flights and lodging offline', async () => {
    const trip = await tripRepository.create({ name: 'Tokyo', startDate: '2026-12-04', endDate: '2026-12-09' });
    await travelRepository.createFlight({ tripId: trip.id, airline: 'United', flightNumber: 'UA 881', departureAirport: 'ORD', arrivalAirport: 'HND', departureDate: '2026-12-04', departureTime: '12:35' });
    await travelRepository.createLodging({ tripId: trip.id, propertyName: 'Aman Tokyo', checkInDate: '2026-12-04', checkOutDate: '2026-12-09' });
    expect(await db.flights.where('tripId').equals(trip.id).count()).toBe(1);
    expect(await db.lodging.where('tripId').equals(trip.id).count()).toBe(1);
  });

  it('creates and reapplies a packing template', async () => {
    const first = await tripRepository.create({ name: 'Tokyo', startDate: '2026-12-04', endDate: '2026-12-09' });
    const second = await tripRepository.create({ name: 'Paris', startDate: '2027-01-04', endDate: '2027-01-09' });
    await packingRepository.addItem(first.id, { name: 'Passport', category: 'Essentials' });
    const template = await packingRepository.saveTemplate('International', await db.packingItems.where('tripId').equals(first.id).toArray());
    expect(await packingRepository.applyTemplate(second.id, template.id)).toBe(1);
    expect((await db.packingItems.where('tripId').equals(second.id).first())?.name).toBe('Passport');
  });

  it('cascades trip-scoped records on deletion', async () => {
    const trip = await tripRepository.create({ name: 'Tokyo', startDate: '2026-12-04', endDate: '2026-12-09' });
    await itineraryRepository.create({ tripId: trip.id, title: 'Dinner', date: '2026-12-05', allDay: true, category: 'Restaurant' });
    await tripRepository.remove(trip.id);
    expect(await db.trips.get(trip.id)).toBeUndefined();
    expect(await db.itineraryItems.where('tripId').equals(trip.id).count()).toBe(0);
  });
});

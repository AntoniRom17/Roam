import { db } from '../db/database';
import { createRecord, nowISO } from '../lib/records';
import type { Flight, Id, Lodging, Reservation, Transportation } from '../types/domain';
import { itineraryRepository } from './itineraryRepository';

type CreateFlightInput = Omit<Flight, 'id' | 'createdAt' | 'updatedAt'>;
type CreateLodgingInput = Omit<Lodging, 'id' | 'createdAt' | 'updatedAt'>;
type CreateTransportationInput = Omit<Transportation, 'id' | 'createdAt' | 'updatedAt'>;
type CreateReservationInput = Omit<Reservation, 'id' | 'createdAt' | 'updatedAt' | 'itineraryItemId'>;

export const travelRepository = {
  async createFlight(input: CreateFlightInput): Promise<Flight> {
    const flight = createRecord<Flight>(input);
    await db.flights.add(flight);
    return flight;
  },
  async updateFlight(id: Id, patch: Partial<CreateFlightInput>): Promise<void> {
    await db.flights.update(id, { ...patch, updatedAt: nowISO() });
  },
  async removeFlight(id: Id): Promise<void> {
    await db.flights.delete(id);
  },
  async createLodging(input: CreateLodgingInput): Promise<Lodging> {
    const lodging = createRecord<Lodging>(input);
    await db.lodging.add(lodging);
    return lodging;
  },
  async updateLodging(id: Id, patch: Partial<CreateLodgingInput>): Promise<void> {
    await db.lodging.update(id, { ...patch, updatedAt: nowISO() });
  },
  async removeLodging(id: Id): Promise<void> {
    await db.lodging.delete(id);
  },
  async createTransportation(input: CreateTransportationInput): Promise<Transportation> {
    const transportation = createRecord<Transportation>(input);
    await db.transportation.add(transportation);
    return transportation;
  },
  async updateTransportation(id: Id, patch: Partial<CreateTransportationInput>): Promise<void> {
    await db.transportation.update(id, { ...patch, updatedAt: nowISO() });
  },
  async removeTransportation(id: Id): Promise<void> {
    await db.transportation.delete(id);
  },
  async createReservation(input: CreateReservationInput): Promise<Reservation> {
    const reservation = createRecord<Reservation>(input);
    await db.transaction('rw', db.reservations, db.itineraryItems, async () => {
      await db.reservations.add(reservation);
      const itineraryItem = await itineraryRepository.create({
        tripId: reservation.tripId,
        title: reservation.name,
        date: reservation.date,
        startTime: reservation.time,
        allDay: !reservation.time,
        category: reservation.type === 'Restaurant' ? 'Restaurant' : 'Activity',
        reservationId: reservation.id,
        location: reservation.location,
        confirmationNumber: reservation.confirmationNumber,
        notes: reservation.notes,
        url: reservation.url,
      });
      reservation.itineraryItemId = itineraryItem.id;
      await db.reservations.put(reservation);
    });
    return reservation;
  },
  async removeReservation(id: Id): Promise<void> {
    const reservation = await db.reservations.get(id);
    await db.transaction('rw', db.reservations, db.itineraryItems, async () => {
      if (reservation?.itineraryItemId) await db.itineraryItems.delete(reservation.itineraryItemId);
      await db.reservations.delete(id);
    });
  },
};

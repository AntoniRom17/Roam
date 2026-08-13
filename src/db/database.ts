import Dexie, { type EntityTable, type Transaction } from 'dexie';
import type {
  Checklist,
  ChecklistItem,
  CustomCategory,
  Flight,
  ItineraryItem,
  Lodging,
  PackingItem,
  PackingList,
  PackingTemplate,
  PackingTemplateItem,
  Place,
  Reservation,
  StoredDocument,
  Transportation,
  Trip,
  TripNote,
  TripPhoto,
} from '../types/domain';

export const schemaV1 = {
  trips: 'id, startDate, endDate, updatedAt, favorite',
  itineraryItems: 'id, tripId, date, reservationId, placeId, rank, updatedAt',
  places: 'id, tripId, category, priority, visited, favorite, updatedAt',
  reservations: 'id, tripId, date, itineraryItemId, updatedAt',
  flights: 'id, tripId, departureDate, updatedAt',
  lodging: 'id, tripId, checkInDate, checkOutDate, updatedAt',
  transportation: 'id, tripId, date, updatedAt',
  packingLists: 'id, tripId, updatedAt',
  packingItems: 'id, tripId, listId, packed, rank, updatedAt',
  packingTemplates: 'id, updatedAt',
  packingTemplateItems: 'id, templateId, rank, updatedAt',
  checklists: 'id, tripId, updatedAt',
  checklistItems: 'id, tripId, checklistId, completed, rank, updatedAt',
  notes: 'id, tripId, pinned, favorite, updatedAt',
  documents: 'id, tripId, category, updatedAt',
  photos: 'id, tripId, favorite, takenAt, updatedAt',
  categories: 'id, scope, name, updatedAt',
};

export const schemaV2 = {
  ...schemaV1,
  trips: 'id, startDate, endDate, updatedAt, favorite, archived, [startDate+endDate]',
  itineraryItems:
    'id, tripId, date, reservationId, placeId, rank, updatedAt, [tripId+date], [tripId+rank]',
  places: 'id, tripId, category, priority, visited, favorite, updatedAt, [tripId+category]',
  reservations: 'id, tripId, date, itineraryItemId, updatedAt, [tripId+date]',
  packingItems: 'id, tripId, listId, packed, rank, updatedAt, [listId+rank]',
};

async function upgradeToV2(transaction: Transaction): Promise<void> {
  await transaction
    .table<Trip>('trips')
    .toCollection()
    .modify((trip) => {
      trip.archived ??= false;
      trip.favorite ??= false;
      trip.secondaryDestinations ??= [];
      trip.notes ??= '';
    });

  await transaction
    .table<ItineraryItem>('itineraryItems')
    .toCollection()
    .modify((item) => {
      item.favorite ??= false;
      item.allDay ??= false;
      item.rank ??= Date.parse(item.createdAt) || 0;
    });
}

export class RoamDatabase extends Dexie {
  trips!: EntityTable<Trip, 'id'>;
  itineraryItems!: EntityTable<ItineraryItem, 'id'>;
  places!: EntityTable<Place, 'id'>;
  reservations!: EntityTable<Reservation, 'id'>;
  flights!: EntityTable<Flight, 'id'>;
  lodging!: EntityTable<Lodging, 'id'>;
  transportation!: EntityTable<Transportation, 'id'>;
  packingLists!: EntityTable<PackingList, 'id'>;
  packingItems!: EntityTable<PackingItem, 'id'>;
  packingTemplates!: EntityTable<PackingTemplate, 'id'>;
  packingTemplateItems!: EntityTable<PackingTemplateItem, 'id'>;
  checklists!: EntityTable<Checklist, 'id'>;
  checklistItems!: EntityTable<ChecklistItem, 'id'>;
  notes!: EntityTable<TripNote, 'id'>;
  documents!: EntityTable<StoredDocument, 'id'>;
  photos!: EntityTable<TripPhoto, 'id'>;
  categories!: EntityTable<CustomCategory, 'id'>;

  constructor(name = 'roam') {
    super(name);
    this.version(1).stores(schemaV1);
    this.version(2).stores(schemaV2).upgrade(upgradeToV2);
  }
}

export const db = new RoamDatabase();

export async function ensureDatabaseReady(): Promise<void> {
  if (!db.isOpen()) await db.open();
}

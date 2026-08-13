export type Id = string;
export type ISODate = string;
export type ISOTime = string;
export type ISODateTime = string;

export interface BaseRecord {
  id: Id;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type TripKind =
  | 'Solo'
  | 'Couple'
  | 'Friends'
  | 'Family'
  | 'Business'
  | 'Weekend'
  | 'Road Trip'
  | string;

export interface Trip extends BaseRecord {
  name: string;
  startDate: ISODate;
  endDate: ISODate;
  timezone: string;
  kind: TripKind;
  secondaryDestinations: string[];
  notes: string;
  coverPhotoId?: Id;
  favorite: boolean;
  archived: boolean;
}

export type ItineraryCategory =
  | 'Flight'
  | 'Hotel'
  | 'Restaurant'
  | 'Coffee'
  | 'Activity'
  | 'Sightseeing'
  | 'Shopping'
  | 'Nightlife'
  | 'Transport'
  | 'Meeting'
  | 'Check-In'
  | 'Check-Out'
  | 'Other'
  | string;

export interface ItineraryItem extends BaseRecord {
  tripId: Id;
  title: string;
  date: ISODate;
  startTime?: ISOTime;
  endTime?: ISOTime;
  allDay: boolean;
  category: ItineraryCategory;
  placeId?: Id;
  reservationId?: Id;
  location?: string;
  address?: string;
  confirmationNumber?: string;
  notes?: string;
  transportNotes?: string;
  costNote?: string;
  url?: string;
  favorite: boolean;
  rank: number;
}

export type PlacePriority = 'Must visit' | 'Would like' | 'If nearby';

export interface Place extends BaseRecord {
  tripId: Id;
  name: string;
  category: string;
  address?: string;
  neighborhood?: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  url?: string;
  priority: PlacePriority;
  visited: boolean;
  favorite: boolean;
}

export interface Reservation extends BaseRecord {
  tripId: Id;
  name: string;
  type: 'Restaurant' | 'Activity' | 'Ticket' | 'Tour' | 'Event' | 'Other';
  date: ISODate;
  time?: ISOTime;
  partySize?: number;
  location?: string;
  confirmationNumber?: string;
  notes?: string;
  url?: string;
  itineraryItemId?: Id;
}

export interface Flight extends BaseRecord {
  tripId: Id;
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureDate: ISODate;
  departureTime: ISOTime;
  arrivalDate?: ISODate;
  arrivalTime?: ISOTime;
  terminal?: string;
  gate?: string;
  seat?: string;
  cabin?: string;
  confirmationNumber?: string;
  notes?: string;
}

export interface Lodging extends BaseRecord {
  tripId: Id;
  propertyName: string;
  address?: string;
  checkInDate: ISODate;
  checkInTime?: ISOTime;
  checkOutDate: ISODate;
  checkOutTime?: ISOTime;
  confirmationNumber?: string;
  roomDetails?: string;
  phone?: string;
  notes?: string;
  url?: string;
}

export interface Transportation extends BaseRecord {
  tripId: Id;
  mode: 'Train' | 'Bus' | 'Ferry' | 'Rental Car' | 'Taxi' | 'Transfer' | 'Other';
  provider?: string;
  origin: string;
  destination: string;
  date: ISODate;
  departureTime?: ISOTime;
  arrivalTime?: ISOTime;
  confirmationNumber?: string;
  notes?: string;
}

export interface PackingList extends BaseRecord {
  tripId: Id;
  name: string;
}

export interface PackingItem extends BaseRecord {
  tripId: Id;
  listId: Id;
  name: string;
  category: string;
  quantity: number;
  packed: boolean;
  notes?: string;
  rank: number;
  templateItemId?: Id;
}

export interface PackingTemplate extends BaseRecord {
  name: string;
  description?: string;
}

export interface PackingTemplateItem extends BaseRecord {
  templateId: Id;
  name: string;
  category: string;
  quantity: number;
  rank: number;
}

export interface Checklist extends BaseRecord {
  tripId: Id;
  name: string;
}

export interface ChecklistItem extends BaseRecord {
  tripId: Id;
  checklistId: Id;
  title: string;
  completed: boolean;
  dueDate?: ISODate;
  rank: number;
}

export interface TripNote extends BaseRecord {
  tripId: Id;
  title: string;
  body: string;
  pinned: boolean;
  favorite: boolean;
}

export interface StoredDocument extends BaseRecord {
  tripId: Id;
  name: string;
  filename: string;
  mimeType: string;
  size: number;
  category: string;
  notes?: string;
  blob: Blob;
}

export interface TripPhoto extends BaseRecord {
  tripId: Id;
  name: string;
  caption?: string;
  takenAt?: ISODateTime;
  favorite: boolean;
  mimeType: string;
  size: number;
  width: number;
  height: number;
  blob: Blob;
  thumbnail: Blob;
}

export interface CustomCategory extends BaseRecord {
  scope: 'itinerary' | 'place' | 'packing';
  name: string;
  icon?: string;
  color?: string;
}

export type ThemePreference = 'system' | 'light' | 'dark';
export type WeekStart = 'sunday' | 'monday';
export type TimeFormat = 'system' | '12-hour' | '24-hour';

export interface AppPreferences {
  theme: ThemePreference;
  weekStart: WeekStart;
  timeFormat: TimeFormat;
  activeTripId?: Id;
  onboardingComplete: boolean;
}

export interface DomainTables {
  trips: Trip;
  itineraryItems: ItineraryItem;
  places: Place;
  reservations: Reservation;
  flights: Flight;
  lodging: Lodging;
  transportation: Transportation;
  packingLists: PackingList;
  packingItems: PackingItem;
  packingTemplates: PackingTemplate;
  packingTemplateItems: PackingTemplateItem;
  checklists: Checklist;
  checklistItems: ChecklistItem;
  notes: TripNote;
  documents: StoredDocument;
  photos: TripPhoto;
  categories: CustomCategory;
}

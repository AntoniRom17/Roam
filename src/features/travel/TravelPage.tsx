import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BedDouble, Bus, CalendarCheck, Plus, Trash2 } from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { db } from '../../db/database';
import { useTrip } from '../../hooks/useTrips';
import { formatTime } from '../../lib/dates';
import { travelRepository } from '../../repositories/travelRepository';
import type { Flight, Lodging, Reservation, Transportation } from '../../types/domain';
import { AddTravelSheet, type TravelMode } from './AddTravelSheet';

export function TravelPage({ mode }: { mode: TravelMode }) {
  const { tripId } = useParams(); const trip = useTrip(tripId); const [adding, setAdding] = useState(false);
  const records = useLiveQuery(async () => {
    if (!tripId) return [];
    if (mode === 'stays') return db.lodging.where('tripId').equals(tripId).sortBy('checkInDate');
    if (mode === 'reservations') return db.reservations.where('tripId').equals(tripId).sortBy('date');
    const [flights, ground] = await Promise.all([db.flights.where('tripId').equals(tripId).sortBy('departureDate'), db.transportation.where('tripId').equals(tripId).sortBy('date')]);
    return [...flights, ...ground].sort((a, b) => ('departureDate' in a ? a.departureDate : a.date).localeCompare('departureDate' in b ? b.departureDate : b.date));
  }, [tripId, mode]) ?? [];
  if (!trip || !tripId) return trip === undefined ? <div className="page"><AppHeader back /><div className="skeleton-card" /></div> : <Navigate to="/trips" replace />;
  const title = mode === 'transport' ? 'Transport' : mode === 'stays' ? 'Stays' : 'Reservations'; const Icon = mode === 'transport' ? Bus : mode === 'stays' ? BedDouble : CalendarCheck;
  const remove = (record: Flight | Transportation | Lodging | Reservation) => {
    if ('flightNumber' in record) return travelRepository.removeFlight(record.id);
    if ('propertyName' in record) return travelRepository.removeLodging(record.id);
    if ('type' in record && !('mode' in record)) return travelRepository.removeReservation(record.id);
    return travelRepository.removeTransportation(record.id);
  };
  return <div className="page"><AppHeader title={title} eyebrow={trip.name} back action={<button className="icon-button" onClick={() => setAdding(true)} aria-label={`Add ${title.toLowerCase()}`}><Plus size={21} /></button>} />{records.length === 0 ? <EmptyState icon={Icon} title={mode === 'transport' ? 'Your route starts here.' : mode === 'stays' ? 'Add where you’re staying.' : 'Keep the details close.'} body="Everything you enter stays available offline." action={<button className="button button--primary" onClick={() => setAdding(true)}>Add {title.toLowerCase()}</button>} /> : <div className="stack">{records.map((record) => <article className={`travel-card card ${'flightNumber' in record ? 'flight-card' : ''}`} key={record.id}>{'flightNumber' in record ? <><div className="flight-card__route"><span><small>From</small><strong>{record.departureAirport}</strong></span><div className="flight-card__line"><span /><Icon size={17} /><span /></div><span><small>To</small><strong>{record.arrivalAirport}</strong></span></div><div className="travel-card__details"><span><small>Flight</small><strong>{record.airline} {record.flightNumber}</strong></span><span><small>Departs</small><strong>{record.departureDate}<br />{formatTime(record.departureTime)}</strong></span>{record.terminal && <span><small>Terminal</small><strong>{record.terminal}{record.gate ? ` · ${record.gate}` : ''}</strong></span>}{record.seat && <span><small>Seat</small><strong>{record.seat}</strong></span>}</div>{record.confirmationNumber && <div className="confirmation"><span>Confirmation</span><strong>{record.confirmationNumber}</strong></div>}</> : 'propertyName' in record ? <><p className="eyebrow">{record.checkInDate} — {record.checkOutDate}</p><h2>{record.propertyName}</h2>{record.address && <p className="muted">{record.address}</p>}{record.confirmationNumber && <div className="confirmation"><span>Confirmation</span><strong>{record.confirmationNumber}</strong></div>}</> : 'name' in record ? <><p className="eyebrow">{record.type} · {record.date}{record.time ? ` at ${formatTime(record.time)}` : ''}</p><h2>{record.name}</h2>{record.location && <p className="muted">{record.location}</p>}{record.confirmationNumber && <div className="confirmation"><span>Confirmation</span><strong>{record.confirmationNumber}</strong></div>}</> : <><p className="eyebrow">{record.mode} · {record.date}</p><h2>{record.origin} → {record.destination}</h2>{record.provider && <p className="muted">{record.provider}</p>}{record.confirmationNumber && <div className="confirmation"><span>Confirmation</span><strong>{record.confirmationNumber}</strong></div>}</>}<button className="travel-card__delete" onClick={() => void remove(record)} aria-label="Delete record"><Trash2 size={16} /></button></article>)}</div>}<button className="fab" onClick={() => setAdding(true)} aria-label={`Add ${title.toLowerCase()}`}><Plus size={25} /></button><AddTravelSheet trip={trip} mode={mode} open={adding} onClose={() => setAdding(false)} /></div>;
}

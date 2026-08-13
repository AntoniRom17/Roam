import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BedDouble, BookOpenText, CalendarDays, CarFront, FileText, Image, Luggage, MapPin, Pencil, ReceiptText, Utensils } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { ProgressRing } from '../../components/common/ProgressRing';
import { db } from '../../db/database';
import { useTrip } from '../../hooks/useTrips';
import { classifyTrip, daysUntilTrip, formatDateRange, tripDay, tripLength } from '../../lib/dates';
import { packingProgress } from '../../repositories/packingRepository';
import { EditTripSheet } from './EditTripSheet';

const links = [
  ['Itinerary', 'itinerary', CalendarDays], ['Reservations', 'reservations', Utensils], ['Transport', 'transport', CarFront],
  ['Stays', 'stays', BedDouble], ['Places', 'places', MapPin], ['Packing', 'packing', Luggage],
  ['Notes', 'notes', BookOpenText], ['Documents', 'documents', FileText], ['Memories', 'memories', Image],
] as const;

export function TripDashboardPage() {
  const { tripId } = useParams(); const trip = useTrip(tripId); const [editing, setEditing] = useState(false);
  const data = useLiveQuery(async () => tripId ? Promise.all([db.itineraryItems.where('tripId').equals(tripId).count(), db.places.where('tripId').equals(tripId).count(), db.reservations.where('tripId').equals(tripId).count(), db.packingItems.where('tripId').equals(tripId).toArray(), db.flights.where('tripId').equals(tripId).sortBy('departureDate'), db.lodging.where('tripId').equals(tripId).sortBy('checkInDate')]) : undefined, [tripId]);
  if (trip === undefined && tripId) return <div className="page"><AppHeader back /><div className="skeleton-card" /></div>;
  if (!trip || !tripId) return <Navigate to="/trips" replace />;
  const phase = classifyTrip(trip); const progress = packingProgress(data?.[3] ?? []); const flight = data?.[4]?.[0]; const stay = data?.[5]?.[0];
  const status = phase === 'current' ? `Day ${tripDay(trip)} of ${tripLength(trip)}` : phase === 'upcoming' ? `${daysUntilTrip(trip)} days to go` : `${tripLength(trip)} days away`;
  return <div className="page"><AppHeader title={trip.name} eyebrow={status} back action={<button className="icon-button" onClick={() => setEditing(true)} aria-label="Edit trip"><Pencil size={18} /></button>} /><section className="dashboard-hero card"><div><p>{formatDateRange(trip.startDate, trip.endDate)}</p><h2>{trip.kind}</h2></div><div className="dashboard-stats"><span><strong>{data?.[0] ?? 0}</strong> plans</span><span><strong>{data?.[1] ?? 0}</strong> places</span><span><strong>{data?.[2] ?? 0}</strong> bookings</span></div></section>{(flight || stay) && <section className="page-section"><div className="section-header"><h2>Quick access</h2></div><div className="stack">{flight && <Link to={`/trips/${tripId}/transport`} className="quick-card card"><span className="round-icon"><CarFront size={19} /></span><div><p className="eyebrow">Next flight</p><strong>{flight.airline} {flight.flightNumber}</strong><span>{flight.departureAirport} → {flight.arrivalAirport}</span></div>{flight.confirmationNumber && <code>{flight.confirmationNumber}</code>}</Link>}{stay && <Link to={`/trips/${tripId}/stays`} className="quick-card card"><span className="round-icon"><BedDouble size={19} /></span><div><p className="eyebrow">Your stay</p><strong>{stay.propertyName}</strong><span>{stay.address || `Check-in ${stay.checkInDate}`}</span></div>{stay.confirmationNumber && <code>{stay.confirmationNumber}</code>}</Link>}</div></section>}<section className="feature-grid">{links.map(([label, path, Icon]) => <Link key={path} to={`/trips/${tripId}/${path}`} className="feature-tile card"><Icon size={21} /><span>{label}</span>{path === 'packing' && <ProgressRing value={progress.percent} label="Packing progress" />}</Link>)}</section>{trip.notes && <section className="note-preview card card--pad"><p className="eyebrow">Trip note</p><p>{trip.notes}</p></section>}{phase === 'past' && <section className="summary-strip card card--pad"><ReceiptText size={20} /><span><strong>Trip complete</strong><small>Your planning history is preserved.</small></span></section>}<EditTripSheet trip={trip} open={editing} onClose={() => setEditing(false)} /></div>;
}

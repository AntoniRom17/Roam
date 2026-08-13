import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarPlus, Hotel, Luggage, Plane, Plus, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { ProgressRing } from '../../components/common/ProgressRing';
import { db } from '../../db/database';
import { useActiveTrip, useTrips } from '../../hooks/useTrips';
import { classifyTrip, daysUntilTrip, formatDateRange, formatDayHeading, todayISO, tripDay, tripLength } from '../../lib/dates';
import { packingProgress } from '../../repositories/packingRepository';
import { ItineraryCard } from '../itinerary/ItineraryCard';

export function TodayPage() {
  const trip = useActiveTrip();
  const trips = useTrips();
  const data = useLiveQuery(async () => trip ? Promise.all([
    db.itineraryItems.where('[tripId+date]').equals([trip.id, todayISO()]).toArray(),
    db.flights.where('tripId').equals(trip.id).sortBy('departureDate'),
    db.lodging.where('tripId').equals(trip.id).sortBy('checkInDate'),
    db.packingItems.where('tripId').equals(trip.id).toArray(),
  ]) : undefined, [trip?.id]);

  if (!trips) return <div className="page"><AppHeader /><div className="skeleton-card" /></div>;
  if (!trip) return <div className="page"><AppHeader /><section className="welcome-card"><p className="eyebrow">Your private travel space</p><h2>Everything for the trip, exactly when you need it.</h2><p>Plans stay on this device and remain ready offline.</p><Link className="button button--primary" to="/trips/new">Create your first trip</Link></section>{trips.length > 0 && <EmptyState icon={Route} title="No upcoming travel." body="Your past trips are waiting in the Trips tab." />}</div>;
  const phase = classifyTrip(trip);
  const itinerary = (data?.[0] ?? []).sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? '') || a.rank - b.rank);
  const flight = data?.[1]?.find((item) => item.departureDate >= todayISO()) ?? data?.[1]?.[0];
  const stay = data?.[2]?.find((item) => item.checkOutDate >= todayISO()) ?? data?.[2]?.[0];
  const packing = packingProgress(data?.[3] ?? []);
  const status = phase === 'current' ? `Day ${tripDay(trip)} of ${tripLength(trip)}` : `${daysUntilTrip(trip)} days to go`;
  return <div className="page today-page"><AppHeader /><section className="trip-hero"><p className="eyebrow">{phase === 'current' ? 'You’re here' : 'Next trip'}</p><h2>{trip.name}</h2><div className="trip-hero__meta"><span>{status}</span><span>{formatDateRange(trip.startDate, trip.endDate)}</span></div></section>{phase === 'current' ? <section className="page-section"><div className="section-header"><div><p className="eyebrow">Today</p><h2>{formatDayHeading(todayISO())}</h2></div><Link to={`/trips/${trip.id}/itinerary`}>Full itinerary</Link></div>{itinerary.length ? <div className="itinerary-list">{itinerary.map((item) => <ItineraryCard key={item.id} item={item} />)}</div> : <EmptyState icon={CalendarPlus} title="A clear day." body="Nothing planned yet—leave it open or add a moment." action={<Link className="button button--secondary button--small" to={`/trips/${trip.id}/itinerary`}>Add a plan</Link>} />}</section> : <section className="page-section"><div className="section-header"><h2>Ready when you are</h2></div><div className="prep-grid"><Link className="prep-card card" to={`/trips/${trip.id}/packing`}><ProgressRing value={packing.percent} label="Packing progress" /><span><strong>Packing</strong><small>{packing.total ? `${packing.packed} of ${packing.total} packed` : 'Start your list'}</small></span></Link>{flight && <Link className="prep-card card" to={`/trips/${trip.id}/transport`}><span className="round-icon"><Plane size={20} /></span><span><strong>{flight.flightNumber}</strong><small>{flight.departureAirport} → {flight.arrivalAirport}</small></span></Link>}{stay && <Link className="prep-card card" to={`/trips/${trip.id}/stays`}><span className="round-icon"><Hotel size={20} /></span><span><strong>{stay.propertyName}</strong><small>Check-in {stay.checkInDate}</small></span></Link>}</div></section>}<Link to={`/trips/${trip.id}`} className="button button--secondary"><Route size={18} /> Open trip dashboard</Link><Link to={`/trips/${trip.id}/itinerary`} className="fab" aria-label="Add to itinerary"><Plus size={25} /></Link></div>;
}

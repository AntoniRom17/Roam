import { Plus, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { useTrips } from '../../hooks/useTrips';
import { classifyTrip } from '../../lib/dates';
import { TripCard } from './TripCard';

export function TripsPage() {
  const trips = useTrips();
  const groups = trips ? {
    current: trips.filter((trip) => classifyTrip(trip) === 'current'),
    upcoming: trips.filter((trip) => classifyTrip(trip) === 'upcoming'),
    past: trips.filter((trip) => classifyTrip(trip) === 'past').reverse(),
  } : null;
  return <div className="page"><AppHeader title="Trips" action={<Link to="/trips/new" className="icon-button" aria-label="Create trip"><Plus size={21} /></Link>} />{groups && trips?.length === 0 ? <EmptyState icon={Route} title="Your next trip starts here." body="Add the dates now. Everything else can wait." action={<Link className="button button--primary" to="/trips/new">Create a trip</Link>} /> : groups && (['current', 'upcoming', 'past'] as const).map((key) => groups[key].length ? <section className="page-section" key={key}><div className="section-header"><h2>{key[0]?.toUpperCase()}{key.slice(1)}</h2><span className="tiny">{groups[key].length}</span></div><div className="stack">{groups[key].map((trip) => <TripCard key={trip.id} trip={trip} />)}</div></section> : null)}</div>;
}

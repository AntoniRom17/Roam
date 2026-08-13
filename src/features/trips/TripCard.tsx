import { CalendarDays, ChevronRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { classifyTrip, daysUntilTrip, formatDateRange, tripDay, tripLength } from '../../lib/dates';
import type { Trip } from '../../types/domain';

export function TripCard({ trip }: { trip: Trip }) {
  const phase = classifyTrip(trip);
  const status = phase === 'current' ? `Day ${tripDay(trip)} of ${tripLength(trip)}` : phase === 'upcoming' ? `${daysUntilTrip(trip)} days to go` : `${tripLength(trip)} days`;
  return <Link to={`/trips/${trip.id}`} className="trip-card card"><div className="trip-card__accent" aria-hidden="true"><span>{trip.name.slice(0, 1).toUpperCase()}</span></div><div className="trip-card__body"><div className="card-row"><p className="eyebrow">{status}</p>{trip.favorite && <Heart size={16} fill="currentColor" aria-label="Favorite trip" />}</div><h3>{trip.name}</h3><p><CalendarDays size={14} /> {formatDateRange(trip.startDate, trip.endDate)}</p></div><ChevronRight size={20} className="trip-card__chevron" aria-hidden="true" /></Link>;
}

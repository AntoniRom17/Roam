import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarPlus, Plus } from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { db } from '../../db/database';
import { useTrip } from '../../hooks/useTrips';
import { formatDayHeading, todayISO, tripDates } from '../../lib/dates';
import { itineraryOrder, itineraryRepository } from '../../repositories/itineraryRepository';
import { AddItinerarySheet } from './AddItinerarySheet';
import { ItineraryCard } from './ItineraryCard';

export function ItineraryPage() {
  const { tripId } = useParams(); const trip = useTrip(tripId); const items = useLiveQuery(() => tripId ? db.itineraryItems.where('tripId').equals(tripId).toArray() : [], [tripId]) ?? [];
  const [adding, setAdding] = useState(false); const [selectedDate, setSelectedDate] = useState('');
  const dates = useMemo(() => trip ? tripDates(trip) : [], [trip]);
  const preferredDate = dates.includes(todayISO()) ? todayISO() : dates[0] ?? todayISO();
  if (!trip || !tripId) return trip === undefined ? <div className="page"><AppHeader back /><div className="skeleton-card" /></div> : <Navigate to="/trips" replace />;
  const addForDate = (date = preferredDate) => { setSelectedDate(date); setAdding(true); };
  return <div className="page"><AppHeader title="Itinerary" eyebrow={trip.name} back action={<button className="icon-button" onClick={() => addForDate()} aria-label="Add itinerary item"><Plus size={21} /></button>} />{items.length === 0 ? <EmptyState icon={CalendarPlus} title="Nothing planned yet." body="Add one anchor, or keep the whole day open." action={<button className="button button--primary" onClick={() => addForDate()}>Add a plan</button>} /> : <div className="itinerary-days">{dates.map((date, dayIndex) => { const dayItems = items.filter((item) => item.date === date).sort(itineraryOrder); return <section className="itinerary-day" key={date}><div className="itinerary-day__header"><div><p className="eyebrow">Day {dayIndex + 1}</p><h2>{formatDayHeading(date)}</h2></div><button onClick={() => addForDate(date)} aria-label={`Add plan on ${formatDayHeading(date)}`}><Plus size={18} /></button></div>{dayItems.length ? <div className="itinerary-list">{dayItems.map((item, index) => <ItineraryCard key={item.id} item={item} canMoveUp={index > 0} canMoveDown={index < dayItems.length - 1} onMove={(direction) => void itineraryRepository.move(item.id, direction)} />)}</div> : <button className="empty-day" onClick={() => addForDate(date)}>Open day · Add something</button>}</section>; })}</div>}<button className="fab" onClick={() => addForDate()} aria-label="Quick add"><Plus size={25} /></button><AddItinerarySheet trip={trip} date={selectedDate || preferredDate} open={adding} onClose={() => setAdding(false)} /></div>;
}

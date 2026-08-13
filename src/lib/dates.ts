import {
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isValid,
  parseISO,
  startOfDay,
} from 'date-fns';
import type { ISODate, ISOTime, Trip } from '../types/domain';

export type TripPhase = 'upcoming' | 'current' | 'past';

export function parseLocalDate(value: ISODate): Date {
  return parseISO(`${value}T12:00:00`);
}

export function todayISO(now = new Date()): ISODate {
  return format(now, 'yyyy-MM-dd');
}

export function isISODate(value: string): value is ISODate {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseLocalDate(value));
}

export function classifyTrip(trip: Pick<Trip, 'startDate' | 'endDate'>, now = new Date()): TripPhase {
  const today = startOfDay(now);
  const start = startOfDay(parseLocalDate(trip.startDate));
  const end = startOfDay(parseLocalDate(trip.endDate));
  if (isBefore(today, start)) return 'upcoming';
  if (isAfter(today, end)) return 'past';
  return 'current';
}

export function tripDay(trip: Pick<Trip, 'startDate' | 'endDate'>, now = new Date()): number | null {
  if (classifyTrip(trip, now) !== 'current') return null;
  return differenceInCalendarDays(startOfDay(now), startOfDay(parseLocalDate(trip.startDate))) + 1;
}

export function tripLength(trip: Pick<Trip, 'startDate' | 'endDate'>): number {
  return differenceInCalendarDays(parseLocalDate(trip.endDate), parseLocalDate(trip.startDate)) + 1;
}

export function daysUntilTrip(trip: Pick<Trip, 'startDate'>, now = new Date()): number {
  return Math.max(0, differenceInCalendarDays(parseLocalDate(trip.startDate), startOfDay(now)));
}

export function tripDates(trip: Pick<Trip, 'startDate' | 'endDate'>): ISODate[] {
  return eachDayOfInterval({ start: parseLocalDate(trip.startDate), end: parseLocalDate(trip.endDate) }).map(
    (date) => format(date, 'yyyy-MM-dd'),
  );
}

export function formatDateRange(start: ISODate, end: ISODate): string {
  const startDate = parseLocalDate(start);
  const endDate = parseLocalDate(end);
  if (isSameDay(startDate, endDate)) return format(startDate, 'MMMM d, yyyy');
  if (startDate.getFullYear() !== endDate.getFullYear()) {
    return `${format(startDate, 'MMM d, yyyy')} – ${format(endDate, 'MMM d, yyyy')}`;
  }
  if (startDate.getMonth() !== endDate.getMonth()) {
    return `${format(startDate, 'MMM d')} – ${format(endDate, 'MMM d, yyyy')}`;
  }
  return `${format(startDate, 'MMMM d')}–${format(endDate, 'd, yyyy')}`;
}

export function formatDayHeading(date: ISODate): string {
  return format(parseLocalDate(date), 'EEEE, MMMM d');
}

export function formatTime(value: ISOTime | undefined, hourCycle: 'h12' | 'h23' | undefined = undefined): string {
  if (!value) return 'Anytime';
  const [hours = '0', minutes = '0'] = value.split(':');
  const date = new Date(2000, 0, 1, Number(hours), Number(minutes));
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', hourCycle }).format(date);
}

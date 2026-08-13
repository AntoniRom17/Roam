import { CalendarDays, Luggage, MapPin, MoreHorizontal, Route } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const items = [
  { to: '/today', label: 'Today', icon: CalendarDays },
  { to: '/trips', label: 'Trips', icon: Route },
  { to: '/places', label: 'Places', icon: MapPin },
  { to: '/packing', label: 'Packing', icon: Luggage },
  { to: '/more', label: 'More', icon: MoreHorizontal },
];

export function BottomNav() {
  return <nav className="bottom-nav" aria-label="Primary"><div className="bottom-nav__inner">{items.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}><Icon size={21} strokeWidth={2} aria-hidden="true" /><span>{label}</span></NavLink>)}</div></nav>;
}

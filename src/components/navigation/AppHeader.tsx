import { ChevronLeft, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function AppHeader({ title = 'Roam', eyebrow, back, action }: { title?: string; eyebrow?: string; back?: boolean; action?: React.ReactNode }) {
  const navigate = useNavigate();
  return <header className="app-header">
    <div className="app-header__lead">{back && <button className="icon-button icon-button--plain app-header__back" onClick={() => void navigate(-1)} aria-label="Go back"><ChevronLeft size={25} /></button>}<div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1></div></div>
    <div className="app-header__actions">{action}<Link to="/search" className="icon-button" aria-label="Search Roam"><Search size={20} /></Link></div>
  </header>;
}

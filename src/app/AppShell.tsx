import { Outlet, useLocation } from 'react-router-dom';
import { BottomNav } from '../components/navigation/BottomNav';

export function AppShell() {
  const location = useLocation();
  const hideNav = location.pathname === '/onboarding';
  return <div className={`app-shell ${hideNav ? 'app-shell--focus' : ''}`}><a href="#main-content" className="skip-link">Skip to content</a><main id="main-content" className="app-main" tabIndex={-1}><Outlet /></main>{!hideNav && <BottomNav />}</div>;
}

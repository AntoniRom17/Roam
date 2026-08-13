import { Archive, ChevronRight, Database, Download, HardDrive, Info, Moon, PlaneTakeoff, ShieldCheck, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { usePreferences } from '../../app/AppProviders';
import type { ThemePreference } from '../../types/domain';

const rows = [
  { to: '/backup', icon: Download, label: 'Data & Backup', detail: 'Export or restore Roam' },
  { to: '/storage', icon: HardDrive, label: 'Storage', detail: 'Files and browser space' },
  { to: '/install', icon: Smartphone, label: 'Install Roam', detail: 'Add to your iPhone Home Screen' },
  { to: '/privacy', icon: ShieldCheck, label: 'Privacy', detail: 'How local data works' },
  { to: '/about', icon: Info, label: 'About', detail: 'Roam 1.0.0' },
];

export function MorePage() {
  const { preferences, updatePreferences } = usePreferences();
  return <div className="page"><AppHeader title="More" /><section className="page-section"><div className="section-header"><h2>Appearance</h2></div><div className="settings-card card"><div className="settings-row"><span className="round-icon"><Moon size={19} /></span><div><strong>Theme</strong><small>Choose how Roam looks</small></div><select value={preferences.theme} onChange={(event) => updatePreferences({ theme: event.target.value as ThemePreference })} aria-label="Theme"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div></div></section><section className="page-section"><div className="section-header"><h2>Travel</h2></div><div className="settings-card card"><div className="settings-row"><span className="round-icon"><PlaneTakeoff size={19} /></span><div><strong>Time display</strong><small>Use your preferred clock</small></div><select value={preferences.timeFormat} onChange={(event) => updatePreferences({ timeFormat: event.target.value as typeof preferences.timeFormat })} aria-label="Time display"><option value="system">System</option><option value="12-hour">12 hour</option><option value="24-hour">24 hour</option></select></div><div className="settings-row"><span className="round-icon"><Archive size={19} /></span><div><strong>Week starts</strong><small>For itinerary calendars</small></div><select value={preferences.weekStart} onChange={(event) => updatePreferences({ weekStart: event.target.value as typeof preferences.weekStart })} aria-label="Week starts"><option value="monday">Monday</option><option value="sunday">Sunday</option></select></div></div></section><section className="page-section"><div className="section-header"><h2>App & data</h2></div><div className="settings-card card">{rows.map(({ to, icon: Icon, label, detail }) => <Link to={to} className="settings-row" key={to}><span className="round-icon"><Icon size={19} /></span><div><strong>{label}</strong><small>{detail}</small></div><ChevronRight size={18} /></Link>)}</div></section><div className="local-badge"><Database size={15} /><span>No account · Your travel data stays local</span></div></div>;
}

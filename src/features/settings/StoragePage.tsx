import { useEffect, useState } from 'react';
import { Database, FileText, HardDrive, Image, MapPinned, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { ConfirmSheet } from '../../components/common/ConfirmSheet';
import { Button } from '../../components/common/Button';
import { clearPreferences } from '../../services/preferences';
import { formatBytes } from '../../services/files';
import { clearRoamData, getStorageSnapshot, type StorageSnapshot } from '../../services/storage';

export function StoragePage() {
  const [snapshot, setSnapshot] = useState<StorageSnapshot>(); const [confirming, setConfirming] = useState(false); const navigate = useNavigate();
  useEffect(() => { void getStorageSnapshot().then(setSnapshot); }, []);
  const clear = async () => { await clearRoamData(); clearPreferences(); setConfirming(false); void navigate('/onboarding', { replace: true }); };
  const percent = snapshot?.usage && snapshot.quota ? Math.min(100, Math.round(snapshot.usage / snapshot.quota * 100)) : 0;
  return <div className="page"><AppHeader title="Storage" back /><section className="storage-gauge card card--pad"><div className="storage-gauge__track"><span style={{ width: `${percent}%` }} /></div><div className="card-row"><strong>{snapshot?.usage ? formatBytes(snapshot.usage) : 'Calculating…'} used by this browser</strong>{snapshot?.quota && <span className="tiny">of {formatBytes(snapshot.quota)}</span>}</div></section><div className="storage-grid"><div className="storage-stat card"><MapPinned size={19} /><strong>{snapshot?.tripCount ?? '—'}</strong><span>Trips</span></div><div className="storage-stat card"><Database size={19} /><strong>{snapshot?.recordCount ?? '—'}</strong><span>Records</span></div><div className="storage-stat card"><Image size={19} /><strong>{formatBytes(snapshot?.photoBytes ?? 0)}</strong><span>Photos</span></div><div className="storage-stat card"><FileText size={19} /><strong>{formatBytes(snapshot?.documentBytes ?? 0)}</strong><span>Documents</span></div></div><section className="danger-zone card card--pad"><HardDrive size={21} /><div><h2>Clear Roam data</h2><p>This permanently removes every trip, file, note, and preference stored by Roam in this browser.</p></div><Button variant="danger" onClick={() => setConfirming(true)}><Trash2 size={17} /> Clear all data</Button></section><ConfirmSheet open={confirming} title="Clear every Roam trip?" body="This cannot be undone. Export a backup first if you want to keep anything." confirmLabel="Clear all Roam data" danger onConfirm={() => void clear()} onClose={() => setConfirming(false)} /></div>;
}

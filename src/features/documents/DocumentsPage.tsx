import { useRef, useState, type ChangeEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, FileText, Plus, Trash2 } from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { db } from '../../db/database';
import { useTrip } from '../../hooks/useTrips';
import { contentRepository } from '../../repositories/contentRepository';
import { downloadBlob, formatBytes, prepareDocument } from '../../services/files';
import { useToast } from '../../components/common/ToastProvider';

export function DocumentsPage() {
  const { tripId } = useParams(); const trip = useTrip(tripId); const input = useRef<HTMLInputElement>(null); const [error, setError] = useState(''); const { announce } = useToast();
  const documents = useLiveQuery(() => tripId ? db.documents.where('tripId').equals(tripId).toArray() : [], [tripId]) ?? [];
  if (!trip || !tripId) return trip === undefined ? <div className="page"><AppHeader back /><div className="skeleton-card" /></div> : <Navigate to="/trips" replace />;
  const upload = async (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; setError(''); try { const prepared = prepareDocument(file); await contentRepository.addDocument({ tripId: trip.id, name: file.name.replace(/\.[^.]+$/, ''), category: file.type === 'application/pdf' ? 'PDF' : 'Image', ...prepared }); announce('Document saved offline.'); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Roam could not save this document.'); } };
  return <div className="page"><AppHeader title="Documents" eyebrow={trip.name} back action={<button className="icon-button" onClick={() => input.current?.click()} aria-label="Add document"><Plus size={21} /></button>} /><input ref={input} className="sr-only" type="file" accept="application/pdf,image/jpeg,image/png,image/webp,text/plain" onChange={(event) => void upload(event)} />{error && <p className="form-error" role="alert">{error}</p>}{documents.length === 0 ? <EmptyState icon={FileText} title="Keep documents close." body="Store tickets, PDFs, and screenshots locally for offline access." action={<button className="button button--primary" onClick={() => input.current?.click()}>Add a document</button>} /> : <div className="stack">{documents.map((document) => <article className="document-card card" key={document.id}><span className="round-icon"><FileText size={20} /></span><div><strong>{document.name}</strong><small>{document.category} · {formatBytes(document.size)}</small></div><button onClick={() => downloadBlob(document.blob, document.filename)} aria-label={`Download ${document.name}`}><Download size={18} /></button><button onClick={() => void contentRepository.removeDocument(document.id)} aria-label={`Delete ${document.name}`}><Trash2 size={17} /></button></article>)}</div>}<button className="fab" onClick={() => input.current?.click()} aria-label="Add document"><Plus size={25} /></button></div>;
}

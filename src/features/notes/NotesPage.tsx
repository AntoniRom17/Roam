import { useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpenText, Heart, Pin, Plus, Trash2 } from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { BottomSheet } from '../../components/common/BottomSheet';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { TextAreaField, TextField } from '../../components/common/Field';
import { db } from '../../db/database';
import { useTrip } from '../../hooks/useTrips';
import { contentRepository } from '../../repositories/contentRepository';
import { formValue } from '../../lib/records';

export function NotesPage() {
  const { tripId } = useParams(); const trip = useTrip(tripId); const [adding, setAdding] = useState(false);
  const notes = useLiveQuery(() => tripId ? db.notes.where('tripId').equals(tripId).toArray() : [], [tripId]) ?? [];
  if (!trip || !tripId) return trip === undefined ? <div className="page"><AppHeader back /><div className="skeleton-card" /></div> : <Navigate to="/trips" replace />;
  const ordered = [...notes].sort((a,b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); await contentRepository.addNote(trip.id, formValue(data, 'title'), formValue(data, 'body')); form.reset(); setAdding(false); };
  return <div className="page"><AppHeader title="Notes" eyebrow={trip.name} back action={<button className="icon-button" onClick={() => setAdding(true)} aria-label="Add note"><Plus size={21} /></button>} />{ordered.length === 0 ? <EmptyState icon={BookOpenText} title="A place for the details." body="Save phrases, reminders, addresses, and anything you’ll want offline." action={<button className="button button--primary" onClick={() => setAdding(true)}>Write a note</button>} /> : <div className="notes-grid">{ordered.map((note) => <article className="note-card card" key={note.id}><div className="card-row"><h2>{note.title}</h2><div className="cluster"><button className={`state-button ${note.pinned ? 'is-active' : ''}`} onClick={() => void contentRepository.updateNote(note.id, { pinned: !note.pinned })} aria-label={note.pinned ? 'Unpin note' : 'Pin note'}><Pin size={15} fill={note.pinned ? 'currentColor' : 'none'} /></button><button className={`state-button ${note.favorite ? 'is-active' : ''}`} onClick={() => void contentRepository.updateNote(note.id, { favorite: !note.favorite })} aria-label={note.favorite ? 'Remove favorite' : 'Favorite note'}><Heart size={15} fill={note.favorite ? 'currentColor' : 'none'} /></button></div></div><p>{note.body}</p><button className="note-card__delete" onClick={() => void contentRepository.removeNote(note.id)} aria-label={`Delete ${note.title}`}><Trash2 size={15} /> Delete</button></article>)}</div>}<button className="fab" onClick={() => setAdding(true)} aria-label="Add note"><Plus size={25} /></button><BottomSheet open={adding} title="New note" onClose={() => setAdding(false)}><form className="form-grid" onSubmit={(event) => void submit(event)}><TextField name="title" label="Title" placeholder="Useful phrases" /><TextAreaField name="body" label="Note" placeholder="Anything worth keeping close" rows={8} autoFocus /><Button type="submit">Save note</Button></form></BottomSheet></div>;
}

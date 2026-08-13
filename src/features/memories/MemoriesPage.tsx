import { useRef, useState, type ChangeEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Heart, Image, Plus, Trash2 } from 'lucide-react';
import { Navigate, useParams } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { db } from '../../db/database';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import { useTrip } from '../../hooks/useTrips';
import { contentRepository } from '../../repositories/contentRepository';
import { preparePhoto } from '../../services/files';
import type { TripPhoto } from '../../types/domain';
import { useToast } from '../../components/common/ToastProvider';

function PhotoCard({ photo }: { photo: TripPhoto }) {
  const src = useObjectUrl(photo.thumbnail);
  return <article className="photo-card">{src && <img src={src} alt={photo.caption || photo.name} loading="lazy" decoding="async" />}<div className="photo-card__actions"><button className={photo.favorite ? 'is-active' : ''} onClick={() => void contentRepository.updatePhoto(photo.id, { favorite: !photo.favorite })} aria-label={photo.favorite ? 'Remove favorite' : 'Favorite memory'}><Heart size={17} fill={photo.favorite ? 'currentColor' : 'none'} /></button><button onClick={() => void contentRepository.removePhoto(photo.id)} aria-label="Delete photo"><Trash2 size={16} /></button></div></article>;
}

export function MemoriesPage() {
  const { tripId } = useParams(); const trip = useTrip(tripId); const input = useRef<HTMLInputElement>(null); const [error, setError] = useState(''); const { announce } = useToast();
  const photos = useLiveQuery(() => tripId ? db.photos.where('tripId').equals(tripId).reverse().sortBy('createdAt') : [], [tripId]) ?? [];
  if (!trip || !tripId) return trip === undefined ? <div className="page"><AppHeader back /><div className="skeleton-card" /></div> : <Navigate to="/trips" replace />;
  const upload = async (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; setError(''); try { const prepared = await preparePhoto(file); await contentRepository.addPhoto({ tripId: trip.id, name: file.name, favorite: false, ...prepared }); announce('Memory saved on this device.'); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Roam could not save this photo.'); } };
  return <div className="page"><AppHeader title="Memories" eyebrow={trip.name} back action={<button className="icon-button" onClick={() => input.current?.click()} aria-label="Add photo"><Plus size={21} /></button>} /><input ref={input} className="sr-only" type="file" accept="image/*" onChange={(event) => void upload(event)} />{error && <p className="form-error" role="alert">{error}</p>}{photos.length === 0 ? <EmptyState icon={Image} title="The moments live here." body="Add a favorite photo. Roam stores a compressed copy on this device." action={<button className="button button--primary" onClick={() => input.current?.click()}>Add a memory</button>} /> : <div className="photo-grid">{photos.map((photo) => <PhotoCard key={photo.id} photo={photo} />)}</div>}<button className="fab" onClick={() => input.current?.click()} aria-label="Add memory"><Plus size={25} /></button></div>;
}

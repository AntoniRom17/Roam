import { useEffect, useState, type FormEvent } from 'react';
import { BottomSheet } from '../../components/common/BottomSheet';
import { Button } from '../../components/common/Button';
import { SelectField, TextAreaField, TextField } from '../../components/common/Field';
import { tripRepository } from '../../repositories/tripRepository';
import type { Trip } from '../../types/domain';

export function EditTripSheet({ trip, open, onClose }: { trip: Trip; open: boolean; onClose: () => void }) {
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setError(''); setBusy(false); } }, [open]);
  const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setBusy(true); const data = new FormData(event.currentTarget); try { await tripRepository.update(trip.id, { name: String(data.get('name')), startDate: String(data.get('startDate')), endDate: String(data.get('endDate')), kind: String(data.get('kind')), timezone: String(data.get('timezone')), notes: String(data.get('notes')) }); onClose(); } catch (reason) { setError(reason instanceof Error ? reason.message : 'Roam could not save this trip.'); setBusy(false); } };
  return <BottomSheet open={open} title="Edit trip" onClose={onClose}><form className="form-grid" onSubmit={(event) => void submit(event)}><TextField name="name" label="Trip name" defaultValue={trip.name} required /><div className="form-row"><TextField name="startDate" label="Starts" type="date" defaultValue={trip.startDate} required /><TextField name="endDate" label="Ends" type="date" defaultValue={trip.endDate} required /></div><SelectField name="kind" label="Trip type" defaultValue={trip.kind}>{['Solo','Couple','Friends','Family','Business','Weekend','Road Trip'].map((value) => <option key={value}>{value}</option>)}</SelectField><TextField name="timezone" label="Timezone" defaultValue={trip.timezone} /><TextAreaField name="notes" label="Trip note" defaultValue={trip.notes} />{error && <p className="form-error" role="alert">{error}</p>}<Button type="submit" busy={busy}>Save changes</Button></form></BottomSheet>;
}

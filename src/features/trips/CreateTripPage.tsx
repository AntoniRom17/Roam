import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { Button } from '../../components/common/Button';
import { SelectField, TextAreaField, TextField } from '../../components/common/Field';
import { tripRepository } from '../../repositories/tripRepository';
import { usePreferences } from '../../app/AppProviders';
import { formValue } from '../../lib/records';

export function CreateTripPage() {
  const navigate = useNavigate();
  const { updatePreferences } = usePreferences();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [kind, setKind] = useState('Solo');
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    try {
      const trip = await tripRepository.create({ name: formValue(data, 'name'), startDate: formValue(data, 'startDate'), endDate: formValue(data, 'endDate'), kind, timezone: formValue(data, 'timezone'), notes: formValue(data, 'notes') });
      updatePreferences({ activeTripId: trip.id, onboardingComplete: true });
      void navigate(`/trips/${trip.id}`, { replace: true });
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Roam could not create this trip.'); setBusy(false); }
  };
  return <div className="page"><AppHeader title="New trip" eyebrow="Start with the essentials" back /><form className="form-grid create-trip" onSubmit={(event) => void submit(event)}><TextField name="name" label="Where are you going?" placeholder="Tokyo" autoComplete="off" required autoFocus /><div className="form-row"><TextField name="startDate" label="Starts" type="date" required /><TextField name="endDate" label="Ends" type="date" required /></div><SelectField label="Trip type" value={kind} onChange={(event) => setKind(event.target.value)}>{['Solo','Couple','Friends','Family','Business','Weekend','Road Trip'].map((value) => <option key={value}>{value}</option>)}</SelectField><TextField name="timezone" label="Timezone" defaultValue={Intl.DateTimeFormat().resolvedOptions().timeZone} hint="Used to keep travel dates and times predictable." /><TextAreaField name="notes" label="A note for this trip" placeholder="Optional" />{error && <p className="form-error" role="alert">{error}</p>}<Button busy={busy} type="submit">Create trip</Button></form></div>;
}

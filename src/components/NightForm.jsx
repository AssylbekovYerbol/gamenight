import { useState } from 'react';
import FormField from './FormField';
import { validateNight } from '../utils/validators';

const EMPTY = { title: '', date: '', location: '', players: 4, notes: '' };

export default function NightForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const bind = (key) => ({
    value: values[key],
    onChange: (e) => setValues((v) => ({ ...v, [key]: e.target.value })),
    error: errors[key],
  });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateNight(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setFormError('');
    try {
      await onSubmit(values);
    } catch {
      setFormError('Could not save the game night. Check your connection and try again.');
      setSaving(false);
    }
  }

  return (
    <form className="panel form" onSubmit={handleSubmit} noValidate>
      <FormField label="Title" {...bind('title')} placeholder="Friday at Alex's" />
      <FormField label="Date and time" type="datetime-local" {...bind('date')} />
      <FormField label="Location" {...bind('location')} placeholder="Alex's flat" />
      <FormField label="Players coming" type="number" min="1" max="12" {...bind('players')} />
      <FormField as="textarea" rows="3" label="Notes" hint="Snacks, house rules, who brings what (max 200 characters)." {...bind('notes')} />
      {formError && <p className="field-error" role="alert">{formError}</p>}
      <div className="row">
        <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

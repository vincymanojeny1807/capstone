import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { medApi } from '../api/api.js';
import { useToast } from '../context/ToastContext.jsx';
import MedicineCard from '../components/MedicineCard.jsx';
import { getReminderStatus, todayStr, dayOf } from '../utils/time.js';

const DOSE_CHIPS = ['1 tablet', '2 tablets', '1 capsule', '5 ml', '10 ml'];
const NOTE_CHIPS = ['after food', 'before food', 'with water', 'at bedtime'];

export default function MedicineFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const prefill = location.state?.prefill || {};

  const [form, setForm] = useState({
    medicineName: prefill.medicineName || '',
    dosage: prefill.dosage || '',
    date: prefill.date || todayStr(),
    time: prefill.time || '08:00',
    notes: prefill.notes || '',
    status: 'Pending',
    repeatDays: 1,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  // Load the medicine when editing
  useEffect(() => {
    if (!editing) return;
    medApi
      .get(id)
      .then((m) => setForm({ medicineName: m.medicineName, dosage: m.dosage, date: dayOf(m), time: m.time, notes: m.notes || '', status: m.status, repeatDays: 1 }))
      .catch((e) => setServerError(e.message))
      .finally(() => setLoading(false));
  }, [editing, id]);

  const validate = (f) => {
    const e = {};
    if (f.medicineName.trim().length < 2) e.medicineName = 'Enter the medicine name (at least 2 characters)';
    else if (f.medicineName.length > 60) e.medicineName = 'Keep the name under 60 characters';
    if (!f.dosage.trim()) e.dosage = 'Enter a dosage, for example "1 tablet" or "5 ml"';
    else if (f.dosage.length > 40) e.dosage = 'Keep the dosage under 40 characters';
    if (!f.date) e.date = 'Pick a date';
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(f.time)) e.time = 'Pick a time';
    if (f.notes.length > 200) e.notes = 'Keep notes under 200 characters';
    const r = Number(f.repeatDays);
    if (!editing && (!Number.isInteger(r) || r < 1 || r > 30)) e.repeatDays = 'Enter a number from 1 to 30';
    return e;
  };

  // Re-validate as the person types, but only show errors for fields they have touched
  useEffect(() => {
    setErrors(validate(form));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setValue = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const err = (k) => (touched[k] || touched.all) && errors[k];

  const submit = async (ev) => {
    ev.preventDefault();
    setTouched({ all: true });
    setServerError('');
    if (Object.keys(errors).length) return;
    setSaving(true);
    try {
      const payload = {
        medicineName: form.medicineName.trim(),
        dosage: form.dosage.trim(),
        date: form.date,
        time: form.time,
        notes: form.notes.trim(),
      };
      if (editing) {
        await medApi.update(id, { ...payload, status: form.status });
        toast.success('Changes saved');
      } else {
        const res = await medApi.create({ ...payload, repeatDays: Number(form.repeatDays) });
        toast.success(res.count > 1 ? `${res.count} daily reminders added` : 'Medicine added');
      }
      navigate('/dashboard', { state: { date: form.date } });
    } catch (e) {
      setServerError(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="splash inline"><div className="spinner" aria-label="Loading" /></div>;

  const previewMed = { ...form, takenAt: null };
  const previewStatus = form.date && /^\d{2}:\d{2}$/.test(form.time) ? getReminderStatus(previewMed) : 'upcoming';

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{editing ? 'Edit medicine' : 'Add a medicine'}</h1>
          <p className="muted">{editing ? 'Update the details and save.' : 'Set the dose and time. It will appear on your dashboard on that day.'}</p>
        </div>
      </div>

      <div className="form-grid">
        <form className="form-card" onSubmit={submit} noValidate>
          {serverError && <div className="alert" role="alert">{serverError}</div>}

          <div className={`field ${err('medicineName') ? 'has-error' : ''}`}>
            <label htmlFor="medicineName">Medicine name</label>
            <input id="medicineName" className="input" placeholder="For example, Vitamin C" value={form.medicineName} onChange={set('medicineName')} onBlur={blur('medicineName')} maxLength={80} autoFocus={!editing} />
            {err('medicineName') && <span className="field-error">{errors.medicineName}</span>}
          </div>

          <div className={`field ${err('dosage') ? 'has-error' : ''}`}>
            <label htmlFor="dosage">Dosage</label>
            <input id="dosage" className="input" placeholder='For example, "1 tablet" or "5 ml"' value={form.dosage} onChange={set('dosage')} onBlur={blur('dosage')} maxLength={60} />
            <div className="chip-row">
              {DOSE_CHIPS.map((c) => (
                <button type="button" key={c} className={`chip ${form.dosage === c ? 'active' : ''}`} onClick={() => { setValue('dosage', c); setTouched((t) => ({ ...t, dosage: true })); }}>{c}</button>
              ))}
            </div>
            {err('dosage') && <span className="field-error">{errors.dosage}</span>}
          </div>

          <div className="field-row">
            <div className={`field ${err('date') ? 'has-error' : ''}`}>
              <label htmlFor="date">Date</label>
              <input id="date" className="input" type="date" value={form.date} onChange={set('date')} onBlur={blur('date')} />
              {err('date') && <span className="field-error">{errors.date}</span>}
            </div>
            <div className={`field ${err('time') ? 'has-error' : ''}`}>
              <label htmlFor="time">Time</label>
              <input id="time" className="input" type="time" value={form.time} onChange={set('time')} onBlur={blur('time')} />
              {err('time') && <span className="field-error">{errors.time}</span>}
            </div>
          </div>

          <div className={`field ${err('notes') ? 'has-error' : ''}`}>
            <label htmlFor="notes">Notes <span className="optional">optional</span></label>
            <textarea id="notes" className="input" rows={2} placeholder='For example, "after food"' value={form.notes} onChange={set('notes')} onBlur={blur('notes')} />
            <div className="chip-row">
              {NOTE_CHIPS.map((c) => (
                <button type="button" key={c} className={`chip ${form.notes === c ? 'active' : ''}`} onClick={() => setValue('notes', c)}>{c}</button>
              ))}
            </div>
            <span className="hint">{form.notes.length}/200</span>
            {err('notes') && <span className="field-error">{errors.notes}</span>}
          </div>

          {editing ? (
            <div className="field">
              <label>Status</label>
              <div className="segmented" role="radiogroup" aria-label="Status">
                {['Pending', 'Taken'].map((s) => (
                  <button type="button" key={s} role="radio" aria-checked={form.status === s} className={form.status === s ? 'active' : ''} onClick={() => setValue('status', s)}>{s}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className={`field ${err('repeatDays') ? 'has-error' : ''}`}>
              <label htmlFor="repeatDays">Repeat daily for</label>
              <div className="repeat">
                <input id="repeatDays" className="input" type="number" min="1" max="30" value={form.repeatDays} onChange={set('repeatDays')} onBlur={blur('repeatDays')} />
                <span>{Number(form.repeatDays) === 1 ? 'day (just once)' : 'days'}</span>
              </div>
              <span className="hint">Creates one reminder for each day, up to 30.</span>
              {err('repeatDays') && <span className="field-error">{errors.repeatDays}</span>}
            </div>
          )}

          <div className="form-actions">
            <Link to="/dashboard" className="btn btn-ghost">Cancel</Link>
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Add medicine'}</button>
          </div>
        </form>

        <aside className="preview">
          <h2>Preview</h2>
          <MedicineCard med={previewMed} status={form.status === 'Taken' ? 'taken' : previewStatus} preview />
          <p className="muted small">This is how the reminder will look on your dashboard.</p>
        </aside>
      </div>
    </>
  );
}

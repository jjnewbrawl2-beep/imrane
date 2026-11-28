import { useState } from 'react';
import { api } from '../lib/api.js';

const today = new Date().toISOString().slice(0, 10);

export default function ReservationForm() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    date: today,
    time: '20:00',
    guests: '2',
    notes: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reservation, setReservation] = useState(null);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api('/api/reservations', {
        method: 'POST',
        body: JSON.stringify({ ...form, guests: Number(form.guests) }),
      });
      setReservation(data.reservation);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (reservation) {
    return (
      <div className="reservation-card reservation-confirmed">
        <p className="eyebrow">Table booked</p>
        <h3>
          See you on {reservation.date} at {reservation.time}
        </h3>
        <p>
          {reservation.guests} guest{reservation.guests === 1 ? '' : 's'} under the name{' '}
          <strong>{reservation.name}</strong>. Your confirmation code is{' '}
          <strong>{reservation.code}</strong>.
        </p>
        <p className="muted">We hold tables for 15 minutes. Call +39 0831 555 010 to change anything.</p>
        <button type="button" className="btn btn-ghost" onClick={() => setReservation(null)}>
          Book another table
        </button>
      </div>
    );
  }

  return (
    <form className="reservation-card" onSubmit={submit}>
      <div className="reserve-fields">
        <label className="field">
          <span>Name</span>
          <input type="text" value={form.name} onChange={update('name')} placeholder="Marco Bianchi" required />
        </label>
        <label className="field">
          <span>Phone</span>
          <input type="tel" value={form.phone} onChange={update('phone')} placeholder="+39 333 123 4567" required />
        </label>
        <label className="field">
          <span>Date</span>
          <input type="date" value={form.date} min={today} onChange={update('date')} required />
        </label>
        <label className="field">
          <span>Time</span>
          <input type="time" value={form.time} min="12:00" max="22:30" onChange={update('time')} required />
        </label>
        <label className="field">
          <span>Guests</span>
          <select value={form.guests} onChange={update('guests')}>
            {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? 'guest' : 'guests'}
              </option>
            ))}
          </select>
        </label>
        <label className="field field-wide">
          <span>Anything we should know? (optional)</span>
          <input
            type="text"
            value={form.notes}
            onChange={update('notes')}
            placeholder="Birthday, high chair, allergies…"
          />
        </label>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? 'Checking the diary…' : 'Request table'}
      </button>
    </form>
  );
}

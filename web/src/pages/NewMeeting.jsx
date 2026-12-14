import { useEffect, useState } from 'react';
import { api } from '../api.js';
import GuestPicker from '../components/GuestPicker.jsx';

// création d'une réunion par l'admin (F6)
export default function NewMeeting({ onCreated }) {
  const [people, setPeople] = useState([]);
  const [form, setForm] = useState({ organizerId: '', title: '', startsAt: '', endsAt: '', guestIds: [] });
  const [error, setError] = useState('');

  useEffect(() => {
    api('GET', '/api/users/choices').then(setPeople).catch((err) => setError(err.message));
  }, []);

  function change(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function submit(event) {
    event.preventDefault();
    try {
      // heure locale convertie en date complète
      const meeting = await api('POST', '/api/meetings', {
        ...form,
        organizerId: Number(form.organizerId),
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
      });
      onCreated(meeting);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <label>
        Organisateur
        <select value={form.organizerId} onChange={(e) => change('organizerId', e.target.value)} required>
          <option value="">Choisir</option>
          {people.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}
        </select>
      </label>
      <label>
        Titre
        <input value={form.title} onChange={(e) => change('title', e.target.value)} required maxLength={200} />
      </label>
      <label>
        Début
        <input type="datetime-local" value={form.startsAt} onChange={(e) => change('startsAt', e.target.value)} required />
      </label>
      <label>
        Fin
        <input type="datetime-local" value={form.endsAt} onChange={(e) => change('endsAt', e.target.value)} required />
      </label>
      <GuestPicker
        people={people.filter((p) => String(p.id) !== form.organizerId)}
        chosen={form.guestIds}
        onChange={(ids) => change('guestIds', ids)}
      />
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" className="primary">Créer la réunion</button>
    </form>
  );
}

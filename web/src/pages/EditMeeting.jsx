import { useEffect, useState } from 'react';
import { api } from '../api.js';
import GuestPicker from '../components/GuestPicker.jsx';

// format datetime-local
function toInputValue(value) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

// modif d'une réunion (F6)
export default function EditMeeting({ meeting, onSaved }) {
  const [title, setTitle] = useState(meeting.title);
  const [startsAt, setStartsAt] = useState(toInputValue(meeting.starts_at));
  const [endsAt, setEndsAt] = useState(toInputValue(meeting.ends_at));
  const [guestIds, setGuestIds] = useState(meeting.guests.map((g) => g.id));
  const [people, setPeople] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api('GET', '/api/users/choices').then(setPeople).catch((err) => setMessage(err.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    try {
      await api('PUT', `/api/meetings/${meeting.id}`, {
        title,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        guestIds,
      });
      setMessage('Réunion modifiée.');
      onSaved();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <label>
        Titre
        <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} />
      </label>
      <label>
        Début
        <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
      </label>
      <label>
        Fin
        <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} required />
      </label>
      <GuestPicker people={people.filter((p) => p.id !== meeting.organizer_id)} chosen={guestIds} onChange={setGuestIds} />
      {message && <p role="status">{message}</p>}
      <button type="submit" className="primary">Enregistrer</button>
    </form>
  );
}

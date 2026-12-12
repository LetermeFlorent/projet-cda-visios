import { useEffect, useState } from 'react';
import { api, formatDate } from '../api.js';

// Détail d'une réunion : infos, envoi du bot (F7), suivi (F8), texte et résumé (F9),
// modification et suppression (F6) pour son créateur ou un admin.
export default function MeetingDetail({ id, user, onDeleted }) {
  const [meeting, setMeeting] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [transcript, setTranscript] = useState(null);
  const [message, setMessage] = useState('');

  // Charge tout ce qui concerne la réunion. Le texte peut ne pas exister encore.
  async function load() {
    try {
      setMeeting(await api('GET', `/api/meetings/${id}`));
      setSessions(await api('GET', `/api/meetings/${id}/bot-sessions`));
      setTranscript(await api('GET', `/api/meetings/${id}/transcript`).catch(() => null));
    } catch (err) {
      setMessage(err.message);
    }
  }
  useEffect(() => { load(); }, [id]);

  async function sendBot() {
    try {
      await api('POST', `/api/meetings/${id}/bot-sessions`);
      setMessage('Bot envoyé.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function remove() {
    if (!window.confirm('Supprimer cette réunion ?')) return;
    try {
      await api('DELETE', `/api/meetings/${id}`);
      onDeleted();
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (!meeting) return <p role="alert">{message || 'Chargement...'}</p>;

  const canEdit = user.role === 'admin' || meeting.created_by === user.id;

  return (
    <section>
      <h1>{meeting.title}</h1>
      <p>
        {meeting.team_name}, canal {meeting.channel_name}<br />
        Du {formatDate(meeting.starts_at)} au {formatDate(meeting.ends_at)}
      </p>
      {message && <p role="status">{message}</p>}
      <button onClick={sendBot}>Envoyer le bot</button>
      {canEdit && <button onClick={remove}>Supprimer la réunion</button>}

      <h2>Passages du bot</h2>
      {sessions.length === 0 && <p>Aucun.</p>}
      <ul>
        {sessions.map((s) => (
          <li key={s.id}>
            {formatDate(s.requested_at)} : {s.status}
            {s.failure_reason && ` (${s.failure_reason})`}
          </li>
        ))}
      </ul>

      <h2>Texte de la réunion</h2>
      {transcript ? (
        <>
          {transcript.summary && <p><strong>Résumé :</strong> {transcript.summary}</p>}
          <p className="transcript">{transcript.content}</p>
        </>
      ) : (
        <p>Pas encore de texte.</p>
      )}

      {canEdit && <EditMeeting meeting={meeting} onSaved={load} />}
    </section>
  );
}

// Convertit une date de la base au format attendu par un champ datetime-local.
function toInputValue(value) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function EditMeeting({ meeting, onSaved }) {
  const [title, setTitle] = useState(meeting.title);
  const [startsAt, setStartsAt] = useState(toInputValue(meeting.starts_at));
  const [endsAt, setEndsAt] = useState(toInputValue(meeting.ends_at));
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    try {
      await api('PUT', `/api/meetings/${meeting.id}`, {
        title,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
      });
      setMessage('Réunion modifiée.');
      onSaved();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Modifier</h2>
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
      {message && <p role="status">{message}</p>}
      <button type="submit">Enregistrer</button>
    </form>
  );
}

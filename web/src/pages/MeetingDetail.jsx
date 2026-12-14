import { useEffect, useState } from 'react';
import { api, formatDate, STATUS_LABELS, wantedLabel } from '../api.js';
import Tabs from '../components/Tabs.jsx';
import Confirm from '../components/Confirm.jsx';
import RecordChoice from '../components/RecordChoice.jsx';
import EditMeeting from './EditMeeting.jsx';

// détail d'une réunion pour l'admin
export default function MeetingDetail({ id, onTitle, onDeleted }) {
  const [tab, setTab] = useState('info');
  const [meeting, setMeeting] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [transcript, setTranscript] = useState(null);
  const [message, setMessage] = useState('');
  const [asking, setAsking] = useState(false);

  // le fichier peut manquer
  async function load() {
    try {
      const found = await api('GET', `/api/meetings/${id}`);
      setMeeting(found);
      onTitle(found.title);
      setSessions(await api('GET', `/api/meetings/${id}/bot-sessions`));
      setTranscript(await api('GET', `/api/meetings/${id}/transcript`).catch(() => null));
    } catch (err) {
      setMessage(err.message);
    }
  }
  useEffect(() => {
    load();
  }, [id]);

  async function bot(method, body, done) {
    try {
      await api(method, `/api/meetings/${id}/bot-sessions`, body);
      setMessage(done);
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function remove(confirmed) {
    setAsking(false);
    if (!confirmed) return;
    try {
      await api('DELETE', `/api/meetings/${id}`);
      onDeleted();
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (!meeting) return <p role="alert">{message || 'Chargement...'}</p>;

  const guests = meeting.guests.map((g) => g.name).join(', ') || 'aucun';

  return (
    <>
      <p className="muted no-top">
        Organisée par {meeting.organizer_name}, du {formatDate(meeting.starts_at)} au {formatDate(meeting.ends_at)}.
        Invités : {guests}.
      </p>
      <Tabs tabs={[['info', 'Infos et bot'], ['text', 'Fichier'], ['edit', 'Modifier']]} current={tab} onChange={setTab} />
      {message && <p role="status">{message}</p>}

      {tab === 'info' && (
        <>
          <p className="lead">Envoyez le bot pour qu'il écrive le texte et/ou le résumé : chaque passage s'affiche en dessous avec son état.</p>
          {meeting.organizer_blocked && <p className="alert">L'organisateur est sur la liste noire : le bot n'ira pas.</p>}
          {!meeting.organizer_blocked && meeting.bot_status === 'planned' && (
            <p><button onClick={() => bot('DELETE', undefined, 'Demande annulée.')}>Annuler le bot prévu</button></p>
          )}
          {!meeting.organizer_blocked && !['planned', 'running'].includes(meeting.bot_status) && (
            <RecordChoice button="Envoyer le bot" onSend={(choice) => bot('POST', choice, 'Bot envoyé.')} />
          )}
          <h3>Passages du bot</h3>
          {sessions.length === 0 && <p>Aucun.</p>}
          <ul>
            {sessions.map((s) => (
              <li key={s.id}>
                {formatDate(s.requested_at)} : {STATUS_LABELS[s.status]}, {wantedLabel(s).toLowerCase()}
                {s.failure_reason && ` (${s.failure_reason})`}
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === 'text' && <p className="lead">Ce que le bot a écrit pendant la réunion : le résumé et/ou le texte complet.</p>}
      {tab === 'text' && (transcript ? (
        <>
          {transcript.summary && <p><strong>Résumé :</strong> {transcript.summary}</p>}
          {transcript.content && <p className="transcript">{transcript.content}</p>}
        </>
      ) : (
        <p>Pas encore de fichier.</p>
      ))}

      {tab === 'edit' && (
        <>
          <p className="lead">Changez le titre, l'horaire ou les invités.</p>
          <EditMeeting meeting={meeting} onSaved={load} />
          <button className="danger" onClick={() => setAsking(true)}>Supprimer la réunion</button>
          {asking && (
            <Confirm
              title="Supprimer cette réunion ?"
              text="La réunion, les passages du bot et les fichiers seront effacés. Impossible de revenir en arrière."
              button="Supprimer"
              onAnswer={remove}
            />
          )}
        </>
      )}
    </>
  );
}

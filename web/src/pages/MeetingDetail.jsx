import { useEffect, useState } from 'react';
import { api, formatDate } from '../api.js';
import Tabs from '../components/Tabs.jsx';
import EditMeeting from './EditMeeting.jsx';
import Confirm from '../components/Confirm.jsx';

// Les états d'un passage du bot, écrits en français pour l'affichage.
const STATUS_LABELS = {
  planned: 'prévu',
  running: 'en cours',
  done: 'terminé',
  failed: 'échoué',
};

// Détail d'une réunion, en trois sous-onglets :
// infos et bot (F7, F8), texte et résumé (F9), modification (F6, créateur ou admin).
export default function MeetingDetail({ id, user, onTitle, onDeleted }) {
  const [tab, setTab] = useState('info');
  const [meeting, setMeeting] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [transcript, setTranscript] = useState(null);
  const [message, setMessage] = useState('');
  // true pendant que la fenêtre "Supprimer ?" est ouverte.
  const [asking, setAsking] = useState(false);

  // Charge tout ce qui concerne la réunion. Le texte peut ne pas exister encore.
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

  async function sendBot() {
    try {
      await api('POST', `/api/meetings/${id}/bot-sessions`);
      setMessage('Bot envoyé.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  // Appelée par la fenêtre de confirmation : on ne supprime que si l'utilisateur a dit oui.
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

  const canEdit = user.role === 'admin' || meeting.created_by === user.id;
  const tabs = [['info', 'Infos et bot'], ['text', 'Texte']];
  if (canEdit) tabs.push(['edit', 'Modifier']);

  return (
    <>
      <p className="muted no-top">
        {meeting.team_name}, canal {meeting.channel_name} : du {formatDate(meeting.starts_at)} au{' '}
        {formatDate(meeting.ends_at)}
      </p>
      <Tabs tabs={tabs} current={tab} onChange={setTab} />
      {message && <p role="status">{message}</p>}

      {tab === 'info' && (
        <>
          <p className="lead">Envoyez le bot pour qu'il enregistre la réunion : chaque passage s'affiche en dessous avec son état.</p>
          <p>
            <button className="primary" onClick={sendBot}>Envoyer le bot</button>
          </p>
          <h3>Passages du bot</h3>
          {sessions.length === 0 && <p>Aucun.</p>}
          <ul>
            {sessions.map((s) => (
              <li key={s.id}>
                {formatDate(s.requested_at)} : {STATUS_LABELS[s.status]}
                {s.failure_reason && ` (${s.failure_reason})`}
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === 'text' && <p className="lead">Le texte écrit par le bot pendant la réunion, avec son résumé.</p>}
      {tab === 'text' && (transcript ? (
        <>
          {transcript.summary && <p><strong>Résumé :</strong> {transcript.summary}</p>}
          <p className="transcript">{transcript.content}</p>
        </>
      ) : (
        <p>Pas encore de texte.</p>
      ))}

      {tab === 'edit' && (
        <>
          <p className="lead">Changez le titre ou l'horaire. Une réunion déjà terminée ne peut plus être modifiée.</p>
          <EditMeeting meeting={meeting} onSaved={load} />
          <button className="danger" onClick={() => setAsking(true)}>Supprimer la réunion</button>
          {asking && (
            <Confirm
              title="Supprimer cette réunion ?"
              text="La réunion, les passages du bot et le texte seront effacés. Impossible de revenir en arrière."
              button="Supprimer"
              onAnswer={remove}
            />
          )}
        </>
      )}
    </>
  );
}

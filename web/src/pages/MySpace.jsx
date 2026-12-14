import { useEffect, useState } from 'react';
import { api, formatDate, STATUS_LABELS, wantedLabel } from '../api.js';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';
import RecordChoice from '../components/RecordChoice.jsx';

// une réunion avec l'état du bot
function MyMeeting({ meeting, onChange, onError }) {
  async function call(method, body) {
    try {
      await api(method, `/api/me/meetings/${meeting.id}/record`, body);
      onChange();
    } catch (err) {
      onError(err.message);
    }
  }

  const active = meeting.bot_status === 'planned' || meeting.bot_status === 'running';
  let action;
  if (meeting.organizer_blocked) action = <span className="hint">L'organisateur refuse le bot.</span>;
  else if (meeting.bot_status === 'planned') action = <button onClick={() => call('DELETE')}>Annuler</button>;
  else if (!active) action = <RecordChoice button="Demander l'enregistrement" onSend={(choice) => call('POST', choice)} />;

  return (
    <tr>
      <td className="strong">{meeting.title}</td>
      <td>{meeting.organizer_name}</td>
      <td>{formatDate(meeting.starts_at)}</td>
      <td>{active ? `${STATUS_LABELS[meeting.bot_status]} (${wantedLabel(meeting)})` : 'pas demandé'}</td>
      <td>{action}</td>
    </tr>
  );
}

// "mon espace" : ses réunions et ses fichiers (R7)
export default function MySpace({ actions, version, onRead }) {
  const [now, setNow] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api('GET', '/api/me/meetings?when=now').then(setNow).catch((err) => setMessage(err.message));
    api('GET', '/api/me/meetings?when=upcoming').then(setUpcoming).catch((err) => setMessage(err.message));
    api('GET', '/api/me/files').then(setFiles).catch((err) => setMessage(err.message));
  }, [version, reload]);

  function changed() {
    setMessage('');
    setReload(reload + 1);
  }

  async function hide(file) {
    try {
      await api('DELETE', `/api/me/files/${file.id}`);
      changed();
    } catch (err) {
      setMessage(err.message);
    }
  }

  const meetings = [...now, ...upcoming];

  return (
    <>
      <section className="panel board grow">
        <div className="board-head">
          <div>
            <h3>Mes réunions</h3>
            <p className="lead">Les réunions que vous organisez ou où vous êtes invité : demandez au bot d'écrire le texte, le résumé, ou les deux.</p>
          </div>
          <span className="actions">
            {actions}
            <span className="stat" title="Mes réunions en cours et à venir">{meetings.length}</span>
          </span>
        </div>
        {message && <p role="alert" className="alert">{message}</p>}
        {meetings.length === 0 && (
          <EmptyState title="Aucune réunion" text="Vos prochaines réunions apparaîtront ici." />
        )}
        {meetings.length > 0 && (
          <div className="scroll">
            <table className="table">
              <thead>
                <tr><th>Titre</th><th>Organisateur</th><th>Début</th><th>Bot</th><th></th></tr>
              </thead>
              <tbody>
                {meetings.map((m) => (
                  <MyMeeting key={m.id} meeting={m} onChange={changed} onError={setMessage} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel board">
        <div className="board-head">
          <div>
            <h3>
              Mes fichiers <span className="badge">{files.length}</span>
            </h3>
            <p className="lead">Les textes et résumés de vos réunions passées. Cacher un fichier le retire de votre liste seulement.</p>
          </div>
        </div>
        {files.length === 0 && <p className="hint">Aucun fichier pour le moment.</p>}
        {files.length > 0 && (
          <div className="scroll">
            <table className="table">
              <thead>
                <tr><th>Réunion</th><th>Date</th><th>Contenu</th><th></th></tr>
              </thead>
              <tbody>
                {files.map((f) => (
                  <tr key={f.id}>
                    <td className="strong">{f.title}</td>
                    <td>{formatDate(f.starts_at)}</td>
                    <td>{wantedLabel({ want_transcript: f.has_text, want_summary: f.has_summary })}</td>
                    <td>
                      <span className="actions">
                        <button onClick={() => onRead(f)}><Icon name="file" /> Lire</button>
                        <button onClick={() => hide(f)}>Cacher</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

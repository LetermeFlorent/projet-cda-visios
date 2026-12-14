import { useEffect, useState } from 'react';
import { api, formatDate, STATUS_LABELS } from '../api.js';
import Icon from '../components/Icon.jsx';

// historique des 30 derniers jours
export default function History({ version, onOpen }) {
  const [open, setOpen] = useState(true);
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    api('GET', '/api/meetings?when=past').then(setMeetings).catch(() => setMeetings([]));
  }, [version]);

  // 20 au plus, sinon "20+"
  const count = meetings.length === 20 ? '20+' : meetings.length;

  return (
    <section className="panel board">
      <div className="board-head">
        <div>
          <h3>
            Historique <span className="badge">{count}</span>
          </h3>
          <p className="lead">Les réunions terminées ces 30 derniers jours, avec leur fichier si le bot est passé.</p>
        </div>
        <span className="actions">
          <span className="hint">30 derniers jours</span>
          <button className="btn-icon" aria-expanded={open} aria-label="Plier ou déplier" onClick={() => setOpen(!open)}>
            <Icon name="down" />
          </button>
        </span>
      </div>
      {open && meetings.length === 0 && <p className="hint">Aucune réunion terminée ces 30 derniers jours.</p>}
      {open && meetings.length > 0 && (
        <div className="scroll">
          <table className="table">
            <thead>
              <tr><th>Titre</th><th>Organisateur</th><th>Début</th><th>Bot</th></tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.id} className="clickable" onClick={() => onOpen(m)}>
                  <td className="strong">{m.title}</td>
                  <td>{m.organizer_name}</td>
                  <td>{formatDate(m.starts_at)}</td>
                  <td>{STATUS_LABELS[m.bot_status] ?? 'pas demandé'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

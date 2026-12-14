import { useEffect, useState } from 'react';
import { api, formatDate, STATUS_LABELS } from '../api.js';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';

// réunions en cours pour l'admin
// version change = la liste se recharge
export default function LiveBoard({ actions, version, onOpen }) {
  const [meetings, setMeetings] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(true);

  useEffect(() => {
    api('GET', '/api/meetings?when=now').then(setMeetings).catch((err) => setError(err.message));
  }, [version]);

  return (
    <section className={open ? 'panel board grow' : 'panel board'}>
      <div className="board-head">
        <div>
          <h3>Réunions en cours</h3>
          <p className="lead">Toutes les réunions de l'entreprise qui ont lieu en ce moment : cliquez sur une ligne pour envoyer le bot ou lire le fichier.</p>
        </div>
        <span className="actions">
          {actions}
          <span className="stat" title="Réunions en cours">{meetings?.length ?? 0}</span>
          <button className="btn-icon" aria-expanded={open} aria-label="Plier ou déplier" onClick={() => setOpen(!open)}>
            <Icon name="down" />
          </button>
        </span>
      </div>
      {open && error && <p role="alert" className="alert">{error}</p>}
      {open && meetings?.length === 0 && (
        <EmptyState
          title="Aucune visio en cours"
          text="Une réunion apparaît ici dès son début. Les prochaines sont dans À venir."
        />
      )}
      {open && meetings?.length > 0 && (
        <div className="scroll">
          <table className="table">
            <thead>
              <tr><th>Titre</th><th>Organisateur</th><th>Invités</th><th>Début</th><th>Fin</th><th>Bot</th></tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.id} className="clickable" onClick={() => onOpen(m)}>
                  <td className="strong">{m.title}</td>
                  <td>{m.organizer_name}</td>
                  <td>{m.guests.length}</td>
                  <td>{formatDate(m.starts_at)}</td>
                  <td>{formatDate(m.ends_at)}</td>
                  <td>{m.organizer_blocked ? 'liste noire' : STATUS_LABELS[m.bot_status] ?? 'pas demandé'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

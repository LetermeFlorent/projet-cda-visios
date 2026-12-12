import { useEffect, useState } from 'react';
import { api, formatDate } from '../api.js';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';

// Carte principale : les réunions en cours (F5), visibles par l'utilisateur (R7).
// "actions" sont les boutons du haut, fournis par App. "version" change quand
// une réunion est créée, modifiée ou supprimée : la liste se recharge alors.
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
          <p className="lead">Les réunions de vos équipes qui ont lieu en ce moment : cliquez sur une ligne pour l'ouvrir.</p>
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
          text="Une réunion de vos équipes apparaît ici dès son début. Les prochaines sont dans À venir."
        />
      )}
      {open && meetings?.length > 0 && (
        <div className="scroll">
          <table className="table">
            <thead>
              <tr><th>Titre</th><th>Équipe</th><th>Canal</th><th>Début</th><th>Fin</th></tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.id} className="clickable" onClick={() => onOpen(m)}>
                  <td className="strong">{m.title}</td>
                  <td>{m.team_name}</td>
                  <td>{m.channel_name}</td>
                  <td>{formatDate(m.starts_at)}</td>
                  <td>{formatDate(m.ends_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

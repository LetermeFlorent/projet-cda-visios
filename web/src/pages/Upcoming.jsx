import { useEffect, useState } from 'react';
import { api } from '../api.js';
import EmptyState from '../components/EmptyState.jsx';

// Contenu de la fenêtre "À venir" : les réunions futures, rangées par jour,
// comme dans l'app officielle (heure et durée à gauche, titre et équipe au milieu).
export default function Upcoming({ onOpen }) {
  const [meetings, setMeetings] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('GET', '/api/meetings?when=upcoming').then(setMeetings).catch((err) => setError(err.message));
  }, []);

  if (error) return <p role="alert" className="alert">{error}</p>;
  if (meetings === null) return <p>Chargement...</p>;
  if (meetings.length === 0) {
    return <EmptyState title="Aucune réunion à venir" text="Créez-en une avec le bouton Nouvelle." />;
  }

  // L'API renvoie la plus lointaine en premier : on remet dans l'ordre du calendrier,
  // puis on regroupe par jour ("samedi 12 décembre" -> liste de réunions).
  const sorted = [...meetings].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const days = new Map();
  for (const m of sorted) {
    const day = new Date(m.starts_at).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    if (!days.has(day)) days.set(day, []);
    days.get(day).push(m);
  }

  return [...days].map(([day, list]) => (
    <section key={day}>
      <h4 className="day">
        {day} <span className="badge">{list.length}</span>
      </h4>
      <ul className="rows">
        {list.map((m) => {
          const start = new Date(m.starts_at);
          const minutes = Math.round((new Date(m.ends_at) - start) / 60000);
          return (
            <li key={m.id}>
              <button className="row" onClick={() => onOpen(m)}>
                <span className="row-time">
                  <strong>{start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</strong>
                  <span>{minutes} min</span>
                </span>
                <span className="row-main">
                  <strong>{m.title}</strong>
                  <span>{m.team_name} / {m.channel_name}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  ));
}

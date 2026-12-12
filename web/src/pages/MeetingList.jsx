import { useEffect, useState } from 'react';
import { api, formatDate } from '../api.js';

// Liste des réunions (F5) avec filtre par équipe, pages de 20, et création (F6).
export default function Meetings({ onOpen }) {
  const [teams, setTeams] = useState([]);
  const [teamId, setTeamId] = useState('');
  const [page, setPage] = useState(1);
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState('');

  // Les équipes visibles, pour le filtre et le formulaire.
  useEffect(() => {
    api('GET', '/api/teams').then(setTeams).catch((err) => setError(err.message));
  }, []);

  // Recharge la liste quand le filtre ou la page change.
  function load() {
    api('GET', `/api/meetings?team=${teamId}&page=${page}`)
      .then(setMeetings)
      .catch((err) => setError(err.message));
  }
  useEffect(() => {
    load();
  }, [teamId, page]);

  return (
    <section>
      <h1>Réunions</h1>
      <label>
        Équipe
        <select value={teamId} onChange={(e) => { setTeamId(e.target.value); setPage(1); }}>
          <option value="">Toutes</option>
          {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
        </select>
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Titre</th><th>Équipe</th><th>Canal</th><th>Début</th></tr>
        </thead>
        <tbody>
          {meetings.map((m) => (
            <tr key={m.id}>
              <td><button className="link" onClick={() => onOpen(m.id)}>{m.title}</button></td>
              <td>{m.team_name}</td>
              <td>{m.channel_name}</td>
              <td>{formatDate(m.starts_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Page précédente</button>
        {' '}Page {page}{' '}
        <button disabled={meetings.length < 20} onClick={() => setPage(page + 1)}>Page suivante</button>
      </p>
      <NewMeeting teams={teams} onCreated={load} />
    </section>
  );
}

// Formulaire de création : on choisit d'abord l'équipe, puis un de ses canaux.
function NewMeeting({ teams, onCreated }) {
  const [teamId, setTeamId] = useState('');
  const [channels, setChannels] = useState([]);
  const [form, setForm] = useState({ channelId: '', title: '', startsAt: '', endsAt: '' });
  const [message, setMessage] = useState('');

  async function chooseTeam(id) {
    setTeamId(id);
    setChannels(id ? await api('GET', `/api/teams/${id}/channels`) : []);
  }

  // Met à jour un seul champ du formulaire.
  function change(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function submit(event) {
    event.preventDefault();
    try {
      // Les champs datetime-local donnent l'heure locale : on la convertit en date complète.
      await api('POST', '/api/meetings', {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
      });
      setMessage('Réunion créée.');
      onCreated();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Nouvelle réunion</h2>
      <label>
        Équipe
        <select value={teamId} onChange={(e) => chooseTeam(e.target.value)} required>
          <option value="">Choisir</option>
          {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
        </select>
      </label>
      <label>
        Canal
        <select value={form.channelId} onChange={(e) => change('channelId', e.target.value)} required>
          <option value="">Choisir</option>
          {channels.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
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
      {message && <p role="status">{message}</p>}
      <button type="submit">Créer</button>
    </form>
  );
}

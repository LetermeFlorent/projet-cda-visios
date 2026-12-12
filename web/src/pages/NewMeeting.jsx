import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Création d'une réunion (F6) : on choisit l'équipe, puis un de ses canaux.
// Une fois créée, la réunion s'ouvre directement (onCreated).
export default function NewMeeting({ onCreated }) {
  const [teams, setTeams] = useState([]);
  const [teamId, setTeamId] = useState('');
  const [channels, setChannels] = useState([]);
  const [form, setForm] = useState({ channelId: '', title: '', startsAt: '', endsAt: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    api('GET', '/api/teams').then(setTeams).catch((err) => setError(err.message));
  }, []);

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
      const meeting = await api('POST', '/api/meetings', {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
      });
      onCreated(meeting);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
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
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" className="primary">Créer la réunion</button>
    </form>
  );
}

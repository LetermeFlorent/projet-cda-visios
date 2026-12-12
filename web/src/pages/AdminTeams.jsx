import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Lance une action (créer, supprimer...), puis recharge la liste.
// En cas d'erreur, le message de l'API s'affiche à la place.
async function runAndReload(action, reload, setMessage) {
  try {
    await action();
    setMessage('');
    reload();
  } catch (err) {
    setMessage(err.message);
  }
}

// F3 et F4 : équipes, puis pour l'équipe choisie ses canaux et ses membres.
export default function AdminTeams() {
  const [teams, setTeams] = useState([]);
  const [newTeam, setNewTeam] = useState('');
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');

  function load() {
    api('GET', '/api/teams').then(setTeams).catch((err) => setMessage(err.message));
  }
  useEffect(() => {
    load();
  }, []);

  const run = (action) => runAndReload(action, load, setMessage);

  function createTeam(event) {
    event.preventDefault();
    run(() => api('POST', '/api/teams', { name: newTeam }));
    setNewTeam('');
  }

  return (
    <section>
      {message && <p role="alert" className="error">{message}</p>}
      <ul>
        {teams.map((team) => (
          <li key={team.id}>
            <button className="link" onClick={() => setSelected(team)}>{team.name}</button>
            {' '}<button onClick={() => run(() => api('DELETE', `/api/teams/${team.id}`))}>Supprimer</button>
          </li>
        ))}
      </ul>
      <form onSubmit={createTeam} className="inline">
        <label>Nouvelle équipe<input value={newTeam} onChange={(e) => setNewTeam(e.target.value)} required /></label>
        <button type="submit" className="primary">Créer</button>
      </form>
      {selected && <TeamDetail key={selected.id} team={selected} />}
    </section>
  );
}

// Canaux et membres d'une équipe.
function TeamDetail({ team }) {
  const [channels, setChannels] = useState([]);
  const [members, setMembers] = useState([]);
  const [users, setUsers] = useState([]);
  const [channelName, setChannelName] = useState('');
  const [userId, setUserId] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    setChannels(await api('GET', `/api/teams/${team.id}/channels`));
    setMembers(await api('GET', `/api/teams/${team.id}/members`));
    setUsers(await api('GET', '/api/users'));
  }
  useEffect(() => { load(); }, []);

  const run = (action) => runAndReload(action, load, setMessage);

  function addChannel(event) {
    event.preventDefault();
    run(() => api('POST', `/api/teams/${team.id}/channels`, { name: channelName }));
    setChannelName('');
  }

  function addMember(event) {
    event.preventDefault();
    run(() => api('POST', `/api/teams/${team.id}/members`, { userId }));
  }

  return (
    <div>
      <h2>{team.name}</h2>
      {message && <p role="alert" className="error">{message}</p>}
      <h3>Canaux</h3>
      <ul>
        {channels.map((c) => (
          <li key={c.id}>
            {c.name}{' '}
            <button onClick={() => run(() => api('DELETE', `/api/teams/${team.id}/channels/${c.id}`))}>Supprimer</button>
          </li>
        ))}
      </ul>
      <form onSubmit={addChannel} className="inline">
        <label>Nouveau canal<input value={channelName} onChange={(e) => setChannelName(e.target.value)} required /></label>
        <button type="submit" className="primary">Ajouter</button>
      </form>
      <h3>Membres</h3>
      <ul>
        {members.map((m) => (
          <li key={m.id}>
            {m.display_name}{' '}
            <button onClick={() => run(() => api('DELETE', `/api/teams/${team.id}/members/${m.id}`))}>Retirer</button>
          </li>
        ))}
      </ul>
      <form onSubmit={addMember} className="inline">
        <label>
          Ajouter
          <select value={userId} onChange={(e) => setUserId(e.target.value)} required>
            <option value="">Choisir</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.display_name}</option>)}
          </select>
        </label>
        <button type="submit" className="primary">Ajouter</button>
      </form>
    </div>
  );
}

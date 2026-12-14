import { useEffect, useState } from 'react';
import { api, formatDate } from '../api.js';

// liste noire (R12)
export default function AdminBlacklist() {
  const [list, setList] = useState([]);
  const [people, setPeople] = useState([]);
  const [chosen, setChosen] = useState('');
  const [message, setMessage] = useState('');

  function load() {
    api('GET', '/api/blacklist').then(setList).catch((err) => setMessage(err.message));
  }
  useEffect(() => {
    load();
    api('GET', '/api/users/choices').then(setPeople).catch((err) => setMessage(err.message));
  }, []);

  async function call(method, path, body) {
    try {
      await api(method, path, body);
      setChosen('');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  const free = people.filter((p) => !list.some((b) => b.user_id === p.id));

  return (
    <section>
      {list.length === 0 && <p className="hint">Personne sur la liste noire.</p>}
      {list.length > 0 && (
        <table>
          <thead>
            <tr><th>Organisateur</th><th>Ajouté le</th><th>Par</th><th></th></tr>
          </thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.user_id}>
                <td>{b.display_name}</td>
                <td>{formatDate(b.added_at)}</td>
                <td>{b.added_by_name}</td>
                <td><button onClick={() => call('DELETE', `/api/blacklist/${b.user_id}`)}>Retirer</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <form onSubmit={(e) => { e.preventDefault(); call('POST', '/api/blacklist', { userId: Number(chosen) }); }}>
        <label>
          Ajouter un organisateur
          <select value={chosen} onChange={(e) => setChosen(e.target.value)} required>
            <option value="">Choisir</option>
            {free.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}
          </select>
        </label>
        {message && <p role="status">{message}</p>}
        <button type="submit" className="danger">Bloquer le bot</button>
      </form>
    </section>
  );
}

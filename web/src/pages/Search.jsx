import { useState } from 'react';
import { api, formatDate } from '../api.js';

// Recherche dans les textes des réunions (F10). L'API ne renvoie que les réunions visibles.
export default function Search({ onOpen }) {
  const [words, setWords] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    try {
      setResults(await api('GET', `/api/search?q=${encodeURIComponent(words)}`));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h1>Recherche</h1>
      <form onSubmit={submit} className="inline">
        <label>
          Mots à chercher
          <input type="search" value={words} onChange={(e) => setWords(e.target.value)} required />
        </label>
        <button type="submit">Chercher</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      {results && results.length === 0 && <p>Aucun résultat.</p>}
      <ul>
        {results?.map((r) => (
          <li key={r.meeting_id}>
            <button className="link" onClick={() => onOpen(r.meeting_id)}>{r.title}</button>
            {' '}({r.team_name}, {formatDate(r.starts_at)})
            <br />
            {r.extract}
          </li>
        ))}
      </ul>
    </section>
  );
}

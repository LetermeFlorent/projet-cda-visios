import { useState } from 'react';
import { api, formatDate } from '../api.js';

// Onglet "Recherche" (F10) : cherche des mots dans les textes des réunions.
// L'API ne renvoie que les réunions des équipes de l'utilisateur (R7).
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
      <form onSubmit={submit} className="inline">
        <label>
          Mots à chercher
          <input type="search" value={words} onChange={(e) => setWords(e.target.value)} required />
        </label>
        <button type="submit" className="primary">Chercher</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      {results && results.length === 0 && <p>Aucun résultat.</p>}
      <ul className="results">
        {results?.map((r) => (
          <li key={r.meeting_id}>
            <button className="link" onClick={() => onOpen(r)}>{r.title}</button>{' '}
            <span className="muted">({r.team_name}, {formatDate(r.starts_at)})</span>
            <br />
            {r.extract}
          </li>
        ))}
      </ul>
    </section>
  );
}

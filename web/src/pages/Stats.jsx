import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Onglet "Statistiques", réservé à l'admin (F11) : réunions et minutes enregistrées par équipe et par mois.
export default function Stats({ user }) {
  const [year, setYear] = useState(new Date().getFullYear());
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user.role !== 'admin') return;
    api('GET', `/api/stats?year=${year}`).then(setRows).catch((err) => setError(err.message));
  }, [year]);

  if (user.role !== 'admin') return <p>Réservé aux administrateurs.</p>;

  return (
    <section>
      <label>
        Année
        <input type="number" value={year} onChange={(e) => setYear(e.target.value)} min="2000" max="2100" />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Mois</th><th>Équipe</th><th>Réunions</th><th>Minutes enregistrées</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.month + row.team_name}>
              <td>{row.month}</td>
              <td>{row.team_name}</td>
              <td>{row.meetings}</td>
              <td>{row.recorded_minutes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

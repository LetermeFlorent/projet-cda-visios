import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Tableau de bord admin (F11) : réunions et minutes enregistrées par équipe et par mois.
export default function Stats() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('GET', `/api/stats?year=${year}`).then(setRows).catch((err) => setError(err.message));
  }, [year]);

  return (
    <section>
      <h1>Statistiques</h1>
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

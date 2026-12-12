import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Les rôles de la base, écrits en français pour l'affichage.
const ROLE_LABELS = { admin: 'Admin', trainer: 'Formateur' };

// F2 : liste des utilisateurs, création, activation et désactivation.
export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ email: '', displayName: '', password: '', role: 'trainer' });
  const [message, setMessage] = useState('');

  function load() {
    api('GET', '/api/users').then(setUsers).catch((err) => setMessage(err.message));
  }
  useEffect(() => {
    load();
  }, []);

  function change(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function create(event) {
    event.preventDefault();
    try {
      await api('POST', '/api/users', form);
      setForm({ email: '', displayName: '', password: '', role: 'trainer' });
      setMessage('Utilisateur créé.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  // Un compte désactivé ne peut plus se connecter (R8), ses réunions restent.
  async function toggleActive(user) {
    try {
      await api('PATCH', `/api/users/${user.id}`, { active: !user.active });
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <section>
      <table>
        <thead>
          <tr><th>Nom</th><th>Email</th><th>Rôle</th><th>État</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.display_name}</td>
              <td>{u.email}</td>
              <td>{ROLE_LABELS[u.role]}</td>
              <td>
                <button onClick={() => toggleActive(u)}>{u.active ? 'Désactiver' : 'Réactiver'}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <form onSubmit={create}>
        <h3>Nouvel utilisateur</h3>
        <label>Nom<input value={form.displayName} onChange={(e) => change('displayName', e.target.value)} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => change('email', e.target.value)} required /></label>
        <label>Mot de passe<input type="password" value={form.password} onChange={(e) => change('password', e.target.value)} required autoComplete="new-password" /></label>
        <label>
          Rôle
          <select value={form.role} onChange={(e) => change('role', e.target.value)}>
            <option value="trainer">Formateur</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        {message && <p role="status">{message}</p>}
        <button type="submit" className="primary">Créer</button>
      </form>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { api } from '../api.js';

const ROLE_LABELS = { admin: 'Admin', user: 'Utilisateur', blocked: 'Bloqué' };
const EMPTY = { email: '', displayName: '', password: '', role: 'user' };

// F2 : rôles des comptes, bloqué = plus de connexion (R8)
export default function AdminUsers({ me }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY);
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
      setForm(EMPTY);
      setMessage('Compte créé.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function setRole(user, role) {
    try {
      await api('PATCH', `/api/users/${user.id}`, { role });
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  const roleOptions = Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>);

  return (
    <section>
      <table>
        <thead>
          <tr><th>Nom</th><th>Email</th><th>Rôle</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.display_name}</td>
              <td>{u.email}</td>
              <td>
                {u.id === me.id ? ROLE_LABELS[u.role] : (
                  <select value={u.role} onChange={(e) => setRole(u, e.target.value)}>{roleOptions}</select>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <form onSubmit={create}>
        <h3>Nouveau compte</h3>
        <label>Nom<input value={form.displayName} onChange={(e) => change('displayName', e.target.value)} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => change('email', e.target.value)} required /></label>
        <label>Mot de passe<input type="password" value={form.password} onChange={(e) => change('password', e.target.value)} required autoComplete="new-password" /></label>
        <label>
          Rôle
          <select value={form.role} onChange={(e) => change('role', e.target.value)}>{roleOptions}</select>
        </label>
        {message && <p role="status">{message}</p>}
        <button type="submit" className="primary">Créer</button>
      </form>
    </section>
  );
}

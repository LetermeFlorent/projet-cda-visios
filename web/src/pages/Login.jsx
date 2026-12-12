import { useState } from 'react';
import { api } from '../api.js';

// Page de connexion (F1). Si l'API accepte, on remonte l'utilisateur à App.
export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    // Empêche le navigateur de recharger la page à l'envoi du formulaire.
    event.preventDefault();
    try {
      onLogin(await api('POST', '/api/auth/login', { email, password }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="login">
      <h1>Visios IPMS</h1>
      <form onSubmit={submit}>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        </label>
        <label>
          Mot de passe
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit">Se connecter</button>
      </form>
    </main>
  );
}

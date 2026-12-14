import { useState } from 'react';
import { api, saveToken } from '../api.js';

// comptes de démo, seulement en localhost
const DEMO_ACCOUNTS = [
  ['Admin', 'admin@example.test'],
  ['Utilisateur', 'user1@example.test'],
];
const showDemo = window.location.hostname === 'localhost';

// connexion (F1)
export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function login(account) {
    try {
      const answer = await api('POST', '/api/auth/login', account);
      saveToken(answer.token);
      onLogin(answer.user);
    } catch (err) {
      setError(err.message);
    }
  }

  function submit(event) {
    event.preventDefault();
    login({ email, password });
  }

  return (
    <main className="card login">
      <h1>Visios IPMS</h1>
      <p>Connectez-vous avec votre compte de l'application.</p>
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
        <button type="submit" className="primary">Se connecter</button>
      </form>
      {showDemo && (
        <p className="demo">
          Accès rapide :
          {DEMO_ACCOUNTS.map(([label, demoEmail]) => (
            <button key={demoEmail} onClick={() => login({ email: demoEmail, password: 'motdepasse' })}>
              {label}
            </button>
          ))}
        </p>
      )}
    </main>
  );
}

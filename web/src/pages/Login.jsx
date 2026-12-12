import { useState } from 'react';
import { api, saveToken } from '../api.js';

// Comptes de démonstration (mot de passe de seed) pour les boutons d'accès rapide.
// Ils n'apparaissent que sur localhost : jamais sur un vrai serveur.
const DEMO_ACCOUNTS = [
  ['Admin', 'admin@example.test'],
  ['Formateur', 'trainer1@example.test'],
];
const showDemo = window.location.hostname === 'localhost';

// Page de connexion (F1). Si l'API accepte, on garde le jeton et on remonte l'utilisateur à App.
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
    // Empêche le navigateur de recharger la page à l'envoi du formulaire.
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

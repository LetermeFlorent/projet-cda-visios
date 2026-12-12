import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { connectToTeams } from './teams.js';
import './style.css';

// Point d'entrée : on se présente à Teams, puis React affiche le composant App
// dans la balise <div id="root"> de index.html.
connectToTeams()
  .catch((error) => console.error(error))
  .finally(() => createRoot(document.getElementById('root')).render(<App />));

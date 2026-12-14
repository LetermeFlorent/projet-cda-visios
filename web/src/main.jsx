import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { connectToTeams } from './teams.js';
import './style.css';

// on se présente à teams puis on affiche App
connectToTeams()
  .catch((error) => console.error(error))
  .finally(() => createRoot(document.getElementById('root')).render(<App />));

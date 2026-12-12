import { useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './pages/Login.jsx';
import Meetings from './pages/Meetings.jsx';
import MeetingDetail from './pages/MeetingDetail.jsx';
import Search from './pages/Search.jsx';
import Admin from './pages/Admin.jsx';
import Stats from './pages/Stats.jsx';

// Composant principal : il sait qui est connecté et quelle page afficher.
// Pas de routeur : la page affichée est une simple variable d'état ("page").
export default function App() {
  // undefined = on ne sait pas encore, null = personne de connecté.
  const [user, setUser] = useState(undefined);
  const [page, setPage] = useState('meetings');
  // Réunion ouverte dans la page de détail.
  const [meetingId, setMeetingId] = useState(null);

  // Au chargement, on demande à l'API si une connexion existe déjà (cookie).
  useEffect(() => {
    api('GET', '/api/auth/me')
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  async function logout() {
    await api('POST', '/api/auth/logout');
    setUser(null);
  }

  function openMeeting(id) {
    setMeetingId(id);
    setPage('detail');
  }

  if (user === undefined) return <p>Chargement...</p>;
  if (user === null) return <Login onLogin={setUser} />;

  const isAdmin = user.role === 'admin';

  // Menu : un bouton par page ; les pages admin n'apparaissent que pour l'admin.
  const menu = [
    ['meetings', 'Réunions'],
    ['search', 'Recherche'],
    ...(isAdmin ? [['admin', 'Administration'], ['stats', 'Statistiques']] : []),
  ];

  return (
    <>
      <header>
        <strong>Visios IPMS</strong>
        <nav>
          {menu.map(([name, label]) => (
            <button
              key={name}
              onClick={() => setPage(name)}
              aria-current={page === name ? 'page' : undefined}
            >
              {label}
            </button>
          ))}
        </nav>
        <span>{user.display_name}</span>
        <button onClick={logout}>Se déconnecter</button>
      </header>
      <main>
        {page === 'meetings' && <Meetings onOpen={openMeeting} />}
        {page === 'detail' && <MeetingDetail id={meetingId} user={user} onDeleted={() => setPage('meetings')} />}
        {page === 'search' && <Search onOpen={openMeeting} />}
        {page === 'admin' && <Admin />}
        {page === 'stats' && <Stats />}
      </main>
    </>
  );
}

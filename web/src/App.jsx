import { useEffect, useState } from 'react';
import { api, forgetToken } from './api.js';
import Icon from './components/Icon.jsx';
import Modal from './components/Modal.jsx';
import Login from './pages/Login.jsx';
import LiveBoard from './pages/LiveBoard.jsx';
import History from './pages/History.jsx';
import Upcoming from './pages/Upcoming.jsx';
import NewMeeting from './pages/NewMeeting.jsx';
import MeetingDetail from './pages/MeetingDetail.jsx';
import Search from './pages/Search.jsx';
import Admin from './pages/Admin.jsx';
import Stats from './pages/Stats.jsx';

// Une seule page, comme l'app officielle : la carte des réunions en cours, l'historique
// en dessous, et tout le reste s'ouvre dans des fenêtres par-dessus.
export default function App() {
  // undefined = on ne sait pas encore, null = personne de connecté.
  const [user, setUser] = useState(undefined);
  // Fenêtre ouverte (opened) : null, 'upcoming', 'new', 'search', 'admin', 'stats' ou 'meeting'.
  const [opened, setOpened] = useState(null);
  // Réunion affichée dans la fenêtre 'meeting' : { id, title }.
  const [meeting, setMeeting] = useState(null);
  // Augmente à chaque changement de données pour recharger les listes.
  const [version, setVersion] = useState(0);

  // Au chargement, on demande à l'API qui est connecté (si un jeton est gardé).
  useEffect(() => {
    api('GET', '/api/auth/me')
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  async function logout() {
    await api('POST', '/api/auth/logout');
    forgetToken();
    setUser(null);
  }

  // Ouvre une réunion. Les résultats de recherche donnent "meeting_id" au lieu de "id".
  function openMeeting(found) {
    setMeeting({ id: found.id ?? found.meeting_id, title: found.title });
    setOpened('meeting');
  }

  // Une fenêtre se ferme : on recharge les listes, car elle a pu changer des données.
  function closeWindow() {
    setOpened(null);
    setVersion(version + 1);
  }

  if (user === undefined) return <p className="view">Chargement...</p>;
  if (user === null) return <Login onLogin={setUser} />;

  // Les boutons du haut : [fenêtre, icône, texte, couleur]. Admin et Stats seulement pour l'admin.
  const buttons = [
    ['upcoming', 'calendar', 'À venir', 'tone-blue'],
    ['new', 'plus', 'Nouvelle', 'tone-green'],
    ['search', 'search', 'Recherche', 'tone-slate'],
  ];
  if (user.role === 'admin') {
    buttons.push(['admin', 'shield', 'Admin', 'tone-slate'], ['stats', 'chart', 'Stats', 'tone-violet']);
  }

  const actions = (
    <>
      {buttons.map(([key, icon, label, tone]) => (
        <button key={key} className={`tone ${tone}`} onClick={() => setOpened(key)}>
          <Icon name={icon} />
          {label}
        </button>
      ))}
      <button className="btn-icon" title={`Se déconnecter (${user.display_name})`} aria-label="Se déconnecter" onClick={logout}>
        <Icon name="logout" />
      </button>
    </>
  );

  return (
    <div className="view">
      <LiveBoard actions={actions} version={version} onOpen={openMeeting} />
      <History version={version} onOpen={openMeeting} />

      {opened === 'upcoming' && (
        <Modal title="Réunions à venir" icon="calendar" intro="Les prochaines réunions de vos équipes, jour par jour : cliquez sur une réunion pour l'ouvrir." wide onClose={closeWindow}>
          <Upcoming onOpen={openMeeting} />
        </Modal>
      )}
      {opened === 'new' && (
        <Modal title="Nouvelle réunion" icon="plus" intro="Choisissez l'équipe, le canal et l'horaire : la réunion apparaîtra dans À venir." onClose={closeWindow}>
          <NewMeeting onCreated={openMeeting} />
        </Modal>
      )}
      {opened === 'search' && (
        <Modal title="Recherche dans les textes" icon="search" intro="Cherchez un mot dans les textes écrits par le bot pendant les réunions (pas dans les titres)." wide onClose={closeWindow}>
          <Search onOpen={openMeeting} />
        </Modal>
      )}
      {opened === 'admin' && (
        <Modal title="Administration" icon="shield" intro="Gérez les comptes, les équipes, leurs canaux et leurs membres." wide onClose={closeWindow}>
          <Admin user={user} />
        </Modal>
      )}
      {opened === 'stats' && (
        <Modal title="Statistiques" icon="chart" intro="Nombre de réunions et minutes enregistrées par le bot, par équipe et par mois." wide onClose={closeWindow}>
          <Stats user={user} />
        </Modal>
      )}
      {opened === 'meeting' && (
        <Modal key={meeting.id} title={meeting.title} icon="camera" intro="Tout sur cette réunion : le bot, le texte enregistré et, si vous l'avez créée, la modification." wide onClose={closeWindow}>
          <MeetingDetail
            id={meeting.id}
            user={user}
            onTitle={(title) => setMeeting({ ...meeting, title })}
            onDeleted={closeWindow}
          />
        </Modal>
      )}
    </div>
  );
}

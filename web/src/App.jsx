import { useEffect, useState } from 'react';
import { api, forgetToken, PAID_BOT_NOTICE } from './api.js';
import Icon from './components/Icon.jsx';
import Modal from './components/Modal.jsx';
import Login from './pages/Login.jsx';
import LiveBoard from './pages/LiveBoard.jsx';
import History from './pages/History.jsx';
import Upcoming from './pages/Upcoming.jsx';
import NewMeeting from './pages/NewMeeting.jsx';
import MeetingDetail from './pages/MeetingDetail.jsx';
import Admin from './pages/Admin.jsx';
import MySpace from './pages/MySpace.jsx';
import FileView from './pages/FileView.jsx';

// une page, vue admin ou vue utilisateur
export default function App() {
  // undefined = pas encore su, null = pas connecté
  const [user, setUser] = useState(undefined);
  const [opened, setOpened] = useState(null);
  const [meeting, setMeeting] = useState(null);
  // change pour recharger les listes
  const [version, setVersion] = useState(0);

  // qui est connecté au chargement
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

  function openMeeting(found) {
    setMeeting({ id: found.id, title: found.title });
    setOpened('meeting');
  }

  function openFile(file) {
    setMeeting({ id: file.id, title: file.title });
    setOpened('file');
  }

  // fenêtre fermée : on recharge
  function closeWindow() {
    setOpened(null);
    setVersion(version + 1);
  }

  if (user === undefined) return <p className="view">Chargement...</p>;
  if (user === null) return <Login onLogin={setUser} />;

  const isAdmin = user.role === 'admin';
  const logoutButton = (
    <button className="btn-icon" title={`Se déconnecter (${user.display_name})`} aria-label="Se déconnecter" onClick={logout}>
      <Icon name="logout" />
    </button>
  );
  const notice = <p className="hint">{PAID_BOT_NOTICE}</p>;

  if (!isAdmin) {
    return (
      <div className="view">
        <MySpace actions={logoutButton} version={version} onRead={openFile} />
        {notice}
        {opened === 'file' && (
          <Modal key={meeting.id} title={meeting.title} icon="file" intro="Le fichier écrit par le bot : le résumé puis le texte complet." wide onClose={closeWindow}>
            <FileView id={meeting.id} />
          </Modal>
        )}
      </div>
    );
  }

  // boutons du haut de l'admin
  const buttons = [
    ['upcoming', 'calendar', 'À venir', 'tone-blue'],
    ['new', 'plus', 'Nouvelle', 'tone-green'],
    ['admin', 'shield', 'Admin', 'tone-slate'],
  ];

  const actions = (
    <>
      {buttons.map(([key, icon, label, tone]) => (
        <button key={key} className={`tone ${tone}`} onClick={() => setOpened(key)}>
          <Icon name={icon} />
          {label}
        </button>
      ))}
      {logoutButton}
    </>
  );

  return (
    <div className="view">
      <LiveBoard actions={actions} version={version} onOpen={openMeeting} />
      <History version={version} onOpen={openMeeting} />
      {notice}

      {opened === 'upcoming' && (
        <Modal title="Réunions à venir" icon="calendar" intro="Les prochaines réunions de l'entreprise, jour par jour : cliquez sur une réunion pour l'ouvrir." wide onClose={closeWindow}>
          <Upcoming onOpen={openMeeting} />
        </Modal>
      )}
      {opened === 'new' && (
        <Modal title="Nouvelle réunion" icon="plus" intro="Ici on simule l'agenda Teams : choisissez l'organisateur, les invités et l'horaire." onClose={closeWindow}>
          <NewMeeting onCreated={openMeeting} />
        </Modal>
      )}
      {opened === 'admin' && (
        <Modal title="Administration" icon="shield" intro="Gérez les accès et la liste noire des organisateurs." wide onClose={closeWindow}>
          <Admin user={user} />
        </Modal>
      )}
      {opened === 'meeting' && (
        <Modal key={meeting.id} title={meeting.title} icon="camera" intro="Tout sur cette réunion : le bot, le fichier écrit et la modification." wide onClose={closeWindow}>
          <MeetingDetail
            id={meeting.id}
            onTitle={(title) => setMeeting({ ...meeting, title })}
            onDeleted={closeWindow}
          />
        </Modal>
      )}
    </div>
  );
}

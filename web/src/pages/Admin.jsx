import { useState } from 'react';
import Tabs from '../components/Tabs.jsx';
import AdminUsers from './AdminUsers.jsx';
import AdminBlacklist from './AdminBlacklist.jsx';

// fenêtre admin : accès et liste noire
export default function Admin({ user }) {
  const [tab, setTab] = useState('access');

  return (
    <>
      <Tabs tabs={[['access', 'Accès'], ['blacklist', 'Liste noire']]} current={tab} onChange={setTab} />
      {tab === 'access' && <p className="lead">Choisissez le rôle de chaque compte : admin (tout), utilisateur (son espace) ou bloqué (plus d'accès).</p>}
      {tab === 'access' && <AdminUsers me={user} />}
      {tab === 'blacklist' && <p className="lead">Les organisateurs qui refusent le bot : personne ne peut faire enregistrer leurs réunions.</p>}
      {tab === 'blacklist' && <AdminBlacklist />}
    </>
  );
}

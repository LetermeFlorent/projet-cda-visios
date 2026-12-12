import { useState } from 'react';
import Tabs from '../components/Tabs.jsx';
import AdminUsers from './AdminUsers.jsx';
import AdminTeams from './AdminTeams.jsx';

// Onglet "Administration" : utilisateurs (F2), équipes, canaux et membres (F3, F4).
// Réservé à l'admin : l'API refuse aussi les autres (403), ceci évite juste une page vide.
export default function Admin({ user }) {
  const [tab, setTab] = useState('users');

  if (user.role !== 'admin') return <p>Réservé aux administrateurs.</p>;

  return (
    <>
      <Tabs tabs={[['users', 'Utilisateurs'], ['teams', 'Équipes']]} current={tab} onChange={setTab} />
      {tab === 'users' && <p className="lead">Créez un compte ou désactivez-le : un compte désactivé ne peut plus se connecter, ses réunions restent.</p>}
      {tab === 'users' && <AdminUsers />}
      {tab === 'teams' && <p className="lead">Cliquez sur le nom d'une équipe pour gérer ses canaux et ses membres.</p>}
      {tab === 'teams' && <AdminTeams />}
    </>
  );
}

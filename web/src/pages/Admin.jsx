import AdminUsers from './AdminUsers.jsx';
import AdminTeams from './AdminTeams.jsx';

// Page d'administration : utilisateurs (F2), équipes, canaux et membres (F3, F4).
export default function Admin() {
  return (
    <>
      <AdminUsers />
      <AdminTeams />
    </>
  );
}

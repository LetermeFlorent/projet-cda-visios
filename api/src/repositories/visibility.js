// R7 : un formateur ne voit que les réunions des équipes dont il est membre ; l'admin voit tout.
// Ce morceau de SQL est ajouté au WHERE des requêtes sur les réunions.
// Il attend deux valeurs : $1 = "l'utilisateur est admin" (true/false), $2 = son id.
// Une réunion hors de ses équipes n'est donc jamais lue : pour lui, elle n'existe pas (404).
const VISIBLE_TO_USER = `($1 OR c.team_id IN (SELECT team_id FROM team_member WHERE user_id = $2))`;

// Les deux premières valeurs à passer avec VISIBLE_TO_USER.
function visibilityValues(user) {
  return [user.role === 'admin', user.id];
}

module.exports = { VISIBLE_TO_USER, visibilityValues };

// R7 : on voit ses réunions, l'admin voit tout
// $1 = admin, $2 = id
const VISIBLE_TO_USER = `($1 OR m.organizer_id = $2
  OR EXISTS (SELECT 1 FROM meeting_guest g WHERE g.meeting_id = m.id AND g.user_id = $2))`;

function visibilityValues(user) {
  return [user.role === 'admin', user.id];
}

module.exports = { VISIBLE_TO_USER, visibilityValues };

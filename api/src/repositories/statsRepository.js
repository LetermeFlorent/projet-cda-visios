const { query } = require('../db');

// F11 : par équipe et par mois, le nombre de réunions et les minutes enregistrées par le bot.
// LEFT JOIN : une réunion sans bot compte quand même dans le nombre de réunions.
async function byTeamAndMonth(year) {
  return query(
    `SELECT t.name AS team_name,
            to_char(m.starts_at, 'YYYY-MM') AS month,
            count(DISTINCT m.id)::int AS meetings,
            round(coalesce(sum(extract(epoch FROM s.ended_at - s.started_at)), 0) / 60)::int AS recorded_minutes
     FROM meeting m
     JOIN channel c ON c.id = m.channel_id
     JOIN team t ON t.id = c.team_id
     LEFT JOIN bot_session s ON s.meeting_id = m.id AND s.status = 'done'
     WHERE extract(year FROM m.starts_at) = $1
     GROUP BY t.name, month
     ORDER BY month, t.name`,
    [year],
  );
}

module.exports = { byTeamAndMonth };

// jeton gardé dans localStorage
const TOKEN_KEY = 'token';

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function forgetToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// appel à l'api avec le jeton
export async function api(method, path, body) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  const response = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });

  // jeton refusé : retour à la connexion
  if (response.status === 401 && token) {
    forgetToken();
    window.location.reload();
  }
  // 204 = pas de contenu
  if (response.status === 204) return null;
  const data = response.headers.get('content-type')?.includes('json') ? await response.json() : null;
  if (!response.ok) {
    throw new Error(data?.error || 'Erreur inattendue.');
  }
  return data;
}

// date en français
export function formatDate(value) {
  return new Date(value).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
}

// états du bot en français
export const STATUS_LABELS = {
  planned: 'prévu',
  running: 'en cours',
  done: 'terminé',
  failed: 'échoué',
};

export function wantedLabel(m) {
  return [m.want_transcript && 'Texte', m.want_summary && 'résumé'].filter(Boolean).join(' + ').replace(/^r/, 'R');
}

export const PAID_BOT_NOTICE =
  "Bot simulé : les vrais bots d'enregistrement Teams sont des abonnements payants liés à l'entreprise, je ne peux pas les utiliser dans ce projet.";

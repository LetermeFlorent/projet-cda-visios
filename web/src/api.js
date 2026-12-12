// Le jeton de connexion est gardé dans le navigateur (localStorage),
// il reste donc valable si on recharge la page ou change d'onglet dans Teams.
const TOKEN_KEY = 'token';

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function forgetToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Une seule fonction pour parler à l'API Express.
// Le jeton part dans l'en-tête Authorization de chaque requête.
// Si l'API répond une erreur, on lance une erreur avec son message, que la page affiche.
export async function api(method, path, body) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  const response = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });

  // Jeton expiré ou refusé : on l'oublie et on recharge, la page de connexion s'affiche.
  if (response.status === 401 && token) {
    forgetToken();
    window.location.reload();
  }
  // 204 = réponse sans contenu (suppression, déconnexion).
  if (response.status === 204) return null;
  const data = response.headers.get('content-type')?.includes('json') ? await response.json() : null;
  if (!response.ok) {
    throw new Error(data?.error || 'Erreur inattendue.');
  }
  return data;
}

// Affiche une date de la base en français : "12/03/2026 14:00".
export function formatDate(value) {
  return new Date(value).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
}

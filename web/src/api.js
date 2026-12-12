// Une seule fonction pour parler à l'API Express.
// Le cookie de connexion part tout seul avec chaque requête (même adresse que le site).
// Si l'API répond une erreur, on lance une erreur avec son message, que la page affiche.
export async function api(method, path, body) {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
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

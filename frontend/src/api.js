// Appels à l'API PHP (api/v1). En développement, Vite transmet /api au serveur PHP (vite.config.js).

const BASE = '/api/v1'

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(BASE + path, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-Estadioso': '1' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.erreur ?? `Erreur ${response.status}`)
    error.status = response.status
    throw error
  }
  return data
}

export const api = {
  matchs: () => request('/matchs'),
  match: (id) => request(`/matchs/${id}`),
  places: (id) => request(`/matchs/${id}/places`),
  bloquer: (id, place) => request(`/matchs/${id}/blocages`, { method: 'POST', body: { place } }),
  liberer: (id, place) => request(`/matchs/${id}/blocages/${encodeURIComponent(place)}`, { method: 'DELETE' }),
  panier: () => request('/panier'),
  moi: () => request('/auth/moi'),
  inscription: (nom, email, motDePasse) =>
    request('/auth/inscription', { method: 'POST', body: { nom, email, mot_de_passe: motDePasse } }),
  connexion: (email, motDePasse) => request('/auth/connexion', { method: 'POST', body: { email, mot_de_passe: motDePasse } }),
  deconnexion: () => request('/auth/deconnexion', { method: 'POST' }),
  commander: (matchId) => request('/commandes', { method: 'POST', body: { match_id: matchId } }),
  // tout le panier, une commande par match
  payerPanier: () => request('/commandes', { method: 'POST', body: {} }),
  commandes: () => request('/commandes'),
}

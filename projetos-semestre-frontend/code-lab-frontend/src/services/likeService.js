import api from './api'

/** Alterna a curtida do usuário logado. Resposta: { liked, likesCount } (201 curtiu, 200 descurtiu). */
export function toggleLike(challengeId) {
  return api.post(`/challenges/${challengeId}/toggle-like`)
}

/** Estado atual da curtida (token opcional: visitante sempre recebe liked false). */
export function getLikeStatus(challengeId) {
  return api.get(`/challenges/${challengeId}/like-status`)
}

/** Desafios curtidos pelo usuário logado, do mais recentemente curtido para o mais antigo. */
export function getLikedChallenges() {
  return api.get('/liked-challenges')
}

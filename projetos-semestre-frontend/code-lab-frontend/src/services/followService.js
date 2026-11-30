import api from './api'
import { PAGE_SIZE } from '../config/constants'

/**
 * Alterna "seguir" do usuário logado em relação a `userId`.
 * Resposta: { isFollowing, followersCount } (201 passou a seguir, 200 deixou).
 */
export function toggleFollow(userId) {
  return api.post(`/users/${userId}/toggle-follow`)
}

/** Quem segue `userId` (pública), a relação mais recente primeiro. */
export function getFollowers(userId) {
  return api.get(`/users/${userId}/followers`)
}

/** Quem `userId` segue (pública), a relação mais recente primeiro. */
export function getFollowing(userId) {
  return api.get(`/users/${userId}/following`)
}

/** Uma página do feed de quem eu sigo (protegido). Resposta: { items, page, limit, hasMore }. */
export function getFollowingChallenges({ page = 1, limit = PAGE_SIZE } = {}) {
  return api.get('/following-challenges', { params: { page, limit } })
}

import api from './api'
import { PAGE_SIZE } from '../config/constants'

/**
 * Aula 15: as sete chamadas do painel de administração (todas em /api/admin, atrás
 * da guarda isAuthenticated + isAdmin da API).
 *
 * Nenhuma usa `silent: true`: as LEITURAS (GET) que falham são mostradas pela
 * própria tela, no lugar do conteúdo (o interceptor não dá toast de GET); as AÇÕES
 * (PATCH/DELETE) que falham viram toast no interceptor, e a tela só mostra o de
 * sucesso. Nenhum formulário aqui mostra o erro "dentro de si".
 *
 * Listas: a resposta é { items, page, limit, hasMore }, o mesmo formato dos feeds,
 * então todas servem ao usePaginatedList. `limit` undefined usa o PAGE_SIZE.
 */

/** Os sete números do Dashboard. */
export function getAdminDashboard() {
  return api.get('/admin/dashboard')
}

/** Denúncias por situação: 'pending' | 'reviewed' | 'all' (REPORT_FILTERS). */
export function getAdminReports(status = 'pending', page = 1, limit = PAGE_SIZE) {
  return api.get('/admin/reports', { params: { status, page, limit } })
}

/**
 * Marca a denúncia como revisada. SEM segundo argumento: a rota não lê corpo. Um
 * `null` ali seria enviado como o texto "null" em JSON, e o express.json() da API
 * recusaria com 400 (a mesma armadilha do logout da Aula 14).
 */
export function reviewAdminReport(id) {
  return api.patch(`/admin/reports/${id}/review`)
}

/** Usuários; `search` vazio = todos (o axios omite o parâmetro undefined). */
export function getAdminUsers(search = '', page = 1, limit = PAGE_SIZE) {
  return api.get('/admin/users', { params: { search: search || undefined, page, limit } })
}

/** Bloqueia (true) ou desbloqueia (false). O booleano vai como booleano no JSON. */
export function setUserBlocked(id, isBlocked) {
  return api.patch(`/admin/users/${id}/block`, { isBlocked })
}

/** Desafios, com o autor e o pendingReportsCount de cada um. */
export function getAdminChallenges(search = '', page = 1, limit = PAGE_SIZE) {
  return api.get('/admin/challenges', { params: { search: search || undefined, page, limit } })
}

/** Exclui o desafio pelo painel (qualquer dono). Apaga também tudo o que depende dele. */
export function deleteAdminChallenge(id) {
  return api.delete(`/admin/challenges/${id}`)
}

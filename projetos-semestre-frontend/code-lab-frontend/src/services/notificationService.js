import api from './api'
import { PAGE_SIZE } from '../config/constants'

/**
 * Aula 14: notificações da pessoa logada (todas as rotas exigem token).
 * As duas leituras (GET) que falham são da tela/da store, sem toast; marcar como
 * lida (PUT) que falha vira toast no interceptor, e a tela só desfaz a mudança.
 */

/** Uma página da lista, a mais nova primeiro: { items, page, limit, hasMore }. */
export function getNotifications(page = 1, limit = PAGE_SIZE) {
  return api.get('/notifications', { params: { page, limit } })
}

/** Só o número do sino: { unreadCount }. É o que o polling pergunta a cada 30 s. */
export function getUnreadCount() {
  return api.get('/notifications/unread-count')
}

/** Idempotente: { id, isRead: true, unreadCount } (o número já contado depois da escrita). */
export function markNotificationAsRead(id) {
  return api.put(`/notifications/${id}/read`)
}

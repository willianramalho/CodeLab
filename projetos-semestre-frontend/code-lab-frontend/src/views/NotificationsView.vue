<script setup>
/*
 * Aula 14 — Checagem de Alcançabilidade (antes de programar):
 *  - Notificações: sino na Navbar (todas as telas, só logado) e item da Sidebar;
 *  - Marcar como lida: botão na linha E clique na própria notificação;
 *  - Ir ao que gerou o aviso: clique no texto (desafio para curtir/comentar,
 *    perfil de quem agiu para seguir);
 *  - Ver as mais antigas / as novas: "Carregar mais notificações" no fim e
 *    "Atualizar" no topo.
 * Lacuna conhecida (decisão de escopo): esta LISTA não se atualiza sozinha; só o
 * NÚMERO do sino tem polling.
 */
import { reactive } from 'vue'
import { getNotifications, markNotificationAsRead } from '../services/notificationService'
import { usePaginatedList } from '../composables/usePaginatedList'
import { useNotificationsStore } from '../stores/notifications'
import { runOptimistic } from '../utils/optimistic'
import { getProfilePhotoUrl } from '../utils/media'
import { formatFullDate, formatRelativeDate } from '../utils/format'
import { NOTIFICATION_TEXT } from '../config/constants'
import BaseButton from '../components/base/BaseButton.vue'

const notificationsStore = useNotificationsStore()

// O composable chama a função com { page, limit } (o mesmo contrato do Feed); o
// service recebe os dois números soltos: getNotifications(page, limit).
const { items, hasMore, isLoading, error, loadMore, reload } = usePaginatedList(
  ({ page, limit }) => getNotifications(page, limit),
)

// "Atualizar": a lista volta à página 1 (traz as novas) e o sino é conferido junto.
function refreshAll() {
  reload()
  notificationsStore.refresh()
}

// A "cerca" POR LINHA: ids com requisição no ar. Um Set reativo (o Vue enxerga
// add/delete/has). Clique duplo na mesma linha = UMA requisição; outras linhas
// continuam livres.
const busyIds = reactive(new Set())

// O quarto caso do runOptimistic (curtir, seguir, caixa do "Salvar" e agora esta),
// sem mudar nada em utils/optimistic.js: muda só O QUE se altera na tela e QUAL
// requisição sai.
function markAsRead(notification) {
  if (notification.isRead || busyIds.has(notification.id)) return
  busyIds.add(notification.id)

  runOptimistic({
    // Na hora: a linha perde o destaque e o sino perde 1 (nunca abaixo de 0).
    apply: () => {
      notification.isRead = true
      notificationsStore.setUnreadCount(Math.max(0, notificationsStore.unreadCount - 1))
      // O desfazer é a OPERAÇÃO INVERSA (+1 sobre o número de AGORA), e não "volte
      // ao número que eu vi": com duas linhas falhando juntas (5 → 4 → 3), cada
      // desfazer soma 1 e o sino volta a 5. Voltando "ao que vi", a primeira poria 5
      // e a segunda poria 4 — errado. E o polling pode ter mudado o número no meio.
      return () => {
        notification.isRead = false
        notificationsStore.setUnreadCount(notificationsStore.unreadCount + 1)
      }
    },
    // A "receita" da requisição: só é chamada pelo runOptimistic, depois do apply.
    request: () => markNotificationAsRead(notification.id),
    // O servidor manda: acerta a linha e entrega à store o número que ELE contou.
    confirm: (data) => {
      notification.isRead = data.isRead
      notificationsStore.setUnreadCount(data.unreadCount)
    },
  }).finally(() => busyIds.delete(notification.id))
  // Sem toast.error aqui: o toast de erro do PUT é do interceptor (services/api.js).
}

// Para onde o texto leva: seguir → perfil de quem seguiu; curtir/comentar → o desafio.
function targetOf(notification) {
  if (notification.type === 'follow' || !notification.challenge) {
    return { name: 'public-profile', params: { username: notification.Actor.username } }
  }
  return { name: 'challenge-detail', params: { id: notification.challenge.id } }
}
</script>

<template>
  <div class="p-4 notifications-page">
    <div class="d-flex align-items-center justify-content-between gap-2 mb-4">
      <h1 class="h3 mb-0">Notificações</h1>
      <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="isLoading" @click="refreshAll">
        <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Atualizar
      </button>
    </div>

    <!-- Ordem: carregando → erro → conteúdo (vazio ou lista). Com itens já na tela,
         o "Carregar mais" mostra o próprio spinner e a lista continua visível. -->
    <p v-if="isLoading && items.length === 0" class="text-muted">Carregando notificações...</p>

    <div v-else-if="error && items.length === 0" class="alert alert-danger d-flex align-items-center gap-2" role="alert">
      <span>{{ error }}</span>
      <button type="button" class="btn btn-sm btn-outline-danger ms-auto" @click="reload">Tentar novamente</button>
    </div>

    <div v-else-if="items.length === 0" class="text-muted notifications-empty">
      <i class="bi bi-bell-slash fs-2 d-block mb-2" aria-hidden="true"></i>
      <p class="mb-1">Você ainda não tem notificações.</p>
      <p class="small mb-0">
        Quando alguém curtir ou comentar um dos seus desafios, ou começar a seguir você, o aviso aparece aqui.
        Envie um desafio pelo botão "Enviar Desafio" no topo da página.
      </p>
    </div>

    <template v-else>
      <ul class="list-group notification-list">
        <li
          v-for="notification in items"
          :key="notification.id"
          class="list-group-item d-flex align-items-center gap-3 notification-item"
          :class="{ 'is-unread': !notification.isRead }"
        >
          <img
            :src="getProfilePhotoUrl(notification.Actor.profilePicture)"
            alt=""
            class="rounded-circle flex-shrink-0"
            width="40"
            height="40"
            style="object-fit: cover"
          />

          <div class="flex-grow-1 min-w-0">
            <!-- Clicar no texto navega (perfil ou desafio) E marca como lida. -->
            <router-link :to="targetOf(notification)" class="notification-text" @click="markAsRead(notification)">
              <span class="notification-actor">@{{ notification.Actor.username }}</span>
              {{ NOTIFICATION_TEXT[notification.type] }}<template v-if="notification.challenge">:
                <span class="notification-challenge">"{{ notification.challenge.title }}"</span></template>
            </router-link>
            <div class="small text-muted" :title="formatFullDate(notification.createdAt)">
              {{ formatRelativeDate(notification.createdAt) }}
              <span v-if="!notification.isRead" class="visually-hidden">(não lida)</span>
            </div>
          </div>

          <!-- Marca SEM sair da tela. Some quando a linha fica lida. -->
          <button
            v-if="!notification.isRead"
            type="button"
            class="btn btn-sm btn-outline-secondary flex-shrink-0"
            :disabled="busyIds.has(notification.id)"
            @click="markAsRead(notification)"
          >
            <i class="bi bi-check2 me-1" aria-hidden="true"></i>Marcar como lida
          </button>
        </li>
      </ul>

      <div v-if="error" class="alert alert-danger mt-3" role="alert">{{ error }}</div>

      <div class="text-center mt-4">
        <BaseButton v-if="hasMore" type="button" variant="outline-secondary" :loading="isLoading" @click="loadMore">
          Carregar mais notificações
        </BaseButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.notifications-page {
  max-width: 820px;
}

/* Não lida: fundo da cor de marca clarinha, uma barra à esquerda e o texto em negrito. */
.notification-item.is-unread {
  background-color: var(--brand-color-light);
  border-left: 4px solid var(--brand-color);
}

.notification-item.is-unread .notification-text {
  font-weight: 600;
}

.notification-text {
  color: inherit;
  text-decoration: none;
}

.notification-text:hover .notification-actor,
.notification-text:focus .notification-actor {
  text-decoration: underline;
}

.notification-actor {
  color: var(--brand-color-dark);
  font-weight: 600;
}

.notifications-empty {
  padding: 2rem 0;
}

.min-w-0 {
  min-width: 0;
}
</style>

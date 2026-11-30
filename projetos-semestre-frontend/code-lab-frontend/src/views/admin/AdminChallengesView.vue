<script setup>
import { ref } from 'vue'
import { deleteAdminChallenge, getAdminChallenges } from '../../services/adminService'
import { usePaginatedList } from '../../composables/usePaginatedList'
import { useDebouncedValue } from '../../composables/useDebouncedValue'
import { useToast } from '../../composables/useToast'
import { fileExtension } from '../../utils/format'
import { SEARCH } from '../../config/constants'
import ConfirmModal from '../../components/ConfirmModal.vue'
import BaseButton from '../../components/base/BaseButton.vue'

const toast = useToast()

// A mesma busca da aba Usuários: o watch é no termo atrasado (debounce).
const typedText = ref('')
const term = useDebouncedValue(typedText, SEARCH.DEBOUNCE_MS)

const { items: challenges, hasMore, isLoading, error, loadMore, loadFirstPage } = usePaginatedList(
  ({ page, limit }) => getAdminChallenges(term.value.trim(), page, limit),
  undefined,
  { watch: term },
)

function pendingLabel(count) {
  return `${count} ${count === 1 ? 'denúncia pendente' : 'denúncias pendentes'}`
}

// O interruptor do modal E o dado dele (como o userToBlock da aba Usuários).
const challengeToDelete = ref(null)
const isDeleting = ref(false)

// Espera o servidor: a linha só sai da lista DEPOIS do 200. Se a API recusar (sem
// rede...), a linha fica, o modal continua aberto e o toast de erro é do interceptor.
async function confirmDelete() {
  const target = challengeToDelete.value
  if (!target || isDeleting.value) return
  isDeleting.value = true

  try {
    const response = await deleteAdminChallenge(target.id)
    challenges.value = challenges.value.filter((challenge) => challenge.id !== target.id)
    toast.success(response.message)
    challengeToDelete.value = null
  } catch {
    // Vazio de propósito: o toast de erro do DELETE é do interceptor (services/api.js).
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <section aria-labelledby="admin-challenges-title">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <h2 id="admin-challenges-title" class="h5 mb-0">Desafios</h2>
      <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="isLoading" @click="loadFirstPage">
        <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Atualizar
      </button>
    </div>

    <!-- Fora do bloco de carregamento, para não perder o foco ao digitar. -->
    <form role="search" class="mb-3 admin-search" @submit.prevent>
      <label for="admin-challenges-search" class="visually-hidden">Buscar desafios pelo título</label>
      <div class="input-group">
        <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
        <input
          id="admin-challenges-search"
          v-model="typedText"
          type="search"
          class="form-control"
          placeholder="Buscar desafios pelo título..."
          autocomplete="off"
          :maxlength="100"
        />
      </div>
    </form>

    <p v-if="isLoading && challenges.length === 0" class="text-muted">Carregando desafios...</p>

    <div v-else-if="error && challenges.length === 0" class="alert alert-danger d-flex align-items-center gap-2" role="alert">
      <i class="bi bi-shield-exclamation" aria-hidden="true"></i>
      <span>{{ error }}</span>
      <button type="button" class="btn btn-sm btn-outline-danger ms-auto" @click="loadFirstPage">Tentar novamente</button>
    </div>

    <p v-else-if="challenges.length === 0" class="text-muted">
      {{ term.trim() ? `Nenhum desafio encontrado para "${term.trim()}".` : 'Nenhum desafio enviado ainda.' }}
    </p>

    <template v-else>
      <ul class="list-group">
        <li v-for="challenge in challenges" :key="challenge.id" class="list-group-item d-flex align-items-center gap-3">
          <router-link
            :to="{ name: 'challenge-detail', params: { id: challenge.id } }"
            class="admin-thumb"
            :aria-label="`Abrir o desafio ${challenge.title}`"
          >{{ fileExtension(challenge.sourceCode) || '</>' }}</router-link>

          <div class="flex-grow-1 min-w-0">
            <router-link :to="{ name: 'challenge-detail', params: { id: challenge.id } }" class="admin-row-title">
              {{ challenge.title }}
            </router-link>
            <div class="small text-muted">
              por
              <router-link :to="{ name: 'public-profile', params: { username: challenge.author.username } }">@{{ challenge.author.username }}</router-link>
              · {{ new Date(challenge.createdAt).toLocaleDateString('pt-BR') }}
              · {{ challenge.likesCount }} {{ challenge.likesCount === 1 ? 'curtida' : 'curtidas' }}
              · {{ challenge.commentsCount }} {{ challenge.commentsCount === 1 ? 'comentário' : 'comentários' }}
            </div>
            <span v-if="challenge.pendingReportsCount > 0" class="badge text-bg-danger mt-1">
              <i class="bi bi-flag-fill me-1" aria-hidden="true"></i>{{ pendingLabel(challenge.pendingReportsCount) }}
            </span>
          </div>

          <button type="button" class="btn btn-sm btn-outline-danger flex-shrink-0" @click="challengeToDelete = challenge">
            <i class="bi bi-trash me-1" aria-hidden="true"></i>Excluir
          </button>
        </li>
      </ul>

      <div v-if="error" class="alert alert-danger mt-3" role="alert">{{ error }}</div>

      <div class="text-center mt-4">
        <BaseButton v-if="hasMore" type="button" variant="outline-secondary" :loading="isLoading" @click="loadMore">
          Carregar mais desafios
        </BaseButton>
      </div>
    </template>

    <ConfirmModal
      v-if="challengeToDelete"
      title="Excluir desafio"
      :message="`Excluir “${challengeToDelete.title}”, de @${challengeToDelete.author.username}? Junto com ele serão apagados:`"
      confirm-label="Excluir desafio"
      :busy="isDeleting"
      @confirm="confirmDelete"
      @close="challengeToDelete = null"
    >
      <ul class="small mt-2 mb-2">
        <li>o arquivo de código-fonte;</li>
        <li>as curtidas e os comentários;</li>
        <li>as denúncias (inclusive as pendentes) e as notificações;</li>
        <li>a presença dele nas coleções de outras pessoas.</li>
      </ul>
      <p class="small fw-semibold text-danger mb-0">Essa ação não pode ser desfeita.</p>
    </ConfirmModal>
  </section>
</template>

<style scoped>
.min-w-0 {
  min-width: 0;
}
</style>

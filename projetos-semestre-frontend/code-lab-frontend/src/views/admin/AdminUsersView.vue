<script setup>
import { reactive, ref } from 'vue'
import { getAdminUsers, setUserBlocked } from '../../services/adminService'
import { usePaginatedList } from '../../composables/usePaginatedList'
import { useDebouncedValue } from '../../composables/useDebouncedValue'
import { useToast } from '../../composables/useToast'
import { useAuth } from '../../composables/useAuth'
import { getProfilePhotoUrl } from '../../utils/media'
import { SEARCH } from '../../config/constants'
import ConfirmModal from '../../components/ConfirmModal.vue'
import BaseButton from '../../components/base/BaseButton.vue'

const toast = useToast()
const { user: currentUser } = useAuth()

// O campo muda a cada tecla (typedText); a busca sai só depois de uma pausa (term).
// O watch é no TERM, não no typedText: senão cada tecla recarregaria a lista.
const typedText = ref('')
const term = useDebouncedValue(typedText, SEARCH.DEBOUNCE_MS)

const { items: users, hasMore, isLoading, error, loadMore, loadFirstPage } = usePaginatedList(
  ({ page, limit }) => getAdminUsers(term.value.trim(), page, limit),
  undefined,
  { watch: term },
)

// A cerca por linha (bloquear/desbloquear no ar).
const busyIds = reactive(new Set())

// O "interruptor" do modal E o dado dele: null = fechado; um usuário = aberto para ele.
const userToBlock = ref(null)

// Espera o servidor: o selo "Bloqueado" só aparece (ou some) com o que a API
// devolveu. O modal só fecha no SUCESSO: se a API recusar (sem rede, 403...), ele
// continua aberto com o toast do interceptor, e a pessoa tenta de novo ou cancela.
async function changeBlocked(user, isBlocked) {
  if (busyIds.has(user.id)) return
  busyIds.add(user.id)

  try {
    const response = await setUserBlocked(user.id, isBlocked)
    user.isBlocked = response.data.isBlocked
    toast.success(response.message)
    userToBlock.value = null
  } catch {
    // Vazio de propósito: o toast de erro é do interceptor (services/api.js).
  } finally {
    busyIds.delete(user.id)
  }
}
</script>

<template>
  <section aria-labelledby="admin-users-title">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <h2 id="admin-users-title" class="h5 mb-0">Usuários</h2>
      <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="isLoading" @click="loadFirstPage">
        <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Atualizar
      </button>
    </div>

    <!-- O campo fica FORA do bloco de carregamento: se ele estivesse dentro do v-if,
         seria desmontado a cada busca e a pessoa perderia o foco no meio da digitação. -->
    <form role="search" class="mb-3 admin-search" @submit.prevent>
      <label for="admin-users-search" class="visually-hidden">Buscar usuários por nome, username ou e-mail</label>
      <div class="input-group">
        <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
        <input
          id="admin-users-search"
          v-model="typedText"
          type="search"
          class="form-control"
          placeholder="Buscar por nome, @username ou e-mail..."
          autocomplete="off"
          :maxlength="100"
        />
      </div>
    </form>

    <p v-if="isLoading && users.length === 0" class="text-muted">Carregando usuários...</p>

    <div v-else-if="error && users.length === 0" class="alert alert-danger d-flex align-items-center gap-2" role="alert">
      <i class="bi bi-shield-exclamation" aria-hidden="true"></i>
      <span>{{ error }}</span>
      <button type="button" class="btn btn-sm btn-outline-danger ms-auto" @click="loadFirstPage">Tentar novamente</button>
    </div>

    <p v-else-if="users.length === 0" class="text-muted">
      {{ term.trim() ? `Nenhum usuário encontrado para "${term.trim()}".` : 'Nenhum usuário cadastrado.' }}
    </p>

    <template v-else>
      <ul class="list-group">
        <li v-for="user in users" :key="user.id" class="list-group-item d-flex align-items-center gap-3">
          <img
            :src="getProfilePhotoUrl(user.profilePicture)"
            alt=""
            width="44"
            height="44"
            class="rounded-circle border flex-shrink-0"
            style="object-fit: cover"
          />

          <div class="flex-grow-1 min-w-0">
            <div class="d-flex flex-wrap align-items-center gap-2">
              <router-link :to="{ name: 'public-profile', params: { username: user.username } }" class="admin-row-title">
                @{{ user.username }}
              </router-link>
              <span v-if="user.isAdmin" class="badge text-bg-primary">Admin</span>
              <span v-if="user.isBlocked" class="badge text-bg-danger">Bloqueado</span>
            </div>
            <div class="small text-muted text-truncate">
              <template v-if="user.fullName">{{ user.fullName }} · </template>{{ user.email }}
            </div>
            <div class="small text-muted">
              {{ user.challengesCount }} {{ user.challengesCount === 1 ? 'desafio' : 'desafios' }} ·
              desde {{ new Date(user.createdAt).toLocaleDateString('pt-BR') }}
            </div>
          </div>

          <!-- A ação certa para cada linha: a própria conta e outros administradores
               não têm botão (a API também recusaria: 400 e 403). -->
          <span v-if="user.id === currentUser?.id" class="small text-muted flex-shrink-0">Você</span>
          <span v-else-if="user.isAdmin" class="small text-muted flex-shrink-0">Administrador</span>
          <button
            v-else-if="user.isBlocked"
            type="button"
            class="btn btn-sm btn-outline-success flex-shrink-0"
            :disabled="busyIds.has(user.id)"
            @click="changeBlocked(user, false)"
          >
            <span v-if="busyIds.has(user.id)" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
            {{ busyIds.has(user.id) ? 'Salvando...' : 'Desbloquear' }}
          </button>
          <button
            v-else
            type="button"
            class="btn btn-sm btn-outline-danger flex-shrink-0"
            :disabled="busyIds.has(user.id)"
            @click="userToBlock = user"
          >
            <i class="bi bi-slash-circle me-1" aria-hidden="true"></i>Bloquear
          </button>
        </li>
      </ul>

      <div v-if="error" class="alert alert-danger mt-3" role="alert">{{ error }}</div>

      <div class="text-center mt-4">
        <BaseButton v-if="hasMore" type="button" variant="outline-secondary" :loading="isLoading" @click="loadMore">
          Carregar mais usuários
        </BaseButton>
      </div>
    </template>

    <!-- Um ÚNICO modal para a lista inteira; o v-if é o próprio userToBlock. -->
    <ConfirmModal
      v-if="userToBlock"
      title="Bloquear usuário"
      :message="`Bloquear @${userToBlock.username}? A pessoa sai da conta na próxima ação e não consegue entrar de novo até ser desbloqueada. Os desafios e comentários dela continuam no ar.`"
      confirm-label="Bloquear"
      :busy="busyIds.has(userToBlock.id)"
      @confirm="changeBlocked(userToBlock, true)"
      @close="userToBlock = null"
    />
  </section>
</template>

<style scoped>
.min-w-0 {
  min-width: 0;
}
</style>

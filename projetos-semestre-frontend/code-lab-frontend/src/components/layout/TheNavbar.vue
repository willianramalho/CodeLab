<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../../composables/useAuth'
import { useClickOutside } from '../../composables/useClickOutside'
import { useNotificationsStore } from '../../stores/notifications'
import { getProfilePhotoUrl } from '../../utils/media'

const router = useRouter()
const { user, isAuthenticated, logout } = useAuth()

// Aula 14: o sino. A Navbar está em todas as telas, então é ela quem liga e
// desliga o polling do contador (stores/notifications.js).
const notificationsStore = useNotificationsStore()
const unreadCount = computed(() => notificationsStore.unreadCount)
// O selo não cresce sem limite: de 100 para cima mostra "99+".
const badgeText = computed(() => (unreadCount.value > 99 ? '99+' : String(unreadCount.value)))
// O número vai também no nome acessível do link (o selo sozinho é só visual).
const bellLabel = computed(() => {
  const n = unreadCount.value
  if (n === 0) return 'Notificações'
  return `Notificações (${n} ${n === 1 ? 'não lida' : 'não lidas'})`
})

// Entrou na conta → liga; saiu → desliga (e zera). `immediate`: quem já chega
// logado (F5 com o token no localStorage) também liga ao montar a Navbar.
watch(
  isAuthenticated,
  (loggedIn) => {
    if (loggedIn) notificationsStore.startPolling()
    else notificationsStore.stopPolling()
  },
  { immediate: true },
)

// Se a Navbar sair da tela, o temporizador não pode ficar rodando sozinho.
onUnmounted(() => notificationsStore.stopPolling())

const menuOpen = ref(false)
const menuRoot = ref(null)

function closeMenu() {
  menuOpen.value = false
}

useClickOutside(menuRoot, closeMenu)

// Aula 13: barra de busca, visível para todos (visitante também busca). O
// Enter (ou a lupa) leva à tela de busca com o termo na URL; o campo é limpo
// porque, dali em diante, quem mostra o termo é o campo da própria SearchView.
const searchText = ref('')

function submitSearch() {
  const q = searchText.value.trim()
  if (!q) return // vazio: não faz nada
  router.push({ name: 'search', query: { q } })
  searchText.value = ''
}

async function handleLogout() {
  closeMenu()
  await logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="navbar navbar-expand-lg bg-brand">
    <div class="container">
      <router-link to="/" class="navbar-brand text-white fw-bold">Code-Lab</router-link>

      <form role="search" class="navbar-search d-flex" @submit.prevent="submitSearch">
        <label for="navbar-search-input" class="visually-hidden">Buscar desafios e pessoas</label>
        <div class="input-group input-group-sm">
          <input
            id="navbar-search-input"
            v-model="searchText"
            type="search"
            class="form-control"
            placeholder="Buscar..."
            autocomplete="off"
            maxlength="100"
          />
          <button type="submit" class="btn btn-light" aria-label="Buscar">
            <i class="bi bi-search" aria-hidden="true"></i>
          </button>
        </div>
      </form>

      <nav class="navbar-nav flex-row gap-3 ms-auto align-items-center">
        <router-link to="/" class="nav-link text-white">Início</router-link>

        <template v-if="isAuthenticated">
          <router-link :to="{ name: 'challenge-upload' }" class="nav-link text-white">
            <i class="bi bi-cloud-arrow-up me-1"></i>Enviar Desafio
          </router-link>

          <!-- Aula 14: o sino (só para quem está logado). Um link com aparência de
               botão; position-relative ancora o selo no canto superior direito. -->
          <router-link
            :to="{ name: 'notifications' }"
            class="btn btn-outline-light btn-sm position-relative notification-bell"
            :aria-label="bellLabel"
            :title="bellLabel"
          >
            <i class="bi bi-bell" aria-hidden="true"></i>
            <span
              v-if="unreadCount > 0"
              class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
              aria-hidden="true"
            >{{ badgeText }}</span>
          </router-link>

          <div ref="menuRoot" class="avatar-menu" @keydown.esc="closeMenu">
            <button
              type="button"
              class="btn p-0 border-0 d-flex align-items-center gap-2 text-white"
              aria-haspopup="menu"
              :aria-expanded="menuOpen"
              @click="menuOpen = !menuOpen"
            >
              <img
                :src="getProfilePhotoUrl(user?.profilePicture)"
                alt="Menu do usuário"
                class="rounded-circle border border-light"
                width="36"
                height="36"
                style="object-fit: cover"
              />
              <span>{{ user?.username }}</span>
            </button>

            <div v-if="menuOpen" class="avatar-menu-list" role="menu" @click="closeMenu">
              <router-link :to="{ name: 'my-profile' }" class="dropdown-item" role="menuitem">Editar Perfil</router-link>
              <router-link
                :to="{ name: 'public-profile', params: { username: user?.username } }"
                class="dropdown-item"
                role="menuitem"
              >Ver Perfil</router-link>
              <router-link :to="{ name: 'my-challenges' }" class="dropdown-item" role="menuitem">Meus Itens</router-link>
              <router-link :to="{ name: 'liked-challenges' }" class="dropdown-item" role="menuitem">
                <i class="bi bi-heart me-2" aria-hidden="true"></i>Curtidos
              </router-link>
              <!-- Aula 13 -->
              <router-link :to="{ name: 'my-collections' }" class="dropdown-item" role="menuitem">
                <i class="bi bi-collection me-2" aria-hidden="true"></i>Minhas Coleções
              </router-link>
              <button type="button" class="dropdown-item" role="menuitem" @click="handleLogout">Sair</button>
            </div>
          </div>
        </template>
        <template v-else>
          <router-link to="/login" class="nav-link text-white">Entrar</router-link>
          <router-link to="/register" class="nav-link text-white">Criar Conta</router-link>
        </template>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.notification-bell {
  line-height: 1;
  padding: 0.4rem 0.55rem;
}

.navbar-search {
  flex: 1 1 200px;
  max-width: 320px;
  margin: 0 1rem;
}
</style>

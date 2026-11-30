<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getPublicProfile } from '../../services/authService'
import { getFollowers, getFollowing } from '../../services/followService'
import { useAsyncData } from '../../composables/useAsyncData'
import { getProfilePhotoUrl } from '../../utils/media'

// Aula 11: UMA tela para DUAS rotas. Quem diz qual lista mostrar é a definição
// da rota (props: { kind: 'followers' } / { kind: 'following' } em router/index.js),
// não a URL nem um if por nome de rota.
const props = defineProps({
  kind: {
    type: String,
    required: true,
    validator: (value) => ['followers', 'following'].includes(value),
  },
})

const route = useRoute()

const isFollowers = computed(() => props.kind === 'followers')
const username = computed(() => route.params.username)

const emptyMessage = computed(() =>
  isFollowers.value
    ? `@${username.value} ainda não tem seguidores.`
    : `@${username.value} ainda não segue ninguém.`,
)

// Duas chamadas EM SEQUÊNCIA: a rota tem o username, mas a API das listas pede
// o id. Primeiro o perfil (username → id), depois a lista. O resultado volta no
// formato { data } que o useAsyncData espera.
async function loadList() {
  const profileResponse = await getPublicProfile(route.params.username)
  const listResponse = props.kind === 'followers'
    ? await getFollowers(profileResponse.data.id)
    : await getFollowing(profileResponse.data.id)
  return { data: { profile: profileResponse.data, people: listResponse.data } }
}

// Aula 12: trocar de aba (kind) ou de pessoa (username) reaproveita este mesmo
// componente; o watch recarrega a lista sem recarregar a página. O lastCallId do
// useAsyncData descarta a resposta de uma aba/pessoa anterior que chegue depois.
const { data, error, isLoading } = useAsyncData(loadList, {
  watch: () => [props.kind, route.params.username],
})

const profile = computed(() => data.value?.profile ?? null)
const people = computed(() => data.value?.people ?? [])
</script>

<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap align-items-baseline gap-2 mb-3">
      <h1 class="h4 mb-0">{{ isFollowers ? 'Seguidores' : 'Seguindo' }}</h1>
      <span class="text-muted">de @{{ username }}</span>
    </div>

    <router-link :to="{ name: 'public-profile', params: { username } }" class="d-inline-block mb-3">
      <i class="bi bi-arrow-left me-1" aria-hidden="true"></i>Voltar ao perfil
    </router-link>

    <!-- Abas: router-link (não botão), então a URL muda, o "voltar" do navegador
         funciona e a troca acontece sem recarregar a página. A aba ativa vem de
         `kind`, a mesma prop que decide a lista. -->
    <nav class="nav nav-tabs follow-tabs mb-3" aria-label="Seguidores e seguindo">
      <router-link
        :to="{ name: 'profile-followers', params: { username } }"
        class="nav-link"
        :class="{ active: isFollowers }"
        :aria-current="isFollowers ? 'page' : undefined"
      >
        Seguidores<template v-if="profile"> ({{ profile.followersCount }})</template>
      </router-link>
      <router-link
        :to="{ name: 'profile-following', params: { username } }"
        class="nav-link"
        :class="{ active: !isFollowers }"
        :aria-current="!isFollowers ? 'page' : undefined"
      >
        Seguindo<template v-if="profile"> ({{ profile.followingCount }})</template>
      </router-link>
    </nav>

    <p v-if="isLoading" class="text-muted">Carregando...</p>

    <div v-else-if="error" class="alert alert-danger follow-list" role="alert">{{ error }}</div>

    <p v-else-if="people.length === 0" class="text-muted">{{ emptyMessage }}</p>

    <ul v-else class="list-group follow-list">
      <li v-for="person in people" :key="person.id" class="list-group-item">
        <router-link :to="{ name: 'public-profile', params: { username: person.username } }" class="follow-list-item">
          <img :src="getProfilePhotoUrl(person.profilePicture)" alt="" class="follow-list-avatar border" />
          <span class="follow-list-text">
            <span class="d-block fw-semibold follow-list-name">{{ person.fullName || person.username }}</span>
            <span class="d-block small text-muted">@{{ person.username }}</span>
          </span>
        </router-link>
      </li>
    </ul>
  </div>
</template>

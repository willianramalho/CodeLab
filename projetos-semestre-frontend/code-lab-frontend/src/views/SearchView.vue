<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { search } from '../services/searchService'
import { useAsyncData } from '../composables/useAsyncData'
import { useDebouncedValue } from '../composables/useDebouncedValue'
import { SEARCH } from '../config/constants'
import { getProfilePhotoUrl } from '../utils/media'
import ChallengeCard from '../components/ChallengeCard.vue'

/**
 * Aula 13: busca com debounce e o termo na URL (?q=).
 *
 * Três "versões" do termo:
 *  - typedText: o que o campo mostra, muda a cada tecla;
 *  - term: a cópia atrasada (debounce); só muda depois de uma pausa;
 *  - normalizedTerm: term sem os espaços das pontas; é ele que busca e vai para a URL.
 *
 * Duas defesas, para dois problemas diferentes:
 *  - o debounce evita MUITAS requisições (uma por tecla);
 *  - o lastCallId do useAsyncData evita que uma resposta ATRASADA (de um termo
 *    antigo) sobrescreva a do termo atual.
 */
const route = useRoute()
const router = useRouter()

function queryFromUrl() {
  // ?q=a&q=b chega como array e ?q[x]=1 como objeto: só texto conta.
  return typeof route.query.q === 'string' ? route.query.q : ''
}

const typedText = ref(queryFromUrl())
const term = useDebouncedValue(typedText, SEARCH.DEBOUNCE_MS)
const normalizedTerm = computed(() => term.value.trim())
const isTooShort = computed(() => normalizedTerm.value.length < SEARCH.MIN_LENGTH)

const EMPTY = Object.freeze({ query: '', challenges: [], users: [] })

// Termo curto: nem pergunta ao servidor; devolve a resposta vazia já pronta, no
// mesmo formato { data } da API.
function load() {
  const q = normalizedTerm.value
  if (q.length < SEARCH.MIN_LENGTH) {
    return Promise.resolve({ data: { ...EMPTY, query: q } })
  }
  return search(q)
}

const { data: results, error, isLoading } = useAsyncData(load, { watch: normalizedTerm, initialData: EMPTY })

const hasResults = computed(() => results.value.challenges.length > 0 || results.value.users.length > 0)

// URL → campo: Voltar/Avançar, link colado ou a barra da Navbar trazendo outro
// ?q=. Só mexe no campo quando a URL diz algo DIFERENTE do que já está sendo
// buscado; senão, o próprio replace abaixo voltaria aqui e apagaria o que a
// pessoa está digitando.
watch(
  () => route.query.q,
  () => {
    const q = queryFromUrl()
    if (q !== normalizedTerm.value) typedText.value = q
  },
)

// Campo → URL: depois do debounce, o termo vai para ?q= com REPLACE (não push):
// cada pausa ao digitar não vira uma entrada no histórico, e Voltar sai da busca
// em vez de "desdigitar" palavra por palavra. F5 e o link copiado mantêm o termo.
watch(normalizedTerm, (q) => {
  if (q === queryFromUrl()) return
  router.replace({ query: q ? { q } : {} })
})

// Foco dado por código: quem chega pelo "Explorar" já pode digitar.
const inputRef = ref(null)
onMounted(() => inputRef.value?.focus())
</script>

<template>
  <div class="container py-4">
    <h1 class="h3 mb-3">Explorar</h1>

    <form role="search" class="mb-4" @submit.prevent>
      <label for="search-input" class="visually-hidden">Buscar desafios e pessoas</label>
      <div class="input-group">
        <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
        <input
          id="search-input"
          ref="inputRef"
          v-model="typedText"
          type="search"
          class="form-control"
          placeholder="Buscar desafios pelo título ou pessoas pelo nome..."
          autocomplete="off"
          :maxlength="100"
        />
      </div>
      <p v-if="normalizedTerm.length > 0 && isTooShort" class="form-text mb-0">
        Digite pelo menos {{ SEARCH.MIN_LENGTH }} letras para buscar.
      </p>
    </form>

    <p v-if="isLoading" class="text-muted">Buscando...</p>
    <div v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <template v-else-if="!isTooShort">
      <p v-if="!hasResults" class="text-muted">Nada encontrado para "{{ results.query }}".</p>

      <section v-if="results.users.length > 0" class="mb-4" aria-labelledby="search-people">
        <h2 id="search-people" class="h5">Pessoas</h2>
        <ul class="list-group">
          <li v-for="user in results.users" :key="user.id" class="list-group-item">
            <router-link
              :to="{ name: 'public-profile', params: { username: user.username } }"
              class="d-flex align-items-center gap-3 text-decoration-none text-reset"
            >
              <img
                :src="getProfilePhotoUrl(user.profilePicture)"
                alt=""
                width="40"
                height="40"
                class="rounded-circle border"
                style="object-fit: cover"
              />
              <span>
                <strong>@{{ user.username }}</strong>
                <span v-if="user.fullName" class="d-block small text-muted">{{ user.fullName }}</span>
              </span>
            </router-link>
          </li>
        </ul>
      </section>

      <section v-if="results.challenges.length > 0" aria-labelledby="search-challenges">
        <h2 id="search-challenges" class="h5">Desafios</h2>
        <div class="challenge-grid">
          <ChallengeCard v-for="challenge in results.challenges" :key="challenge.id" :challenge="challenge" />
        </div>
      </section>
    </template>
  </div>
</template>

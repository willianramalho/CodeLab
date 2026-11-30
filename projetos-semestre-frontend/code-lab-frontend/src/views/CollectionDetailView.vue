<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getCollectionById, removeChallengeFromCollection } from '../services/collectionService'
import { useAsyncData } from '../composables/useAsyncData'
import { useToast } from '../composables/useToast'
import ChallengeCard from '../components/ChallengeCard.vue'

/**
 * Aula 13: detalhe de uma coleção. Rota PÚBLICA (sem requiresAuth): a pública
 * abre para qualquer um; a privada só para a dona (a API responde 403 para os
 * outros). Erro de leitura (GET) não vira toast: aparece no lugar do conteúdo.
 */
const route = useRoute()
const toast = useToast()

const { data, error, errorStatus, isLoading } = useAsyncData(() => getCollectionById(route.params.id), {
  watch: () => route.params.id,
})

const collection = computed(() => data.value)
const isOwner = computed(() => !!collection.value?.isOwner)

// Um id por vez em remoção: o botão daquele card fica ocupado até a API responder.
const removingId = ref(null)

// "Remover da coleção" é PESSIMISTA: espera a API e só então tira o card.
// Diferente da caixa do modal "Salvar" (otimista), aqui o card SOME da tela:
// se sumisse na hora e a API falhasse, ele teria que "reaparecer" do nada.
async function removeChallenge(challenge) {
  const current = collection.value
  removingId.value = challenge.id
  try {
    const response = await removeChallengeFromCollection(current.id, challenge.id)
    current.challenges = current.challenges.filter((c) => c.id !== challenge.id)
    // O contador vem do servidor (a verdade), não de um "- 1" local.
    current.challengesCount = response.data.challengesCount
    toast.success('Desafio removido da coleção.')
  } catch (err) {
    // O toast de erro já foi mostrado pelo interceptor; o card continua. Só no
    // 404 ("não está na coleção", removido em outra aba) ele sai: a tela passa a
    // mostrar o que o servidor diz.
    if (err.status === 404) {
      current.challenges = current.challenges.filter((c) => c.id !== challenge.id)
    }
  } finally {
    removingId.value = null
  }
}

function countLabel(n) {
  return n === 1 ? '1 desafio' : `${n} desafios`
}
</script>

<template>
  <div class="container py-4">
    <p v-if="isLoading" class="text-muted">Carregando...</p>

    <!-- 403/404 NO LUGAR do conteúdo, com um caminho para sair. -->
    <div v-else-if="errorStatus === 403" class="text-center py-5">
      <i class="bi bi-lock-fill display-5 text-secondary" aria-hidden="true"></i>
      <h1 class="h4 mt-3">Esta coleção é privada</h1>
      <p class="text-muted">Só a dona da coleção pode ver o que tem dentro.</p>
      <router-link :to="{ name: 'landing' }" class="btn btn-outline-secondary">Voltar ao início</router-link>
    </div>

    <div v-else-if="errorStatus === 404 || errorStatus === 400" class="text-center py-5">
      <i class="bi bi-question-circle display-5 text-secondary" aria-hidden="true"></i>
      <h1 class="h4 mt-3">Coleção não encontrada</h1>
      <p class="text-muted">Ela pode ter sido excluída, ou o link está errado.</p>
      <router-link :to="{ name: 'landing' }" class="btn btn-outline-secondary">Voltar ao início</router-link>
    </div>

    <div v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <section v-else-if="collection">
      <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
        <h1 class="h3 mb-0">{{ collection.title }}</h1>
        <span v-if="collection.isPublic" class="badge text-bg-success">
          <i class="bi bi-globe me-1" aria-hidden="true"></i>Pública
        </span>
        <span v-else class="badge text-bg-secondary">
          <i class="bi bi-lock-fill me-1" aria-hidden="true"></i>Privada
        </span>
      </div>
      <p class="text-muted small mb-2">
        de
        <router-link :to="{ name: 'public-profile', params: { username: collection.owner.username } }">@{{ collection.owner.username }}</router-link>
        · {{ countLabel(collection.challengesCount) }}
      </p>
      <p v-if="collection.description" class="mb-4">{{ collection.description }}</p>
      <router-link v-if="isOwner" :to="{ name: 'my-collections' }" class="btn btn-sm btn-outline-secondary mb-4">
        <i class="bi bi-arrow-left me-1" aria-hidden="true"></i>Minhas Coleções
      </router-link>

      <!-- Estado vazio: a dona recebe uma instrução; o visitante, só a informação. -->
      <p v-if="collection.challenges.length === 0" class="text-muted">
        <template v-if="isOwner">
          Esta coleção ainda está vazia. Abra um desafio e use o botão
          <strong><i class="bi bi-bookmark" aria-hidden="true"></i> Salvar</strong> para adicioná-lo aqui.
        </template>
        <template v-else>Esta coleção ainda não tem nenhum desafio.</template>
      </p>

      <div v-else class="challenge-grid">
        <ChallengeCard v-for="challenge in collection.challenges" :key="challenge.id" :challenge="challenge">
          <!-- Só a dona vê o botão (conveniência de UI; a API devolve 403 para os outros). -->
          <template v-if="isOwner" #actions>
            <button
              type="button"
              class="btn btn-sm btn-outline-danger"
              :disabled="removingId === challenge.id"
              @click="removeChallenge(challenge)"
            >
              <span v-if="removingId === challenge.id" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
              <i v-else class="bi bi-bookmark-x" aria-hidden="true"></i>
              Remover da coleção
            </button>
          </template>
        </ChallengeCard>
      </div>
    </section>
  </div>
</template>

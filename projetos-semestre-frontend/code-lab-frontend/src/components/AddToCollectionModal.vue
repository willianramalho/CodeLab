<script setup>
import { ref } from 'vue'
import {
  getCollectionsStatus,
  addChallengeToCollection,
  removeChallengeFromCollection,
} from '../services/collectionService'
import { useAsyncData } from '../composables/useAsyncData'
import { runOptimistic } from '../utils/optimistic'
import BaseModal from './base/BaseModal.vue'

/**
 * Aula 13: o modal "Salvar". Uma caixa por coleção minha, já marcada conforme
 * o servidor (hasChallenge). Montado com v-if pelo pai: cada abertura busca o
 * status de novo.
 *
 *   <AddToCollectionModal v-if="showSave" v-model="showSave" :challenge-id="challenge.id" />
 */
const props = defineProps({
  challengeId: { type: [Number, String], required: true },
})
const open = defineModel({ type: Boolean, default: true })

const { data: collections, error, isLoading } = useAsyncData(() => getCollectionsStatus(props.challengeId), {
  initialData: [],
})

// A "cerca" por LINHA: ids das coleções com requisição no ar. Um Set novo a
// cada mudança (atribuir à ref é o que o Vue enxerga). Enquanto o id está aqui,
// a caixa fica :disabled, então dois cliques rápidos na mesma caixa geram UMA
// requisição; caixas de coleções diferentes continuam livres.
const pending = ref(new Set())

function setPending(id, isPending) {
  const next = new Set(pending.value)
  if (isPending) next.add(id)
  else next.delete(id)
  pending.value = next
}

function toggle(collection) {
  if (pending.value.has(collection.id)) return
  setPending(collection.id, true)

  // O estado de ANTES, numa variável local: é ele que decide adicionar ou
  // remover. Depois do apply, collection.hasChallenge já mostra o estado novo.
  const wasIn = collection.hasChallenge

  runOptimistic({
    // Otimista: a caixa e o contador mudam na hora; devolve o desfazer.
    apply: () => {
      const previousCount = collection.challengesCount
      collection.hasChallenge = !wasIn
      collection.challengesCount = Math.max(0, previousCount + (wasIn ? -1 : 1))
      return () => {
        collection.hasChallenge = wasIn
        collection.challengesCount = previousCount
      }
    },
    request: () =>
      wasIn
        ? removeChallengeFromCollection(collection.id, props.challengeId)
        : addChallengeToCollection(collection.id, props.challengeId),
    // O servidor só acerta o CONTADOR (o estado da caixa já é o pedido).
    confirm: (data) => {
      collection.challengesCount = data.challengesCount
    },
  }).finally(() => setPending(collection.id, false))
}

function countLabel(n) {
  return n === 1 ? '1 desafio' : `${n} desafios`
}
</script>

<template>
  <BaseModal v-model="open" title="Salvar em coleção">
    <p v-if="isLoading" class="text-muted mb-0">Carregando suas coleções...</p>
    <div v-else-if="error" class="alert alert-danger mb-0" role="alert">{{ error }}</div>

    <p v-else-if="collections.length === 0" class="text-muted mb-0">
      Você ainda não tem nenhuma coleção.
      <router-link :to="{ name: 'my-collections' }" @click="open = false">Criar a primeira</router-link>
    </p>

    <ul v-else class="list-unstyled mb-0 save-list">
      <li v-for="collection in collections" :key="collection.id" class="form-check py-1">
        <!-- :checked (só de ida) + @change, nunca v-model: quem muda o estado é o
             toggle (otimista, com desfazer), não a caixa sozinha. -->
        <input
          :id="`save-collection-${collection.id}`"
          type="checkbox"
          class="form-check-input"
          :checked="collection.hasChallenge"
          :disabled="pending.has(collection.id)"
          @change="toggle(collection)"
        />
        <label :for="`save-collection-${collection.id}`" class="form-check-label d-flex align-items-center gap-2">
          <span>{{ collection.title }}</span>
          <i v-if="!collection.isPublic" class="bi bi-lock-fill text-secondary" title="Privada" aria-hidden="true"></i>
          <span v-if="!collection.isPublic" class="visually-hidden">(privada)</span>
          <span class="text-muted small ms-auto">{{ countLabel(collection.challengesCount) }}</span>
        </label>
      </li>
    </ul>

    <template #footer>
      <router-link
        v-if="!isLoading && collections.length > 0"
        :to="{ name: 'my-collections' }"
        class="btn btn-link me-auto"
        @click="open = false"
      >Gerenciar coleções</router-link>
      <button type="button" class="btn btn-brand" @click="open = false">Concluir</button>
    </template>
  </BaseModal>
</template>

<style scoped>
.save-list {
  max-height: 50vh;
  overflow-y: auto;
}
</style>

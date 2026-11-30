<script setup>
/*
 * Aula 13 — Checagem de alcançabilidade (Seção 9 do enunciado):
 *  - Minhas Coleções: item "Minhas Coleções" no menu do avatar (TheNavbar, novo)
 *    e item da Sidebar (TheSidebar, novo), os dois para /my-collections;
 *  - Criar / excluir coleção: botão "Nova coleção" nesta tela (modal) e botão
 *    "Excluir" em cada cartão (modal de confirmação);
 *  - Detalhe da coleção: clique no cartão (stretched-link) → /collections/:id;
 *  - Salvar um desafio: botão "Salvar" no Detalhe do desafio (visitante → login
 *    → volta ao desafio);
 *  - Remover um desafio da coleção: botão em cada card do detalhe (só a dona);
 *  - Busca: barra da Navbar (Enter) e item "Explorar" da Sidebar (/search).
 * Lacuna conhecida (decisão de escopo): a coleção PÚBLICA de outra pessoa só é
 * alcançável por link; nenhuma tela lista as coleções públicas de alguém.
 */
import { ref } from 'vue'
import { getMyCollections, deleteCollection } from '../services/collectionService'
import { useAsyncData } from '../composables/useAsyncData'
import { useToast } from '../composables/useToast'
import CreateCollectionModal from '../components/CreateCollectionModal.vue'
import BaseModal from '../components/base/BaseModal.vue'
import BaseButton from '../components/base/BaseButton.vue'

// initialData: [] — a lista começa vazia, nunca null (o template lê .length).
const { data: collections, error, isLoading } = useAsyncData(() => getMyCollections(), { initialData: [] })

const toast = useToast()

// Dois controles de modal, independentes: criar e excluir.
const isCreating = ref(false)
const collectionToDelete = ref(null)
const isDeleting = ref(false)

// A nova coleção entra NO TOPO (a lista é da mais nova para a mais antiga), num
// array novo: nada de recarregar a lista inteira.
function onCreated(collection) {
  collections.value = [collection, ...collections.value]
  toast.success('Coleção criada.')
}

// O modal de excluir abre quando há uma coleção escolhida e fecha ao limpá-la.
function setDeleteModal(open) {
  if (!open) collectionToDelete.value = null
}

// Excluir ESPERA a API (pessimista): se falhar, o toast vermelho vem do
// interceptor e o modal continua aberto para tentar de novo.
async function confirmDelete() {
  const target = collectionToDelete.value
  isDeleting.value = true
  try {
    await deleteCollection(target.id)
    collections.value = collections.value.filter((c) => c.id !== target.id)
    collectionToDelete.value = null
    toast.success('Coleção excluída.')
  } catch (err) {
    // Toast de erro já mostrado pelo interceptor (services/api.js). 404: a
    // coleção já não existe (excluída em outra aba); some da lista também, senão
    // cada nova tentativa daria 404 de novo, sem saída.
    if (err.status === 404) {
      collections.value = collections.value.filter((c) => c.id !== target.id)
      collectionToDelete.value = null
    }
  } finally {
    isDeleting.value = false
  }
}

function countLabel(n) {
  return n === 1 ? '1 desafio' : `${n} desafios`
}
</script>

<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <h1 class="h3 mb-0">Minhas Coleções</h1>
      <button type="button" class="btn btn-brand" @click="isCreating = true">
        <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Nova coleção
      </button>
    </div>

    <p v-if="isLoading" class="text-muted">Carregando...</p>
    <div v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <div v-else-if="collections.length === 0" class="text-muted">
      <p class="mb-1">Você ainda não tem nenhuma coleção.</p>
      <p class="mb-0">
        Clique em <strong>Nova coleção</strong> para criar a primeira e depois use o botão
        <strong><i class="bi bi-bookmark" aria-hidden="true"></i> Salvar</strong> na página de um desafio.
      </p>
    </div>

    <template v-else>
      <p class="text-muted small">{{ collections.length === 1 ? '1 coleção' : `${collections.length} coleções` }}</p>
      <div class="challenge-grid">
        <!-- .card já é position: relative; o ::after do stretched-link cobre o
             cartão inteiro (z-index 1). O "Excluir" fica POR CIMA dele com
             position-relative + z-2, senão o clique iria para o link. -->
        <article v-for="collection in collections" :key="collection.id" class="card collection-card h-100">
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <h2 class="h6 mb-0 text-truncate">
                <router-link
                  :to="{ name: 'collection-detail', params: { id: collection.id } }"
                  class="stretched-link collection-card-title"
                >{{ collection.title }}</router-link>
              </h2>
              <span v-if="collection.isPublic" class="badge text-bg-success">
                <i class="bi bi-globe me-1" aria-hidden="true"></i>Pública
              </span>
              <span v-else class="badge text-bg-secondary">
                <i class="bi bi-lock-fill me-1" aria-hidden="true"></i>Privada
              </span>
            </div>
            <p v-if="collection.description" class="small text-muted mb-2 collection-card-description">{{ collection.description }}</p>
            <p class="small text-muted mb-3">
              <i class="bi bi-collection me-1" aria-hidden="true"></i>{{ countLabel(collection.challengesCount) }}
            </p>
            <div class="mt-auto">
              <button
                type="button"
                class="btn btn-sm btn-outline-danger position-relative z-2"
                :aria-label="`Excluir a coleção ${collection.title}`"
                @click="collectionToDelete = collection"
              >
                <i class="bi bi-trash" aria-hidden="true"></i> Excluir
              </button>
            </div>
          </div>
        </article>
      </div>
    </template>

    <CreateCollectionModal v-model="isCreating" @created="onCreated" />

    <BaseModal
      :model-value="collectionToDelete !== null"
      title="Excluir coleção"
      :busy="isDeleting"
      @update:model-value="setDeleteModal"
    >
      <p class="mb-0">
        Tem certeza que deseja excluir <strong>{{ collectionToDelete?.title }}</strong>?
        Os desafios continuam existindo; só a coleção é apagada.
      </p>
      <template #footer>
        <button type="button" class="btn btn-outline-secondary" :disabled="isDeleting" @click="collectionToDelete = null">Cancelar</button>
        <BaseButton type="button" variant="danger" :loading="isDeleting" @click="confirmDelete">Excluir</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.collection-card-title {
  color: inherit;
  text-decoration: none;
}

.collection-card:hover .collection-card-title {
  color: var(--brand-color);
}

.collection-card-description {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>

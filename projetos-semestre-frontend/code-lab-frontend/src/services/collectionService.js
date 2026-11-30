import api from './api'

/**
 * Aula 13: coleções pessoais de Desafios ("Minhas Coleções").
 * Leituras (GET) que falham são mostradas pela TELA; ações (POST/DELETE) que
 * falham viram toast no interceptor; o formulário de criação é `silent` (o erro
 * aparece dentro do modal).
 */

/** As minhas coleções, da mais nova para a mais antiga. */
export function getMyCollections() {
  return api.get('/my-collections')
}

/** Cria uma coleção. `silent`: é um FORMULÁRIO; o erro aparece no próprio modal. */
export function createCollection({ title, description, isPublic }) {
  return api.post('/collections', { title, description, isPublic }, { silent: true })
}

/** Detalhe público (a API usa optionalAuth): 403 se privada de outra pessoa, 404 se não existe. */
export function getCollectionById(id) {
  return api.get(`/collections/${id}`)
}

export function deleteCollection(id) {
  return api.delete(`/collections/${id}`)
}

/** Adiciona: o id do desafio vai no CORPO. 201 = adicionado, 200 = já estava. */
export function addChallengeToCollection(collectionId, challengeId) {
  return api.post(`/collections/${collectionId}/challenges`, { challengeId })
}

/** Remove: o id do desafio vai na URL (DELETE não tem corpo). */
export function removeChallengeFromCollection(collectionId, challengeId) {
  return api.delete(`/collections/${collectionId}/challenges/${challengeId}`)
}

/** As minhas coleções, cada uma com `hasChallenge` (o modal "Salvar"). */
export function getCollectionsStatus(challengeId) {
  return api.get(`/challenges/${challengeId}/collections-status`)
}

import api from './api'

/** Comentários de um Desafio (rota pública), do mais novo para o mais antigo. */
export function getComments(challengeId) {
  return api.get(`/challenges/${challengeId}/comments`)
}

/**
 * Publica um comentário (logado); o corpo é JSON, não precisa de multipart.
 * Aula 12: `silent` porque é um FORMULÁRIO (o CommentSection mostra o erro
 * embaixo do campo); sem isso o mesmo erro apareceria duas vezes.
 */
export function createComment(challengeId, content) {
  return api.post(`/challenges/${challengeId}/comments`, { content }, { silent: true })
}

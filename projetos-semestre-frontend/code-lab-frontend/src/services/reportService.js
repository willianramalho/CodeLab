import api from './api'

/**
 * Aula 14: denunciar um desafio. `silent: true` no TERCEIRO argumento (em post o
 * segundo é o corpo): o modal é um formulário e mostra o erro da API dentro dele
 * ("Você já denunciou este desafio.", sem rede...). Sem o `silent`, o interceptor
 * também mostraria um toast, e o aviso apareceria duas vezes.
 */
export function reportChallenge(challengeId, reason) {
  return api.post(`/challenges/${challengeId}/report`, { reason }, { silent: true })
}

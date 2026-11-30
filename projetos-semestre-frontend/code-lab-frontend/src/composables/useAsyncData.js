import { ref, watch as watchSource } from 'vue'
import { MESSAGES } from '../config/constants'

/**
 * Aula 12: o esqueleto de "tela que lê dados ao montar" num lugar só:
 * carregando → dados OU erro, sem try/catch/finally em cada tela.
 *
 *   const { data, error, isLoading } = useAsyncData(() => getChallengeById(route.params.id), {
 *     watch: () => route.params.id,
 *   })
 *
 * Recebe uma FUNÇÃO (`() => chamada()`), não o resultado de `chamada()`:
 * `chamada()` dispararia a requisição uma vez só, na hora em que a linha roda,
 * e entregaria uma Promise já em andamento. Com a função, o composable decide
 * QUANDO chamar, e pode chamar de novo (watch, "Tentar novamente") lendo os
 * valores atuais (o id da rota de agora, não o do primeiro carregamento).
 *
 * A função deve devolver a resposta da API ({ success, message, data });
 * `data` recebe o `.data` dela.
 *
 * Opções:
 * - watch: fonte observada (ex.: () => route.params.id). Mudou → carrega de novo;
 * - immediate: carrega já (padrão true);
 * - initialData: valor de `data` antes e durante cada carregamento (padrão null).
 *   Ex.: `initialData: []` numa lista, para o template nunca ler `.length` de null.
 *
 * Aula 13: além da mensagem (`error`), devolve `errorStatus` (o status HTTP que o
 * interceptor normalizou; null sem resposta/sem erro). Serve para a tela escolher
 * o que mostrar ("coleção privada" para 403, "não encontrada" para 404).
 */
export function useAsyncData(fetcher, { watch: source, immediate = true, initialData = null } = {}) {
  // Cópia nova a cada uso: a tela pode mexer na lista (ex.: unshift de um
  // comentário novo) e isso não pode "sujar" o valor inicial do próximo reset.
  const freshInitial = () => (Array.isArray(initialData) ? [...initialData] : initialData)
  const data = ref(freshInitial())
  const error = ref('')
  const errorStatus = ref(null)
  // Já começa "carregando" se vai buscar ao montar: evita piscar o estado vazio.
  const isLoading = ref(immediate)

  // Corrida entre respostas: cada chamada ganha um número, e só a MAIS RECENTE
  // pode escrever na tela. Trocando rápido de perfil (A → B), a resposta de A
  // pode chegar depois da de B; sem esse controle a tela mostraria A com a URL
  // de B.
  let lastCallId = 0

  async function execute() {
    const callId = ++lastCallId
    isLoading.value = true
    error.value = ''
    errorStatus.value = null
    data.value = freshInitial()

    try {
      const response = await fetcher()
      if (callId !== lastCallId) return
      data.value = response.data
    } catch (err) {
      if (callId !== lastCallId) return
      error.value = err.message || MESSAGES.LOAD_ERROR
      errorStatus.value = err.status ?? null
    } finally {
      if (callId === lastCallId) isLoading.value = false
    }
  }

  if (source) {
    watchSource(source, execute, { immediate })
  } else if (immediate) {
    execute()
  }

  return { data, error, errorStatus, isLoading, execute }
}

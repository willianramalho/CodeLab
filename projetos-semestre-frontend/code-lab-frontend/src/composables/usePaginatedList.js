import { ref, watch } from 'vue'
import { MESSAGES, PAGE_SIZE } from '../config/constants'

/**
 * Aula 12: lista paginada com "Carregar mais" (Feed e Feed Seguindo).
 *
 *   const { items, hasMore, isLoading, error, loadMore } = usePaginatedList(
 *     ({ page, limit }) => getFeed({ page, limit }),
 *   )
 *
 * Como no useAsyncData, recebe uma FUNÇÃO (a "receita"): o composable chama de
 * novo a cada página, com o número da próxima. A API devolve
 * { items, page, limit, hasMore }. O tamanho de página (2º parâmetro) vem de
 * PAGE_SIZE (config/constants.js) quando não é informado (ou é `undefined`).
 *
 * Aula 15: o 3º parâmetro, `{ watch: source }`. Quando a fonte muda (o filtro das
 * Denúncias, o termo da busca de Usuários), a lista RECOMEÇA da página 1 lendo o
 * valor novo (a receita lê `filtro.value` na hora de cada chamada):
 *
 *   const statusFilter = ref('pending')
 *   usePaginatedList(({ page, limit }) => getAdminReports(statusFilter.value, page, limit),
 *     undefined, { watch: statusFilter })
 *
 * A guarda contra a resposta VELHA: cada loadFirstPage ganha um número
 * (lastCallId), e só a resposta da chamada mais recente pode escrever na tela.
 * Trocando o filtro de "Pendentes" para "Todas" e logo para "Revisadas", a resposta
 * de "Todas" pode chegar por último; sem a guarda, a tela mostraria a lista de
 * "Todas" com o botão "Revisadas" marcado.
 */
export function usePaginatedList(fetchPage, pageSize = PAGE_SIZE, { watch: source = null, immediate = true } = {}) {
  const items = ref([])
  const page = ref(0)
  const hasMore = ref(true)
  const isLoading = ref(false)
  const error = ref('')

  let lastCallId = 0

  // Recomeça do zero: página 1, lista nova. Cada chamada sobe o lastCallId, então
  // QUALQUER resposta anterior ainda no ar (outra primeira página ou um "Carregar
  // mais") é descartada quando chegar: o teste está no try, no catch e no finally.
  async function loadFirstPage() {
    const callId = ++lastCallId
    items.value = []
    page.value = 0
    hasMore.value = true
    isLoading.value = true
    error.value = ''

    try {
      const response = await fetchPage({ page: 1, limit: pageSize })
      if (callId !== lastCallId) return
      items.value = response.data.items
      page.value = response.data.page
      hasMore.value = response.data.hasMore
    } catch (err) {
      if (callId !== lastCallId) return
      error.value = err.message || MESSAGES.LOAD_ERROR
    } finally {
      if (callId === lastCallId) isLoading.value = false
    }
  }

  // A próxima página. NÃO sobe o lastCallId: guarda o valor do início e, se ele
  // mudou enquanto a resposta viajava (o filtro trocou → loadFirstPage), a página
  // velha é descartada em vez de ser emendada na lista nova.
  async function loadMore() {
    if (isLoading.value || !hasMore.value) return // clique repetido em "Carregar mais"
    const callId = lastCallId
    isLoading.value = true
    error.value = ''

    try {
      const response = await fetchPage({ page: page.value + 1, limit: pageSize })
      if (callId !== lastCallId) return
      items.value.push(...response.data.items)
      page.value = response.data.page
      hasMore.value = response.data.hasMore
    } catch (err) {
      if (callId !== lastCallId) return
      error.value = err.message || MESSAGES.LOAD_ERROR
    } finally {
      if (callId === lastCallId) isLoading.value = false
    }
  }

  if (source) watch(source, loadFirstPage)
  if (immediate) loadFirstPage()

  // `reload` (Aula 14, "Atualizar" das Notificações) é o mesmo loadFirstPage.
  return { items, page, hasMore, isLoading, error, loadFirstPage, loadMore, reload: loadFirstPage }
}

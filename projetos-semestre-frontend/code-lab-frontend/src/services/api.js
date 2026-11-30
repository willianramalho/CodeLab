/**
 * Instância única e configurada do Axios — o único arquivo do projeto que
 * importa 'axios' diretamente. Todo o resto do front importa `api` a partir
 * daqui, nunca `axios` diretamente.
 *
 * O interceptor de resposta abaixo normaliza QUALQUER erro (validação,
 * autenticação ou rede) no mesmo formato { message, errors, status },
 * para que nenhuma tela precise tratar erro do seu próprio jeito:
 *
 * - Sucesso ((response) => response.data): "descasca" um nível — cada
 *   chamada feita através de `api` já recebe diretamente { success, message,
 *   data }, sem precisar escrever `response.data` toda vez.
 * - error.response: a API respondeu, mas com um status de erro (4xx/5xx).
 *   O erro já formatado pelo nosso apiResponse.js (back-end) é reaproveitado.
 * - error.request: a requisição foi enviada, mas nenhuma resposta chegou
 *   (API fora do ar, ou sem conexão) — não existe error.response.data para
 *   ler, por isso a mensagem é genérica.
 * - else: erro raro, na própria montagem da requisição (configuração inválida).
 *
 * Aula 12 — QUEM avisa o usuário (notifyIfNeeded, abaixo):
 * - AÇÃO que falha (POST/PUT/DELETE: curtir, seguir, excluir) vira toast aqui,
 *   num lugar só, salvo se a chamada pediu `silent: true`;
 * - LEITURA que falha (GET) é da TELA: ela mostra o erro no próprio lugar do
 *   conteúdo (useAsyncData/usePaginatedList), com contexto;
 * - FORMULÁRIO que falha (login, cadastro, edição de perfil, envio/edição de
 *   desafio, comentário) usa `silent: true` e mostra o erro dentro do form;
 * - 401 leva ao login (sessão expirada/inválida), sem toast.
 * "Toast para todo erro" duplicaria avisos (form + toast) e tiraria o erro de
 * leitura do lugar onde ele faz sentido.
 */

import axios from 'axios'
import { MESSAGES, STORAGE_KEYS } from '../config/constants'
import { useToast } from '../composables/useToast'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Interceptor de requisição: anexa o token no header Authorization sempre
 * que existir um. O token é lido diretamente do localStorage (e não da
 * store de autenticação) para evitar uma dependência circular: a store
 * chama métodos deste arquivo (api.js) para fazer login/logout, então este
 * arquivo não pode importar a store de volta.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/**
 * Decide se um erro já normalizado vira toast. `config` é a configuração da
 * chamada: o Axios a devolve em error.config, inclusive opções nossas como
 * `silent` (ex.: api.post(url, dados, { silent: true })).
 */
function notifyIfNeeded(config, normalizedError) {
  if (config?.silent) return // formulário: o erro aparece no próprio form
  if (normalizedError.status === 401) return // tratado abaixo: vai para o login
  if ((config?.method || 'get').toLowerCase() === 'get') return // leitura: é da tela

  useToast().error(normalizedError.message)
}

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let normalizedError

    if (error.response) {
      // A API respondeu, mas com um status de erro (4xx ou 5xx)
      const apiError = error.response.data || {}

      if (error.response.status === 401) {
        // Sessão expirada/inválida: limpa a sessão e força o logout.
        // Usa window.location (em vez de importar o router aqui) pelo mesmo
        // motivo do token acima: importar o router importaria a store, que
        // importa o authService, que importa este próprio arquivo de volta.
        localStorage.removeItem(STORAGE_KEYS.TOKEN)
        localStorage.removeItem(STORAGE_KEYS.USER)
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
      }

      normalizedError = {
        message: apiError.message || MESSAGES.REQUEST_ERROR,
        errors: apiError.errors || [],
        status: error.response.status,
      }
    } else if (error.request) {
      // A requisição foi enviada, mas nenhuma resposta chegou (API fora do ar, sem rede)
      normalizedError = { message: MESSAGES.NETWORK_ERROR, errors: [], status: null }
    } else {
      // Erro ao montar a própria requisição (configuração inválida, por exemplo)
      normalizedError = { message: MESSAGES.SETUP_ERROR, errors: [], status: null }
    }

    notifyIfNeeded(error.config, normalizedError)
    return Promise.reject(normalizedError)
  }
)

export default api

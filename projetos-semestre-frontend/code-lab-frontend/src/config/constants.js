/**
 * Aula 12: os números e textos que antes estavam espalhados pelas telas, num
 * lugar só. Os limites (LIMITS) PRECISAM bater com config/constants.js da API
 * (VALIDATION e UPLOAD): o front valida antes para dar retorno na hora, mas
 * quem decide de verdade é o servidor.
 */

/** Chaves do localStorage. Lidas pela store (stores/auth.js) e pelo interceptor (services/api.js). */
export const STORAGE_KEYS = Object.freeze({
  TOKEN: 'auth_token',
  USER: 'auth_user',
})

/** Limites de validação: mesmos valores de VALIDATION/UPLOAD da API. */
export const LIMITS = Object.freeze({
  USERNAME_MIN: 3,
  USERNAME_MAX: 20,
  PASSWORD_MIN: 6,
  BIO_MAX: 255,
  TITLE_MAX: 100,
  DESCRIPTION_MAX: 500,
  COMMENT_MAX: 500,
  CHALLENGE_MAX_SIZE_MB: 2,
  CHALLENGE_MAX_SIZE: 2 * 1024 * 1024, // em bytes, igual a UPLOAD.CHALLENGE_MAX_SIZE
  // Aula 13: coleções (iguais a VALIDATION.COLLECTION_* da API).
  COLLECTION_TITLE_MIN: 3,
  COLLECTION_TITLE_MAX: 100,
  COLLECTION_DESCRIPTION_MAX: 500,
})

/**
 * Aula 13: busca. MIN_LENGTH é o mesmo SEARCH.MIN_LENGTH da API (abaixo disso,
 * nem pergunta ao servidor). DEBOUNCE_MS é quanto tempo sem digitar conta como
 * "terminou de digitar": só então a busca sai.
 */
export const SEARCH = Object.freeze({
  MIN_LENGTH: 2,
  DEBOUNCE_MS: 400,
})

/**
 * Aula 14: o sino. POLL_MS é o intervalo do polling do contador de não lidas:
 * 30 s é "quase na hora" para um aviso de curtida, e custa a cada pessoa logada
 * 2 requisições por minuto (um COUNT barato no servidor). 1 s seria 60 por minuto,
 * por pessoa, para um número que quase nunca muda.
 */
export const NOTIFICATIONS = Object.freeze({
  POLL_MS: 30000,
})

/** Aula 14: o texto de cada tipo de notificação (a chave é o `type` que a API devolve). */
export const NOTIFICATION_TEXT = Object.freeze({
  like: 'curtiu o seu desafio',
  comment: 'comentou no seu desafio',
  follow: 'começou a seguir você',
})

/**
 * Aula 14: os cinco motivos de denúncia, NA ORDEM em que aparecem no modal.
 * `key` é o que vai para a API e para o banco (iguais ao REPORT.REASONS da API);
 * `label` é só o que a pessoa lê. A Aula 15 lê as denúncias com a mesma lista.
 */
export const REPORT_REASONS = Object.freeze([
  { key: 'inappropriate_content', label: 'Conteúdo impróprio' },
  { key: 'harassment', label: 'Assédio ou discurso de ódio' },
  { key: 'spam', label: 'Spam ou golpes' },
  { key: 'copyright', label: 'Violação de direitos autorais' },
  { key: 'other', label: 'Outro' },
])

/**
 * Aula 15: os três filtros da tela de Denúncias do painel. `value` é o que vai na
 * URL da API (?status=) e PRECISA ser igual ao ADMIN.REPORT_FILTERS da API
 * (qualquer outro valor dá 400); `label` é só o que aparece no botão.
 */
export const REPORT_FILTERS = Object.freeze([
  { value: 'pending', label: 'Pendentes' },
  { value: 'reviewed', label: 'Revisadas' },
  { value: 'all', label: 'Todas' },
])

/** Extensões aceitas no arquivo do Desafio: igual a UPLOAD.CHALLENGE_EXTENSIONS da API. */
export const CHALLENGE_EXTENSIONS = Object.freeze(['.js', '.ts', '.py', '.java', '.c', '.cpp', '.cs', '.go', '.rb', '.php', '.txt'])

/**
 * Itens por página dos feeds. Igual ao PAGINATION.DEFAULT_LIMIT da API (12) e
 * abaixo do MAX_LIMIT (50): um valor maior seria cortado pelo servidor.
 */
export const PAGE_SIZE = 12

/** Quanto tempo (ms) cada toast fica na tela antes de sumir sozinho. */
export const TOAST_DURATION = Object.freeze({
  SUCCESS: 3000,
  ERROR: 5000,
})

/** Mensagens padrão, usadas quando a API não manda uma própria. */
export const MESSAGES = Object.freeze({
  NETWORK_ERROR: 'Não foi possível se conectar ao servidor. Verifique sua conexão ou tente novamente mais tarde.',
  REQUEST_ERROR: 'Ocorreu um erro na requisição.',
  SETUP_ERROR: 'Erro inesperado ao preparar a requisição.',
  LOAD_ERROR: 'Não foi possível carregar os dados.',
})

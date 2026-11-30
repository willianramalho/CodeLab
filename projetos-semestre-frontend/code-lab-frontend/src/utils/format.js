/**
 * Formatadores de exibição (pt-BR) usados nos cards e na tela de detalhe.
 * Só cuidam de como o valor aparece: nunca decidem nada sobre o dado.
 */

// Criados uma única vez no módulo: instanciar Intl.* é relativamente caro, e
// estes formatadores rodam para cada card/comentário renderizado.
const compactNumber = new Intl.NumberFormat('pt-BR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const relativeTime = new Intl.RelativeTimeFormat('pt-BR', {
  numeric: 'auto',
  style: 'short',
})

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY

/**
 * Contadores curtos: 999 -> "999", 1200 -> "1,2 mil", 1500000 -> "1,5 mi".
 * null, undefined, NaN, texto não numérico e valores negativos viram "0",
 * porque um contador quebrado na tela é pior do que um zero.
 */
export function formatCount(value) {
  const n = Number(value)

  if (!Number.isFinite(n) || n < 0) {
    return '0'
  }

  // Abaixo de mil o número já é curto; o formato compacto só entra a partir
  // daí (e evita arredondar casas decimais de um valor pequeno).
  if (n < 1000) {
    return String(Math.trunc(n))
  }

  return compactNumber.format(n)
}

/**
 * Data relativa em pt-BR ("agora", "há 5 min.", "há 2 h", "há 3 dias"). Passada
 * de uma semana, mostra a data completa (dd/mm/aaaa), porque "há 40 dias" diz
 * pouco. Data futura (relógio do navegador atrasado em relação ao servidor)
 * também vira "agora" em vez de um "daqui a X" estranho num comentário recém
 * criado. Entrada ausente ou inválida devolve "" e nunca lança erro.
 *
 * `now` existe só para permitir testar sem depender do relógio real.
 */
export function formatRelativeDate(date, now = Date.now()) {
  if (date === null || date === undefined || date === '') {
    return ''
  }

  const time = new Date(date).getTime()
  if (Number.isNaN(time)) {
    return ''
  }

  // Math.trunc (e não round): "59 s e meio" ainda é "agora", nunca "há 1 min.".
  const seconds = Math.trunc((now - time) / 1000)

  if (seconds < MINUTE) {
    return 'agora'
  }
  if (seconds < HOUR) {
    return relativeTime.format(-Math.trunc(seconds / MINUTE), 'minute')
  }
  if (seconds < DAY) {
    return relativeTime.format(-Math.trunc(seconds / HOUR), 'hour')
  }
  if (seconds < WEEK) {
    return relativeTime.format(-Math.trunc(seconds / DAY), 'day')
  }

  return new Date(time).toLocaleDateString('pt-BR')
}

/**
 * Aula 15: a extensão do arquivo de código ("challenge-7-123.py" -> ".py"), que faz
 * o papel de miniatura do Desafio nas listas do painel (Grupo B: não há imagem de
 * capa). Sem ponto (ou sem nome) devolve "" e a tela mostra "</>".
 */
export function fileExtension(filename) {
  const name = filename || ''
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot) : ''
}

/** Data e hora por extenso, para o `title` (dica ao passar o mouse) da data relativa. */
export function formatFullDate(date) {
  if (date === null || date === undefined || date === '') {
    return ''
  }

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) {
    return ''
  }

  return parsed.toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' })
}

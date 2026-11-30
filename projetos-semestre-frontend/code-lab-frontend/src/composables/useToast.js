import { ref } from 'vue'
import { TOAST_DURATION } from '../config/constants'

/*
 * Aula 12: avisos rápidos (toasts) de ações.
 *
 * A lista fica FORA da função (no módulo): o JavaScript avalia um módulo uma vez
 * só, então todo `useToast()` (o interceptor do Axios, uma tela, o
 * ToastContainer) enxerga a MESMA lista. É um singleton sem Pinia: não precisa
 * de store, getters nem `app.use`, e funciona até fora de componente, como no
 * services/api.js, que não pode importar a store sem criar um ciclo de imports.
 */
const toasts = ref([])
let nextId = 0

function remove(id) {
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

function show(message, type, duration) {
  // Mesma mensagem já na tela (ex.: vários cliques Offline seguidos): não
  // empilha cópias iguais.
  const existing = toasts.value.find((toast) => toast.message === message && toast.type === type)
  if (existing) return existing.id

  const id = ++nextId
  toasts.value.push({ id, message, type })
  if (duration > 0) setTimeout(() => remove(id), duration)
  return id
}

export function useToast() {
  return {
    toasts,
    success: (message) => show(message, 'success', TOAST_DURATION.SUCCESS),
    error: (message) => show(message, 'error', TOAST_DURATION.ERROR),
    remove,
  }
}

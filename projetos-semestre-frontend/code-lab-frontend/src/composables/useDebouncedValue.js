import { onUnmounted, ref, watch } from 'vue'

/**
 * Aula 13: uma cópia "atrasada" de outro valor reativo. Ela só acompanha a
 * origem depois que a origem fica `delay` ms SEM mudar.
 *
 *   const typedText = ref('')
 *   const term = useDebouncedValue(typedText, 400)
 *   // digitar "recursao" sem pausa: typedText muda 8 vezes, term muda 1 vez.
 *
 * Cada mudança cancela o timer anterior (clearTimeout) e agenda um novo: só o
 * último sobrevive. Começa com o valor ATUAL da origem (ex.: o ?q= da URL), sem
 * esperar o primeiro atraso. Ao desmontar, o timer pendente é cancelado, senão
 * ele ainda escreveria num componente que já saiu da tela.
 */
export function useDebouncedValue(source, delay) {
  const debounced = ref(source.value)
  let timer = null

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onUnmounted(() => clearTimeout(timer))

  return debounced
}

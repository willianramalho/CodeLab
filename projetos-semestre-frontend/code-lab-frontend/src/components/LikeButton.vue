<script setup>
import { computed, ref, watch } from 'vue'
import { useAuthenticatedAction } from '../composables/useAuthenticatedAction'
import { toggleLike } from '../services/likeService'
import { formatCount } from '../utils/format'
import { runOptimistic } from '../utils/optimistic'

const props = defineProps({
  challengeId: { type: [Number, String], required: true },
  // Estado inicial vindo do detalhe do desafio (isLiked / likesCount).
  initialLiked: { type: Boolean, default: false },
  initialCount: { type: Number, default: 0 },
})

// Avisa o pai com o valor já confirmado pelo servidor, para ele manter o
// próprio desafio em dia sem precisar refazer o GET do detalhe (cada GET
// incrementa viewsCount no servidor).
const emit = defineEmits(['update'])

// Aula 12: a cerca (isBusy) e o "visitante → login com redirect" moram no
// composable. O erro não tem mais mensagem própria aqui: ação que falha vira
// toast no interceptor (services/api.js).
const { run, isBusy } = useAuthenticatedAction()

const liked = ref(props.initialLiked)
const count = ref(props.initialCount)
// id próprio por desafio, para o aria-describedby não colidir com outro botão.
const countId = computed(() => `like-count-${props.challengeId}`)

// Se o pai passar outro desafio (ou valores novos), o estado local acompanha.
watch(
  () => [props.challengeId, props.initialLiked, props.initialCount],
  () => {
    liked.value = props.initialLiked
    count.value = props.initialCount
  },
)

// Aula 13: o roteiro otimista (aplicar → pedir → confirmar/desfazer) agora mora em
// utils/optimistic.js. Aqui fica só o que é próprio da curtida.
function handleClick() {
  run(() => {
    // O desafio pode mudar enquanto a requisição está no ar; a resposta de um
    // desafio antigo nunca deve ser aplicada ao novo.
    const requestedId = props.challengeId

    return runOptimistic({
      // Passo 1 (otimista): guarda o estado anterior e aplica a mudança na hora,
      // para o coração reagir sem esperar a rede. O contador nunca fica abaixo
      // de 0. Devolve o "desfazer", que só quem aplicou sabe escrever.
      apply: () => {
        const previousLiked = liked.value
        const previousCount = count.value
        liked.value = !previousLiked
        count.value = Math.max(0, previousCount + (liked.value ? 1 : -1))

        return () => {
          if (requestedId !== props.challengeId) return
          // Erro: só desfaz a mudança visual. O aviso é o toast do interceptor.
          liked.value = previousLiked
          count.value = previousCount
        }
      },
      // Passo 2: pede ao servidor para alternar a curtida.
      request: () => toggleLike(requestedId),
      // Passo 3 (sucesso): o servidor é quem manda. Reconcilia com o valor real
      // (outras pessoas podem ter curtido nesse meio tempo) e avisa o pai.
      confirm: (data) => {
        if (requestedId !== props.challengeId) return
        liked.value = data.liked
        count.value = data.likesCount
        emit('update', { liked: liked.value, likesCount: count.value })
      },
    })
  })
}
</script>

<template>
  <div class="like-button-wrap">
    <!-- aria-label fixo e só aria-pressed muda: o leitor de tela anuncia
         "Curtir este desafio, botão, pressionado/não pressionado". Trocar o
         rótulo junto com aria-pressed causaria anúncio duplo e confuso. -->
    <button
      type="button"
      class="btn like-button"
      :class="{ 'is-liked': liked }"
      aria-label="Curtir este desafio"
      :aria-pressed="liked"
      :aria-busy="isBusy"
      :aria-describedby="countId"
      @click="handleClick"
    >
      <i class="bi" :class="liked ? 'bi-heart-fill' : 'bi-heart'" aria-hidden="true"></i>
      <span>{{ formatCount(count) }}</span>
    </button>
    <!-- O aria-label fixo substitui o texto do botão no nome acessível, então o
         número de curtidas se perderia para o leitor de tela. Ele vai por
         aria-describedby ("Curtir este desafio, pressionado, 12 curtidas"). -->
    <span :id="countId" class="visually-hidden">{{ count }} {{ count === 1 ? 'curtida' : 'curtidas' }}</span>
  </div>
</template>

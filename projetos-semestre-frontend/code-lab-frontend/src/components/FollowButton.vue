<script setup>
import { computed } from 'vue'
import { useAuthenticatedAction } from '../composables/useAuthenticatedAction'
import { toggleFollow } from '../services/followService'
import { runOptimistic } from '../utils/optimistic'

const props = defineProps({
  userId: { type: [Number, String], required: true },
  // Opcional: só para o nome acessível ("Seguir @fulano").
  username: { type: String, default: '' },
})

// Aula 11: diferente do LikeButton (valor inicial → estado próprio + emit), aqui o
// estado é COMPARTILHADO com o pai por v-model. O perfil mostra o mesmo
// followersCount no cartão, então botão e cartão precisam enxergar o mesmo valor:
//   <FollowButton v-model:following="profile.isFollowing"
//                 v-model:followers-count="profile.followersCount" />
// Escrever em following.value / followersCount.value emite update:* para o pai,
// que atualiza o profile; o contador do cartão muda junto com o botão.
const following = defineModel('following', { type: Boolean, default: false })
const followersCount = defineModel('followersCount', { type: Number, default: 0 })

// Aula 12: a cerca (isBusy) e o "visitante → login com redirect" moram no
// composable; o erro vira toast no interceptor (services/api.js).
const { run, isBusy } = useAuthenticatedAction()

const label = computed(() => (props.username ? `Seguir @${props.username}` : 'Seguir este usuário'))

// Aula 13: o roteiro otimista agora mora em utils/optimistic.js; aqui fica só o
// que é próprio de seguir.
function handleClick() {
  run(() => {
    // A resposta de uma pessoa antiga nunca deve ser aplicada à nova.
    const requestedId = props.userId

    return runOptimistic({
      // Passo 1 (otimista): guarda o estado anterior, aplica a mudança na hora e
      // devolve o "desfazer". O novo estado vai para uma VARIÁVEL LOCAL
      // (nowFollowing) e é ela que decide o +1/-1. NUNCA ler following.value logo
      // depois de atribuí-lo: com defineModel, a atribuição só EMITE
      // update:following; o valor que a ref devolve vem da prop do pai, que só
      // muda quando o pai re-renderiza. Lido na linha seguinte, following.value
      // ainda seria o ANTIGO e o contador andaria para o lado errado (0 → -1).
      apply: () => {
        const previousFollowing = following.value
        const previousCount = followersCount.value
        const nowFollowing = !previousFollowing
        following.value = nowFollowing
        followersCount.value = Math.max(0, previousCount + (nowFollowing ? 1 : -1))

        return () => {
          if (requestedId !== props.userId) return
          // Erro: só desfaz a mudança visual; o aviso é o toast.
          following.value = previousFollowing
          followersCount.value = previousCount
        }
      },
      // Passo 2: pede ao servidor para alternar.
      request: () => toggleFollow(requestedId),
      // Passo 3 (sucesso): o servidor é quem manda (outras pessoas podem ter
      // seguido nesse meio tempo).
      confirm: (data) => {
        if (requestedId !== props.userId) return
        following.value = data.isFollowing
        followersCount.value = data.followersCount
      },
    })
  })
}
</script>

<template>
  <div class="follow-button-wrap">
    <!-- aria-label fixo e só aria-pressed muda (mesmo critério do LikeButton):
         o leitor de tela anuncia "Seguir @fulano, botão, pressionado/não
         pressionado". O texto visível troca entre "Seguir" e "Seguindo". -->
    <button
      type="button"
      class="btn follow-button"
      :class="following ? 'btn-outline-secondary is-following' : 'btn-brand'"
      :aria-label="label"
      :aria-pressed="following"
      :aria-busy="isBusy"
      @click="handleClick"
    >
      <i class="bi me-1" :class="following ? 'bi-person-check-fill' : 'bi-person-plus'" aria-hidden="true"></i>
      <span>{{ following ? 'Seguindo' : 'Seguir' }}</span>
    </button>
  </div>
</template>

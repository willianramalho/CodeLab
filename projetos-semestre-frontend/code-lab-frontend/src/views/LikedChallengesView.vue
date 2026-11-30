<script setup>
import { getLikedChallenges } from '../services/likeService'
import { useAsyncData } from '../composables/useAsyncData'
import ChallengeCard from '../components/ChallengeCard.vue'

// Aula 12: carregando/erro/dados vêm do useAsyncData. Sem keep-alive, a tela é
// montada de novo a cada entrada: descurtir um desafio no detalhe e voltar para
// cá já traz a lista sem ele.
const { data: challenges, error, isLoading } = useAsyncData(() => getLikedChallenges(), { initialData: [] })
</script>

<template>
  <div class="container py-4">
    <h1 class="h3 mb-4">Desafios curtidos</h1>

    <p v-if="isLoading" class="text-muted">Carregando...</p>
    <div v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <p v-else-if="challenges.length === 0" class="text-muted">
      Você ainda não curtiu nenhum desafio.
      <router-link :to="{ name: 'feed' }">Explorar o feed</router-link>
    </p>

    <div v-else class="challenge-grid">
      <ChallengeCard v-for="challenge in challenges" :key="challenge.id" :challenge="challenge" />
    </div>
  </div>
</template>

<script setup>
import { getFeed } from '../services/challengeService'
import { usePaginatedList } from '../composables/usePaginatedList'
import ChallengeCard from '../components/ChallengeCard.vue'
import BaseButton from '../components/base/BaseButton.vue'

// Aula 12: page/hasMore/carregando/erro moram no usePaginatedList; o tamanho de
// página vem de PAGE_SIZE (config/constants.js), não mais de um número solto aqui.
const { items, hasMore, isLoading, error, loadMore } = usePaginatedList(
  ({ page, limit }) => getFeed({ page, limit }),
)
</script>

<template>
  <div class="p-4">
    <h1 class="h3 mb-4">Feed</h1>

    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <p v-if="!isLoading && !error && items.length === 0" class="text-muted">
      Nenhum desafio enviado ainda.
    </p>

    <div class="challenge-grid">
      <ChallengeCard v-for="challenge in items" :key="challenge.id" :challenge="challenge" />
    </div>

    <div class="text-center mt-4">
      <BaseButton v-if="hasMore && items.length > 0" :loading="isLoading" @click="loadMore">
        Carregar mais
      </BaseButton>
      <BaseButton v-else-if="error && items.length === 0" :loading="isLoading" @click="loadMore">
        Tentar novamente
      </BaseButton>
    </div>
  </div>
</template>

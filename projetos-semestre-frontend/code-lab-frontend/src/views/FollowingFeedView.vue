<script setup>
/*
 * Aula 11 — Feed de quem eu sigo.
 *
 * Checagem de Alcançabilidade (ADR-012): peça → caminho de clique
 *  - Seguir / deixar de seguir → botão "Seguir" no perfil público de outra pessoa
 *    (/profile/:username); visitante → login (?redirect=) → volta ao perfil.
 *  - Listas de seguidores/seguindo → os números "seguidores"/"seguindo" do perfil
 *    (público e Meu Perfil) são links; abas Seguidores | Seguindo; link
 *    "Voltar ao perfil"; cada pessoa da lista leva ao perfil dela.
 *  - Este feed → UM clique no item "Seguindo" da Sidebar (TheSidebar.vue, to="/following"),
 *    o mesmo path da rota 'following-feed' em router/index.js. O item não existia
 *    na Sidebar: foi criado junto com a rota nesta aula (registrado no checklists.md).
 *
 * Mesma estrutura do FeedView.vue (page / hasMore / "Carregar mais"), trocando só
 * a fonte dos dados e os estados vazios.
 */
import { getFollowingChallenges } from '../services/followService'
import { usePaginatedList } from '../composables/usePaginatedList'
import ChallengeCard from '../components/ChallengeCard.vue'
import BaseButton from '../components/base/BaseButton.vue'

// Aula 12: mesmo composable do Feed geral (e o mesmo PAGE_SIZE). Sem keep-alive,
// a tela é montada de novo a cada entrada: deixar de seguir alguém e voltar para
// cá já traz o feed sem os itens dessa pessoa.
const { items, hasMore, isLoading, error, loadMore } = usePaginatedList(
  ({ page, limit }) => getFollowingChallenges({ page, limit }),
)
</script>

<template>
  <div class="p-4">
    <h1 class="h3 mb-4">Seguindo</h1>

    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <p v-if="!isLoading && !error && items.length === 0" class="text-muted">
      Você ainda não segue ninguém, ou quem você segue ainda não enviou desafios.
      <router-link :to="{ name: 'feed' }">Explore o Feed</router-link> e siga quem te interessar.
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

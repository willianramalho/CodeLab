<script setup>
import { useRoute } from 'vue-router'
import { getPublicProfile } from '../../services/authService'
import { useAsyncData } from '../../composables/useAsyncData'
import { getProfilePhotoUrl } from '../../utils/media'
import ChallengeCard from '../../components/ChallengeCard.vue'
import FollowButton from '../../components/FollowButton.vue'

const route = useRoute()

// Aula 12: o mesmo componente é reaproveitado ao clicar no autor de outro card;
// o watch no parâmetro faz a tela trocar sem recarregar a página. A proteção
// contra a resposta de um perfil antigo chegar depois (corrida) agora é o
// lastCallId do useAsyncData. A mensagem de 404 vem da própria API
// ("Usuário não encontrado.").
const { data: profile, error, isLoading } = useAsyncData(
  () => getPublicProfile(route.params.username),
  { watch: () => route.params.username },
)
</script>

<template>
  <div class="container py-4">
    <p v-if="isLoading" class="text-muted">Carregando...</p>

    <div v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <template v-else-if="profile">
      <div class="d-flex align-items-center gap-3 mb-4">
        <img
          :src="getProfilePhotoUrl(profile.profilePicture)"
          alt="Foto de perfil"
          class="rounded-circle border"
          width="96"
          height="96"
          style="object-fit: cover"
        />
        <div class="flex-grow-1">
          <h1 class="h4 mb-0">{{ profile.fullName }}</h1>
          <p class="text-muted mb-1">@{{ profile.username }}</p>
          <p v-if="profile.bio" class="mb-1">{{ profile.bio }}</p>
          <!-- Aula 11: "seguidores"/"seguindo" viram links para as listas. O
               followersCount é o MESMO valor ligado ao FollowButton por v-model,
               então este número muda junto com o botão. -->
          <p class="small text-muted mb-0">
            {{ profile.challengesCount }} desafios ·
            <router-link
              :to="{ name: 'profile-followers', params: { username: profile.username } }"
              class="profile-stat-link"
            ><strong>{{ profile.followersCount }}</strong> seguidores</router-link> ·
            <router-link
              :to="{ name: 'profile-following', params: { username: profile.username } }"
              class="profile-stat-link"
            ><strong>{{ profile.followingCount }}</strong> seguindo</router-link>
          </p>
        </div>

        <router-link v-if="profile.isOwner" :to="{ name: 'my-profile' }" class="btn btn-outline-secondary">
          Editar Perfil
        </router-link>
        <!-- Aula 11: aparece para TODOS que não são o dono, inclusive o visitante
             (o clique dele leva ao login e volta para cá). :key="profile.id" faz o
             botão nascer de novo a cada pessoa: nada da anterior vaza para a nova. -->
        <FollowButton
          v-else
          :key="profile.id"
          :user-id="profile.id"
          :username="profile.username"
          v-model:following="profile.isFollowing"
          v-model:followers-count="profile.followersCount"
        />
      </div>

      <p v-if="profile.challenges.length === 0" class="text-muted">Nenhum desafio enviado ainda.</p>

      <div class="challenge-grid">
        <ChallengeCard v-for="challenge in profile.challenges" :key="challenge.id" :challenge="challenge" />
      </div>
    </template>
  </div>
</template>

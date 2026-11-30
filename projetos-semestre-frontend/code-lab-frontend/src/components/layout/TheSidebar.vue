<script setup>
import { useAuth } from '../../composables/useAuth'

const { isAuthenticated, isAdmin } = useAuth()
</script>

<template>
  <aside v-if="isAuthenticated" class="sidebar">
    <nav class="nav flex-column list-group">
      <router-link to="/feed" class="list-group-item list-group-item-action">
        <i class="bi bi-house-door me-2"></i>Feed
      </router-link>
      <!-- Aula 11: o item "Seguindo" não existia; criado junto com a rota
           /following (router/index.js, name 'following-feed'), mesmo path. -->
      <router-link to="/following" class="list-group-item list-group-item-action">
        <i class="bi bi-people me-2" aria-hidden="true"></i>Seguindo
      </router-link>
      <!-- Aula 13: "Buscar" virou "Explorar" (mesma rota /search, name 'search'). -->
      <router-link to="/search" class="list-group-item list-group-item-action">
        <i class="bi bi-search me-2"></i>Explorar
      </router-link>
      <router-link to="/my-challenges" class="list-group-item list-group-item-action">
        <i class="bi bi-trophy me-2"></i>Meus Desafios
      </router-link>
      <router-link to="/liked" class="list-group-item list-group-item-action">
        <i class="bi bi-heart me-2"></i>Curtidos
      </router-link>
      <!-- Aula 13: mesmo path da rota 'my-collections' (router/index.js). -->
      <router-link to="/my-collections" class="list-group-item list-group-item-action">
        <i class="bi bi-collection me-2" aria-hidden="true"></i>Minhas Coleções
      </router-link>
      <router-link to="/notifications" class="list-group-item list-group-item-action">
        <i class="bi bi-bell me-2"></i>Notificações
      </router-link>

      <!-- Aula 15 (Checagem de Alcançabilidade): a seção Administração não existia
           (as rotas admin-* eram só placeholders desde a Aula 06); criada aqui, com o
           link para /admin, que redireciona ao Dashboard. Só aparece para quem o FRONT
           acha que é administrador (o isAdmin salvo no login). Esconder o link é só
           conveniência: quem protege os dados é a API (403 em /api/admin/*). -->
      <template v-if="isAdmin">
        <div class="list-group-item small text-uppercase fw-semibold text-muted bg-light">Administração</div>
        <router-link to="/admin" class="list-group-item list-group-item-action">
          <i class="bi bi-shield-lock me-2" aria-hidden="true"></i>Painel de administração
        </router-link>
      </template>
    </nav>
  </aside>
</template>

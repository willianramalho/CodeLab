<script setup>
/**
 * Aula 15: a "moldura" do painel. É o `component` da rota pai /admin
 * (router/index.js); as quatro telas são rotas FILHAS e aparecem no <router-view />
 * daqui de dentro, abaixo das abas. Trocar de aba troca só o miolo: o título e as
 * abas continuam montados.
 *
 * As abas usam a rota pelo NOME (não o caminho). active-class="active" troca a
 * classe padrão do router-link (router-link-active) pela do Bootstrap: a aba da
 * tela atual fica destacada sem nenhuma lógica nossa.
 */
const tabs = [
  { name: 'admin-dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { name: 'admin-reports', label: 'Denúncias', icon: 'bi-flag' },
  { name: 'admin-users', label: 'Usuários', icon: 'bi-people' },
  { name: 'admin-challenges', label: 'Desafios', icon: 'bi-code-square' },
]
</script>

<template>
  <div class="p-4 admin-layout">
    <h1 class="h3 mb-3">
      <i class="bi bi-shield-lock me-2 text-brand" aria-hidden="true"></i>Administração
    </h1>

    <nav aria-label="Seções do painel de administração" class="mb-4">
      <ul class="nav nav-pills admin-tabs">
        <li v-for="tab in tabs" :key="tab.name" class="nav-item">
          <router-link :to="{ name: tab.name }" class="nav-link" active-class="active">
            <i class="bi me-1" :class="tab.icon" aria-hidden="true"></i>{{ tab.label }}
          </router-link>
        </li>
      </ul>
    </nav>

    <router-view />
  </div>
</template>

<style scoped>
.admin-layout {
  max-width: 980px;
}

/* As pílulas na cor de marca (o padrão do Bootstrap é azul). */
.admin-tabs .nav-link {
  color: var(--brand-color-dark);
}

.admin-tabs .nav-link.active {
  color: #fff;
  background-color: var(--brand-color);
}
</style>

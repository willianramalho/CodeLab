<script setup>
/*
 * Aula 15 — Checagem de Alcançabilidade (antes de programar):
 *  - Painel: Sidebar → seção "Administração" (só para administrador) → "Painel de
 *    administração" (/admin, que redireciona para cá);
 *  - Denúncias: aba "Denúncias" E o cartão vermelho de pendentes deste Dashboard;
 *  - Usuários / Desafios: as abas do painel (AdminLayout);
 *  - Revisar / Bloquear / Excluir: botões na linha (bloquear e excluir abrem
 *    confirmação; desbloquear é direto);
 *  - Filtrar / buscar: grupo de botões (Denúncias); campo com debounce (Usuários e
 *    Desafios);
 *  - Ver o item / o perfil: miniatura ou título (Denúncias e Desafios); @usuário (Usuários).
 */
import { getAdminDashboard } from '../../services/adminService'
import { useAsyncData } from '../../composables/useAsyncData'
import { formatCount } from '../../utils/format'

// Uma leitura ao montar; "Atualizar" chama o mesmo execute.
const { data: stats, error, isLoading, execute } = useAsyncData(getAdminDashboard)

// Os cartões IGUAIS (número + rótulo + ícone): uma lista e um v-for. A chave é a
// mesma que a API devolve em GET /api/admin/dashboard. As denúncias pendentes ficam
// FORA da lista: é o único cartão que leva a algum lugar (e o que pede ação).
const cards = [
  { key: 'users', label: 'Usuários', icon: 'bi-people' },
  { key: 'blockedUsers', label: 'Usuários bloqueados', icon: 'bi-person-slash' },
  { key: 'challenges', label: 'Desafios', icon: 'bi-code-square' },
  { key: 'comments', label: 'Comentários', icon: 'bi-chat' },
  { key: 'likes', label: 'Curtidas', icon: 'bi-heart' },
  { key: 'reviewedReports', label: 'Denúncias revisadas', icon: 'bi-check2-circle' },
]
</script>

<template>
  <section aria-labelledby="admin-dashboard-title">
    <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
      <h2 id="admin-dashboard-title" class="h5 mb-0">Dashboard</h2>
      <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="isLoading" @click="execute">
        <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Atualizar
      </button>
    </div>

    <!-- Ordem: carregando → erro → conteúdo. O erro (403 de quem não é
         administrador, sem rede...) aparece NO LUGAR dos números. -->
    <p v-if="isLoading" class="text-muted">Carregando os números do CodeLab...</p>

    <div v-else-if="error" class="alert alert-danger d-flex align-items-center gap-2" role="alert">
      <i class="bi bi-shield-exclamation" aria-hidden="true"></i>
      <span>{{ error }}</span>
      <button type="button" class="btn btn-sm btn-outline-danger ms-auto" @click="execute">Tentar novamente</button>
    </div>

    <div v-else-if="stats" class="row g-3">
      <!-- O cartão à parte: vermelho e clicável, leva às denúncias. -->
      <div class="col-12 col-md-6 col-lg-4">
        <router-link :to="{ name: 'admin-reports' }" class="card h-100 text-bg-danger text-decoration-none admin-stat-alert">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between">
              <span class="fs-2 fw-bold">{{ formatCount(stats.pendingReports) }}</span>
              <i class="bi bi-flag-fill fs-3" aria-hidden="true"></i>
            </div>
            <div class="fw-semibold">Denúncias pendentes</div>
            <div class="small mt-1">Revisar agora <i class="bi bi-arrow-right" aria-hidden="true"></i></div>
          </div>
        </router-link>
      </div>

      <div v-for="card in cards" :key="card.key" class="col-6 col-md-6 col-lg-4">
        <div class="card h-100">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between">
              <span class="fs-2 fw-bold">{{ formatCount(stats[card.key]) }}</span>
              <i class="bi fs-3 text-brand" :class="card.icon" aria-hidden="true"></i>
            </div>
            <div class="text-muted">{{ card.label }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.admin-stat-alert {
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.admin-stat-alert:hover,
.admin-stat-alert:focus {
  box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}
</style>

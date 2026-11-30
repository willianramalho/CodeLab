<script setup>
import { reactive, ref } from 'vue'
import { getAdminReports, reviewAdminReport } from '../../services/adminService'
import { usePaginatedList } from '../../composables/usePaginatedList'
import { useToast } from '../../composables/useToast'
import { fileExtension, formatFullDate, formatRelativeDate } from '../../utils/format'
import { REPORT_FILTERS, REPORT_REASONS } from '../../config/constants'
import BaseButton from '../../components/base/BaseButton.vue'

/*
 * Aula 15: a fila de denúncias. Começa nas pendentes (o trabalho a fazer).
 *
 * Limitação conhecida (não resolvida de propósito; o conserto, cursor, é da Aula 18):
 * a paginação é por OFFSET ("pule N, traga os próximos"). Com o filtro "Pendentes",
 * revisar uma linha a tira do conjunto do servidor; o "Carregar mais" seguinte pula
 * um item que nunca aparece na tela. "Atualizar" o traz de volta.
 */
const toast = useToast()

const statusFilter = ref('pending')

// A receita LÊ statusFilter.value a cada chamada (inclusive no "Carregar mais"), e
// o { watch: statusFilter } recomeça a lista da página 1 quando o filtro muda.
// `undefined` no 2º argumento: o tamanho de página padrão (PAGE_SIZE).
const { items: reports, hasMore, isLoading, error, loadMore, loadFirstPage } = usePaginatedList(
  ({ page, limit }) => getAdminReports(statusFilter.value, page, limit),
  undefined,
  { watch: statusFilter },
)

// A API guarda e devolve a CHAVE do motivo ('spam'); a tela mostra o rótulo em
// português, montado da MESMA lista do modal "Denunciar" (REPORT_REASONS).
const reasonLabels = Object.fromEntries(REPORT_REASONS.map((reason) => [reason.key, reason.label]))

const emptyText = {
  pending: 'Nenhuma denúncia pendente. Tudo revisado por aqui.',
  reviewed: 'Nenhuma denúncia revisada ainda.',
  all: 'Nenhuma denúncia recebida.',
}

// A "cerca" por linha: ids com a revisão no ar. Clique duplo = uma requisição só.
const busyIds = reactive(new Set())

// Espera o SERVIDOR (sem runOptimistic): a linha só muda de "Pendente" para
// "Revisada" com o que a API devolveu (status e reviewedAt de verdade, a data do
// banco). Durante a espera, o botão mostra "Salvando...".
async function markAsReviewed(report) {
  if (busyIds.has(report.id)) return
  busyIds.add(report.id)

  try {
    const response = await reviewAdminReport(report.id)
    report.status = response.data.status
    report.reviewedAt = response.data.reviewedAt
    toast.success(response.message)
  } catch {
    // Vazio de propósito: o toast de erro do PATCH é do interceptor (services/api.js).
    // Um toast.error aqui mostraria o mesmo aviso duas vezes. A linha não mudou.
  } finally {
    busyIds.delete(report.id)
  }
}
</script>

<template>
  <section aria-labelledby="admin-reports-title">
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
      <h2 id="admin-reports-title" class="h5 mb-0">Denúncias</h2>
      <div class="d-flex align-items-center gap-2">
        <!-- Grupo de botões de filtro: aria-pressed diz ao leitor de tela qual está ativo. -->
        <div class="btn-group btn-group-sm" role="group" aria-label="Filtrar denúncias por situação">
          <button
            v-for="filter in REPORT_FILTERS"
            :key="filter.value"
            type="button"
            class="btn"
            :class="statusFilter === filter.value ? 'btn-brand' : 'btn-outline-secondary'"
            :aria-pressed="statusFilter === filter.value"
            @click="statusFilter = filter.value"
          >
            {{ filter.label }}
          </button>
        </div>
        <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="isLoading" @click="loadFirstPage">
          <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>Atualizar
        </button>
      </div>
    </div>

    <p v-if="isLoading && reports.length === 0" class="text-muted">Carregando denúncias...</p>

    <div v-else-if="error && reports.length === 0" class="alert alert-danger d-flex align-items-center gap-2" role="alert">
      <i class="bi bi-shield-exclamation" aria-hidden="true"></i>
      <span>{{ error }}</span>
      <button type="button" class="btn btn-sm btn-outline-danger ms-auto" @click="loadFirstPage">Tentar novamente</button>
    </div>

    <p v-else-if="reports.length === 0" class="text-muted">{{ emptyText[statusFilter] }}</p>

    <template v-else>
      <ul class="list-group">
        <li v-for="report in reports" :key="report.id" class="list-group-item d-flex align-items-start gap-3 py-3">
          <router-link
            :to="{ name: 'challenge-detail', params: { id: report.challenge.id } }"
            class="admin-thumb"
            :aria-label="`Abrir o desafio ${report.challenge.title}`"
          >{{ fileExtension(report.challenge.sourceCode) || '</>' }}</router-link>

          <div class="flex-grow-1 min-w-0">
            <router-link :to="{ name: 'challenge-detail', params: { id: report.challenge.id } }" class="admin-row-title">
              {{ report.challenge.title }}
            </router-link>
            <span class="small text-muted">
              por
              <router-link :to="{ name: 'public-profile', params: { username: report.challenge.author.username } }">@{{ report.challenge.author.username }}</router-link>
            </span>

            <div class="d-flex flex-wrap align-items-center gap-2 mt-1">
              <span class="badge text-bg-light border">
                <i class="bi bi-flag me-1" aria-hidden="true"></i>{{ reasonLabels[report.reason] || report.reason }}
              </span>
              <span v-if="report.status === 'pending'" class="badge text-bg-warning">Pendente</span>
              <span v-else class="badge text-bg-success">Revisada</span>
            </div>

            <div class="small text-muted mt-1">
              Denunciado por
              <router-link :to="{ name: 'public-profile', params: { username: report.Reporter.username } }">@{{ report.Reporter.username }}</router-link>
              <span :title="formatFullDate(report.createdAt)"> · {{ formatRelativeDate(report.createdAt) }}</span>
            </div>
            <div v-if="report.reviewedAt" class="small text-muted">Revisada em {{ formatFullDate(report.reviewedAt) }}</div>
          </div>

          <!-- Só para as pendentes. "Salvando..." enquanto a API não responde. -->
          <button
            v-if="report.status === 'pending'"
            type="button"
            class="btn btn-sm btn-outline-success flex-shrink-0"
            :disabled="busyIds.has(report.id)"
            :aria-busy="busyIds.has(report.id)"
            @click="markAsReviewed(report)"
          >
            <span v-if="busyIds.has(report.id)" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
            <i v-else class="bi bi-check2 me-1" aria-hidden="true"></i>{{ busyIds.has(report.id) ? 'Salvando...' : 'Marcar como revisada' }}
          </button>
        </li>
      </ul>

      <div v-if="error" class="alert alert-danger mt-3" role="alert">{{ error }}</div>

      <div class="text-center mt-4">
        <BaseButton v-if="hasMore" type="button" variant="outline-secondary" :loading="isLoading" @click="loadMore">
          Carregar mais denúncias
        </BaseButton>
      </div>
    </template>
  </section>
</template>

<style scoped>
.min-w-0 {
  min-width: 0;
}
</style>

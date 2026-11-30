<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getChallengeById } from '../services/challengeService'
import { useAsyncData } from '../composables/useAsyncData'
import { useAuthenticatedAction } from '../composables/useAuthenticatedAction'
import { getChallengeFileUrl } from '../utils/media'
import { formatCount } from '../utils/format'
import LikeButton from '../components/LikeButton.vue'
import CommentSection from '../components/CommentSection.vue'
import AddToCollectionModal from '../components/AddToCollectionModal.vue'
import ReportChallengeModal from '../components/ReportChallengeModal.vue'
import { useToast } from '../composables/useToast'

const route = useRoute()

// Duas leituras em sequência: o detalhe (API) e o arquivo de código (sempre o
// caminho estático /uploads, nunca uma rota protegida). O resultado volta no
// mesmo formato { data } que o useAsyncData espera.
async function loadChallenge() {
  const response = await getChallengeById(route.params.id)
  const file = await fetch(getChallengeFileUrl(response.data.sourceCode))
  const code = file.ok ? await file.text() : '(Não foi possível carregar o arquivo.)'
  return { data: { challenge: response.data, code } }
}

// Aula 12: o watch no parâmetro da rota substitui o watch + load + try/catch
// manuais. Um GET por entrada na tela: cada GET soma uma visualização (viewsCount).
const { data, error, isLoading } = useAsyncData(loadChallenge, { watch: () => route.params.id })

const challenge = computed(() => data.value?.challenge ?? null)
const code = computed(() => data.value?.code ?? '')
// Mostra o botão Editar (só conveniência de UI; a API valida de verdade).
const isOwner = computed(() => !!challenge.value?.isOwner)

// Curtir e comentar atualizam só o estado local: refazer getChallengeById aqui
// contaria uma visualização a mais no servidor a cada clique.
function onLikeUpdate({ liked, likesCount }) {
  if (!challenge.value) return
  // Os dois campos juntos: o LikeButton ressincroniza com as props
  // (isLiked/likesCount) quando elas mudam, então elas não podem divergir.
  challenge.value.isLiked = liked
  challenge.value.likesCount = likesCount
}

// Aula 13: botão "Salvar" para TODOS. A "cerca" do useAuthenticatedAction manda
// o visitante para o login com redirect (e ele volta para este desafio); para
// quem está logado, só liga o interruptor do modal. O v-if no modal faz cada
// abertura buscar o status de novo (F5/reabrir mostra o que está no servidor).
const showSave = ref(false)
// Aula 14: o interruptor do modal "Denunciar" (mesma ideia do "Salvar").
const showReport = ref(false)
// Trocou de desafio (Voltar/Avançar) com um modal aberto: fecha. Sem isso, o
// modal reapareceria sozinho quando o desafio novo terminasse de carregar.
watch(() => route.params.id, () => {
  showSave.value = false
  showReport.value = false
})
const { run: runAuthenticated } = useAuthenticatedAction()

function openSave() {
  runAuthenticated(() => {
    showSave.value = true
  })
}

// Aula 14: "Denunciar" com a mesma cerca: o visitante vai ao login com redirect e
// volta a este desafio; quem está logado só abre o modal.
function openReport() {
  runAuthenticated(() => {
    showReport.value = true
  })
}

// O modal emitiu `reported` (201): fecha e confirma com toast verde. O erro
// (409, sem rede) nunca chega aqui: fica dentro do modal.
const toast = useToast()
function handleReported() {
  showReport.value = false
  toast.success('Denúncia enviada. Obrigado por avisar: a moderação vai analisar este desafio.')
}

function onCommentCountChange(total) {
  if (!challenge.value) return
  challenge.value.commentsCount = total
}
</script>

<template>
  <div class="p-4">
    <p v-if="isLoading" class="text-muted">Carregando...</p>

    <div v-else-if="error" class="alert alert-danger" role="alert">
      {{ error }}
      <router-link to="/feed" class="alert-link ms-2">Voltar ao feed</router-link>
    </div>

    <article v-else-if="challenge">
      <h1 class="h3">{{ challenge.title }}</h1>
      <p class="text-muted">
        por
        <router-link :to="`/profile/${challenge.author.username}`">@{{ challenge.author.username }}</router-link>
        · {{ new Date(challenge.createdAt).toLocaleDateString('pt-BR') }}
        · <i class="bi bi-eye"></i> {{ challenge.viewsCount }}
        · <span title="Comentários">
          <i class="bi bi-chat" aria-hidden="true"></i> {{ formatCount(challenge.commentsCount) }}
          <span class="visually-hidden">comentários</span>
        </span>
      </p>
      <p v-if="challenge.description">{{ challenge.description }}</p>

      <pre class="code-view">{{ code }}</pre>

      <div class="d-flex flex-wrap align-items-start gap-2 mt-3">
        <LikeButton
          :key="challenge.id"
          :challenge-id="challenge.id"
          :initial-liked="challenge.isLiked"
          :initial-count="challenge.likesCount"
          @update="onLikeUpdate"
        />
        <button type="button" class="btn btn-outline-secondary" aria-haspopup="dialog" @click="openSave">
          <i class="bi bi-bookmark" aria-hidden="true"></i> Salvar
        </button>
        <a :href="getChallengeFileUrl(challenge.sourceCode)" download class="btn btn-brand">
          <i class="bi bi-download"></i> Baixar arquivo
        </a>
        <!-- Só conveniência de UI: quem de fato decide é a API (403 no PUT/GET edit). -->
        <router-link v-if="isOwner" :to="{ name: 'challenge-edit', params: { id: challenge.id } }" class="btn btn-outline-secondary">
          <i class="bi bi-pencil"></i> Editar
        </router-link>
        <!-- Aula 14: o dono não vê "Denunciar" (a API também recusa com 400). O
             visitante vê: a cerca o leva ao login e de volta. -->
        <button
          v-if="!challenge.isOwner"
          type="button"
          class="btn btn-outline-danger ms-auto"
          aria-haspopup="dialog"
          @click="openReport"
        >
          <i class="bi bi-flag" aria-hidden="true"></i> Denunciar
        </button>
      </div>

      <!-- Dentro do bloco que já tem o desafio carregado: o id está garantido. -->
      <AddToCollectionModal v-if="showSave" v-model="showSave" :challenge-id="challenge.id" />
      <ReportChallengeModal
        v-if="showReport"
        v-model="showReport"
        :challenge-id="challenge.id"
        @reported="handleReported"
      />

      <CommentSection :key="challenge.id" :challenge-id="challenge.id" @count-change="onCommentCountChange" />
    </article>
  </div>
</template>

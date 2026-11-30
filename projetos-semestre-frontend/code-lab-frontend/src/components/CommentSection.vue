<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useAsyncData } from '../composables/useAsyncData'
import { getComments, createComment } from '../services/commentService'
import { LIMITS } from '../config/constants'
import { getProfilePhotoUrl } from '../utils/media'
import { formatFullDate, formatRelativeDate } from '../utils/format'
import BaseButton from './base/BaseButton.vue'

// Mesmo limite do back-end para o texto do comentário (Aula 12: vem de
// LIMITS, em config/constants.js) — só para dar feedback instantâneo; quem
// decide de verdade é a API.
const COMMENT_MAX = LIMITS.COMMENT_MAX

const props = defineProps({
  challengeId: { type: [Number, String], required: true },
})

// Total de comentários do desafio (comments.length), para o pai manter o
// contador da tela de detalhe em dia sem refazer o GET do desafio (cada GET
// incrementa viewsCount no servidor).
const emit = defineEmits(['count-change'])

const route = useRoute()
const { isAuthenticated } = useAuth()

const form = reactive({ content: '' })
const errors = reactive({ content: '' })
const isSubmitting = ref(false)
// Erro do FORMULÁRIO (createComment é `silent`): aparece embaixo do campo.
const submitError = ref('')
const textareaRef = ref(null)

// Conta caracteres (pontos de código) do texto já sem espaços nas pontas, o
// mesmo critério do validador do servidor: Array.from conta um emoji como 1,
// enquanto .length contaria 2 e reprovaria um texto que a API aceitaria.
const contentLength = computed(() => Array.from(form.content.trim()).length)
const isOverLimit = computed(() => contentLength.value > COMMENT_MAX)

function resetForm() {
  form.content = ''
  errors.content = ''
  submitError.value = ''
  isSubmitting.value = false
}

// Aula 12: a LISTA é uma leitura → useAsyncData. O watch no challengeId recarrega
// se o mesmo componente receber outro desafio, e o lastCallId descarta a
// resposta de um desafio antigo que chegue depois.
const {
  data: comments,
  error,
  isLoading,
  execute: loadComments,
} = useAsyncData(() => getComments(props.challengeId), {
  watch: () => props.challengeId,
  initialData: [],
})

// Outro desafio: o formulário volta ao estado inicial.
watch(() => props.challengeId, resetForm)

// Terminou de carregar sem erro: avisa o total ao pai, para ele manter o
// contador da tela de detalhe em dia sem refazer o GET do desafio (cada GET
// incrementa viewsCount no servidor).
watch(isLoading, (loading) => {
  if (!loading && !error.value) emit('count-change', comments.value.length)
})

function validate() {
  errors.content = ''

  if (form.content.trim() === '') {
    errors.content = 'O comentário não pode ficar vazio.'
  } else if (isOverLimit.value) {
    errors.content = `O comentário deve ter no máximo ${COMMENT_MAX} caracteres.`
  }

  return !errors.content
}

async function handleSubmit() {
  if (isSubmitting.value) return

  submitError.value = ''

  // Validação no cliente primeiro: nesses casos a API nem é chamada. O foco vai
  // para o campo inválido: quem usa leitor de tela ouve o erro (aria-describedby)
  // em vez de apertar "Comentar" e não receber nenhum retorno.
  if (!validate()) {
    textareaRef.value?.focus()
    return
  }

  isSubmitting.value = true
  const requestedId = props.challengeId

  try {
    const response = await createComment(requestedId, form.content.trim())
    if (requestedId !== props.challengeId) return

    // O comentário novo entra no topo (a lista vem do mais novo para o mais
    // antigo) sem recarregar nada: o servidor já devolveu o comentário
    // completo, com o autor.
    comments.value.unshift(response.data)
    form.content = ''
    emit('count-change', comments.value.length)
  } catch (err) {
    if (requestedId !== props.challengeId) return
    submitError.value = err.message || 'Não foi possível publicar o comentário.'
  } finally {
    if (requestedId === props.challengeId) {
      isSubmitting.value = false
      // O textarea fica desabilitado durante o envio e perde o foco; devolve
      // o foco depois que ele é reabilitado (quem usa teclado não fica "solto").
      await nextTick()
      textareaRef.value?.focus()
    }
  }
}
</script>

<template>
  <section class="comment-section" aria-labelledby="comments-heading">
    <h2 id="comments-heading" class="h5 mb-3">
      Comentários
      <span v-if="!isLoading && !error" class="text-muted fw-normal">({{ comments.length }})</span>
    </h2>

    <p v-if="isLoading" class="text-muted">Carregando comentários...</p>

    <div v-else-if="error" class="alert alert-danger" role="alert">
      <p class="mb-2">{{ error }}</p>
      <BaseButton type="button" variant="outline-danger" @click="loadComments">Tentar novamente</BaseButton>
    </div>

    <template v-else>
      <!-- O formulário só aparece depois da lista carregada: assim o total
           enviado em count-change é sempre o total real, e um comentário
           novo não corre o risco de ser sobrescrito pela resposta do GET. -->
      <form v-if="isAuthenticated" class="mb-4" novalidate @submit.prevent="handleSubmit">
        <label for="comment-content" class="visually-hidden">Escreva um comentário</label>
        <textarea
          id="comment-content"
          ref="textareaRef"
          v-model="form.content"
          class="form-control"
          :class="{ 'is-invalid': errors.content }"
          rows="3"
          placeholder="Escreva um comentário..."
          :disabled="isSubmitting"
          :aria-invalid="!!errors.content"
          :aria-describedby="errors.content ? 'comment-error comment-counter' : 'comment-counter'"
          @input="errors.content = ''"
        ></textarea>
        <div v-if="errors.content" id="comment-error" class="invalid-feedback">{{ errors.content }}</div>

        <div class="d-flex justify-content-between align-items-center gap-3 mt-2">
          <span id="comment-counter" class="comment-counter" :class="{ 'is-over': isOverLimit }">
            {{ contentLength }}/{{ COMMENT_MAX }}
          </span>
          <BaseButton :loading="isSubmitting">
            {{ isSubmitting ? 'Enviando...' : 'Comentar' }}
          </BaseButton>
        </div>

        <div v-if="submitError" class="alert alert-danger py-2 mt-3 mb-0" role="alert">
          {{ submitError }}
        </div>
      </form>

      <p v-else class="mb-4">
        <router-link :to="{ name: 'login', query: { redirect: route.fullPath } }">Entre para comentar</router-link>
      </p>

      <p v-if="comments.length === 0" class="text-muted">Nenhum comentário ainda. Seja o primeiro!</p>

      <ul v-else class="list-unstyled mb-0">
        <li v-for="comment in comments" :key="comment.id" class="comment-item">
          <!-- alt vazio: o avatar é decorativo, o @username ao lado já diz quem é. -->
          <img
            :src="getProfilePhotoUrl(comment.author.profilePicture)"
            alt=""
            class="comment-avatar rounded-circle"
            width="32"
            height="32"
          />
          <div class="comment-bubble">
            <div class="comment-meta">
              <router-link :to="{ name: 'public-profile', params: { username: comment.author.username } }">
                @{{ comment.author.username }}
              </router-link>
              <time class="text-muted" :datetime="comment.createdAt" :title="formatFullDate(comment.createdAt)">
                {{ formatRelativeDate(comment.createdAt) }}
              </time>
            </div>
            <!-- Segurança (XSS): o texto é sempre interpolado com {{ }}, que o
                 Vue escapa, então um "<b>oi</b>" ou "<img onerror=...>"
                 aparece como texto literal. NUNCA trocar por HTML cru
                 (innerHTML), porque o comentário vem de outro usuário.
                 A quebra de linha vem do CSS (white-space: pre-line). -->
            <p class="comment-text">{{ comment.content }}</p>
          </div>
        </li>
      </ul>
    </template>
  </section>
</template>

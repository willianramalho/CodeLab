<script setup>
import { reactive, ref, watch } from 'vue'
import { createCollection } from '../services/collectionService'
import { LIMITS } from '../config/constants'
import BaseModal from './base/BaseModal.vue'
import BaseButton from './base/BaseButton.vue'

/**
 * Aula 13: formulário de nova coleção dentro do BaseModal.
 *
 *   <CreateCollectionModal v-model="isCreating" @created="onCreated" />
 *
 * O erro (validação local ou da API) aparece DENTRO do modal, nunca em toast: a
 * chamada é `silent` (services/collectionService.js). `created` leva a coleção
 * exatamente como a API devolveu (com id, isPublic e challengesCount).
 */
const open = defineModel({ type: Boolean, default: false })
const emit = defineEmits(['created'])

const FORM_ID = 'create-collection-form'

const form = reactive({ title: '', description: '', isPublic: false })
const errors = reactive({ title: '', description: '' })
const submitError = ref('')
const isSubmitting = ref(false)

// Cada abertura começa limpa (inclusive o "Pública", sempre desmarcado).
watch(open, (isOpen) => {
  if (!isOpen) return
  form.title = ''
  form.description = ''
  form.isPublic = false
  errors.title = ''
  errors.description = ''
  submitError.value = ''
})

// Valida o texto SEM os espaços das pontas, como a API (trim antes do isLength):
// "  ab  " tem 6 caracteres, mas são 2 letras.
function validate() {
  const title = form.title.trim()
  const description = form.description.trim()
  errors.title = ''
  errors.description = ''

  if (!title) {
    errors.title = 'O título da coleção é obrigatório.'
  } else if (title.length < LIMITS.COLLECTION_TITLE_MIN || title.length > LIMITS.COLLECTION_TITLE_MAX) {
    errors.title = `O título deve ter entre ${LIMITS.COLLECTION_TITLE_MIN} e ${LIMITS.COLLECTION_TITLE_MAX} caracteres.`
  }

  if (description.length > LIMITS.COLLECTION_DESCRIPTION_MAX) {
    errors.description = `A descrição deve ter no máximo ${LIMITS.COLLECTION_DESCRIPTION_MAX} caracteres.`
  }

  return !errors.title && !errors.description
}

async function handleSubmit() {
  submitError.value = ''
  // Inválido: nenhuma requisição sai.
  if (!validate()) return

  isSubmitting.value = true
  try {
    const response = await createCollection({
      title: form.title.trim(),
      description: form.description.trim(),
      isPublic: form.isPublic,
    })
    emit('created', response.data)
    open.value = false
  } catch (err) {
    // `silent`: o interceptor não mostrou toast; o erro é deste formulário.
    submitError.value = err.message
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <BaseModal v-model="open" title="Nova coleção" :busy="isSubmitting">
    <!-- novalidate: a validação é a nossa (mensagens em português, no lugar certo). -->
    <form :id="FORM_ID" novalidate @submit.prevent="handleSubmit">
      <div v-if="submitError" class="alert alert-danger py-2" role="alert">{{ submitError }}</div>

      <div class="mb-3">
        <label for="collection-title" class="form-label">Título</label>
        <input
          id="collection-title"
          v-model="form.title"
          type="text"
          class="form-control"
          :class="{ 'is-invalid': errors.title }"
          :maxlength="LIMITS.COLLECTION_TITLE_MAX"
          :aria-invalid="!!errors.title"
          aria-describedby="collection-title-error"
          autocomplete="off"
        />
        <div id="collection-title-error" class="invalid-feedback">{{ errors.title }}</div>
      </div>

      <div class="mb-3">
        <label for="collection-description" class="form-label">Descrição <span class="text-muted">(opcional)</span></label>
        <textarea
          id="collection-description"
          v-model="form.description"
          class="form-control"
          :class="{ 'is-invalid': errors.description }"
          rows="3"
          :aria-invalid="!!errors.description"
          aria-describedby="collection-description-error"
        ></textarea>
        <div id="collection-description-error" class="invalid-feedback">{{ errors.description }}</div>
      </div>

      <div class="form-check">
        <input id="collection-public" v-model="form.isPublic" type="checkbox" class="form-check-input" />
        <label for="collection-public" class="form-check-label">
          Pública <span class="text-muted small">(qualquer pessoa com o link pode ver)</span>
        </label>
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn btn-outline-secondary" :disabled="isSubmitting" @click="open = false">Cancelar</button>
      <!-- O botão fica no rodapé do modal, FORA do <form>: form="..." o liga ao
           formulário, então Enter no campo e clique aqui disparam o mesmo submit. -->
      <BaseButton type="submit" :form="FORM_ID" :loading="isSubmitting">Criar coleção</BaseButton>
    </template>
  </BaseModal>
</template>

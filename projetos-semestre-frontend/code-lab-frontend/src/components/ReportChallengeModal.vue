<script setup>
import { ref } from 'vue'
import { reportChallenge } from '../services/reportService'
import { REPORT_REASONS } from '../config/constants'
import BaseModal from './base/BaseModal.vue'
import BaseButton from './base/BaseButton.vue'

/**
 * Aula 14: o modal "Denunciar desafio". Montado com v-if pelo pai (cada abertura
 * começa sem motivo marcado e sem erro).
 *
 *   <ReportChallengeModal v-if="showReport" v-model="showReport" :challenge-id="challenge.id" @reported="handleReported" />
 *
 * O erro (motivo não escolhido, ou o que a API responder) aparece DENTRO do modal,
 * nunca em toast: a chamada é `silent` (services/reportService.js). O toast de
 * SUCESSO é do pai (o modal fecha).
 */
const props = defineProps({
  challengeId: { type: [Number, String], required: true },
})
const open = defineModel({ type: Boolean, default: true })
const emit = defineEmits(['reported'])

const FORM_ID = 'report-challenge-form'

// A CHAVE do motivo ('spam'), nunca o rótulo: é o que a API e o banco aceitam.
const reason = ref('')
const reasonError = ref('')
const submitError = ref('')
const isSubmitting = ref(false)

async function handleSubmit() {
  submitError.value = ''
  reasonError.value = ''

  // Motivo obrigatório, conferido aqui: sem motivo, nenhuma requisição sai.
  if (!reason.value) {
    reasonError.value = 'Escolha um motivo para continuar.'
    return
  }

  isSubmitting.value = true
  try {
    const response = await reportChallenge(props.challengeId, reason.value)
    emit('reported', response.data)
  } catch (err) {
    // 409 "Você já denunciou este desafio.", 404, sem rede...: a mensagem
    // normalizada pelo interceptor, dentro do modal.
    submitError.value = err.message
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <BaseModal v-model="open" title="Denunciar desafio" :busy="isSubmitting">
    <!-- novalidate: a validação é a nossa (mensagem em português, no lugar certo). -->
    <form :id="FORM_ID" novalidate @submit.prevent="handleSubmit">
      <div v-if="submitError" class="alert alert-danger py-2" role="alert">{{ submitError }}</div>

      <!-- fieldset desabilitado = os cinco rádios travados enquanto a denúncia sai.
           O legend é o "rótulo" do grupo para o leitor de tela. -->
      <fieldset
        :disabled="isSubmitting"
        :aria-invalid="!!reasonError"
        aria-describedby="report-reason-error"
      >
        <legend class="fs-6 fw-semibold mb-2">Por que você está denunciando este desafio?</legend>
        <div v-for="option in REPORT_REASONS" :key="option.key" class="form-check mb-1">
          <!-- Mesmo `name` em todos (um grupo só); :value é a CHAVE; v-model liga ao motivo. -->
          <input
            :id="`report-reason-${option.key}`"
            v-model="reason"
            type="radio"
            name="report-reason"
            class="form-check-input"
            :class="{ 'is-invalid': reasonError }"
            :value="option.key"
            @change="reasonError = ''"
          />
          <label :for="`report-reason-${option.key}`" class="form-check-label">{{ option.label }}</label>
        </div>
      </fieldset>
      <div id="report-reason-error" class="text-danger small mt-2" role="alert">{{ reasonError }}</div>

      <p class="text-muted small mt-3 mb-0">
        A denúncia vai para a moderação do CodeLab. Quem publicou o desafio não é avisado de quem denunciou.
      </p>
    </form>

    <template #footer>
      <button type="button" class="btn btn-outline-secondary" :disabled="isSubmitting" @click="open = false">Cancelar</button>
      <!-- O botão fica no rodapé do modal, FORA do <form>: form="..." o liga ao
           formulário, então Enter num rádio e clique aqui disparam o mesmo submit. -->
      <BaseButton type="submit" :form="FORM_ID" variant="danger" :loading="isSubmitting">Enviar denúncia</BaseButton>
    </template>
  </BaseModal>
</template>

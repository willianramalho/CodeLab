<script setup>
import BaseModal from './base/BaseModal.vue'

/**
 * Aula 15: "tem certeza?" reutilizável, montado sobre o BaseModal (Teleport, Esc,
 * clique fora e o X, todos travados enquanto `busy`).
 *
 *   <ConfirmModal v-if="userToBlock" title="Bloquear usuário" :message="..."
 *     confirm-label="Bloquear" :busy="..." @confirm="..." @close="userToBlock = null" />
 *
 * Quem abre e fecha é o PAI (v-if): o modal não decide nada sozinho. Ele só avisa
 * `confirm` (o botão de confirmar) e `close` (Cancelar, Esc, clique fora, X). Se a
 * ação falhar, o pai simplesmente não fecha, e a pessoa pode tentar de novo ou
 * cancelar. O slot (opcional) acrescenta conteúdo abaixo da mensagem.
 */
defineProps({
  title: { type: String, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'Confirmar' },
  // Uma cor do Bootstrap (danger, success, brand...): btn-<confirmVariant>.
  confirmVariant: { type: String, default: 'danger' },
  // Requisição no ar: botões travados, "Aguarde..." e o modal não fecha.
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['confirm', 'close'])
</script>

<template>
  <!-- model-value fixo em true: aberto enquanto o pai mantiver o v-if. Qualquer
       pedido de fechar do BaseModal (Esc, clique fora, X) vira o evento `close`. -->
  <BaseModal :model-value="true" :title="title" :busy="busy" @update:model-value="emit('close')">
    <p class="mb-0">{{ message }}</p>
    <slot />

    <template #footer>
      <button type="button" class="btn btn-outline-secondary" :disabled="busy" @click="emit('close')">Cancelar</button>
      <button
        type="button"
        class="btn"
        :class="`btn-${confirmVariant}`"
        :disabled="busy"
        :aria-busy="busy"
        @click="emit('confirm')"
      >
        <span v-if="busy" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
        {{ busy ? 'Aguarde...' : confirmLabel }}
      </button>
    </template>
  </BaseModal>
</template>

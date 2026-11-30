<script setup>
import { useToast } from '../composables/useToast'

// Aula 12: montado UMA vez, em App.vue. Mostra a lista única de useToast().
const { toasts, remove } = useToast()
</script>

<template>
  <!-- Fica fora do <main> e acima do modal (z-index em main.css): um erro na
       exclusão aparece NA FRENTE do modal de confirmação, que continua aberto.
       aria-live: o leitor de tela anuncia cada toast novo sem tirar o foco. -->
  <div class="toast-stack" aria-live="polite" aria-atomic="false">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="app-toast"
      :class="`app-toast-${toast.type}`"
      :role="toast.type === 'error' ? 'alert' : 'status'"
    >
      <i
        class="bi app-toast-icon"
        :class="toast.type === 'error' ? 'bi-exclamation-octagon-fill' : 'bi-check-circle-fill'"
        aria-hidden="true"
      ></i>
      <span class="app-toast-message">{{ toast.message }}</span>
      <button type="button" class="btn-close btn-close-white app-toast-close" aria-label="Fechar aviso" @click="remove(toast.id)"></button>
    </div>
  </div>
</template>

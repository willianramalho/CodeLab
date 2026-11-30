<script setup>
import { computed } from 'vue'
import { getApiStatus } from '../services/systemService'
import { useAsyncData } from '../composables/useAsyncData'

// Aula 12: também é uma leitura ao montar → useAsyncData. A falha aparece na
// própria tela ("offline"), sem toast e sem erro vermelho no Console.
const { data, error, isLoading } = useAsyncData(() => getApiStatus())

const apiStatus = computed(() => {
  if (isLoading.value) return 'verificando...'
  if (error.value) return 'offline'
  return data.value?.status // "online"
})
</script>

<template>
  <div class="landing">
    <h1>Bem-vindo à Code-Lab</h1>
    <p>Status da API: <strong>{{ apiStatus }}</strong></p>
  </div>
</template>

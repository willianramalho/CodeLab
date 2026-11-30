import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getUnreadCount } from '../services/notificationService'
import { NOTIFICATIONS } from '../config/constants'

/**
 * Aula 14: o número do sino, num lugar só (store no estilo setup).
 *
 * Quem LIGA e DESLIGA o polling é a Navbar: um watch em isAuthenticated chama
 * startPolling ao entrar na conta e stopPolling ao sair. A tela de Notificações
 * usa setUnreadCount para entregar o número que a API devolveu ao marcar como lida.
 *
 * Só o NÚMERO se atualiza sozinho; a LISTA de notificações não (decisão de escopo:
 * ela só muda com "Atualizar" ou ao entrar de novo na tela).
 */
export const useNotificationsStore = defineStore('notifications', () => {
  const unreadCount = ref(0)

  // Fora do estado reativo: são detalhes de controle, a tela não desenha nada com eles.
  let timerId = null
  let lastRefreshId = 0

  // Pergunta o número ao servidor. Cada chamada ganha um número; só a MAIS RECENTE
  // pode escrever. Um GET do polling que sai antes de um "marcar como lida" e chega
  // DEPOIS dele traz o número velho: sem a guarda, o sino voltaria a ele.
  async function refresh() {
    const refreshId = ++lastRefreshId
    try {
      const response = await getUnreadCount()
      if (refreshId === lastRefreshId) {
        unreadCount.value = response.data.unreadCount
      }
    } catch {
      // Vazio de propósito: um polling que falha (sem rede, API fora) não merece
      // aviso; o sino fica com o último número e o próximo ciclo tenta de novo.
      // (401 é tratado pelo interceptor, que leva ao login.)
    }
  }

  // Escrita "de fora" (a tela de Notificações): o número que ela entrega é mais novo
  // do que qualquer refresh que ainda esteja no ar, então ela também SOBE o
  // lastRefreshId. Assim a resposta atrasada do polling chega e é descartada.
  function setUnreadCount(value) {
    lastRefreshId++
    unreadCount.value = Math.max(0, value)
  }

  // Aba escondida (outra aba, janela minimizada) não pergunta: ninguém está vendo o
  // sino. Quando ela volta a ficar visível, o evento visibilitychange chama esta mesma
  // função e o número é atualizado na hora, sem esperar o próximo ciclo.
  function refreshIfVisible() {
    if (document.visibilityState === 'visible') {
      refresh()
    }
  }

  function startPolling() {
    // Já ligado: não cria um segundo temporizador (logins repetidos, Navbar montada
    // de novo). Sem esta linha, cada startPolling somaria um setInterval, e o sino
    // perguntaria 2, 3, 4 vezes a cada 30 s.
    if (timerId !== null) return

    refresh() // um imediato: o número aparece ao entrar, sem esperar 30 s
    timerId = setInterval(refreshIfVisible, NOTIFICATIONS.POLL_MS)
    document.addEventListener('visibilitychange', refreshIfVisible)
  }

  // Desfaz TUDO o que o startPolling fez e zera o número (a próxima conta não pode
  // ver o sino da anterior). O removeEventListener recebe a MESMA referência
  // (refreshIfVisible) que o addEventListener recebeu; uma arrow function nova aqui
  // não removeria nada.
  function stopPolling() {
    if (timerId !== null) {
      clearInterval(timerId)
      timerId = null
    }
    document.removeEventListener('visibilitychange', refreshIfVisible)
    lastRefreshId++ // um refresh no ar ao sair não pode reescrever o número
    unreadCount.value = 0
  }

  return { unreadCount, refresh, setUnreadCount, refreshIfVisible, startPolling, stopPolling }
})

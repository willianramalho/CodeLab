import { defineStore } from 'pinia'
import { login as loginRequest, logout as logoutRequest } from '../services/authService'
import { STORAGE_KEYS } from '../config/constants'

// Aula 12: as chaves vêm de config/constants.js, as MESMAS que services/api.js lê.
// Antes eram duas strings repetidas à mão nos dois arquivos.
const TOKEN_KEY = STORAGE_KEYS.TOKEN
const USER_KEY = STORAGE_KEYS.USER

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || null,
    user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => !!state.user?.isAdmin,
  },

  actions: {
    async login(credentials) {
      const response = await loginRequest(credentials)
      this.setSession(response.data.token, response.data.user)
      return response
    },

    async logout() {
      try {
        await logoutRequest()
      } catch {
        // Aula 12: sem rede (ou com a API fora), sair continua funcionando: a
        // sessão é local e é limpa abaixo. Sem este catch, o erro subia e a
        // Navbar não chegava a levar ao login.
      } finally {
        this.clearSession()
      }
    },

    setSession(token, user) {
      this.token = token
      this.user = user
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    },

    clearSession() {
      this.token = null
      this.user = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    },
  },
})

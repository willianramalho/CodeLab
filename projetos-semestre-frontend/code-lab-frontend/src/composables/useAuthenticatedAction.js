import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from './useAuth'

/**
 * Aula 12: a "cerca" que o LikeButton e o FollowButton repetiam, num lugar só:
 *  1. clique repetido enquanto a requisição está no ar não faz nada (isBusy);
 *  2. visitante vai para o login e, depois de entrar, volta para esta página;
 *  3. isBusy sempre volta a false no fim, com sucesso ou erro.
 *
 *   const { run, isBusy } = useAuthenticatedAction()
 *   function handleClick() {
 *     run(async () => { ...mudança otimista; try { await api } catch { desfaz } })
 *   }
 *
 * O aviso de erro NÃO mora aqui: ação que falha vira toast no interceptor
 * (services/api.js). O `catch` de quem usa só desfaz a mudança visual. Por isso
 * a ação passada deve tratar o próprio erro (não deixar a Promise rejeitar).
 *
 * O miolo da atualização otimista (guardar → aplicar → reconciliar/desfazer)
 * NÃO mora aqui: na Aula 13, com o terceiro uso (a caixa do modal "Salvar"),
 * ele foi extraído para utils/optimistic.js (runOptimistic). Esta "cerca" e o
 * runOptimistic se combinam: run(() => runOptimistic({ apply, request, confirm })).
 */
export function useAuthenticatedAction() {
  const route = useRoute()
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const isBusy = ref(false)

  async function run(action) {
    // Guarda no handler (e não o atributo `disabled`): o `disabled` tiraria o
    // foco do teclado do botão no meio do clique.
    if (isBusy.value) return

    // Visitante: sem token, a API responderia 401 e o interceptor mandaria para
    // /login SEM redirect. A checagem vem antes, e o redirect traz de volta.
    if (!isAuthenticated.value) {
      router.push({ name: 'login', query: { redirect: route.fullPath } })
      return
    }

    isBusy.value = true
    try {
      await action()
    } finally {
      isBusy.value = false
    }
  }

  return { run, isBusy }
}

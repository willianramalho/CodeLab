/**
 * Aula 13: o miolo da atualização otimista, extraído no TERCEIRO uso (curtir,
 * seguir e a caixa do modal "Salvar"). O que muda entre os três é O QUE se
 * altera na tela e QUAL requisição sai; o roteiro é sempre o mesmo:
 *
 *   1. apply():   muda a tela na hora e DEVOLVE a função que desfaz essa mudança;
 *   2. request(): manda a requisição (devolve a Promise da API);
 *   3. sucesso → confirm(response.data): acerta a tela com o valor do servidor;
 *      erro    → undo(): volta ao estado de antes.
 *
 * Por que apply devolve o undo: só quem aplicou sabe o que havia antes (ele
 * guarda o estado anterior numa closure). Assim este arquivo não precisa
 * conhecer curtida, seguidor nem coleção.
 *
 * Sem toast aqui: o interceptor (services/api.js) já avisou do erro. A Promise
 * devolvida nunca rejeita (o erro é tratado aqui), então quem chama pode usar
 * .finally() para liberar a "cerca".
 */
export async function runOptimistic({ apply, request, confirm }) {
  const undo = apply()

  try {
    const response = await request()
    confirm(response.data)
  } catch {
    undo()
  }
}

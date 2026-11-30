import api from './api'

// Aula 12: `silent: true` nas chamadas de FORMULÁRIO (cadastro, login, edição de
// perfil): o erro aparece dentro do próprio form, então o interceptor não pode
// também mostrar um toast. Atenção ao argumento: em post/put a configuração é o
// 3º argumento (o 2º é o corpo); em get/delete é o 2º.

export function register(payload) {
  return api.post('/register', payload, { silent: true })
}

export function login(payload) {
  return api.post('/login', payload, { silent: true })
}

// Logout: a store limpa a sessão de qualquer jeito (stores/auth.js); uma falha
// aqui não muda nada para o usuário, então não merece toast. Sem corpo, o
// `undefined` ocupa o 2º argumento para a configuração ir no 3º. Tem de ser
// `undefined`, e não `null` (Aula 14): com `null` o Axios envia o texto "null" como
// JSON e o express.json() da API recusa com 400 (corpo JSON tem de ser
// objeto/array). Enquanto o cors ficava DEPOIS do express.json() no app.js, esse
// 400 saía sem Access-Control-Allow-Origin e o Console mostrava um erro de CORS.
export function logout() {
  return api.post('/logout', undefined, { silent: true })
}

export function getMyProfile() {
  return api.get('/profile/me')
}

// Uma das chamadas da aplicação que precisa sobrescrever o Content-Type padrão
// (application/json) da instância `api`: o FormData exige multipart/form-data
// com um boundary gerado pelo navegador, então deixamos o header em branco
// para o Axios/navegador o preencherem sozinhos, em vez de usar o padrão fixo.
// (A partir da Aula 07, `createChallenge` de challengeService.js faz o mesmo.)
export function updateProfile(formData) {
  return api.put('/profile/me', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    silent: true,
  })
}

/** Perfil público com a lista de itens e isOwner (rota com optionalAuth). */
export function getPublicProfile(username) {
  return api.get(`/profile/${username}`)
}

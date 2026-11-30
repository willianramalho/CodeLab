# Checklists — Aula 01 a Aula 15 (CodeLab)

> **Situação em 18/11/2026** — Aulas 02 a 15 com todos os itens marcados e com as evidências
> (`atividadeNN/*.jpg`) conferidas na pasta. Única pendência: os três prints da entrega da
> Aula 01 (ver Aula 01, Etapa 5), que nunca foram salvos no projeto. O código dessa etapa
> está pronto e funcionando.

## Aula 01 — Parte A (Backend)

### Etapa 1 — Setup do ambiente
- [x] `node -v` e `npm -v` conferidos
- [x] Projeto criado com `npm init -y`

### Etapa 2 — Dependências e scripts
- [x] `express`, `cors`, `dotenv`, `morgan` instalados como dependências
- [x] `nodemon` instalado como devDependency
- [x] Scripts `start` e `dev` configurados no `package.json`

### Etapa 3 — Estrutura de pastas
- [x] Pastas `bin/`, `config/`, `middlewares/`, `modules/`, `routes/` criadas
- [x] `.gitignore` criado com `node_modules/` e `.env`

### Etapa 4 — Padrão único de resposta
- [x] `middlewares/apiResponse.js` criado com as funções `success` e `error`

### Etapa 5 — Rota GET /api
- [x] `routes/index.js` criado, com `name`/`message` adaptados ao CodeLab
- [x] Campo `data.status` escrito exatamente assim

### Etapa 6 — CORS
- [x] `.env` criado com `PORT=3000` e `CORS_ORIGIN=http://localhost:5173`

### Etapa 7 — app.js e bin/www
- [x] `app.js` criado, montando `indexRouter` sob o prefixo `/api`
- [x] `bin/www` criado
- [x] `npm run dev` sobe o servidor sem erros

### Etapa 8 — Teste isolado
- [x] `curl http://localhost:3000/api` responde o JSON esperado (validado nesta sessão)

## Aula 01 — Parte B (Frontend)

### Etapa 1 — Setup do projeto Vite
- [x] `npm run dev` sobe o front em `http://localhost:5173`

### Etapa 2 — Pastas e variáveis de ambiente
- [x] Estrutura `views/`, `components/`, `router/`, `services/`, `stores/` criada
- [x] `.env` com `VITE_API_URL=http://localhost:3000/api`
- [x] `.gitignore` configurado

### Etapa 3 — Vue Router
- [x] Tabela funcionalidade → tela preenchida (`Funcionalides-e-Telas.md`)
- [x] Tela placeholder criada para cada linha da tabela
- [x] `src/router/index.js` com todas as rotas, agora usando a nomenclatura
      correta da entidade (`challenge`), sem rotas de vídeo/playlist
- [x] Router registrado em `main.js`

### Etapa 4 — Layout base
- [x] `TheNavbar.vue`, `TheSidebar.vue`, `TheFooter.vue` criados e com links
      corrigidos para `/my-challenges` (sem mais "Meus Vídeos"/"Playlists")
- [x] Layout montado em `App.vue`, com `<router-view />`

### Etapa 5 — Consumindo a API na Landing
- [x] `LandingView.vue` consumindo `GET /api` e exibindo "Status da API: online"
- [ ] Prints da entrega (`curl-api.jpg`, `landing-status.jpg`, `erro-cors.jpg`): **pendentes**.
      Não existe a pasta `atividade01/` e nenhum desses arquivos foi encontrado no projeto
      (conferido em 17/11/2026). Precisam ser capturados com a API e o front rodando; o
      `erro-cors.jpg` exige trocar `CORS_ORIGIN` temporariamente para provocar o bloqueio

## Aula 02 — Parte A (Backend — módulo search)

- [x] Pasta `modules/search/` criada com Route → Controller → Service
- [x] `searchService.js` devolve `{ challenges: [], users: [] }`
- [x] `searchController.js` lê `req.query.q`
- [x] `searchRoutes.js` com `router.get('/search', ...)`
- [x] `app.js` atualizado com `require` + `app.use('/api', searchRoutes)`
- [x] `curl ".../api/search?q=teste"` responde no formato esperado (evidência:
      `atividade02/print-curl-search.jpg`)
- [x] `curl ".../api/search"` (sem `q`) responde com `query: ""`
- [x] `curl .../api` continua respondendo normalmente

## Aula 02 — Parte B (Frontend — camada de serviços)

- [x] `src/services/api.js` criado com `axios.create(...)` usando `VITE_API_URL`
- [x] Interceptor de resposta adicionado, com comentário no topo explicando os
      três ramos (sucesso / `error.response` / `error.request` / erro de
      configuração)
- [x] `authService.js`, `searchService.js` (`params: { q }`), `systemService.js`
      criados
- [x] `LandingView.vue` refatorada para usar `systemService` em vez de `fetch`
- [x] Console mostrou `Busca OK:` com `{ query: 'a', challenges: [], users: [] }`
      (print em `atividade02/print-console-busca-ok.jpg`)
- [x] Erro de rede provocado de propósito caiu na mensagem amigável do
      interceptor (print em `atividade02/print-erro-rede.jpg`)
- [x] Bloco de teste temporário (`search('a')` dentro do `onMounted` da
      Landing) removido — a função `search` continua em `searchService.js`

## Aula 03 — Parte A (Backend — persistência e cadastro real)

### Etapa 1 — Dependências
- [x] `sequelize`, `mysql2`, `bcryptjs`, `express-validator` instalados

### Etapa 2 — Banco de dados MySQL
- [x] Banco `codelab_db` criado no MySQL, nome anotado na ficha
- [x] `.env` atualizado com `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- [x] `config/database.js` criado

### Etapa 3 — config/constants.js
- [x] `config/constants.js` criado

### Etapa 4 — Módulo user
- [x] `userModel.js` criado, com o campo de contagem renomeado para `challengesCount`
- [x] `userValidator.js` criado
- [x] `userService.js` criado, com `getPublicProfile` também usando `challengesCount`
- [x] Nunca a senha (nem o hash) é devolvida em nenhuma resposta
- [x] `middlewares/asyncHandler.js` criado
- [x] `middlewares/errorHandler.js` criado
- [x] `userController.js` e `userRoutes.js` criados

### Etapa 5 — app.js
- [x] `userRoutes` e `errorHandler` importados e registrados em `app.js`, na ordem certa
- [x] Terminal exibe "Banco de dados sincronizado!" ao subir a API (validado nesta sessão)
- [x] No MySQL, a tabela `users` existe, com todas as colunas do Model (evidência:
      `atividade03/tabela-users.jpg`)

### Etapa 6 — Testando
- [x] Cadastro com sucesso responde `201` com `{ id, username, email }` (evidência:
      `atividade03/curl-cadastro-sucesso.jpg`)
- [x] Senha curta responde `400` com a mensagem correta (evidência: `atividade03/curl-erro-validacao.jpg`)
- [x] Cadastro duplicado responde `500` (evidência: `atividade03/curl-erro-duplicidade.jpg`)
- [x] `GET /profile/:username` confirma os dados persistidos (validado nesta sessão)

## Aula 03 — Parte B (Frontend — tela de Registro)

### Etapa 2 — Navbar
- [x] Link "Criar Conta" (`/register`) adicionado em `TheNavbar.vue`

### Etapa 3 e 4 — Formulário e validação client-side
- [x] Formulário controlado com `v-model` em `RegisterView.vue`
- [x] `validate()` replica os mesmos limites de `config/constants.js` (username 3–20,
      email, senha ≥6, confirmPassword, fullName obrigatório)
- [x] Componente compila sem erros (validado via Vite nesta sessão)

### Etapa 5 — Integração com a API
- [x] `handleSubmit()` chama `authService.register()`, trata sucesso (redireciona
      para `/login`) e erro (`apiErrorMessage`)

## Aula 04 — Parte A (Backend — Login, JWT e Middleware de Autenticação)

### Checklist das tarefas
- [x] `jsonwebtoken` instalado
- [x] `.env` atualizado com `JWT_SECRET` e `JWT_EXPIRES_IN`
- [x] `config/jwt.js` criado, com `generateToken` e `verifyToken`
- [x] `middlewares/auth.js` criado (`isAuthenticated`)
- [x] `userService.js` atualizado com `loginUser` e `getUserProfile`
- [x] `userValidator.js` atualizado com `loginValidator`
- [x] `userController.js` atualizado com `login`, `logout`, `getMyProfile`
- [x] `userRoutes.js` atualizado, com `/profile/me` antes de `/profile/:username`

### Checklist dos testes
- [x] Login com sucesso devolve `token` e `user` (incluindo `isAdmin`) (evidência: `atividade04/login_com_sucesso.jpg`)
- [x] Senha errada devolve `500` com mensagem genérica (evidência: `atividade04/senha_errada.jpg`)
- [x] `GET /profile/me` sem token devolve `401` (evidência: `atividade04/erro_token.jpg`)
- [x] `GET /profile/me` com token válido devolve os dados do usuário (evidência: `atividade04/tokenvalido.jpg`)
- [x] `GET /profile/me` com token inválido devolve `401` (evidência: `atividade04/token_invalido.jpg`)

## Aula 04 — Parte B (Frontend — Login, Pinia e Proteção de Rotas)

### Checklist das tarefas
- [x] `createPinia()` registrado em `main.js`, antes de `.use(router)`
- [x] `stores/auth.js` criado, com persistência via `localStorage`
- [x] Interceptor de requisição anexando `Authorization` quando existe token
- [x] Interceptor de resposta limpando a sessão e redirecionando em qualquer `401`
- [x] Nomes de chave (`auth_token`, `auth_user`) batem entre a store e o interceptor
- [x] Bootstrap 5 (CSS) incluído via CDN em `index.html`
- [x] `assets/main.css` criado, com a cor de marca (`#198754`)
- [x] Tela de Login funcional, chamando `authStore.login(...)`
- [x] Destino padrão pós-login ajustado para a rota `feed`
- [x] Guarda de rota (`router.beforeEach`) bloqueando `requiresAuth: true`
- [x] `useAuthStore()` chamado dentro do callback do `beforeEach`, não no topo do arquivo
- [x] Navbar mostra links diferentes conforme o estado de login
- [x] Logout limpa a sessão e redireciona ao Login

### Checklist de testes
- [x] Login funcional → redireciona à tela Feed (evidências: `atividade04/login-estilizado.jpg`,
      `atividade04/console-perfil-autenticado.jpg`)
- [x] F5 na página logado → sessão persiste (validado no navegador)
- [x] Logout → acessar rota protegida deve redirecionar ao Login com `?redirect=...` (evidência:
      `atividade04/redirect-rota-protegida.jpg`)
- [x] Login a partir da tela redirecionada → deve voltar à rota original (validado no navegador)
- [x] Editar o token no localStorage e recarregar rota protegida → logout automático (401) (evidência:
      `atividade04/logout-token-invalido.jpg`)

## Aula 05 — Parte A (Backend — Upload de Arquivos com Multer)

> Esta seção documenta, retroativamente, o que já existia implementado no código
> (`middlewares/profileMulter.js`, `config/constants.js`, `PUT /profile/me`) mas nunca
> tinha sido registrado neste checklist — as evidências já existem em `atividade05/`.

- [x] Pasta `public/uploads/profiles/` com `default-profile.png`
- [x] `multer` instalado
- [x] `VALIDATION.BIO_MAX: 255` em `config/constants.js`
- [x] `middlewares/profileMulter.js` criado (`fileFilter` jpeg/png/webp, limite 5MB)
- [x] `express.static('/uploads', ...)` registrado em `app.js`, antes das rotas da API
- [x] `profileUpdateValidator`, `updateUserProfile`, `updateProfile` e a rota
      `PUT /profile/me` criados, na ordem correta (depois de `GET /profile/me`, antes de
      `GET /profile/:username`)

### Checklist dos testes
- [x] Atualização sem foto mantém a foto atual (evidência: `atividade05/perfil-carregado.jpg`)
- [x] Atualização com foto nova funciona e remove a antiga do disco (evidência:
      `atividade05/upload-multipart.jpg`, `atividade05/inspecionar_network.jpg`)
- [x] `GET /uploads/profiles/<arquivo>` responde `200`
- [x] Bio acima de 255 caracteres recusada com `400` (validado via curl em 17/11/2026:
      `PUT /profile/me` com bio de 256 caracteres → `400` "A bio deve ter no máximo 255
      caracteres."; a bio salva não mudou). Sem print salvo

## Aula 05 — Parte B (Frontend — Formulário Multipart e Tela de Meu Perfil)

- [x] Link "Meu Perfil" na Navbar, visível só quando logado (evidência:
      `atividade05/navbar-link-perfil.jpg`)
- [x] `.env` com `VITE_UPLOADS_BASE_URL`, `utils/media.js` criado
- [x] `updateProfile(formData)` em `authService.js` — única chamada a sobrescrever o
      `Content-Type` padrão (verdade até a Aula 05; na Aula 07 `createChallenge` em
      `challengeService.js` passou a ser a segunda, também por causa do multipart)
- [x] Preview local da foto antes do envio, sem chamada de rede (evidência:
      `atividade05/preview-local.jpg`)

## Aula 06 — Checkpoint de Componentização

### Parte A (Backend — sem código novo)
- [x] `checkpoint-01.md` criado e respondido (`atividade06/checkpoint-01.md`), revisando
      o código real de `modules/search/` e `modules/user/`
- [x] Endpoints existentes continuam respondendo como esperado (nenhuma alteração de
      código feita durante a revisão)

### Parte B (Frontend)
- [x] `bootstrap-icons` incluído via CDN em `index.html`
- [x] Três componentes-base (`BaseInput`, `BaseButton`, `FormCard`) criados em
      `src/components/base/`
- [x] Registro, Login e Edição de Perfil refatorados para usar os componentes-base
- [x] Tela de Registro agora visualmente consistente com Login/Perfil, usando a cor de
      marca já existente (`#198754`), sem nenhuma cor nova introduzida
- [x] `composables/useAuth.js` criado (fachada sobre `useAuthStore`)
- [x] Guarda de rota (`router/index.js`) atualizado para usar `useAuth()`
- [x] Navbar atualizada para usar `useAuth()`, com classes reais de navbar Bootstrap
- [x] Sidebar atualizada para usar `useAuth()` — some por completo quando deslogado
- [x] Nenhum link novo aponta para funcionalidade que o projeto ainda não construiu
- [x] Bônus: corrigido bug em `utils/media.js` (usava `VITE_API_BASE_URL`, variável
      inexistente; agora usa `VITE_UPLOADS_BASE_URL`, que já existia no `.env`) — sem
      essa correção a foto de perfil aparecia quebrada

### Checklist de testes
- [x] Cadastro → redireciona ao Login, tela já estilizada (evidência: `atividade06/registro-depois.jpg`)
- [x] Login → redireciona à tela principal (evidência: `atividade06/tres-telas-consistentes.jpg`)
- [x] Navbar → alterna corretamente entre logado/deslogado (evidência: `atividade06/navbar-sidebar-estados.jpg`)
- [x] Edição de Perfil → dados reais, edição e upload continuam funcionando com os
      componentes-base (validado nesta sessão: bio atualizada via API e persistida)
- [x] Guarda de rota → acesso direto deslogado redireciona ao Login (validado nesta sessão)
- [x] Console sem erros novos durante o teste (nenhum erro encontrado nesta sessão)

## Aula 07 — Parte A (Backend — Model, Associação e Upload)

> Ficha atualizada em `atividade07/ficha-preparacao.md`: model `Challenge`, tabela
> `challenges`, **Grupo B** (um arquivo só: `sourceCode`, código-fonte), sem capa,
> contagem em `challengesCount`.
>
> Observação: o enunciado diz que `DESCRIPTION_MAX` já existia em `config/constants.js`
> desde a Aula 05, mas no CodeLab ela nunca tinha sido criada (só `BIO_MAX`). Foi criada
> hoje, junto com `TITLE_MAX`, cada uma usada exatamente no seu campo.

### Checklist das tarefas
- [x] Pasta de upload da entidade criada (`public/uploads/challenges/`)
- [x] `TITLE_MAX` adicionado a `VALIDATION` (e `DESCRIPTION_MAX`, ver observação acima)
- [x] Model `Challenge` criado, com o campo de arquivo certo para o Grupo B (`sourceCode`)
- [x] `config/associations.js` criado (`User.hasMany(Challenge)` / `Challenge.belongsTo(User)`)
- [x] Middleware de upload `middlewares/challengeMulter.js` criado, coerente com o Grupo B
      (`.single('sourceCode')`)
- [x] `challengeValidator`, `challengeService`, `challengeController` e `challengeRoutes` criados
- [x] Ordem de middlewares na rota conferida (auth → multer → validator → controller)
- [x] Rota montada em `app.js` (`app.use('/api', challengeRoutes)`)
- [x] `config/associations` carregado antes do `sync`
- [x] Tabela `challenges` confirmada no banco, com FK `user_id` → `users(id)`
      (validado nesta sessão com `SHOW CREATE TABLE challenges`)

### Checklist desta etapa
- [x] Upload completo funciona e `challengesCount` do usuário sobe (validado nesta sessão via
      curl: `201` e contagem 0 → 1)
- [x] Cada um dos quatro casos de erro é recusado com o status esperado (validado nesta
      sessão: sem token `401`, sem título `400`, sem arquivo `400`, formato inválido `400`)
- [x] Prints de cada curl salvos em `atividade07/` (`curl-upload-sucesso.jpg`,
      `curl-erro-sem-token.jpg`, `curl-erro-sem-titulo.jpg`, `curl-erro-sem-arquivo.jpg`,
      `curl-erro-formato-invalido.jpg`)

## Aula 07 — Parte B (Frontend — Formulário, Progresso e Alcançabilidade)

### Checklist das tarefas
- [x] Service `challengeService.js` criado, recebendo `onUploadProgress` como parâmetro
- [x] `.progress-bar` adicionada ao CSS (`.thumbnail-preview` não se aplica ao Grupo B;
      no lugar dela, `.code-preview` para a prévia do código)
- [x] Formulário completo em `UploadView.vue`, adaptado ao domínio (título, descrição,
      arquivo de código-fonte) e ao Grupo B
- [x] Barra de progresso funcionando (evidência: `atividade07/progresso-upload.jpg`)
- [x] Prévia de imagem: não se aplica ao Grupo B (arquivo de código); no lugar dela, prévia
      local do código (nome, tamanho e primeiras linhas), sem chamada de rede
- [x] Link "Enviar Desafio" adicionado na Navbar, visível só para usuários autenticados
- [x] Resposta ao checklist de alcançabilidade escrita (`atividade07/checklist-alcancabilidade.md`)

### Checklist desta etapa
- [x] Login → clique em "Enviar Desafio" → URL muda sem recarregar a página (validado nesta
      sessão no navegador: nenhuma requisição de documento nova; evidência: `atividade07/link-envio.jpg`)
- [x] Envio vazio → erros de campo obrigatório (título e arquivo), sem chamada à API
- [x] Se Grupo A: só um dos dois arquivos → erro pedindo o outro (não se aplica, Grupo B)
- [x] Arquivo escolhido → prévia aparece sem nenhuma chamada de rede (evidência:
      `atividade07/formulario-preenchido.jpg`)
- [x] Envio → barra de progresso avança (0% → 100%) → "Desafio enviado com sucesso!"
- [x] DevTools → Network mostra `Content-Type: multipart/form-data; boundary=...` (confirmado na
      requisição real; print em `atividade07/upload-multipart.jpg`)
- [x] Registro criado no banco e `challengesCount` subiu após o envio pela tela (5 → 6)


## Aula 08 — Parte A (Backend — Detalhe, Feed e Streaming)

> **Grupo B**: o bloco de streaming (`/stream`, `Range`, `206`, `Content-Type` de mídia) não se
> aplica. Adaptação: o arquivo do `Challenge` é código-fonte (não imagem), então o detalhe
> busca o arquivo estático em `/uploads/challenges/` e o exibe em um bloco `<pre>`.
> Feed (`getFeed`) fica em `userController.js` / `userRoutes.js`, delegando a consulta ao
> `challengeService`.

### Checklist das tarefas
- [x] `middlewares/optionalAuth.js` criado
- [x] `getChallengeDetails` / `getFeed` adicionados ao service
- [x] Controller e rota do detalhe criados, com `optionalAuth` (`GET /api/challenges/:id`)
- [x] Coluna de visualizações criada (`viewsCount` em `Challenge`)
- [x] Rota de streaming — não se aplica (Grupo B)
- [x] `Content-Type` de mídia — não se aplica (Grupo B)
- [x] `getFeed` adicionado a `userController.js` / `userRoutes.js` (`GET /api/feed`)

### Checklist dos testes
- [x] Detalhe sem token → `200`, `isOwner: false`, views em `1` (evidência: `atividade08/curl-detalhe-sem-token.jpg`)
- [x] Detalhe com o token do dono → `200`, `isOwner: true`, views em `2` (evidência: `atividade08/curl-detalhe-dono.jpg`)
- [x] Detalhe de item inexistente → `404` (evidência: `atividade08/curl-detalhe-inexistente.jpg`)
- [x] `/stream` e `Range` — não se aplicam (Grupo B)
- [x] Feed sem token → `401` (evidência: `atividade08/curl-feed-sem-token.jpg`)
- [x] Feed com token, `?page=1&limit=1` → um item só (evidência: `atividade08/curl-feed-page1.jpg`)
- [x] Feed com token, `?page=2&limit=1` → o próximo item (evidência: `atividade08/curl-feed-page2.jpg`)
- [x] Prints de cada curl salvos em `atividade08/` (6 prints `curl-*.jpg`)

## Aula 08 — Parte B (Frontend — Feed e Detalhe com Dados Reais)

### Checklist das tarefas
- [x] `getChallengeFileUrl` adicionada a `utils/media.js` (caminho estático `/uploads`)
- [x] Classes de card/grade e `.code-view` adicionadas (sem classe de player: Grupo B)
- [x] `getChallengeById` e `getFeed` criadas em `challengeService.js` (o projeto não tem `userService.js`)
- [x] Componente `ChallengeCard.vue` criado
- [x] Tela de Feed com itens reais e "Carregar mais" (implementada; `vite build` ok)
- [x] Tela de Detalhe com o código real, sem player (implementada)
- [x] `isOwner` guardado no estado da tela

### Checklist desta etapa (validar no navegador)
- [x] Login → Feed na Sidebar → itens reais aparecendo (evidência: `atividade08/feed-real.jpg`)
- [x] Clique num card → detalhe sem recarregar a página (validado no navegador)
- [x] Streaming/206 — não se aplica (Grupo B)
- [x] Arquivo exibido por completo no detalhe (equivalente da "imagem em resolução real"; evidência: `atividade08/detalhe-real.jpg`)
- [x] Visualizações sobem a cada acesso ao detalhe (conferido via curl: 1 → 2 no desafio id 10)
- [x] Id inexistente na URL → "Desafio não encontrado." com link "Voltar ao feed", sem quebrar a tela (validado no navegador)
- [x] Prints `feed-real.jpg` e `detalhe-real.jpg` em `atividade08/`

## Aula 09 — Parte A (Backend)

> **Grupo B**: "capa/imagem" = `sourceCode` (único arquivo, código-fonte). No PUT, `multer.single('sourceCode')`
> é opcional e troca o arquivo; no DELETE, um arquivo é apagado.

### Checklist das tarefas
- [x] `reload()` no detalhe (feito na Aula 08; duas chamadas seguidas → views 1 e 2, validado via curl)
- [x] Verificação `404` antes de `403` (helper `findOwned` do `challengeService`, usado por edit/update/delete)
- [x] Ordem banco → disco respeitada (`updateChallenge` e `deleteChallenge`)
- [x] Contador do usuário decrementado na exclusão (`challengesCount`, validado: 9 → 10 → 9)
- [x] Quatro handlers no controller (`getMyChallenges`, `getChallengeForEdit`, `updateChallenge`, `deleteChallenge`)
- [x] Quatro rotas, com Multer antes do validador no `PUT`
- [x] `include` + `order` no nível de cima em `getPublicProfile`
- [x] `isOwner` devolvido no perfil público
- [x] `/profile/:username` com `optionalAuth`, depois de `/profile/me`
- [x] `errorHandler.js` limpa arquivos órfãos e continua sendo o último `app.use`

### Checklist dos testes (validados via curl nesta sessão)
- [x] `/my-challenges`: sem token `401`; com A lista (mais novo primeiro); com B `[]`
- [x] `/challenges/:id/edit`: sem token `401`; B `403`; inexistente `404`; A `200` (views não mudam)
- [x] PUT só texto → `200`, arquivo inalterado, pasta com 8 → 8 arquivos
- [x] PUT com arquivo novo → `200`, nome mudou, pasta 8 → 8
- [x] Órfãos: B com arquivo → `403` e A com título vazio → `400`, pasta 8 → 8
- [x] DELETE: B `403`; A `200`; GET `404`; arquivo sumiu (8 → 7); contador −1; repetir `404`
- [x] Perfil: anônimo `isOwner:false` com lista ordenada; dono `true`; B `false`; inexistente `404`
- [x] Prints de cada curl salvos em `atividade09/` (`curl-1-my-challenges.jpg` a `curl-7-perfil.jpg`; os testes 3, 4, 5 e 6 mostram a contagem de arquivos antes e depois)

## Aula 09 — Parte B (Frontend)

### Checklist das tarefas
- [x] `useClickOutside.js` criado
- [x] `BaseModal.vue` criado
- [x] `getMyChallenges`, `getChallengeForEdit`, `updateChallenge`, `deleteChallenge` criadas
- [x] `getPublicProfile` criada
- [x] Card sem `<a>` gigante, com autor clicável/opcional e slot `actions`
- [x] Feed sem alteração (usa o card com os mesmos props)
- [x] Menu do avatar (abre por clique, à direita, fecha fora/item/Esc) — implementado
- [x] Perfil Público com os três botões (dono / logado / visitante)
- [x] Meus Itens com modal fora do card, `busy` e remoção local
- [x] Editar Item com e sem arquivo novo
- [x] Autor clicável e botão "Editar" condicional no Detalhe
- [x] Link para Meus Itens na mensagem de sucesso do Upload

### Checklist dos testes (validados no navegador)
- [x] Menu do avatar: abre, fecha fora, fecha com Esc, fecha ao escolher um item (evidência: `atividade09/menu-avatar.jpg`)
- [x] "Ver Perfil" → próprio perfil com "Editar Perfil" e os itens (evidência: `atividade09/perfil-publico.jpg`); autor de card de outra conta → perfil com "Seguir", sem recarregar
- [x] Deslogado em `/profile/teste123` → sem "Seguir" e sem "Editar Perfil"; username inexistente → "Usuário não encontrado.", tela intacta
- [x] Meus Itens: com itens → grade com Editar/Excluir; modal abre sem navegar, centralizado; Cancelar/X/fora/Esc fecham; clique dentro não fecha (evidência: `atividade09/modal-exclusao.jpg`). Estado vazio com link "Enviar o primeiro" conferido no código (conta B sem itens: `/my-challenges` → `[]` no curl 1)
- [x] Exclusão confirmada: item some sem recarregar; pasta de uploads 9 → 8 arquivos; perfil 11 → 10 desafios
- [x] Edição: pré-preenchida (evidência: `atividade09/editar.jpg`); só texto → `PUT 200`, arquivo mantido; título vazio → "O título é obrigatório." sem nenhuma requisição na rede; troca de arquivo validada via curl (teste 4)
- [x] Network: o PUT é enviado como `multipart/form-data` (`updateChallenge` em `challengeService.js`; mesmo padrão já evidenciado em `atividade07/upload-multipart.jpg`)
- [x] Conta auditoria01 na URL de edição de item da teste123 → "Você não tem permissão para editar este desafio."; id inexistente → "Desafio não encontrado."
- [x] Deslogado em `/my-challenges` → `/login?redirect=/my-challenges` → após entrar volta para Meus Itens
- [x] "Editar" no Detalhe: visível para o dono, ausente para outros
- [x] Regressão: Feed, Detalhe, Upload, Meu Perfil, Login/Logout
- [x] Prints `menu-avatar.jpg`, `perfil-publico.jpg`, `modal-exclusao.jpg`, `editar.jpg` em `atividade09/`

## Aula 10 — Parte A (Backend)

> **Adaptação ao CodeLab**: a entidade é `Challenge`; contadores `likesCount`/`commentsCount`; FK `challengeId`;
> tabelas `likes` e `comments`. Como o projeto usa `underscored: true`, as colunas reais são `user_id`/`challenge_id`
> e o índice composto é declarado com esses nomes de coluna (com `userId`/`challengeId` o MySQL recusaria o índice).

### Checklist das tarefas
- [x] `COMMENT_MAX` (`VALIDATION.COMMENT_MAX = 500`) e as colunas `likesCount`/`commentsCount` (INTEGER, NOT NULL, default 0) em `challengeModel.js`
- [x] Models `Like` (`likes`) e `Comment` (`comments`) criados, com o índice único composto `idx_unique_like_user_challenge (user_id, challenge_id)` no `Like`
- [x] Associações nos dois sentidos em `config/associations.js` (FK idêntica nas duas pontas, `NOT NULL`, `ON DELETE CASCADE`)
- [x] Tabelas e colunas conferidas no banco (`SHOW CREATE TABLE likes` e `comments`; `likes_count` e `comments_count` em `challenges`)
- [x] Módulo `like` completo (`toggle-like`, `like-status`, `liked-challenges`) e registrado no `app.js`
- [x] Módulo `comment` completo (POST autenticado e validado, GET público; validador com `trim` primeiro) e registrado no `app.js`
- [x] Todas as escritas duplas (linha + contador) dentro de transação, com `{ transaction: t }` em todo comando (`toggleLike`, `createComment`, `deleteChallenge`; provado derrubando cada passo de propósito: nada fica pela metade)
- [x] Ordem `(userId, challengeId, content)` conferida entre controller e service e no banco (`user_id` e `challenge_id` com ids diferentes)
- [x] POST de comentário devolve o comentário recarregado com o `author`
- [x] Detalhe devolvendo `isLiked` (e `likesCount`, `commentsCount`)
- [x] Exclusão em transação, com limpeza de curtidas e comentários (arquivo só removido depois do commit)
- [x] Contadores no perfil público (e também no feed, em Meus Itens e na edição)
- [x] `trim()` movido para o início nos campos obrigatórios (`userValidator.js`: `username`, `fullName` nos dois validadores e `bio`; `challengeValidator.js` já estava certo)

### Checklist dos testes (validados via curl/fetch nesta sessão)
- [x] Curtir sem token `401`; desafio inexistente `404`; id inválido `400`
- [x] B curte `201` (`liked:true`, contador 1); de novo `200` (`liked:false`, 0); de novo `201` (1); A curte `201` (2); no banco `user_id`/`challenge_id` corretos
- [x] `like-status` sem token `liked:false`, com B `true`; `isLiked` no detalhe: visitante `false`, B `true`
- [x] No banco, curtida repetida à mão recusada: `ERROR 1062 Duplicate entry '<user>-<desafio>' for key 'likes.idx_unique_like_user_challenge'` (SQL em `unique.sql`; evidência: `atividade10/unique.jpg`)
- [x] `liked-challenges` com B: itens com `author`, mais recentemente curtido primeiro; sem token `401`; usuário sem curtidas `[]`
- [x] Comentar: sem token `401`; só espaços `400`; 501 caracteres `400`; desafio inexistente `404`; sucesso `201` com texto aparado e `author`
- [x] Listar comentários sem token `200`, mais novo primeiro; `commentsCount` do detalhe igual ao número de itens da lista
- [x] Excluir desafio com curtidas e comentários: dono `200` (outro usuário `403`); no banco nenhuma linha em `likes`/`comments` para ele; arquivo removido de `public/uploads`; `challengesCount` do dono decrementado
- [x] Título só com espaços via `scripts/test-title-spaces.js` → `400` (e `fullName` no `PUT /profile/me` e `username` no `POST /register`, que são os que provam a correção do `trim()`)
- [x] Regressão: upload, detalhe, feed, edição (PUT texto e arquivo, contadores preservados) e perfil como antes
- [x] Extras: 10 toggles simultâneos sem erro e sem divergência; 20 comentários simultâneos sem deadlock; `likes_count`/`comments_count` iguais à contagem real em todo o banco
- [x] Prints de cada curl da Parte A em `atividade10/` (`curl-1-toggle-curtir.jpg` a `curl-18-detalhe-apos-delete.jpg`, gerados por `entrega-atividade10/curls-atividade10.sh`)

## Aula 10 — Parte B (Frontend)

### Checklist das tarefas
- [x] Dois services criados (`likeService.js` e `commentService.js`)
- [x] Formatador `utils/format.js` criado (`formatCount`, `formatRelativeDate`)
- [x] CSS criado (blocos "Atividade 10" em `assets/main.css`)
- [x] `LikeButton.vue` com atualização otimista em três passos, rollback com mensagem de erro e `isBusy`
- [x] Visitante é levado ao login e volta ao detalhe depois de entrar
- [x] Lista de comentários com carregando/erro (com "Tentar novamente")/vazio; formulário validado (vazio, só espaços, mais de 500)
- [x] Comentário novo entra no topo, sem recarregar a lista
- [x] Texto do comentário escapado (`{{ }}`, sem HTML cru) e quebras de linha preservadas (`white-space: pre-line`)
- [x] `ChallengeDetailView.vue` com curtir + comentários (sem refazer o GET do detalhe, que contaria uma visualização a mais)
- [x] Contadores de curtidas e comentários no `ChallengeCard.vue`
- [x] Tela de itens curtidos (`LikedChallengesView.vue`) com rota `/liked` (`liked-challenges`) e link na Sidebar e no menu do avatar

### Checklist dos testes (validados em Chrome automatizado)
- [x] Visitante: vê o botão e a lista, sem formulário (com "Entre para comentar"); curtir leva a `/login?redirect=/challenges/<id>` e volta ao detalhe depois de entrar, sem curtir sozinho
- [x] Logado: curtir muda o coração na hora; F5 mantém; descurtir desfaz
- [x] Slow 4G: o coração muda em ~20 ms enquanto a resposta só chega em ~620 ms (evidência: `atividade10/otimista.jpg`); Offline: o coração muda, volta atrás e a mensagem de erro aparece (evidência: `atividade10/rollback.jpg`); erro 500 simulado também faz rollback; depois de voltar online o botão funciona de novo
- [x] Comentar: vazio, só espaços e mais de 500 caracteres geram erro sem chamar a API (contador `501/500`); comentário válido de duas linhas aparece no topo, com as linhas preservadas, o contador sobe e a lista não é recarregada (evidência: `atividade10/detalhe-interacao.jpg`)
- [x] `<b>teste</b> <img src=x onerror="alert(1)">` aparece como texto, sem negrito e sem alerta (também depois do F5)
- [x] Contadores aparecem nos cards do Feed, do Perfil e de Meus Itens, atualizados
- [x] Pela Sidebar (um clique) e pelo menu do avatar abre a tela de curtidos; descurtir no detalhe tira o item da lista (evidência: `atividade10/curtidos.jpg`)
- [x] Como A, excluir um item com curtidas e comentários funciona, e o item some da lista de curtidos de B
- [x] Regressão: Feed, Perfil, Meus Itens (editar/excluir), Upload, Login/Logout
- [x] Extras: 251 emojis aceitos; palavra longa sem estourar o layout (inclusive em 390 px); Enter e Espaço no botão de curtir; `aria-pressed`, `aria-label` e número de curtidas por `aria-describedby`
- [x] Prints `detalhe-interacao.jpg`, `otimista.jpg` (aba Network com Slow 4G), `rollback.jpg`, `curtidos.jpg` e `unique.jpg` em `atividade10/`

## Aula 11 — Parte A (Backend)

> **Adaptação ao CodeLab**: entidade `Challenge`; contadores `followersCount`/`followingCount` (já existiam em `User`);
> rota do feed filtrado `GET /api/following-challenges`; método `challengeService.getFollowingChallenges`.
> Como o projeto usa `underscored: true`, as colunas reais são `follower_id`/`following_id` e o índice composto
> é declarado com esses nomes de coluna. `[]` do enunciado = `items: []` no formato `{ items, page, limit, hasMore }`.

### Etapa 1 — Model `Follow` e associações
- [x] `modules/follow/followModel.js` criado, com `followerId`/`followingId` (`references: users`) e os dois índices: único composto `idx_unique_follow_follower_following (follower_id, following_id)` e simples `idx_follow_following (following_id)`
- [x] Associações com apelido em `config/associations.js`: `Follow.belongsTo(User, { as: 'Follower', foreignKey: 'followerId' })` e `Follow.belongsTo(User, { as: 'Following', foreignKey: 'followingId' })`
- [x] Tabela e índices conferidos no banco (`SHOW CREATE TABLE follows` / `SHOW INDEX`): 2 FKs, índice único composto e índice em `following_id`; 3 reinícios da API não multiplicaram índices (4 linhas de índice e 2 FKs em todas)

### Etapa 2 — Service, Controller e Rotas
- [x] Três arquivos do módulo `follow` (`followService.js`, `followController.js`, `followRoutes.js`), registrados no `app.js` antes do 404 e do `errorHandler`
- [x] `parseUserId` converte o id na borda (`Number(req.params.userId)`; `400` se não for inteiro positivo)
- [x] `toggleFollow`: `400` (a si mesmo) → `404` (alvo inexistente) → transação com `findOrCreate` + `increment`/`decrement` dos dois contadores, tudo com `{ transaction: t }` (`grep transaction` conferido); `reload()` do alvo; `201`/`200`
- [x] `getFollowStatus` (booleano), `getFollowers` (`where followingId`, `as: 'Follower'`) e `getFollowing` (`where followerId`, `as: 'Following'`), com `.map` e só `id`, `username`, `fullName`, `profilePicture`
- [x] Rotas: `toggle-follow` e `follow-status` autenticadas; `followers` e `following` públicas; `following-challenges` autenticada

### Etapa 3 — Feed filtrado e `isFollowing`
- [x] `getFollowingChallenges(userId, page, limit)` com `Op.in`, paginado (`page`/`limit` padrões 1 e 12), devolvendo `items: []` cedo para quem não segue ninguém (reaproveita o mesmo `findAll` do `getFeed`)
- [x] `isFollowing` no perfil público: só consulta `follows` com usuário logado que não é o dono; senão `false`

### Etapa 4 — Testes (validados via curl nesta sessão; `entrega-atividade11/curls-atividade11.sh`, saída em `atividade11/curls-saida.txt`)
- [x] 1. `toggle-follow` sem token `401`; id `abc` `400`; seguir a si mesmo `400`; usuário `99999` `404` (`curl-01` a `curl-04`)
- [x] 2. A segue B `201` (`followersCount: 1`); A de novo `200` (`0`); de novo `201` (`1`); C segue B `201` (`2`); B segue A `201` (`curl-05` a `curl-09`)
- [x] 3. Contadores: B com 2 seguidores e 1 seguindo; A com 1 e 1; C com 0 e 1; nenhum contador negativo (`curl-10` a `curl-12`; conferido também por SQL)
- [x] 4. `follow-status` A→B `true`; `isFollowing`: visitante `false`, A olhando B `true`, C olhando A `false`, B no próprio perfil `false` com `isOwner: true` (`curl-13` a `curl-17`)
- [x] 5. `followers` de B → C e A (mais recente primeiro); `following` de A → B; sem `password`/`email` nos itens; usuário inexistente `404` (`curl-18` a `curl-20`)
- [x] 6. Feed filtrado: sem token `401`; A vê só o item de B; `?page=2&limit=1` → `items: []`; conta D (não segue ninguém) → `items: []` (`curl-21` a `curl-24`)
- [x] 7. No banco, `INSERT` repetido em `follows` → `ERROR 1062 Duplicate entry '24-25' for key 'follows.idx_unique_follow_follower_following'` (SQL em `unique.sql`; evidência: `atividade11/follows.jpg`)
- [x] 8. Regressão: upload, curtir/descurtir, `liked-challenges`, comentar/listar, PUT texto e arquivo, exclusão (dono `200`, outro usuário `403`, sem likes/comments órfãos), `GET /feed` e `GET /profile/:username` como antes
- [x] Extras: 20 toggles simultâneos (A→B e B→A) sem erro, sem deadlock e com os contadores iguais à contagem real de `follows`; script de curls idempotente (duas execuções seguidas dão o mesmo resultado)
- [x] Prints de cada curl da Parte A em `atividade11/` (`curl-01-...jpg` a `curl-24-...jpg`, capturas reais do terminal)

## Aula 11 — Parte B (Frontend)

### Checagem de Alcançabilidade (ADR-012)

| Peça | Caminho(s) de clique construído(s) | Estado antes |
|---|---|---|
| Seguir / deixar de seguir | Botão "Seguir"/"Seguindo" no perfil público de outra pessoa (`/profile/:username`); visitante → clique leva a `/login?redirect=...` → volta ao perfil | Placeholder sem ação |
| Listas de seguidores/seguindo | Os números "seguidores"/"seguindo" do perfil (público e Meu Perfil) viram links; abas Seguidores ↔ Seguindo; link "Voltar ao perfil"; cada pessoa da lista leva ao perfil dela | Não existia (rotas `/profile/:username/followers` e `/following` criadas) |
| Feed filtrado | **Um clique** no item "Seguindo" da Sidebar (`/following`) | O `TheSidebar.vue` **não tinha** o item "Seguindo": link inexistente → item criado (`<router-link to="/following">`, ícone `bi-people`) e rota `/following` (`following-feed`, `requiresAuth`) criada com o mesmo path |

### Etapas 1 a 4 — Tarefas
- [x] `src/services/followService.js` criado (`toggleFollow`, `getFollowers`, `getFollowing`, `getFollowingChallenges`)
- [x] `FollowButton.vue` com dois `defineModel` (`following`, `followersCount`), visitante → login com `redirect`, `isBusy`, atualização otimista em três passos com rollback e mensagem `role="alert"`, `aria-pressed`/`aria-label`
- [x] Sem a leitura "logo após atribuir": o `+1/-1` usa a variável local `nowFollowing`
- [x] Perfil público: `FollowButton` ligado por `v-model:following="profile.isFollowing"` e `v-model:followers-count="profile.followersCount"`, `:key="profile.id"`, visível para todos que não são o dono (inclusive visitante); contador do cartão muda junto
- [x] Números "seguidores"/"seguindo" viram `router-link` no perfil público e em Meu Perfil (sem botão de seguir no próprio perfil)
- [x] `FollowListView.vue`: uma tela, duas rotas (`props: { kind }`), duas chamadas em sequência (perfil → lista), `watch(() => [props.kind, route.params.username], loadList, { immediate: true })` com proteção contra resposta atrasada, abas, link de volta, estados carregando/erro/vazio com o nome da pessoa
- [x] `FollowingFeedView.vue`: mesma estrutura do Feed (`page`/`hasMore`/"Carregar mais"), estado vazio com link para o Feed e comentário de alcançabilidade no topo
- [x] Rotas em `router/index.js`: `/profile/:username/followers` (`profile-followers`) e `/profile/:username/following` (`profile-following`), públicas; `/following` (`following-feed`, `requiresAuth`); sem ambiguidade com `/profile/me` e `/profile/:username`
- [x] CSS do botão, dos links de números e da lista em `assets/main.css` (bloco "Atividade 11"); nenhum `v-html` novo; `npm run build` sem erros nem warnings

### Etapa 5 — Teste prático completo (automatizado via Playwright no Chrome, 32 verificações, 0 falhas)
- [x] 1. Visitante: o botão "Seguir" aparece; o clique leva a `/login?redirect=/profile/a11_d`; depois de entrar, volta ao perfil e não segue sozinho
- [x] 2. Logado: "Seguir" muda botão e contador do cartão na hora (0 → 1); F5 mantém; "Seguindo" desfaz (evidência: `atividade11/seguindo.jpg`)
- [x] 3. Slow 4G (latência 562,5 ms, ↓1,44 Mbps, ↑675 Kbps, preset do DevTools): o botão muda em ~2 ms e a resposta (`201`) só chega em ~590 ms (evidência: `atividade11/otimista.jpg`). Offline: muda, volta atrás e mostra a mensagem de erro; depois de voltar online o botão funciona de novo (evidência: `atividade11/rollback.jpg`)
- [x] 4. O contador nunca vai a `-1` (valores vistos: 1, 0); clique duplo rápido: `isBusy` ignora o segundo e a tela fica igual ao servidor
- [x] 5. No próprio perfil não há botão de seguir (nem em Meu Perfil) e os números são links
- [x] 6. Seguidores ↔ Seguindo (aba) troca sem recarregar a página; clicar numa pessoa leva ao perfil dela; `/profile/naoexiste/followers` mostra "Usuário não encontrado."; listas vazias mostram "@a11_d ainda não tem seguidores." / "ainda não segue ninguém." (evidência: `atividade11/seguidores.jpg`)
- [x] 7. Navegação client-side (sem recarregar) de uma pessoa que se segue (B) para uma que não se segue (A): o botão reflete a pessoa nova, e de volta
- [x] 8. Pela Sidebar (um clique em "Seguindo"): só itens de quem se segue; ao deixar de seguir A, os itens de A saíram (evidência: `atividade11/feed-seguindo.jpg`)
- [x] 9. Regressão: Perfil (editar), perfil público (itens), Feed, Detalhe (curtir/descurtir e comentar), Meus Desafios, Curtidos, Login/Logout
- [x] Prints `seguindo.jpg`, `otimista.jpg`, `rollback.jpg`, `seguidores.jpg`, `feed-seguindo.jpg` e `follows.jpg` em `atividade11/`, todos capturas reais:
  `otimista.jpg` e `rollback.jpg` mostram o Chrome com o DevTools na aba Network, com "Slow 4G" e "Offline" selecionados no seletor de throttling;
  `follows.jpg` mostra o cliente `mysql` no terminal, com `SHOW CREATE TABLE follows`, os índices e o `ERROR 1062` da linha repetida

## Aula 12 — Checkpoint 2 (Parte A — Backend)

> **Adaptação ao CodeLab**: entidade `Challenge`.
> - Service que cria o registro e mexe no contador: `challengeService.createChallenge`, contador `challengesCount`.
> - Feed geral: `userController.getFeed`. Feed filtrado: `followController.getFollowingChallenges`.
> - O roteiro da Aula 12 (Shortz-App) não estava disponível: os temas dos Blocos 2.1 a 2.6 e os passos do Bloco 11 foram **inferidos do enunciado**. Isso está indicado no `checkpoint-02.md`.

### Etapa 1 — Leitura guiada
- [x] `checkpoint-02.md` criado (`atividade12/checkpoint-02.md`), com:
  - as respostas dos Blocos 2.1 a 2.6 (sim/não com arquivo e linha);
  - as três perguntas extras: o padrão de erro aparece **16 vezes em 11 arquivos**; o número solto repetido é o **`255`** (`userModel.js:11` e `VALIDATION.BIO_MAX`); os três curls de id inválido respondem **`400`**;
  - a tabela da Seção 13 (ADR-013).

### Etapa 2 — Paginação
- [x] Problema reproduzido e anotado **antes** da correção (`atividade12/paginacao-antes.jpg`):
  - `?limit=-3` virava `limit=1` nos dois feeds;
  - `?limit=100000` era cortado no `50` solto;
  - `?page=-2` virava 1;
  - os padrões eram diferentes (10 no feed geral, 12 no filtrado);
  - sem erro 500 (havia clamp), mas a resposta ficava errada sem aviso.
- [x] `PAGINATION { DEFAULT_PAGE: 1, DEFAULT_LIMIT: 12, MAX_LIMIT: 50 }` em `config/constants.js` e `utils/pagination.js` com `parsePagination` (`>= 1`, nunca `> 1`). A função é usada nos dois controllers, e os dois services (`getFeed`, `getFollowingChallenges`) usam `PAGINATION.*` como padrão. A busca em `modules/` não encontra mais `|| 10`, `|| 12` nem `, 50` (só em comentários).
- [x] Testes do Bloco 3.4 com o resultado esperado (`atividade12/paginacao-depois.jpg`):
  - `-3` → 12;
  - `abc` → 12;
  - `100000` → 50;
  - `page=-2&limit=2` → página 1 com 2 itens;
  - `page=2&limit=1` → o segundo item;
  - `limit=1` continua 1.

### Etapa 3 — Transação registro + contador
- [x] `createChallenge` com `Challenge.create` e `User.increment('challengesCount')` dentro de `sequelize.transaction`, com `{ transaction: t }` nos dois (já estava assim; conferido na leitura). As outras escritas duplas (`deleteChallenge`, `toggleLike`, `createComment`, `toggleFollow`) também estão em transação.
- [x] Criação testada: `201` e `challengesCount` de 1 para 2 (`curl-01-perfil-a-antes.jpg`, `curl-02-criar-desafio.jpg`, `curl-03-perfil-a-depois.jpg`). O desafio de teste é apagado no fim do script.

### Etapa 4 — Regressão da API
- [x] Todas as chamadas respondem como esperado, sem regressão (`entrega-atividade12/curls-atividade12.sh`, um print por resposta em `atividade12/curl-01` a `curl-16`):
  - perfil com `isFollowing: true`, feed (`limit=5`), feed filtrado (só a11_b);
  - seguir `201`, seguidores (sem senha);
  - curtir `201`, curtidas;
  - comentar `201`, comentários;
  - meus desafios;
  - ids inválidos `400`.

## Aula 12 — Checkpoint 2 (Parte B — Frontend)

### Etapa 1 — Constantes
- [x] `src/config/constants.js` criado, com limites iguais aos da API:
  - `STORAGE_KEYS`;
  - `LIMITS` (3/20/6/255/100/500/500 e arquivo de 2MB), mais `CHALLENGE_EXTENSIONS`;
  - `PAGE_SIZE = 12` (= `DEFAULT_LIMIT` da API, abaixo do `MAX_LIMIT`);
  - `TOAST_DURATION` e `MESSAGES`.
- [x] `api.js` e `stores/auth.js` usam `STORAGE_KEYS` (não sobra `'auth_token'` fora de `constants.js`). Os services de feed (`challengeService.getFeed` e `followService.getFollowingChallenges`) usam `PAGE_SIZE`. Saiu o `PAGE_SIZE = 9` local de `FeedView` e `FollowingFeedView`.

### Etapa 2 — Toasts e interceptor
- [x] `useToast.js` (lista **fora** da função, singleton) e `ToastContainer.vue`, montado uma vez em `App.vue`.
- [x] Toasts funcionando e acima do modal: `z-index` 1100, contra 1050 do `.modal-overlay` (evidência: `atividade12/toast-modal.jpg`). Ficam logo abaixo da Navbar, para não cobrir o menu do avatar.
- [x] `services/api.js` com `notifyIfNeeded`:
  - ação que falha vira toast, salvo `silent`;
  - leitura (GET) que falha é da tela;
  - `401` leva ao login, sem toast.
- [x] `silent: true` apenas nos formulários. A configuração vai no 3º argumento de post/put.
  - `register`, `login`, `updateProfile`, `createChallenge`, `updateChallenge`;
  - `createComment`, que também é formulário e mostra o erro embaixo do campo;
  - `logout`, que usa `undefined` no 2º argumento: com `null` o Axios envia "null" e o `express.json` responde 400, bug achado na regressão e corrigido.
- [x] Nenhum toast duplicado: saíram a mensagem embaixo do `LikeButton`/`FollowButton` e o erro dentro do modal de exclusão.
- [x] Teste do enunciado:
  - login com senha errada → erro no formulário e nenhum toast (`atividade12/formulario-sem-toast.jpg`);
  - curtir com Offline → toast e o botão volta (`atividade12/toast-erro.jpg`).

### Etapa 3 — `useAsyncData` e `usePaginatedList`
- [x] Composables criados:
  - `useAsyncData`: recebe uma função, opções `watch`/`immediate`/`initial`, devolve `{ data, error, isLoading, execute }` e protege contra corrida com `lastCallId`;
  - `usePaginatedList`: `{ items, hasMore, isLoading, error, loadMore, reset }`, com `PAGE_SIZE`.
- [x] Todas as telas de leitura usam os composables, sem `apiErrorMessage` nem `try/catch/finally` de leitura:
  - `FeedView` e `FollowingFeedView` → `usePaginatedList`;
  - `ChallengeDetailView` → `watch: () => route.params.id`, com um só GET por entrada;
  - `PublicProfileView` → `watch: () => route.params.username`;
  - `LikedChallengesView` e `MyChallengesView`;
  - `FollowListView` → `watch: () => [props.kind, route.params.username]`, perfil e lista em sequência;
  - `CommentSection` (a lista) → `watch: () => props.challengeId`;
  - também `LandingView` (status da API), que deixou de escrever erro vermelho no Console.
- [x] Cada tela testada individualmente no Chrome (Playwright, `teste-a12`):
  - feed com 12 e "Carregar mais";
  - feed Seguindo;
  - detalhe com 1 GET (views +1);
  - perfil e troca de pessoa;
  - seguidores e seguindo com abas, e usuário inexistente;
  - curtidos;
  - meus desafios;
  - comentários.
- [x] **Decisão sobre as telas de formulário:** `MyProfileView` e `EditChallengeView` ficaram **fora** dos composables, de propósito. Elas leem dados só para **preencher um formulário** e depois cuidam de validação, envio, `isSubmitting` e mensagens de sucesso e erro do próprio form. O `useAsyncData` resolveria só a primeira linha e misturaria "erro de leitura" com "erro do formulário" na mesma tela. Também ficaram como estavam as telas que só enviam (`LoginView`, `RegisterView`, `UploadView`), que mantêm o seu `apiErrorMessage` de formulário.

### Etapa 4 — `useAuthenticatedAction` e os botões
- [x] `useAuthenticatedAction` criado (`{ run, isBusy }`): cerca do `isBusy`, visitante → login com `redirect` e `finally`. Usado no `LikeButton` e no `FollowButton`, que não têm mais `errorMessage`; o `catch` só desfaz a mudança visual. O miolo otimista **não** foi extraído (regra dos três), e o `FollowButton` mantém `nowFollowing` com `defineModel`.
- [x] Três cliques rápidos com a rede lenta geram **uma** requisição. Print `atividade12/uma-requisicao.jpg`: aba Network, "Slow 4G" escolhido no seletor do DevTools, filtro `toggle-like`, 1 request `201`. Também conferido no teste automatizado (1 POST).

### Etapa 5 — Constantes nos formulários
- [x] Nenhum limite solto nos formulários:
  - `RegisterView` (`LIMITS.USERNAME_MIN/MAX`, `PASSWORD_MIN`);
  - `UploadView` e `EditChallengeView` (`TITLE_MAX`, `DESCRIPTION_MAX`, `CHALLENGE_MAX_SIZE`/`_MB`, `CHALLENGE_EXTENSIONS`);
  - `MyProfileView` (`BIO_MAX`);
  - `CommentSection` (`COMMENT_MAX`).
  
  A busca pelos números (3, 6, 20, 100, 255, 500, `1024 * 1024`, `'2MB'`) em `views/` e `components/` só encontra o `100` da porcentagem da barra de upload, que não é limite.

### Etapa 6 — Teste de regressão completo
- [x] Todos os passos realizados, do zero, com conta nova, sem regressão e sem erros vermelhos no Console além dos provocados. Chrome via Playwright: 29 de 29 passos OK.
  - **Percurso:**
    1. Landing "online";
    2. cadastro vazio dá erro sem toast; cadastro vai para o login;
    3. login vai para o feed; F5 mantém a sessão;
    4. editar perfil; bio com mais de 255 dá erro no form;
    5. upload com progresso; feed; detalhe com o código;
    6. curtir; comentário vazio e comentário válido;
    7. curtidos; descurtir tira da lista;
    8. seguir (+1); feed Seguindo; lista de seguidores; deixar de seguir;
    9. curtir Offline dá toast e reverte;
    10. Buscar; Notificações;
    11. editar desafio; excluir com toast de sucesso;
    12. logout sem toast; rota protegida leva ao login com redirect;
    13. senha errada dá erro só no form.
  - **Passos de toast** (11, 12, 14, 18 e 19 do roteiro, inferidos): `toast-erro.jpg`, `toast-sucesso.jpg`, `toast-modal.jpg` e `formulario-sem-toast.jpg`.
  - **Bug encontrado e corrigido:** o logout respondia 400 por causa do `null` no `api.post`. A store passou a limpar a sessão mesmo sem rede.
  - **Erros provocados:** o `500` do login com senha errada e o `404` de `/profile/naoexiste` aparecem no Console como log de rede do Chrome, provocados de propósito. O `500` é a pendência ADR-013, adiada para a Aula 13. Não há nenhum erro de JavaScript.
- [x] Passo 20 (corrida, opcional): com a resposta de `a11_a` atrasada em 3 s, abrir A e depois B deixa a tela em B. Explicado em `respostas.md`.

### Seção 13 — Pendência própria (ADR-013)
- [x] Registrada no `checkpoint-02.md`, com a aula nomeada: erros de negócio sem status HTTP (cadastro duplicado e login inválido dão `500`; deveriam ser `409` e `401`). Será resolvida na **Aula 13**.

### Entrega
- [x] Prints em `atividade12/`: `toast-erro.jpg`, `toast-sucesso.jpg`, `toast-modal.jpg`, `uma-requisicao.jpg`, `formulario-sem-toast.jpg`, `paginacao-antes.jpg`, `paginacao-depois.jpg` e `curl-01` a `curl-16`. Todos são capturas reais da janela do Chrome (DevTools na aba Network) ou do Terminal.
- [x] `respostas.md` (7 perguntas e o bônus da corrida) e `checkpoint-02.md`.
- [x] Zips em `entrega-atividade12/`: o do back-end tem `utils/pagination.js`; o do front-end tem `src/config/`, os quatro composables novos e o `ToastContainer.vue`.


## Aula 13 — Coleções, "Salvar" e Busca (Parte A — Backend)

> **Adaptação ao CodeLab**: a coleção é `Collection`, a junção é `CollectionChallenge` (`collection_challenges`), o contador é `challengesCount` e o campo do status é `hasChallenge` (ficha em `ficha-preparacao.md`). O roteiro da Aula 13 (Shortz-App) não estava disponível: os blocos foram seguidos pelo que o enunciado descreve.

### Etapa 1 — Constantes, `parseId` e o `followController`
- [x] Constantes de validação e de busca criadas (`config/constants.js`):
  - `VALIDATION.COLLECTION_TITLE_MIN` (3), `COLLECTION_TITLE_MAX` (100) e `COLLECTION_DESCRIPTION_MAX` (500);
  - `SEARCH { MIN_LENGTH: 2, MAX_LENGTH: 100, LIMIT: 10 }`.
- [x] `utils/parseId.js` criado e usado pelo `followController` nas 4 ocorrências, com a função `parseUserId` apagada:
  - só um `require` novo (o de `parsePagination` já existia);
  - `GET /users/abc/followers` continua `400` "Identificador de usuário inválido." (`curl-61`);
  - aceita só dígitos (texto) ou inteiro (JSON); recusa `1e3`, `0x10`, `5.0`, espaços e valores acima de 2^53.

### Etapa 2 — Models e Associações
- [x] Dois models e seis associações:
  - `collectionModel.js`: `title`, `description` opcional, `isPublic` com `defaultValue: false`, `challengesCount`, `userId` com `references: users` e o índice `idx_collections_user_id`;
  - `collectionChallengeModel.js`: `collectionId` e `challengeId` com `references`, o índice único `idx_unique_collection_challenge (collection_id, challenge_id)` e o simples `idx_collection_challenges_challenge_id`;
  - `config/associations.js`: User↔Collection, Collection↔CollectionChallenge e Challenge↔CollectionChallenge (`hasMany` + `belongsTo`), todos com `ON DELETE CASCADE`.
- [x] Tabelas, índices e chaves estrangeiras conferidos no banco (`colecoes-banco.jpg`): `SHOW CREATE TABLE collection_challenges` mostra as duas FKs com `ON DELETE CASCADE`.

### Etapa 3 — Validator, Service, Controller e Rotas da Coleção
- [x] Quatro arquivos do módulo (`modules/collection/`), registrados no `app.js` antes do 404 e do `errorHandler`:
  - só `GET /collections/:id` usa `optionalAuth`; o resto usa `isAuthenticated`;
  - `parseId` em todo id de `req.params` e em `req.body.challengeId`.
- [x] Duas escritas (linha + contador) numa só transação, nas três operações:
  - adicionar: `findOrCreate` com o `increment` só se `created`, depois `reload()`;
  - remover: `destroy` e o `decrement` só se apagou alguma linha;
  - excluir: as linhas da junção antes da coleção.
  - A coleção é lida com `FOR UPDATE` dentro da transação.
- [x] `403` para privada de outra pessoa, e `isOwner` correto para a dona, outra pessoa e visitante (`currentUserId !== null` primeiro; `isPublic === true`).

### Etapa 4 — A Busca de Verdade
- [x] Busca consultando o banco (`modules/search/`):
  - `escapeLike` sobre `%`, `_` e `\`;
  - `Op.like` no `title`, com o autor só com `AUTHOR_ATTRIBUTES`;
  - pessoas por `username`/`fullName`;
  - `Promise.all`;
  - entrada tratada com `typeof`, `trim`, `slice(0, 100)` e mínimo de 2.
- [x] Controller `async`/`await` e rota com `asyncHandler`.

### Etapa 5 — A Exclusão do Desafio Limpa as Coleções
- [x] O `deleteChallenge` busca as linhas da junção (com `FOR UPDATE`), desconta 1 do `challengesCount` de cada coleção afetada e apaga as linhas, na mesma transação, antes do `destroy` do desafio.
- [x] Teste de controle feito e descrito (`respostas.md`, pergunta 3):
  - com o bloco comentado, a coleção "Teste de controle" ficou com `challengesCount: 1`, `challenges: []` e 0 linhas na junção depois de excluir o desafio (`contador-controle.jpg`);
  - com o bloco restaurado, o mesmo roteiro termina com `challengesCount: 0` (`contador-certo.jpg`). O comentário foi desfeito.

### Etapa 6 — Testando
- [x] Os onze testes executados com sucesso (`entrega-atividade13/curls-atividade13.sh`, `curl-01` a `curl-63`):
  - 1 a 9 com os status do enunciado (`curl-01` a `curl-49`);
  - 10 no banco: `Duplicate entry '53-89' for key ... idx_unique_collection_challenge` (`colecoes-banco.jpg`);
  - 11 com a regressão completa (`curl-50` a `curl-61`), mais o ADR-013 (`curl-62`, `curl-63`).
- [x] Prints de cada curl em `atividade13/` (`curl-01-...jpg` a `curl-63-...jpg`): capturas reais da janela do Terminal, uma por caso.

### Pendência própria (ADR-013) — resolvida
- [x] Cadastro duplicado responde `409` (também na corrida, via `SequelizeUniqueConstraintError`). Login com credenciais erradas responde `401`, inclusive com senha que não é texto (antes era `500`). A mesma mensagem para e-mail inexistente e senha errada (`curl-62`, `curl-63`).

## Aula 13 — Coleções, "Salvar" e Busca (Parte B — Frontend)

### Seção 9 — Contextualização e Checagem de Alcançabilidade

| Peça | Caminho(s) de clique construídos |
|---|---|
| Minhas Coleções | item "Minhas Coleções" no menu do avatar (novo) e item da Sidebar (não existia; criado) |
| Criar / excluir coleção | botão "Nova coleção" na tela (modal) e "Excluir" em cada cartão (modal de confirmação) |
| Detalhe da coleção | clique no cartão (`stretched-link`) na lista |
| Salvar um desafio | botão "Salvar" no Detalhe do desafio (visitante → login → volta ao desafio) |
| Remover um desafio da coleção | botão "Remover da coleção" em cada card do detalhe (só para a dona) |
| Busca | barra da Navbar (Enter ou lupa) e item "Explorar" da Sidebar |

- [x] Router conferido e ajustado:
  - `/search` (`search`) já existia;
  - criadas `/my-collections` (`my-collections`, `requiresAuth`) e `/collections/:id` (`collection-detail`, **pública**, sem `requiresAuth`);
  - o `router.push` da Navbar usa `name: 'search'`.
- [x] `TheSidebar.vue` aponta para paths que existem. "Buscar" virou **"Explorar"** (`/search`) e "Minhas Coleções" (`/my-collections`) foi criado.
- [x] **Lacuna conhecida (decisão de escopo):** a coleção **pública** de outra pessoa só é alcançável por link. Nenhuma tela lista as coleções públicas de alguém (nem o perfil público).

### Etapa 1 — Constantes, Service e a Limpeza da Home
- [x] Constantes, service com as sete funções e Home limpa:
  - `LIMITS.COLLECTION_TITLE_MIN/MAX` e `COLLECTION_DESCRIPTION_MAX` (iguais aos da API) e `SEARCH { MIN_LENGTH: 2, DEBOUNCE_MS: 400 }`;
  - `services/collectionService.js`: o `create` com `{ silent: true }`, o `add` com o id no corpo e o `remove` com o id na URL;
  - a Home (`LandingView`) e o `FeedView` já não chamavam `search(...)`; nada a remover.

### Etapa 2 — `runOptimistic` e os Dois Botões Refatorados
- [x] `utils/optimistic.js` (`runOptimistic({ apply, request, confirm })`): `apply` devolve o `undo`; no erro, `undo()`, sem `if` e sem toast.
- [x] Os dois botões refatorados e sem regressão:
  - `LikeButton` e `FollowButton` mantêm o `<template>`, a cerca do `useAuthenticatedAction`, a guarda do `requestedId` e o `nowFollowing` local;
  - testados: otimista, Offline com rollback e toast, visitante → login → volta.

### Etapa 3 — Minhas Coleções e o Detalhe da Coleção
- [x] Modal de criação, lista e detalhe funcionando, com `403`/`404` na própria tela:
  - `CreateCollectionModal`: `novalidate`, botão `type="submit" form="create-collection-form"`, validação sobre o texto sem espaços, `isPublic` começando `false`, `:busy` e erro dentro do modal;
  - `MyCollectionsView`: `useAsyncData` com `initialData: []` (a opção do composable foi renomeada de `initial` para `initialData`, o nome do enunciado, em todas as telas que a usam), a nova no topo, excluir pessimista com o modal aberto se falhar, selo Pública/Privada, estado vazio e plural;
  - `CollectionDetailView`: `watch` no `route.params.id`, privada/não encontrada no lugar do conteúdo sem toast (o `useAsyncData` ganhou `errorStatus`), "Remover da coleção" só para a dona e pessimista, estado vazio diferente para a dona.
- [x] Cartão clicável com o botão "Excluir" funcionando por cima do link esticado (`position-relative` + `z-2`).

### Etapa 4 — O Modal "Salvar" e o Botão no Detalhe
- [x] Modal com caixas marcadas conforme o servidor, otimista, com rollback e uma cerca por linha:
  - `AddToCollectionModal`: `:checked` + `@change` (sem `v-model`), cadeado nas privadas;
  - cerca por linha com `Set` de ids, `:disabled`, liberada no `.finally`;
  - `request` escolhe adicionar/remover pelo estado de antes;
  - estado vazio com link para criar a primeira.
- [x] Botão "Salvar" no Detalhe, com o comportamento do visitante (login com `redirect` e volta). O modal fecha ao trocar de desafio.

### Etapa 5 — *Debounce*, Tela de Busca e Navbar
- [x] Digitar uma palavra inteira sem pausa gera uma requisição (testado no Network: 1 `GET /search` para "fibonacci").
- [x] Termo na URL:
  - F5 e link funcionam;
  - a Navbar leva à busca já com o termo e limpa o campo;
  - Voltar não passa por cada pausa (`router.replace`);
  - o foco do campo é dado por código.

### Etapa 6 — Teste Prático Completo
- [x] Os seis passos testados em sequência, a partir do login, sem digitar URL (exceto os links compartilhados e o id inexistente). Teste automatizado no Chrome com 73 verificações e 0 falhas, sem erro de JavaScript:
  - coleções: título curto sem toast e sem requisição, selos, Offline ao criar (erro no modal) e ao excluir (toast e modal aberto);
  - "Salvar": visitante → login → volta, cadeados, Slow 4G, F5, Offline com rollback, duplo clique = 1 requisição, conta sem coleções;
  - detalhe da coleção, busca (1 requisição por palavra, F5, Voltar), exclusão com coleção e a regressão (curtir/seguir refatorados).

### Entrega
- [x] Prints em `atividade13/`, todos capturas reais da janela do Chrome (com o DevTools na aba Network quando pedido) ou do Terminal:
  - `colecao-privada.jpg`, `salvar-modal.jpg`, `otimista-modal.jpg` (Slow 4G, requisição pendente), `rollback-modal.jpg` (Offline, toast);
  - `detalhe-colecao.jpg`, `colecao-privada-visitante.jpg`, `debounce.jpg` (Fetch/XHR, uma requisição), `busca.jpg`, `navbar-busca.jpg`;
  - `contador-controle.jpg`, `contador-certo.jpg`, `colecoes-banco.jpg` e `curl-01` a `curl-63`.
- [x] `respostas.md` com as 8 perguntas.
- [x] Zips em `entrega-atividade13/`: `WillianRamalho-CodeLab-backend.zip` (com `modules/collection/`, `modules/search/` e `utils/parseId.js`) e `WillianRamalho-CodeLab-frontend.zip` (com `utils/optimistic.js`, `useDebouncedValue`, os dois modais, as três telas e a `TheNavbar.vue`).


## Aula 14 — Notificações e Denúncias (Parte A — Backend)

> **Adaptação ao CodeLab**: a notificação é `Notification` (tabela `notifications`, módulo `modules/notification`), a denúncia é `Report` (tabela `reports`, módulo `modules/report`), o id do item é `challengeId` e a rota da denúncia é `POST /api/challenges/:challengeId/report` (ficha em `ficha-preparacao.md`). O roteiro da Aula 14 (Shortz-App) não estava disponível: os blocos foram seguidos pelo que o enunciado descreve. O verbo de "marcar como lida" não é dado pelo enunciado; foi escolhido `PUT /api/notifications/:id/read` (idempotente).

### Etapa 1 — Constantes, Models e Associações
- [x] Constantes, dois models e cinco associações:
  - `config/constants.js`: `NOTIFICATION.TYPES` (`LIKE`, `COMMENT`, `FOLLOW`) e `REPORT.REASONS` (as cinco chaves fixas);
  - `notificationModel.js`: `userId` e `actorId` com `references: users`, `type` como `ENUM(...Object.values(NOTIFICATION.TYPES))`, `challengeId` com `allowNull: true`, `isRead` com `defaultValue: false`, e os índices `idx_notifications_user_read (user_id, is_read)` e `idx_notifications_challenge_id`;
  - `reportModel.js`: `userId`, `challengeId` (`allowNull: false`), `reason` como `ENUM(...REPORT.REASONS)`, o índice único `idx_unique_report_user_challenge (user_id, challenge_id)` e `idx_reports_challenge_id`;
  - `config/associations.js`: só `belongsTo` e sem `onDelete` explícito, com `Recipient` e `Actor` (notificação → users), `Reporter` (denúncia → users) e uma para o desafio em cada uma.
- [x] Tabelas, índices, `ENUM` e chaves estrangeiras conferidos no banco (`banco-notificacoes.jpg`):
  - `notifications.challenge_id` com `ON DELETE SET NULL`;
  - `reports` sem `ON DELETE` no `SHOW CREATE TABLE`, porque o MySQL omite o padrão. A `REFERENTIAL_CONSTRAINTS` mostra `NO ACTION`.

### Etapa 2 — O Módulo de Notificações
- [x] Quatro arquivos do módulo (`notificationModel`, `notificationService`, `notificationController`, `notificationRoutes`), registrados no `app.js` antes do 404 e do `errorHandler`:
  - `createNotification` não faz nada quando `userId === actorId` e usa a `transaction` recebida;
  - `removeNotification` usa os quatro dados no `where` (`challengeId = null` por padrão);
  - a lista traz o `Actor` só com os atributos públicos e o desafio só com `id` e `title`. O Grupo B não tem imagem de capa;
  - a lista é ordenada por `createdAt` e `id` decrescentes e devolve `{ items, page, limit, hasMore }`, como os feeds;
  - `markAsRead` segue 404 → 403, só escreve se ainda não estava lida e conta o `unreadCount` **depois** do `update`;
  - o controller usa `parsePagination`, `{ unreadCount }` num objeto, `parseId(req.params.id, 'notificação')` e o `userId` sempre do token.
- [x] `GET /notifications` sem token responde 401 (`curl-01`). As outras três rotas também (`curl-02` a `curl-04`).

### Etapa 3 — O Módulo de Denúncias
- [x] Quatro arquivos do módulo `report` (`reportValidator`, `reportService`, `reportController`, `reportRoutes`), registrados no `app.js`:
  - validator: `reason` tem de ser texto e `isIn(REPORT.REASONS)`, com "Escolha um motivo válido para a denúncia.";
  - service: 404 → 400 "Você não pode denunciar o seu próprio desafio." → `findOrCreate` e 409 "Você já denunciou este desafio.", sem transação e sem notificar o dono;
  - controller: `parseId` e `201` com só `{ id, challengeId, reason }`;
  - rota: `isAuthenticated → reportValidator → asyncHandler(controller)`.
- [x] A ordem dos erros: 401 → 400 (motivo) → 400 (id) → 404 → 400 (próprio item) → 409 (`curl-35` a `curl-48`). Dois `POST` simultâneos da mesma conta dão `201` e `409`.

### Etapa 4 — Revisitas: as Notificações Nascem nos Três Services (e a Exclusão Limpa Mais Duas Tabelas)
- [x] As três ações criam o aviso dentro da transação, com o `t`. Curtir e seguir também o apagam ao desfazer:
  - `likeService.toggleLike`: comentário "três escritas";
  - `commentService.createComment`: o desafio é lido com `userId`, e o aviso só é criado;
  - `followService.toggleFollow`: comentário "quatro escritas" e aviso sem desafio.
- [x] A exclusão do desafio apaga denúncias e notificações antes do `destroy` do desafio, na mesma transação do `deleteChallenge`.
- [x] `cors` antes do `express.json()` no `app.js`. O `curl -d "null"` no logout responde 400 **com** `Access-Control-Allow-Origin` (`curl-55`).
- [x] Teste de controle feito e descrito (`respostas.md`, pergunta 6):
  - (a) com o `Report.destroy` comentado: **500** "Cannot delete or update a parent row: a foreign key constraint fails (`codelab_db`.`reports`, CONSTRAINT `reports_ibfk_6` ...)". A transação voltou atrás e o desafio continuou com 1 denúncia, 1 curtida e 1 notificação (`controle-reports.jpg`);
  - (b) com o `Notification.destroy` comentado: **200**, e sobrou a notificação 27 (`like`) com `challenge_id NULL` (`controle-orfa.jpg`).
  - Os dois comentários foram desfeitos, a linha órfã foi apagada e o desafio de (a) foi excluído.
- [x] Erro de quem esquece o `t` (conferido): sem o `t` no `toggleLike`, a curtida respondeu 500 "Lock wait timeout exceeded; try restarting transaction" depois de 50,2 s, e nada ficou gravado. Desfeito.

### Etapa 5 — Testando
- [x] Os onze testes executados com sucesso (`entrega-atividade14/curls-atividade14.sh`, `curl-01` a `curl-67`, três contas `a14t_a/b/c`):
  - 1, sem token: `curl-01` a `curl-04`;
  - 2, curtir: `curl-05` a `curl-13`;
  - 3, comentar: `curl-14` a `curl-17`;
  - 4, seguir: `curl-18` a `curl-23`;
  - 5, lista: `curl-24` a `curl-27`;
  - 6, marcar como lida: `curl-28` a `curl-34`;
  - 7, denúncia: `curl-35` a `curl-48`;
  - 8, no banco: `curl-49` (`Duplicate entry ... idx_unique_report_user_challenge`) e `curl-50` (`Data truncated for column 'reason'`);
  - 9, excluir o item: `curl-51` a `curl-54`;
  - 10, logout: `curl-55`;
  - 11, regressão: `curl-56` a `curl-67`.
- [x] Prints de cada curl em `atividade14/`: capturas reais da janela do Terminal, uma por caso.

## Aula 14 — Notificações e Denúncias (Parte B — Frontend)

### Seção 8 — Contextualização e Checagem de Alcançabilidade

| Peça | Caminho(s) de clique construídos |
|---|---|
| Notificações | sino na Navbar (todas as telas, só para quem está logado) e o item "Notificações" da Sidebar (já existia) |
| Marcar como lida | botão "Marcar como lida" na linha **e** clique na própria notificação |
| Ir ao que gerou o aviso | clique no texto: o desafio (curtir/comentar) ou o perfil de quem agiu (seguir) |
| Ver as mais antigas / as novas | "Carregar mais notificações" no fim / "Atualizar" no topo |
| Denunciar | botão "Denunciar" no Detalhe do desafio (visitante → login → volta; o dono não o vê) |

- [x] Router conferido: `/notifications` (`name: 'notifications'`, `requiresAuth`) já existia, com o placeholder `NotificationsView.vue`. A Navbar usa `{ name: 'notifications' }`. Nada a ajustar.
- [x] **Lacuna conhecida (decisão de escopo):** a **lista** de notificações não se atualiza sozinha. Só o **número** do sino tem polling. A lista muda com "Atualizar" ou ao entrar de novo na tela (conferido no teste 5).

### Etapa 1 — Constantes, Services e a Store
- [x] Constantes, os dois services e a store com as cinco funções:
  - `NOTIFICATIONS.POLL_MS` (30000), `NOTIFICATION_TEXT` (`like`, `comment`, `follow`) e `REPORT_REASONS` (as cinco chaves, na ordem, com os rótulos);
  - `services/notificationService.js`: `getNotifications(page = 1, limit = PAGE_SIZE)`, `getUnreadCount` e `markNotificationAsRead`;
  - `services/reportService.js`: `{ silent: true }` no terceiro argumento;
  - `stores/notifications.js` (setup): `refresh` com `lastRefreshId` e `catch` vazio, `setUnreadCount` que sobe o `lastRefreshId`, `refreshIfVisible`, `startPolling` com `if (timerId !== null) return` e `stopPolling` (desfaz tudo e zera).
- [x] `removeEventListener` recebe a mesma referência (`refreshIfVisible`) do `addEventListener`.

### Etapa 2 — O Sino na Navbar
- [x] O sino aparece só para quem está logado, e o selo só com não lidas:
  - selo com `99+` e `aria-label` "Notificações (N não lidas)" (`sino-contador.jpg`, com o `aria-label` no Elements do DevTools);
  - `watch(isAuthenticated, ..., { immediate: true })` e `onUnmounted(stopPolling)`.
- [x] O número se atualiza sozinho:
  - selo em 3 depois de 29,3 s, sem recarregar;
  - depois de três logouts/logins, 2 requisições em 45 s (a imediata e a de 30 s, intervalo de 30,0 s);
  - nenhuma requisição em 35 s depois de sair (`polling-network.jpg`).

### Etapa 3 — A Tela de Notificações
- [x] Lista paginada, estado vazio com instrução, "Atualizar" (`reload`, que entrou no `usePaginatedList`) e "Carregar mais notificações". O `usePaginatedList` recebe `({ page, limit }) => getNotifications(page, limit)`, o mesmo contrato do Feed (`lista-notificacoes.jpg`).
- [x] Marcar como lida com o quarto caso do `runOptimistic`, sem alterar `utils/optimistic.js`:
  - otimista (`otimista-lida.jpg`, Slow 4G, requisição pendente);
  - rollback com toast do interceptor (`rollback-lida.jpg`, Offline);
  - uma requisição por clique duplo (`busyIds`, `Set` reativo);
  - o sino certo com **duas linhas falhando juntas**: desfazer relativo (`+ 1`), o sino foi de 3 para 1 e voltou a 3.
  - Observação: no Chrome 157, passar de Slow 4G para Offline **libera** as requisições já presas na latência, e elas terminam com 200 (conferido no seletor do próprio DevTools). As duas falhas simultâneas foram reproduzidas segurando as duas requisições 2,5 s e derrubando-as como erro de rede (interceptação do Playwright).

### Etapa 4 — Denunciar e a Correção do Logout
- [x] `ReportChallengeModal` com os cinco rádios (`denuncia-modal.jpg`):
  - motivo obrigatório ("Escolha um motivo para continuar.", sem requisição);
  - erro da API dentro do modal e sem toast (`denuncia-409.jpg`, Offline);
  - toast de sucesso (`denuncia-toast.jpg`).
- [x] O dono do desafio não vê o botão "Denunciar" (`v-if="!challenge.isOwner"`). O visitante passa pela cerca do `useAuthenticatedAction`.
- [x] Logout com o Console limpo (`console-logout.jpg`). O `authService` já usava `undefined` no lugar de `null` desde a Aula 12; agora a API também devolve o cabeçalho de CORS nesse 400.

### Etapa 5 — Teste Prático Completo
- [x] Os nove passos testados em sequência, a partir do login, sem digitar URL (exceto a sessão expirada). Teste automatizado no Chrome com **73 verificações e 0 falhas**, sem erro de JavaScript:
  1. sino: visitante sem sino, B sem número, 3 em 29,3 s, uma requisição a cada 30 s depois de três logins e nenhuma ao sair;
  2. intervalo curto (`POLL_MS` 5000, desfeito):
     - o número mudou em 4,1 s;
     - num Chrome de verdade, com a aba atrás de outra aba: 3 requisições em ~12 s visível, 0 em 12 s escondida e 1 imediata ao voltar;
  3. lista: a mais nova primeiro, não lidas em destaque, Slow 4G, Offline, duas linhas e clique duplo;
  4. navegar: seguir → perfil e curtir → desafio, marcando como lida;
  5. "Atualizar" traz a nova; com 20 notificações, 12 + "Carregar mais";
  6. denúncia: visitante → login → volta, dono sem botão, sem motivo, Offline, sucesso, 409 e o dono sem notificação;
  7. a corrida (opcional), com 4 s de atraso temporário no `unread-count` da API:
     - com a guarda, o sino ficou em 1;
     - com o `if (true)`, voltou a 2, enquanto o servidor dizia 1;
     - as duas alterações foram desfeitas;
  8. excluir o desafio curtido, comentado e denunciado deixa só os avisos de follow;
  9. regressão: curtir e seguir (Offline e visitante), coleções/"Salvar", busca com debounce (1 requisição), logout sem erro no Console, Perfil, Feed, Seguindo, comentários, e a sessão expirada → Login (sem toast, sem laço e sem sino).

### Entrega
- [x] Prints em `atividade14/`, todos capturas reais da janela do Chrome (com o DevTools quando pedido) ou do Terminal:
  - `sino-contador.jpg`, `polling-network.jpg`, `lista-notificacoes.jpg`;
  - `otimista-lida.jpg`, `rollback-lida.jpg`;
  - `denuncia-modal.jpg`, `denuncia-409.jpg`, `denuncia-toast.jpg`, `console-logout.jpg`;
  - `banco-notificacoes.jpg`, `controle-reports.jpg`, `controle-orfa.jpg` e `curl-01` a `curl-67`.
- [x] `respostas.md` com as dez perguntas.
- [x] Zips em `entrega-atividade14/`:
  - `WillianRamalho-CodeLab-backend.zip`, com `modules/notification/`, `modules/report/`, o `app.js` e os três services alterados;
  - `WillianRamalho-CodeLab-frontend.zip`, com `stores/notifications.js`, `NotificationsView`, `ReportChallengeModal`, a `TheNavbar.vue` e o `authService.js`.

## Aula 15 — Painel de Administração (Parte A — Backend)

> **Adaptação ao CodeLab**: o item do painel é o desafio (`GET /api/admin/challenges`, `DELETE /api/admin/challenges/:id`, chave `challenges` no Dashboard), e a exclusão reaproveita o `challengeService.deleteChallenge` (ficha em `ficha-preparacao.md`). O roteiro da Aula 15 (Shortz-App) não estava disponível: os blocos foram seguidos pelo que o enunciado descreve. Mensagens que o enunciado não dá foram escolhidas aqui (ex.: "Conta não encontrada. Faça login novamente." para o token de conta apagada).
>
> **Pré-requisito que faltava**: o `deleteChallenge` não tinha o parâmetro `isAdmin` (a Atividade 14 limpou as cinco tabelas, mas não acrescentou o parâmetro). Entrou nesta aula: `deleteChallenge(id, userId, isAdmin = false)`. O `findOwned` pula **só** a checagem de dono, e o contador que cai é o do **dono** do desafio (`challenge.userId`), não o de quem exclui.

### Etapa 1 — Constantes e a Coluna de Situação da Denúncia
- [x] Constantes, model atualizado e índice novo:
  - `config/constants.js`: `REPORT.STATUS` (`PENDING`, `REVIEWED`), `ADMIN.REPORT_FILTERS` (`pending`, `reviewed`, `all`) e `MESSAGES` (o texto do bloqueio e o "Acesso restrito a administradores.", usados em mais de um arquivo);
  - `reportModel.js`: `status` como `ENUM(...Object.values(REPORT.STATUS))`, `allowNull: false`, `defaultValue: REPORT.STATUS.PENDING`; `reviewedAt` (`DATE`, `allowNull: true`); índice `idx_reports_status` em `status`.
- [x] Banco com `status` e `reviewed_at`, e as denúncias antigas `pending` (`banco-denuncias.jpg`):
  - o `sync({ alter: true })` gerou `ALTER TABLE reports ADD status ENUM('pending', 'reviewed') NOT NULL DEFAULT 'pending'` (SQL capturado com o `logging` ligado);
  - as três denúncias criadas antes da coluna (ids 19, 20 e 21) ficaram `pending`, com `reviewed_at` `NULL`;
  - anotado (pergunta 5): sem o `DEFAULT`, no MySQL 9.7 do projeto, um `DATETIME NOT NULL` novo faz o `ALTER` falhar, e um `ENUM NOT NULL` passa com o **primeiro** valor da lista. Testado numa tabela temporária, apagada em seguida.

### Etapa 2 — Autorização: `isAuthenticated` com Banco, `isAdmin`, Login e `setAdmin`
- [x] `isAuthenticated` assíncrono, consultando o banco, e `isAdmin` exportados; as rotas antigas continuam funcionando sem alteração:
  - (a) `try/catch` só da verificação do token (401); (b) `User.findByPk(decoded.id, { attributes: ['id', 'username', 'isAdmin', 'isBlocked'] })`; (c) usuário inexistente → 401; (d) `isBlocked` → 401 "Sua conta foi bloqueada. Entre em contato com a administração."; (e) `req.user = { id, username, isAdmin }` do banco; (f) um segundo `try/catch` na consulta, com `next(err)`;
  - `isAdmin` → 403 "Acesso restrito a administradores.";
  - a exportação padrão continua sendo o `isAuthenticated` (as oito rotas antigas não mudaram uma linha), e os dois também saem por nome (`const { isAuthenticated, isAdmin } = require(...)`, usado no `adminRoutes.js`);
  - token de conta apagada: antes, 500 com a mensagem crua da chave estrangeira; agora, 401 (conferido com uma conta temporária).
- [x] Login de bloqueado → 403, e a senha **errada** de um bloqueado continua com a mensagem genérica (`curl-41`, `curl-42`). A checagem fica no `loginUser` **depois** do `bcrypt.compare`.
- [x] `utils/escapeLike.js` (extraído do `searchService`, que agora o importa) e `scripts/setAdmin.js` promovendo e rebaixando:
  - `?q=%25%25` continua devolvendo listas vazias na busca pública (`curl-73`);
  - `setAdmin`: o `.env` da raiz do projeto, `process.argv[2]` é o username e `process.argv[3] === 'off'` rebaixa; usuário inexistente → mensagem e `process.exitCode = 1`; `sequelize.close()` no `finally` (`curl-17`, `curl-52`, `curl-53`).
- [x] Os dois erros comuns, conferidos: com `router.use('/admin', isAdmin, isAuthenticated)` (ordem invertida), até o ADMIN recebeu 403. Desfeito. A checagem do bloqueio no login vem depois da senha.

### Etapa 3 — O Módulo `admin`
- [x] Quatro arquivos em `modules/admin/` (`adminValidator`, `adminService`, `adminController`, `adminRoutes`), registrados no `app.js` depois das denúncias e antes do 404:
  - validator: `reportsFilterValidator` (`query('status').optional()`, com uma guarda de tipo para `?status=a&status=b`, e `isIn(ADMIN.REPORT_FILTERS)`) e `blockUserValidator` (`exists()`, `bail()`, `isBoolean({ strict: true })`);
  - rotas: primeira linha `router.use('/admin', isAuthenticated, isAdmin)` e as sete rotas;
  - service:
    - `getDashboardStats`: `Promise.all` com sete contagens → `users`, `blockedUsers`, `challenges`, `comments`, `likes`, `pendingReports`, `reviewedReports`;
    - `getReports`: `include` de `Reporter` e do desafio com o `author` (só `AUTHOR_ATTRIBUTES`), `createdAt DESC, id DESC`, `{ items, page, limit, hasMore }`;
    - `reviewReport`: 404 → só escreve se pendente (com `status: 'pending'` no `WHERE`) → `reload()` → `{ id, status, reviewedAt }`;
    - `getUsers`: `attributes` explícito sem `password`, `LIKE` escapado em `username`, `email` e `fullName`;
    - `setUserBlocked`: 404 → 400 (a si mesmo) → 403 (outro administrador) → grava só se mudar;
    - `getChallenges`: a página com o autor e uma segunda consulta agrupada (`Op.in`, `group`, `raw: true`) → `Map` → `pendingReportsCount` com `Number(row.total)`;
  - controller: `parsePagination`, `parseId(req.params.id, 'denúncia' | 'usuário' | 'desafio')`, `readSearch` (só texto, `trim`, `slice(0, SEARCH.MAX_LENGTH)`), `status` padrão `'pending'`, `adminId` de `req.user.id`.
- [x] `GET /api/admin/dashboard` sem token responde 401, e não 404 (`curl-01`). `GET /api/admin/rota-inexistente` também (`curl-08`, e 403 para o usuário comum em `curl-16`).
- [x] A exclusão do painel não tem uma linha nova de `destroy`: `adminController.deleteChallenge` chama `challengeService.deleteChallenge(id, req.user.id, true)`.

### Etapa 4 — Teste de Controle (obrigatório)
- [x] Os dois testes de controle feitos, desfeitos e descritos (`respostas.md`, pergunta 8):
  - (a) com as três linhas do `if (user.isBlocked) { ... }` comentadas, o token antigo de B, já bloqueada, respondeu **200** no `unread-count` e **201** num curtir (desfeito em seguida) (`controle-bloqueio.jpg`). Código restaurado e B desbloqueada;
  - (b) com `router.use('/admin', isAuthenticated)`, o token de a15t_a (comum) recebeu **200** no Dashboard e na lista de usuários, com e-mails (`controle-isadmin.jpg`). Restaurado: voltou a dar **403**.

### Etapa 5 — Testando
- [x] Os nove testes executados com sucesso (`entrega-atividade15/curls-atividade15.sh`, `curl-01` a `curl-75`, quatro contas `a15t_admin/a/b/c`):
  - 1, sem token e usuário comum: as sete rotas e a inexistente, 401 (`curl-01` a `curl-08`) e 403 (`curl-09` a `curl-16`);
  - 2, Dashboard com o token emitido **antes** da promoção: o *payload* sem `isAdmin`, o `setAdmin`, 200 com as sete chaves e a conferência no banco (`curl-17` a `curl-19`);
  - 3, denúncias: padrão, `all`, `reviewed`, `xyz` → 400, `?limit=1&page=2` (`curl-20` a `curl-24`);
  - 4, revisar: 200, repetir com o mesmo `reviewedAt`, 404, 400, 403, e as listas e o Dashboard acompanham (`curl-25` a `curl-32`);
  - 5, usuários: a lista sem `password`, a busca por username e por e-mail, `%%` → `[]` e `?search=a&search=b` (`curl-33` a `curl-37`);
  - 6, bloquear: 200 e repetir, o token antigo → 401, login 403 e 401 genérico, perfil público visível, desbloquear e o mesmo token de volta, `{}`, `"true"`, a si mesmo, outro administrador, 99999 e `abc` (`curl-38` a `curl-51`);
  - 7, rebaixado: 403 com o mesmo token e 200 depois de promover de novo (`curl-52`, `curl-53`);
  - 8, desafios: o `pendingReportsCount` conferido no banco, a busca (`hanoi` acha "Hanói") e `%`, a rota comum → 403, e a exclusão pelo painel. Depois dela, curtidas, comentários, denúncias, notificações e coleções zerados, o contador do **dono** de 4 para 3 (o do ADMIN não mudou) e o arquivo fora do disco. Repetir → 404 e `abc` → 400 (`curl-54` a `curl-63`);
  - 9, regressão: login, perfil, feed, upload, curtir, comentar, seguir, notificações, denunciar, busca `%%` e normal, e token lixo → 401 (`curl-64` a `curl-75`).
- [x] Prints de cada curl em `atividade15/`: capturas reais da janela do Terminal, uma por caso.

## Aula 15 — Painel de Administração (Parte B — Frontend)

### Seção 8 — Contextualização e Checagem de Alcançabilidade

| Peça | Caminho(s) de clique construídos |
|---|---|
| Painel de administração | barra lateral → seção **Administração** (só para administrador) → "Painel de administração" (`/admin`, que redireciona ao Dashboard) |
| Denúncias | aba **Denúncias** e o cartão vermelho de denúncias pendentes do Dashboard |
| Usuários / Desafios | as abas do painel |
| Revisar / Bloquear / Excluir | botões na linha (bloquear e excluir abrem confirmação; desbloquear é direto) |
| Filtrar / buscar | grupo de botões Pendentes/Revisadas/Todas (Denúncias); campo com *debounce* (Usuários e Desafios) |
| Ver o item / o perfil | miniatura (a extensão do arquivo, Grupo B) ou título (Denúncias e Desafios); `@usuário` (Usuários, e o autor e quem denunciou nas outras listas) |

- [x] Verificado antes de programar:
  - as quatro rotas `admin-*` existiam, com `requiresAdmin`, desde a Aula 06;
  - os quatro arquivos de `views/admin/` existiam como placeholders;
  - **o link do administrador NÃO existia na barra lateral**. Ajustado: a `TheSidebar.vue` ganhou a seção "Administração" (`v-if="isAdmin"`) com o link para `/admin`. Depois disso a barra lateral não mudou mais: o link passou a funcionar sozinho com a rota pai e o `redirect`.
- [x] **Limitação conhecida (não resolvida, Aula 18):** a paginação por `offset` pula itens quando a lista muda entre uma página e a seguinte. Com o filtro "Pendentes", revisar uma linha a tira do conjunto do servidor, e o "Carregar mais" seguinte pula um item. Conserto: paginação por cursor. Visto no teste (passo 6, `pulo-paginacao.jpg`).

### Etapa 1 — Constantes, Service, `usePaginatedList` e `ConfirmModal`
- [x] Constantes, service, composable atualizado e `ConfirmModal`:
  - `REPORT_FILTERS` (os `value` iguais aos da API, os `label` em português);
  - `services/adminService.js` com as sete chamadas, sem `{ silent: true }`; a revisão é `api.patch(url)`, sem segundo argumento;
  - `usePaginatedList(fetchPage, pageSize = PAGE_SIZE, { watch: source = null, immediate = true } = {})`:
    - `loadFirstPage` numerado pelo `lastCallId`, com a guarda no `try`, no `catch` e no `finally`;
    - `loadMore` guarda o `lastCallId` do início e descarta a página velha;
    - `if (source) watch(source, loadFirstPage)`;
    - o `reload` das Notificações continua existindo (é o próprio `loadFirstPage`);
  - `ConfirmModal.vue` sobre o `BaseModal`: `title`, `message`, `confirmLabel`, `confirmVariant` (padrão `danger`), `busy`, os eventos `confirm` e `close`, "Cancelar" e "Aguarde..." durante a chamada, e um *slot* opcional abaixo da mensagem.
- [x] Feed, Seguindo, Notificações e Minhas Coleções (as "Playlists" do CodeLab) continuam abrindo, e o Feed continua carregando mais (12 → 19, no teste de regressão).

### Etapa 2 — Layout, Rotas Aninhadas e a Guarda por Papel
- [x] `/admin` abre o Dashboard; as abas aparecem com a atual destacada; as telas vêm dentro do layout:
  - `components/layout/AdminLayout.vue`: título, `<nav aria-label>`, `nav-pills` com um `<router-link>` por aba (`active-class="active"`, a rota por nome) e o `<router-view />`;
  - `router/index.js`: uma rota pai `/admin` (`component` o layout, `redirect: { name: 'admin-dashboard' }`, `meta: { requiresAuth: true, requiresAdmin: true }`) com quatro filhas de `path` relativo e os mesmos `name`.
- [x] Visitante → Login (`?redirect=/admin/dashboard`); usuário comum → Feed com "Você não tem permissão para acessar a administração." (`guarda-comum.jpg`). A guarda fica no `beforeEach`, depois do `requiresAuth`, com o comentário de que quem protege os dados é a API.

### Etapa 3 — Dashboard e Denúncias
- [x] Dashboard com os cartões e o link para as denúncias; erro 403 mostrado no lugar dos números (`dashboard.jpg`; o 403 em `guarda-localstorage.jpg`):
  - `useAsyncData(getAdminDashboard)`, uma lista `cards` com `v-for` e o cartão vermelho à parte (`router-link`);
  - "Atualizar" (`execute`) e a ordem carregando → erro → conteúdo.
- [x] Denúncias: filtro que recarrega, motivo em português, revisar que espera a API (`denuncias-lista.jpg`, `revisar-lenta.jpg`):
  - `statusFilter` e `{ watch: statusFilter }`, com `role="group"` e `aria-pressed`;
  - `reasonLabels` montado do `REPORT_REASONS`;
  - na linha: miniatura, título, autor, motivo, selo, quem denunciou e quando, e "Revisada em" quando houver;
  - `markAsReviewed` com a cerca por linha (`busyIds`), o `await` antes de mudar a linha, o `toast.success(response.message)` e o `catch` vazio, comentado. Nenhum `runOptimistic`.

### Etapa 4 — Usuários e Itens
- [x] Busca com *debounce* (uma requisição depois da pausa) e sem perder o foco (`usuarios-busca.jpg`). Digitando "a15t_b": 0 requisições durante a digitação e 1 depois da pausa. O campo fica fora do bloco de carregamento.
- [x] Bloquear com confirmação (cancelar e falha mantêm o estado), desbloquear direto (`bloquear-modal.jpg`):
  - a ação certa por linha (`v-if`/`v-else-if`/`v-else`): "Você", "Administrador", "Desbloquear" ou "Bloquear";
  - `changeBlocked` grava o `isBlocked` que a API devolveu, e `userToBlock = null` só no sucesso.
- [x] Excluir desafio com confirmação que descreve a consequência (`itens-excluir.jpg`):
  - o selo "N denúncias pendentes", com singular e plural;
  - `challengeToDelete` e `isDeleting`; a linha só sai da lista depois do 200.

### Etapa 5 — Teste Prático Completo
- [x] Os nove passos testados em sequência, sem digitar URL (exceto o passo 1, a sessão expirada e o `localStorage`). Teste automatizado no Chrome com **75 verificações e 0 falhas**, sem erro de JavaScript:
  1. guarda: visitante → `/login?redirect=/admin/dashboard`; comum em `/admin/reports` → Feed com aviso, sem a seção na lateral e sem nenhuma requisição `/api/admin`;
  2. `localStorage`: `"isAdmin": true` + F5 → a seção aparece e o painel abre, mas as telas mostram "Acesso restrito a administradores." e a API responde 403 (`guarda-localstorage.jpg`). Desfeito saindo e entrando de novo;
  3. layout: lateral → `/admin` → `/admin/dashboard`, quatro abas e uma destacada, o cartão de pendentes (9, igual ao banco) leva às Denúncias;
  4. rebaixar com o painel aberto: `setAdmin ... off` + clique numa aba → "Acesso restrito", sem recarregar; promovido de novo → a aba funciona;
  5. denúncias: motivo em português; com **3G** ("Slow 3G" no enunciado; no Chrome 157 o preset se chama "3G": latência de 2 s), "Salvando..." e a linha ainda "Pendente" no print, com o PATCH terminando 865 ms depois dele; clique duplo → 1 PATCH; Offline → a linha não muda e há 1 toast; os três filtros;
  6. paginação e o "pulo", com `PAGE_SIZE = 2` (temporário, desfeito): páginas 1 e 2, a primeira linha revisada e "Carregar mais". A 4ª pendente do servidor ("Ordenação por Bolha", de @a15t_a) nunca apareceu, e "Atualizar" a trouxe de volta (`pulo-paginacao.jpg`, com a lista do servidor ao lado);
  7. usuários:
     - busca (0 requisições durante a digitação e 1 depois; `%%` → vazio);
     - "Bloquear" → Cancelar; Offline → o modal continua aberto, com toast;
     - bloqueio ok → selo;
     - na janela de B, a próxima ação leva ao Login sem toast, e o login mostra "Sua conta foi bloqueada..." no formulário (`bloqueado-login.jpg`);
     - "Desbloquear" direto;
  8. desafios: busca, selo, Excluir → Cancelar, Offline → o modal continua, e excluir de verdade. A linha some, as denúncias do desafio somem da aba Denúncias ("Atualizar") e o desafio some do perfil do dono;
  9. regressão: Feed e "Carregar mais", Seguindo, Notificações, Minhas Coleções, sino, Denunciar, busca com *debounce* (1 requisição), Login/Logout com o Console limpo, e a sessão expirada → Login, sem toast e sem laço.

### Entrega
- [x] Prints em `atividade15/`, todos capturas reais da janela do Chrome (com o DevTools quando pedido) ou do Terminal:
  - `guarda-comum.jpg`, `guarda-localstorage.jpg`, `dashboard.jpg`, `denuncias-lista.jpg`;
  - `revisar-lenta.jpg`, `pulo-paginacao.jpg`, `usuarios-busca.jpg`;
  - `bloquear-modal.jpg`, `bloqueado-login.jpg`, `itens-excluir.jpg`;
  - `banco-denuncias.jpg`, `controle-bloqueio.jpg`, `controle-isadmin.jpg` e `curl-01` a `curl-75`.
- [x] `respostas.md` com as dez perguntas.
- [x] Zips em `entrega-atividade15/`:
  - `WillianRamalho-CodeLab-backend.zip`, com `modules/admin/`, `middlewares/auth.js`, `utils/escapeLike.js`, `scripts/setAdmin.js`, o model de denúncia, o `userService.js` (`loginUser`), o `challengeService.js` e o `app.js`;
  - `WillianRamalho-CodeLab-frontend.zip`, com o `AdminLayout.vue`, o `ConfirmModal.vue`, o `usePaginatedList.js`, o `adminService.js`, as quatro telas do painel, o `router/index.js` e a `TheSidebar.vue`.

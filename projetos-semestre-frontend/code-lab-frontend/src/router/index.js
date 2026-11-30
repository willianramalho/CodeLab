import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'

const routes = [
  { path: '/', name: 'landing', component: () => import('../views/LandingView.vue') },

  { path: '/login', name: 'login', component: () => import('../views/auth/LoginView.vue') },
  { path: '/register', name: 'register', component: () => import('../views/auth/RegisterView.vue') },

  { path: '/feed', name: 'feed', component: () => import('../views/FeedView.vue'), meta: { requiresAuth: true } },
  // Aula 11: feed de quem eu sigo. MESMO path do item "Seguindo" da Sidebar.
  { path: '/following', name: 'following-feed', component: () => import('../views/FollowingFeedView.vue'), meta: { requiresAuth: true } },

  { path: '/challenges/upload', name: 'challenge-upload', component: () => import('../views/UploadView.vue'), meta: { requiresAuth: true } },
  { path: '/challenges/:id', name: 'challenge-detail', component: () => import('../views/ChallengeDetailView.vue') },
  { path: '/challenges/:id/edit', name: 'challenge-edit', component: () => import('../views/EditChallengeView.vue'), meta: { requiresAuth: true } },
  { path: '/my-challenges', name: 'my-challenges', component: () => import('../views/MyChallengesView.vue'), meta: { requiresAuth: true } },
  { path: '/liked', name: 'liked-challenges', component: () => import('../views/LikedChallengesView.vue'), meta: { requiresAuth: true } },
  // Aula 13: coleções. A lista é só da dona (requiresAuth); o detalhe é PÚBLICO
  // (sem requiresAuth): a pública abre para visitante, a privada mostra a
  // mensagem que a API manda (403), dentro da própria tela.
  { path: '/my-collections', name: 'my-collections', component: () => import('../views/MyCollectionsView.vue'), meta: { requiresAuth: true } },
  { path: '/collections/:id', name: 'collection-detail', component: () => import('../views/CollectionDetailView.vue') },

  { path: '/profile/me', name: 'my-profile', component: () => import('../views/profile/MyProfileView.vue'), meta: { requiresAuth: true } },
  { path: '/profile/:username', name: 'public-profile', component: () => import('../views/profile/PublicProfileView.vue') },
  // Aula 11: uma tela, duas rotas públicas. O `props` ESTÁTICO entrega `kind` à
  // FollowListView (qual lista mostrar). São caminhos com um segmento a mais que
  // /profile/:username, então não colidem com ele; e /profile/me continua vindo
  // antes, para "me" nunca ser lido como username.
  { path: '/profile/:username/followers', name: 'profile-followers', component: () => import('../views/profile/FollowListView.vue'), props: { kind: 'followers' } },
  { path: '/profile/:username/following', name: 'profile-following', component: () => import('../views/profile/FollowListView.vue'), props: { kind: 'following' } },

  { path: '/search', name: 'search', component: () => import('../views/SearchView.vue') },
  { path: '/notifications', name: 'notifications', component: () => import('../views/NotificationsView.vue'), meta: { requiresAuth: true } },

  // Aula 15: as quatro rotas planas do painel viraram UMA rota pai com quatro filhas.
  //  - component: a moldura (título + abas + <router-view /> onde a filha aparece);
  //  - redirect: /admin sozinho (o link da Sidebar) vai para o Dashboard;
  //  - meta no PAI: o Vue Router junta a meta de todos os registros casados em
  //    to.meta, então as filhas herdam requiresAuth/requiresAdmin (uma rota nova não
  //    "esquece" a guarda);
  //  - path das filhas RELATIVO (sem barra): 'reports' vira /admin/reports. Com a
  //    barra, '/reports' seria um caminho absoluto, fora de /admin.
  //  - os `name` são os de antes: as abas e os links usam o nome, não o caminho.
  {
    path: '/admin',
    component: () => import('../components/layout/AdminLayout.vue'),
    redirect: { name: 'admin-dashboard' },
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: 'dashboard', name: 'admin-dashboard', component: () => import('../views/admin/AdminDashboardView.vue') },
      { path: 'reports', name: 'admin-reports', component: () => import('../views/admin/AdminReportsView.vue') },
      { path: 'users', name: 'admin-users', component: () => import('../views/admin/AdminUsersView.vue') },
      { path: 'challenges', name: 'admin-challenges', component: () => import('../views/admin/AdminChallengesView.vue') },
    ],
  },

  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// useAuth() (e a store de autenticação por trás dela) só pode ser chamado
// aqui dentro (depois do Pinia já estar registrado em main.js), nunca no
// topo do arquivo.
router.beforeEach((to) => {
  const { isAuthenticated, user: currentUser } = useAuth()

  // 1) Autenticação: visitante numa tela que exige conta vai ao Login, e o
  //    ?redirect= o traz de volta depois de entrar.
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  // 2) Aula 15: autorização por PAPEL, depois da autenticação (aqui já se sabe
  //    QUEM é). Logado sem papel de administrador: volta ao Feed com um aviso, em
  //    vez de uma tela em branco ou de um "não encontrado".
  //    ATENÇÃO: esta guarda só decide o que a TELA mostra. O isAdmin aqui vem do
  //    usuário salvo no localStorage no login, e qualquer pessoa pode editá-lo no
  //    DevTools. Quem protege os DADOS é a API (router.use('/admin',
  //    isAuthenticated, isAdmin), que lê o papel do banco a cada requisição): com o
  //    isAdmin falsificado, o painel abre, mas toda chamada a /api/admin dá 403.
  if (to.meta.requiresAdmin && !currentUser.value?.isAdmin) {
    useToast().error('Você não tem permissão para acessar a administração.')
    return { name: 'feed' }
  }
})

export default router
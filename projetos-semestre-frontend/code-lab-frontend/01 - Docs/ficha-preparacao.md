# Ficha de Preparação — CodeLab

| Dado | Seu valor |
|---|---|
| Nome do projeto | CodeLab – Plataforma de Desafios de Programação |
| Entidade principal | Desafio (`Challenge`) |
| Porta da API (back-end) | 3000 |
| Porta do front-end (Vue/Vite) | 5173 |
| Nome do campo de busca da entidade principal (plural, camelCase) | `challenges` |
| Nome do banco de dados MySQL do seu projeto | `codelab_db` |
| Nome do campo de contagem de itens publicados (plural, camelCase) | `challengesCount` |
| Cor de marca do seu projeto (hex) | `#198754` (verde) |
| Nome do model da sua entidade principal (singular, PascalCase) | `Challenge` |
| Nome da tabela (plural, snake_case) | `challenges` |
| Grupo (A ou B, conforme acima) | **B** |
| Nome do campo do arquivo principal | `sourceCode` |
| Nome do campo da capa — só se Grupo A | — (não se aplica: Grupo B) |
| Nome da coluna de contagem no `User` que será incrementada hoje | `challengesCount` |

> Observação: esta ficha foi recriada com base nas configurações já presentes no
> projeto (`.env` do back-end e do front-end) e na Lista de Projetos, pois a versão
> original criada na Atividade da Aula 01 não foi encontrada na pasta do projeto.
> Confirme os valores acima e ajuste se algo estiver diferente do que você registrou
> na Aula 01.
>
> As 6 linhas finais foram preenchidas na Atividade 07 (Seção 2 do enunciado); ver o
> detalhamento e as observações sobre Grupo B e a divergência `DESCRIPTION_MAX` em
> `atividade07/ficha-preparacao.md`.

## Aula 13 — Coleções

| Nome | Exemplo (Shortz-App) | CodeLab |
|---|---|---|
| A coleção do usuário | `Playlist` | `Collection` (tabela `collections`; na tela, "Coleção") |
| O model da junção | `PlaylistVideo` (`playlist_videos`) | `CollectionChallenge` (tabela `collection_challenges`) |
| Contador de itens na coleção | `videosCount` | `challengesCount` |
| Rotas | `/api/my-playlists`, `/api/playlists` | `/api/my-collections`, `/api/collections` |
| Rota do status | `/api/videos/:videoId/playlists-status` | `/api/challenges/:challengeId/collections-status` |
| Campo de texto usado na busca | `title` | `title` (Challenge); `username` / `fullName` (User) |
| Campo `hasVideo` na resposta do status | `hasVideo` | `hasChallenge` |
| Telas | `MyPlaylistsView`, `PlaylistDetailView` | `MyCollectionsView` (`/my-collections`), `CollectionDetailView` (`/collections/:id`) |

## Aula 14 — Notificações e Denúncias

| Nome | Exemplo (Shortz-App) | CodeLab |
|---|---|---|
| O model de notificação | `Notification` (tabela `notifications`, módulo `notification`) | `Notification` (tabela `notifications`, módulo `modules/notification`) |
| O model de denúncia | `Report` (tabela `reports`, módulo `report`) | `Report` (tabela `reports`, módulo `modules/report`) |
| Id do item nas duas tabelas | `videoId` | `challengeId` (coluna `challenge_id`) |
| Rota da denúncia | `POST /api/videos/:videoId/report` | `POST /api/challenges/:challengeId/report` |
| Texto da notificação de "curtiu" | "curtiu o seu vídeo" | "curtiu o seu desafio" |
| Texto da notificação de "comentou" | "comentou no seu vídeo" | "comentou no seu desafio" |
| Texto da notificação de "seguiu" | — | "começou a seguir você" |
| Tela e componentes | `NotificationsView`, `ReportVideoModal` | `NotificationsView` (`/notifications`), `ReportChallengeModal` |
| Os três gatilhos (funções que já existem) | `toggleLike`, `addComment`, `toggleFollow` | `likeService.toggleLike`, `commentService.createComment`, `followService.toggleFollow` |
| Rotas das notificações | — | `GET /api/notifications`, `GET /api/notifications/unread-count`, `PUT /api/notifications/:id/read` |

## Aula 15 — Painel de Administração

| Nome | Exemplo (Shortz-App) | CodeLab |
|---|---|---|
| Rota da lista de itens do painel | `GET /api/admin/videos` | `GET /api/admin/challenges` (busca em `?search=`) |
| Rota de excluir pelo painel | `DELETE /api/admin/videos/:id` | `DELETE /api/admin/challenges/:id` |
| Sua função de excluir (que já tem `isAdmin`) | `videoService.deleteVideo(id, userId, isAdmin)` | `challengeService.deleteChallenge(id, userId, isAdmin = false)` (o `isAdmin` entrou nesta aula; ver o checklist) |
| Campo de texto da busca de itens | `title` | `title` |
| Id do item nas denúncias | `videoId` | `challengeId` (coluna `challenge_id`) |
| Telas e rotas do front | `AdminVideosView`, `admin-videos` | `AdminChallengesView`, `admin-challenges` (`/admin/challenges`) |
| Textos do painel | "Vídeos", "Excluir vídeo", "Denunciado por..." | "Desafios", "Excluir desafio", "Denunciado por @..." |
| Chave do item no Dashboard | `videos` | `challenges` |
| Chave do token no `localStorage` | `shortz_token` / `shortz_user` | `auth_token` / `auth_user` (`STORAGE_KEYS` em `src/config/constants.js`) |
| Colunas do usuário | `isAdmin`, `isBlocked` | `isAdmin`, `isBlocked` (colunas `is_admin`, `is_blocked`, desde a Aula 03) |
| Contas de teste | ADMIN, A, B e C | `a15t_admin`, `a15t_a`, `a15t_b`, `a15t_c` (`@example.test`) |

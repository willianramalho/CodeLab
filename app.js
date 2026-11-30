var express = require('express');
var logger = require('morgan');
var cors = require('cors');
var path = require('path');
require('dotenv').config();

var indexRouter = require('./routes/index');
var searchRoutes = require('./modules/search/searchRoutes');
var userRoutes = require('./modules/user/userRoutes');
var challengeRoutes = require('./modules/challenge/challengeRoutes');
var likeRoutes = require('./modules/like/likeRoutes');
var commentRoutes = require('./modules/comment/commentRoutes');
var followRoutes = require('./modules/follow/followRoutes');
var collectionRoutes = require('./modules/collection/collectionRoutes');
var notificationRoutes = require('./modules/notification/notificationRoutes');
var reportRoutes = require('./modules/report/reportRoutes');
var adminRoutes = require('./modules/admin/adminRoutes');
var errorHandler = require('./middlewares/errorHandler');

var app = express();

// --- Middlewares globais ---
app.use(logger('dev'));

// CORS: permite que o front-end Vue (rodando em outra origem/porta) consuma a API.
// Aula 14: o cors vem ANTES dos parsers. Os middlewares rodam na ordem do arquivo,
// e um erro (next(err)) pula todos os middlewares normais até o errorHandler. Com o
// express.json() antes, um corpo inválido (o "null" do logout antigo) virava 400
// ali mesmo, ANTES de o cors pôr o cabeçalho Access-Control-Allow-Origin: o
// navegador recebia um 400 sem esse cabeçalho, escondia a resposta e o Console
// mostrava "erro de CORS" no lugar do 400 de verdade. Agora toda resposta, inclusive
// a de erro de parse, sai com o cabeçalho.
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Pasta de uploads servida publicamente (ex: /uploads/profiles/<arquivo>).
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// --- Montagem das rotas da API ---
// Todas as rotas ficam sob o prefixo /api (ex: /api/register, /api/challenges).
app.use('/api', indexRouter);
app.use('/api', searchRoutes);
app.use('/api', userRoutes);
app.use('/api', challengeRoutes);
app.use('/api', likeRoutes);
app.use('/api', commentRoutes);
// Aula 11: seguir, listas de seguidores/seguindo e feed de quem eu sigo.
// Antes do 404 e do errorHandler, como todas as outras rotas.
app.use('/api', followRoutes);
// Aula 13: coleções (Minhas Coleções, adicionar/remover desafio, status do "Salvar").
app.use('/api', collectionRoutes);
// Aula 14: notificações (lista, contador do sino, marcar como lida) e denúncias.
app.use('/api', notificationRoutes);
app.use('/api', reportRoutes);
// Aula 15: painel de administração, depois das denúncias e antes do 404. A guarda
// (isAuthenticated + isAdmin) está na primeira linha do adminRoutes.js e só vale
// para /api/admin/*: as rotas acima não passam por ela.
app.use('/api', adminRoutes);

// Captura qualquer rota não tratada pelos routers acima
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Rota não encontrada.',
        errors: []
    });
});

// Middleware de erro centralizado — precisa ser o último app.use() do arquivo,
// pois só é alcançado via next(err), nunca pela ordem normal de execução.
app.use(errorHandler);

const sequelize = require('./config/database');
// Precisa ser carregado ANTES do sync(), senão a tabela challenges nasce
// sem a foreign key para users (ver config/associations.js).
require('./config/associations');
sequelize.sync({ alter: true })
    .then(() => console.log('Banco de dados sincronizado!'))
    .catch(err => console.error('Erro ao sincronizar banco:', err));

module.exports = app;
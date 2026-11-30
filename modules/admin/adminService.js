const { Op } = require('sequelize');
const sequelize = require('../../config/database');
const User = require('../user/userModel');
const Challenge = require('../challenge/challengeModel');
const Like = require('../like/likeModel');
const Comment = require('../comment/commentModel');
const Report = require('../report/reportModel');
const { AUTHOR_ATTRIBUTES, serializeChallenge } = require('../challenge/challengeService');
const { escapeLike } = require('../../utils/escapeLike');
const { REPORT } = require('../../config/constants');

// Aula 15: o painel de administração. Quem chega aqui já passou pela guarda
// router.use('/admin', isAuthenticated, isAdmin) (adminRoutes.js): nenhuma função
// abaixo confere papel de novo.

function httpError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Mesmo formato dos feeds e das notificações: busca limit + 1 só para saber se
// existe próxima página.
function toPage(rows, page, limit) {
    return {
        items: rows.slice(0, limit),
        page,
        limit,
        hasMore: rows.length > limit
    };
}

// Os números do Dashboard. Sete COUNTs independentes: Promise.all dispara todos
// juntos, e o tempo total é o do mais lento (não a soma dos sete).
async function getDashboardStats() {
    const [users, blockedUsers, challenges, comments, likes, pendingReports, reviewedReports] = await Promise.all([
        User.count(),
        User.count({ where: { isBlocked: true } }),
        Challenge.count(),
        Comment.count(),
        Like.count(),
        Report.count({ where: { status: REPORT.STATUS.PENDING } }),
        Report.count({ where: { status: REPORT.STATUS.REVIEWED } })
    ]);

    // A chave do item é o nome da tabela em inglês, no plural (challenges).
    return { users, blockedUsers, challenges, comments, likes, pendingReports, reviewedReports };
}

// As denúncias, a mais nova primeiro. 'all' = sem filtro; 'pending'/'reviewed'
// usam o índice idx_reports_status.
// Do Reporter e do autor, só o que é público (AUTHOR_ATTRIBUTES: nunca password,
// email, isAdmin nem isBlocked). Do desafio, o necessário para a linha da tela:
// título, o arquivo (Grupo B: a "miniatura" é a extensão do código) e o autor.
async function getReports(status, page, limit) {
    const where = status === 'all' ? {} : { status };

    const rows = await Report.findAll({
        where,
        attributes: ['id', 'reason', 'status', 'reviewedAt', 'createdAt'],
        include: [
            { model: User, as: 'Reporter', attributes: AUTHOR_ATTRIBUTES },
            {
                model: Challenge,
                as: 'challenge',
                attributes: ['id', 'title', 'sourceCode'],
                include: [{ model: User, as: 'author', attributes: AUTHOR_ATTRIBUTES }]
            }
        ],
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        limit: limit + 1,
        offset: (page - 1) * limit
    });

    return toPage(rows, page, limit);
}

// Marcar como revisada é IDEMPOTENTE: repetir responde 200 com o MESMO reviewedAt.
async function reviewReport(id) {
    const report = await Report.findByPk(id);

    if (!report) {
        throw httpError('Denúncia não encontrada.', 404);
    }

    // Só escreve se ainda não estava revisada: repetir não troca a data da primeira
    // revisão. O `status: PENDING` também no WHERE fecha a corrida de dois cliques
    // simultâneos: os dois podem ler 'pending' acima, mas só o primeiro UPDATE acha a
    // linha ainda pendente; o segundo atualiza 0 linhas.
    if (report.status === REPORT.STATUS.PENDING) {
        await Report.update(
            { status: REPORT.STATUS.REVIEWED, reviewedAt: new Date() },
            { where: { id: report.id, status: REPORT.STATUS.PENDING } }
        );
    }

    // reload(): devolve o que ficou GRAVADO no banco, não o que está na memória. A
    // coluna é DATETIME sem fração de segundo: o new Date() acima tem milissegundos
    // (…:41.734Z) e o banco guarda o valor arredondado (…:42). Sem o reload, a primeira
    // resposta mostraria uma data e a segunda (lida do banco) outra; com ele, as duas
    // são iguais. E, depois do UPDATE pelo model (fora desta instância), a instância
    // ainda diria 'pending'.
    await report.reload();

    return { id: report.id, status: report.status, reviewedAt: report.reviewedAt };
}

// A lista de usuários. attributes EXPLÍCITO: o administrador vê e-mail e as duas
// flags, e a senha nunca sai (nem o hash).
const ADMIN_USER_ATTRIBUTES = [
    'id', 'username', 'email', 'fullName', 'profilePicture', 'isAdmin', 'isBlocked',
    'challengesCount', 'followersCount', 'followingCount', 'createdAt'
];

async function getUsers(search, page, limit) {
    // Texto vazio = sem filtro (a lista inteira). Com texto, LIKE escapado em
    // username, email e fullName: "%%" procura o texto "%%", não "qualquer coisa".
    let where = {};
    if (search) {
        const pattern = `%${escapeLike(search)}%`;
        where = {
            [Op.or]: [
                { username: { [Op.like]: pattern } },
                { email: { [Op.like]: pattern } },
                { fullName: { [Op.like]: pattern } }
            ]
        };
    }

    const rows = await User.findAll({
        where,
        attributes: ADMIN_USER_ATTRIBUTES,
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        limit: limit + 1,
        offset: (page - 1) * limit
    });

    return toPage(rows, page, limit);
}

// Bloquear/desbloquear. A ordem dos erros: existe? (404) → é você? (400) → é outro
// administrador? (403). Só grava se mudar (repetir é idempotente: 200, sem UPDATE).
async function setUserBlocked(targetId, isBlocked, adminId) {
    const user = await User.findByPk(targetId, { attributes: ['id', 'username', 'isAdmin', 'isBlocked'] });

    if (!user) {
        throw httpError('Usuário não encontrado.', 404);
    }

    // Bloquear a si mesmo trancaria o administrador do lado de fora do painel.
    if (user.id === adminId) {
        throw httpError('Você não pode bloquear ou desbloquear a sua própria conta.', 400);
    }

    // Administrador não bloqueia administrador: senão o primeiro que agisse
    // trancaria os outros. Para tirar um administrador, rebaixe antes (setAdmin ... off).
    if (user.isAdmin) {
        throw httpError('Não é possível bloquear outro administrador.', 403);
    }

    if (user.isBlocked !== isBlocked) {
        await user.update({ isBlocked });
    }

    return { id: user.id, username: user.username, isBlocked: user.isBlocked };
}

// Os desafios, com o autor e o número de denúncias PENDENTES de cada um.
//
// A contagem vem de uma SEGUNDA consulta, agrupada, só com os ids da página, e não
// de um include de Report com GROUP BY: um include hasMany + limit faz o Sequelize
// montar uma subconsulta, e o GROUP BY junto com o JOIN do autor exigiria agrupar
// por todas as colunas. Duas consultas simples (a página e as contagens dela) são
// mais fáceis de ler e de acertar.
async function getChallenges(search, page, limit) {
    const where = search ? { title: { [Op.like]: `%${escapeLike(search)}%` } } : {};

    const rows = await Challenge.findAll({
        where,
        include: [{ model: User, as: 'author', attributes: AUTHOR_ATTRIBUTES }],
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        limit: limit + 1,
        offset: (page - 1) * limit
    });

    const { items, ...pagination } = toPage(rows, page, limit);
    const ids = items.map((challenge) => challenge.id);

    // SELECT challenge_id, COUNT(id) AS total FROM reports
    //  WHERE challenge_id IN (...ids da página) AND status = 'pending' GROUP BY challenge_id
    // raw: true devolve objetos simples ({ challengeId, total }), sem instância de model.
    // Página vazia: nem consulta (o IN () ficaria vazio).
    const counts = new Map();
    if (ids.length > 0) {
        const grouped = await Report.findAll({
            attributes: ['challengeId', [sequelize.fn('COUNT', sequelize.col('id')), 'total']],
            where: { challengeId: { [Op.in]: ids }, status: REPORT.STATUS.PENDING },
            group: ['challengeId'],
            raw: true
        });
        // Junção pela chave: Map de challengeId → total. Number(): o COUNT é um BIGINT
        // no MySQL, e o driver pode entregá-lo como texto (supportBigNumbers/
        // bigNumberStrings); com o Number, a tela sempre recebe um número.
        grouped.forEach((row) => counts.set(row.challengeId, Number(row.total)));
    }

    return {
        items: items.map((challenge) => ({
            ...serializeChallenge(challenge),
            pendingReportsCount: counts.get(challenge.id) || 0
        })),
        ...pagination
    };
}

module.exports = { getDashboardStats, getReports, reviewReport, getUsers, setUserBlocked, getChallenges };

const Notification = require('./notificationModel');
const User = require('../user/userModel');
const Challenge = require('../challenge/challengeModel');

// Só o que é público de quem agiu: nunca password, email nem isAdmin.
const ACTOR_ATTRIBUTES = ['id', 'username', 'fullName', 'profilePicture'];
// Do desafio, só o necessário para escrever o aviso e montar o link: o id e o
// campo de texto principal (title). Grupo B: o desafio não tem imagem de capa
// (o arquivo é o código-fonte), então não há imagem a incluir.
const CHALLENGE_ATTRIBUTES = ['id', 'title'];

function httpError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Chamada DE DENTRO das transações de curtir, comentar e seguir, sempre com o `t`
// delas no segundo argumento. Sem o `t`, o INSERT sairia por OUTRA conexão do pool,
// fora da transação: a FK de notifications precisa ler a linha do desafio/usuário
// que a transação aberta está travando (FOR UPDATE), então essa outra conexão
// esperaria a transação terminar... e a transação esperaria este INSERT. Ninguém
// anda: depois de ~50 s o MySQL desiste com "Lock wait timeout exceeded" (500).
//
// Ninguém é avisado das próprias ações: curtir o próprio desafio, comentar nele ou
// (se fosse possível) seguir a si mesmo não gera aviso.
async function createNotification({ userId, actorId, type, challengeId = null }, transaction) {
    if (userId === actorId) return null;

    return Notification.create({ userId, actorId, type, challengeId }, { transaction });
}

// O desfazer de curtir/seguir: apaga o aviso que aquela ação criou. Os QUATRO dados
// no where (quem recebe, quem agiu, o tipo e o desafio) identificam exatamente esse
// aviso; o `null` padrão do challengeId vira "challenge_id IS NULL" (o do seguir).
// Mesma regra do create: sem aviso para si mesmo, nada a apagar.
async function removeNotification({ userId, actorId, type, challengeId = null }, transaction) {
    if (userId === actorId) return 0;

    return Notification.destroy({ where: { userId, actorId, type, challengeId }, transaction });
}

// As MINHAS notificações, a mais nova primeiro (o id desempata avisos do mesmo
// segundo: created_at é DATETIME sem fração). Mesmo formato dos feeds
// ({ items, page, limit, hasMore }): busca limit + 1 só para saber se há próxima página.
async function getUserNotifications(userId, page, limit) {
    const rows = await Notification.findAll({
        where: { userId },
        attributes: ['id', 'type', 'challengeId', 'isRead', 'createdAt'],
        include: [
            { model: User, as: 'Actor', attributes: ACTOR_ATTRIBUTES },
            // Sem `required`: LEFT JOIN, porque o aviso de seguir não tem desafio.
            { model: Challenge, as: 'challenge', attributes: CHALLENGE_ATTRIBUTES }
        ],
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        limit: limit + 1,
        offset: (page - 1) * limit
    });

    return {
        items: rows.slice(0, limit),
        page,
        limit,
        hasMore: rows.length > limit
    };
}

// O número do sino. Um COUNT direto, sem trazer linha nenhuma: a pergunta roda a
// cada 30 s para cada pessoa logada, então precisa ser barata (índice
// idx_notifications_user_read).
async function getUnreadCount(userId) {
    return Notification.count({ where: { userId, isRead: false } });
}

// Idempotente: marcar de novo o que já está lida responde 200 com o mesmo número.
// A ordem de sempre: existe? (404) antes de é sua? (403).
async function markAsRead(id, userId) {
    const notification = await Notification.findByPk(id);

    if (!notification) {
        throw httpError('Notificação não encontrada.', 404);
    }

    if (notification.userId !== userId) {
        throw httpError('Você não tem permissão para alterar esta notificação.', 403);
    }

    // Só escreve se ainda não estava lida (repetir não gera um UPDATE inútil).
    if (!notification.isRead) {
        await notification.update({ isRead: true });
    }

    // O número é contado DEPOIS de o update terminar (await acima): contado antes,
    // ainda incluiria esta notificação, e o sino mostraria um a mais.
    const unreadCount = await getUnreadCount(userId);

    return { id: notification.id, isRead: true, unreadCount };
}

module.exports = { createNotification, removeNotification, getUserNotifications, getUnreadCount, markAsRead };

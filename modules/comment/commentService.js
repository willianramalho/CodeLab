const sequelize = require('../../config/database');
const Challenge = require('../challenge/challengeModel');
const User = require('../user/userModel');
const Comment = require('./commentModel');
const { AUTHOR_ATTRIBUTES } = require('../challenge/challengeService');
// Aula 14: o aviso para o dono do desafio nasce junto com o comentário.
const { createNotification } = require('../notification/notificationService');
const { NOTIFICATION } = require('../../config/constants');

function challengeNotFound() {
    const error = new Error('Desafio não encontrado.');
    error.status = 404;
    return error;
}

// O comentário sempre sai com o autor (mesmo formato do autor no feed): o front
// precisa de username e foto para desenhar o comentário sem outra requisição.
function serializeComment(comment) {
    return {
        id: comment.id,
        content: comment.content,
        userId: comment.userId,
        challengeId: comment.challengeId,
        createdAt: comment.createdAt,
        author: comment.author
    };
}

const AUTHOR_INCLUDE = { model: User, as: 'author', attributes: AUTHOR_ATTRIBUTES };

// Ordem dos parâmetros FIXA: (userId, challengeId, content). userId e challengeId
// são números: trocá-los não gera erro, só grava o comentário na conta/desafio errados.
//
// Três escritas juntas (a linha em comments, o commentsCount do desafio e, Aula 14,
// a notificação para o dono do desafio), então uma transação, e TODO comando
// recebe { transaction: t }.
async function createComment(userId, challengeId, content) {
    return sequelize.transaction(async (t) => {
        // FOR UPDATE: mesma razão do toggleLike (modules/like/likeService.js). O
        // INSERT em comments lê o desafio por causa da FK e o UPDATE do contador
        // precisa dele travado; travar primeiro evita deadlock entre dois
        // comentários simultâneos no mesmo desafio.
        // userId também: é o dono do desafio, quem recebe o aviso.
        const challenge = await Challenge.findByPk(challengeId, { attributes: ['id', 'userId'], transaction: t, lock: t.LOCK.UPDATE });

        if (!challenge) {
            throw challengeNotFound();
        }

        const created = await Comment.create({ content, userId, challengeId }, { transaction: t });
        await challenge.increment('commentsCount', { by: 1, transaction: t });
        // Só criar: comentar não tem "desfazer" (a API não exclui comentários), então
        // não existe o removeNotification correspondente. Comentar no próprio desafio
        // não gera aviso.
        await createNotification({ userId: challenge.userId, actorId: userId, type: NOTIFICATION.TYPES.COMMENT, challengeId }, t);

        // Relê já com o autor. Na mesma transação a leitura enxerga o INSERT que
        // ainda não foi commitado.
        const comment = await Comment.findByPk(created.id, { include: [AUTHOR_INCLUDE], transaction: t });

        return serializeComment(comment);
    });
}

// Mais novo primeiro. O id desempata comentários do mesmo segundo
// (created_at é DATETIME sem fração).
async function getComments(challengeId) {
    const challenge = await Challenge.findByPk(challengeId, { attributes: ['id'] });

    if (!challenge) {
        throw challengeNotFound();
    }

    const comments = await Comment.findAll({
        where: { challengeId },
        include: [AUTHOR_INCLUDE],
        order: [['createdAt', 'DESC'], ['id', 'DESC']]
    });

    return comments.map(serializeComment);
}

module.exports = { createComment, getComments };

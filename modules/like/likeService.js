const sequelize = require('../../config/database');
const Challenge = require('../challenge/challengeModel');
const User = require('../user/userModel');
const Like = require('./likeModel');
const { AUTHOR_ATTRIBUTES, serializeChallenge } = require('../challenge/challengeService');
// Aula 14: o aviso para o dono do desafio nasce (e morre) junto com a curtida.
const { createNotification, removeNotification } = require('../notification/notificationService');
const { NOTIFICATION } = require('../../config/constants');

function challengeNotFound() {
    const error = new Error('Desafio não encontrado.');
    error.status = 404;
    return error;
}

// Ordem dos parâmetros FIXA em todo o módulo: (userId, challengeId).
// São dois números: trocar um pelo outro não gera erro, só grava dados trocados.
//
// Curtir e descurtir são TRÊS escritas que precisam acontecer juntas: a linha em
// likes, o contador likesCount do desafio e (Aula 14) a notificação para o dono do
// desafio. Por isso tudo roda numa transação, e TODO comando recebe
// { transaction: t }: um comando sem isso usaria outra conexão do pool, fora do
// rollback (e, no caso do reload, leria o contador antigo; no caso da notificação,
// ficaria esperando a trava do desafio que esta própria transação segura).
async function toggleLike(userId, challengeId) {
    return sequelize.transaction(async (t) => {
        // FOR UPDATE: trava a linha do desafio até o commit. Dois toggles ao mesmo
        // tempo (cliques duplos, duas abas, dois usuários) passam um de cada vez, na
        // mesma ordem. Sem isso, o INSERT em likes (que lê o desafio por causa da FK)
        // seguido do UPDATE do contador pode dar deadlock entre dois usuários.
        // O índice único idx_unique_like_user_challenge continua sendo a rede de
        // segurança caso alguém escreva em likes por fora desta função.
        const challenge = await Challenge.findByPk(challengeId, { transaction: t, lock: t.LOCK.UPDATE });

        if (!challenge) {
            throw challengeNotFound();
        }

        const existing = await Like.findOne({ where: { userId, challengeId }, transaction: t });

        // O aviso: para o DONO do desafio (challenge.userId), sobre quem curtiu
        // (userId). Curtir o próprio desafio não gera aviso (createNotification ignora).
        const notification = { userId: challenge.userId, actorId: userId, type: NOTIFICATION.TYPES.LIKE, challengeId };

        if (existing) {
            await existing.destroy({ transaction: t });
            await challenge.decrement('likesCount', { by: 1, transaction: t });
            // Descurtir apaga o aviso: "fulano curtiu" deixou de ser verdade.
            await removeNotification(notification, t);
        } else {
            await Like.create({ userId, challengeId }, { transaction: t });
            await challenge.increment('likesCount', { by: 1, transaction: t });
            await createNotification(notification, t);
        }

        // O increment/decrement não atualiza o valor em memória: relê do banco,
        // na mesma transação, para devolver o contador verdadeiro.
        await challenge.reload({ transaction: t });

        return { liked: !existing, likesCount: challenge.likesCount };
    });
}

// userId é undefined para visitante (optionalAuth): ele nunca curtiu nada.
async function getLikeStatus(userId, challengeId) {
    const challenge = await Challenge.findByPk(challengeId, { attributes: ['id', 'likesCount'] });

    if (!challenge) {
        throw challengeNotFound();
    }

    let liked = false;
    if (userId !== undefined) {
        const like = await Like.findOne({ where: { userId, challengeId }, attributes: ['id'] });
        liked = like !== null;
    }

    return { liked, likesCount: challenge.likesCount };
}

// Desafios curtidos pelo usuário, o mais recentemente curtido primeiro.
// Parte de Like (a ordem é a da curtida, não a da criação do desafio) e traz o
// autor, porque o card reutilizável exibe quem publicou. O id desempata curtidas
// do mesmo segundo (created_at é DATETIME sem fração).
async function getLikedChallenges(userId) {
    const likes = await Like.findAll({
        where: { userId },
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        include: [{
            model: Challenge,
            as: 'challenge',
            required: true,
            include: [{ model: User, as: 'author', attributes: AUTHOR_ATTRIBUTES }]
        }]
    });

    return likes.map((like) => serializeChallenge(like.challenge));
}

module.exports = { toggleLike, getLikeStatus, getLikedChallenges };

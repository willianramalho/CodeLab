const sequelize = require('../../config/database');
const User = require('../user/userModel');
const Follow = require('./followModel');
// Aula 14: o aviso para quem é seguido nasce (e morre) junto com a relação.
const { createNotification, removeNotification } = require('../notification/notificationService');
const { NOTIFICATION } = require('../../config/constants');

// Só o que é público de uma pessoa: nunca password nem email.
const PERSON_ATTRIBUTES = ['id', 'username', 'fullName', 'profilePicture'];

function userNotFound() {
    const error = new Error('Usuário não encontrado.');
    error.status = 404;
    return error;
}

// Garante que o usuário existe antes de listar: sem isso, um id inexistente
// devolveria [] (200) e a tela não conseguiria distinguir "não existe" de
// "não tem ninguém".
async function ensureUserExists(userId) {
    const user = await User.findByPk(userId, { attributes: ['id'] });

    if (!user) {
        throw userNotFound();
    }
}

// Ordem dos parâmetros FIXA em todo o módulo: (followerId, followingId), ou seja,
// (quem segue, quem é seguido). São dois números: trocar um pelo outro não gera
// erro nenhum, só grava a relação ao contrário e mexe no contador errado.
//
// Seguir/deixar de seguir são QUATRO escritas que precisam acontecer juntas: a linha
// em follows, o followersCount do seguido, o followingCount de quem segue e (Aula 14)
// a notificação para quem foi seguido. Por isso
// tudo roda numa transação, e TODO comando recebe { transaction: t }: um comando
// sem isso usaria outra conexão do pool, ficaria fora do rollback e (no reload)
// leria o contador antigo.
async function toggleFollow(followerId, followingId) {
    // Ambos chegam como NÚMERO (o controller converte req.params na borda). Com o
    // id ainda em string, '5' === 5 seria false e a pessoa seguiria a si mesma.
    if (followerId === followingId) {
        const error = new Error('Você não pode seguir a si mesmo.');
        error.status = 400;
        throw error;
    }

    const target = await User.findByPk(followingId);

    if (!target) {
        throw userNotFound();
    }

    const created = await sequelize.transaction(async (t) => {
        // FOR UPDATE nas DUAS pessoas, sempre na mesma ordem (id crescente): o
        // INSERT em follows trava as duas linhas de users em modo compartilhado
        // (checagem das FKs) e os dois UPDATEs de contador pedem trava exclusiva.
        // Sem travar antes, "A segue B" e "B segue A" ao mesmo tempo (ou um clique
        // duplo) podem dar deadlock. Travando na mesma ordem, um espera o outro.
        await User.findAll({
            where: { id: [followerId, followingId] },
            attributes: ['id'],
            order: [['id', 'ASC']],
            lock: t.LOCK.UPDATE,
            transaction: t
        });

        // findOrCreate: se a linha não existe, cria (passou a seguir); se já existe,
        // devolve a existente (vai deixar de seguir). O índice único
        // idx_unique_follow_follower_following é a rede de segurança para duas
        // requisições simultâneas.
        const [follow, wasCreated] = await Follow.findOrCreate({
            where: { followerId, followingId },
            transaction: t
        });

        // O aviso vai para quem é SEGUIDO (followingId), sobre quem seguiu
        // (followerId). Sem desafio: o aviso é sobre a pessoa (challengeId null).
        const notification = { userId: followingId, actorId: followerId, type: NOTIFICATION.TYPES.FOLLOW };

        if (wasCreated) {
            // followersCount sobe no SEGUIDO; followingCount sobe em QUEM SEGUE.
            await User.increment('followersCount', { by: 1, where: { id: followingId }, transaction: t });
            await User.increment('followingCount', { by: 1, where: { id: followerId }, transaction: t });
            await createNotification(notification, t);
        } else {
            await follow.destroy({ transaction: t });
            // Mesmos where do increment, só que descendo.
            await User.decrement('followersCount', { by: 1, where: { id: followingId }, transaction: t });
            await User.decrement('followingCount', { by: 1, where: { id: followerId }, transaction: t });
            // Deixar de seguir apaga o aviso: "fulano começou a seguir você" deixou de
            // ser verdade (e seguir de novo cria UM aviso, não dois).
            await removeNotification(notification, t);
        }

        // O increment/decrement estático não mexe no objeto em memória: relê o
        // alvo do banco, na mesma transação, para devolver o contador verdadeiro.
        await target.reload({ transaction: t });

        return wasCreated;
    });

    // `created` deixa o controller escolher 201 (passou a seguir) ou 200 (deixou).
    return { isFollowing: created, followersCount: target.followersCount, created };
}

// Booleano: existe a linha (followerId segue followingId)?
async function getFollowStatus(followerId, followingId) {
    const follow = await Follow.findOne({ where: { followerId, followingId }, attributes: ['id'] });

    return follow !== null;
}

// "Seguidores de X" = linhas em que X é o SEGUIDO (followingId = X); de cada
// linha, quero a outra ponta, quem segue: o lado 'Follower'.
// Mais recente primeiro; o id desempata relações criadas no mesmo segundo.
async function getFollowers(userId) {
    await ensureUserExists(userId);

    const follows = await Follow.findAll({
        where: { followingId: userId },
        include: [{ model: User, as: 'Follower', attributes: PERSON_ATTRIBUTES }],
        order: [['createdAt', 'DESC'], ['id', 'DESC']]
    });

    // .map entrega só as pessoas, sem os dados da linha de follows.
    return follows.map((f) => f.Follower);
}

// "Quem X segue" = linhas em que X é o SEGUIDOR (followerId = X); de cada linha,
// quero a outra ponta, quem é seguido: o lado 'Following'.
async function getFollowing(userId) {
    await ensureUserExists(userId);

    const follows = await Follow.findAll({
        where: { followerId: userId },
        include: [{ model: User, as: 'Following', attributes: PERSON_ATTRIBUTES }],
        order: [['createdAt', 'DESC'], ['id', 'DESC']]
    });

    return follows.map((f) => f.Following);
}

module.exports = { toggleFollow, getFollowStatus, getFollowers, getFollowing };

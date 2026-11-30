const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const Challenge = require('./challengeModel');
const User = require('../user/userModel');
const Like = require('../like/likeModel');
const Comment = require('../comment/commentModel');
// Aula 11: importado direto do model (e não de config/associations.js) para não
// criar require circular: associations importa os models, e os services são
// carregados pelas rotas.
const Follow = require('../follow/followModel');
// Aula 13: a exclusão do desafio também limpa as coleções em que ele estava.
const Collection = require('../collection/collectionModel');
const CollectionChallenge = require('../collection/collectionChallengeModel');
// Aula 14: a exclusão do desafio também limpa as denúncias e as notificações dele.
// Os MODELS (e não os services), pelo mesmo motivo do Follow acima.
const Report = require('../report/reportModel');
const Notification = require('../notification/notificationModel');
const sequelize = require('../../config/database');
const { PAGINATION } = require('../../config/constants');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'public', 'uploads', 'challenges');

async function createChallenge(userId, { title, description, sourceCodeFilename }) {
    try {
        const challenge = await sequelize.transaction(async (t) => {
            const newChallenge = await Challenge.create({
                title,
                description: description || null,
                sourceCode: sourceCodeFilename,
                userId
            }, { transaction: t });

            await User.increment('challengesCount', { by: 1, where: { id: userId }, transaction: t });

            return newChallenge;
        });

        return {
            id: challenge.id,
            title: challenge.title,
            description: challenge.description,
            sourceCode: challenge.sourceCode,
            likesCount: challenge.likesCount,
            commentsCount: challenge.commentsCount,
            userId: challenge.userId,
            createdAt: challenge.createdAt
        };
    } catch (err) {
        // Se a transação falhar, o arquivo já gravado em disco é descartado.
        await fs.promises.unlink(path.join(UPLOADS_DIR, sourceCodeFilename)).catch(() => {});
        throw err;
    }
}

const AUTHOR_ATTRIBUTES = ['id', 'username', 'fullName', 'profilePicture'];

function serializeChallenge(challenge) {
    return {
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        sourceCode: challenge.sourceCode,
        viewsCount: challenge.viewsCount,
        // Aula 10: contadores guardados na própria linha do desafio.
        likesCount: challenge.likesCount,
        commentsCount: challenge.commentsCount,
        userId: challenge.userId,
        createdAt: challenge.createdAt,
        author: challenge.author
    };
}

// viewerId vem de optionalAuth: undefined para visitantes anônimos.
async function getChallengeDetails(id, viewerId) {
    const challenge = await Challenge.findByPk(id, {
        include: [{ model: User, as: 'author', attributes: AUTHOR_ATTRIBUTES }]
    });

    if (!challenge) {
        const error = new Error('Desafio não encontrado.');
        error.status = 404;
        throw error;
    }

    await challenge.increment('viewsCount', { by: 1 });
    await challenge.reload();

    // Aula 10: o visitante nunca curtiu nada; para quem está logado, a resposta
    // vem da tabela likes (a linha existe = curtiu).
    let isLiked = false;
    if (viewerId !== undefined) {
        const like = await Like.findOne({ where: { userId: viewerId, challengeId: id }, attributes: ['id'] });
        isLiked = like !== null;
    }

    return {
        ...serializeChallenge(challenge),
        isOwner: viewerId !== undefined && viewerId === challenge.userId,
        isLiked
    };
}

// offset = (page - 1) * limit: converte "página" (cliente) em "quantos pular" (banco).
// Busca limit + 1 registros só para saber se existe próxima página.
// Aula 11: a mesma consulta serve ao feed geral (sem filtro) e ao feed de quem eu
// sigo (where por autor); por isso o `where` virou parâmetro.
async function findFeedPage(where, page, limit) {
    const offset = (page - 1) * limit;

    const rows = await Challenge.findAll({
        where,
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        limit: limit + 1,
        offset,
        include: [{ model: User, as: 'author', attributes: AUTHOR_ATTRIBUTES }]
    });

    return {
        items: rows.slice(0, limit).map(serializeChallenge),
        page,
        limit,
        hasMore: rows.length > limit
    };
}

// Aula 12: os padrões vêm de PAGINATION (config/constants.js), nunca de um número solto.
async function getFeed(page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT) {
    return findFeedPage({}, page, limit);
}

// Aula 11: feed só com os desafios de quem o usuário segue.
async function getFollowingChallenges(userId, page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT) {
    // 1) Quem eu sigo = linhas em que EU sou o seguidor (followerId = eu).
    //    Só a coluna followingId, transformada num array de números.
    const follows = await Follow.findAll({ where: { followerId: userId }, attributes: ['followingId'] });
    const followedIds = follows.map((f) => f.followingId);

    // 2) Não segue ninguém: devolve cedo, no MESMO formato do feed, com items vazio.
    //    Evita uma consulta inútil (a resposta já é conhecida) e não depende de como
    //    o Sequelize traduz um `[Op.in]: []` (ele gera `IN (NULL)`, que funciona por
    //    acaso, mas esconde a intenção).
    if (followedIds.length === 0) {
        return { items: [], page, limit, hasMore: false };
    }

    // 3) O mesmo findAll do feed, filtrado pelos autores seguidos.
    return findFeedPage({ userId: { [Op.in]: followedIds } }, page, limit);
}

// "Existe?" (404) sempre antes de "é seu?" (403): quem não é dono não deve
// conseguir descobrir, pelo status, se um id inexistente poderia ser dele.
//
// Aula 10: `transaction` é opcional. Dentro de uma transação (exclusão), o SELECT
// usa FOR UPDATE: trava a linha do desafio e faz um toggle-like concorrente
// esperar o commit (e depois receber 404) em vez de curtir um desafio que está
// sendo apagado.
// Aula 15: `isAdmin` (padrão false) pula SÓ a checagem de dono; o 404 continua.
async function findOwned(id, userId, transaction, isAdmin = false) {
    const challenge = await Challenge.findByPk(id, transaction ? { transaction, lock: transaction.LOCK.UPDATE } : undefined);

    if (!challenge) {
        const error = new Error('Desafio não encontrado.');
        error.status = 404;
        throw error;
    }

    if (!isAdmin && challenge.userId !== userId) {
        const error = new Error('Você não tem permissão para alterar este desafio.');
        error.status = 403;
        throw error;
    }

    return challenge;
}

function removeFile(filename) {
    return fs.promises.unlink(path.join(UPLOADS_DIR, filename)).catch(() => {});
}

async function getMyChallenges(userId) {
    const challenges = await Challenge.findAll({
        where: { userId },
        order: [['createdAt', 'DESC'], ['id', 'DESC']]
    });

    return challenges.map(serializeChallenge);
}

async function getChallengeForEdit(id, userId) {
    const challenge = await findOwned(id, userId);
    return serializeChallenge(challenge);
}

async function updateChallenge(id, userId, { title, description, newFilename }) {
    const challenge = await findOwned(id, userId);
    const oldFilename = challenge.sourceCode;

    challenge.title = title;
    challenge.description = description || null;
    if (newFilename) {
        challenge.sourceCode = newFilename;
    }

    // Banco primeiro, disco depois: se o save falhar, o arquivo antigo continua
    // intacto e o registro válido. Na ordem inversa, um save falho deixaria o
    // registro apontando para um arquivo que já não existe.
    await challenge.save();

    if (newFilename) {
        await removeFile(oldFilename);
    }

    return serializeChallenge(challenge);
}

// Aula 15: `isAdmin` (padrão false). A rota comum (DELETE /api/challenges/:id) chama
// sem ele: só o dono exclui, e um administrador recebe 403 ali como qualquer pessoa.
// O painel (DELETE /api/admin/challenges/:id) chama com `true`: pula a checagem de
// dono e reaproveita TODA a limpeza abaixo, sem uma segunda cópia dela.
async function deleteChallenge(id, userId, isAdmin = false) {
    let filename;

    // Tudo ou nada: checagem de dono, curtidas, comentários, coleções, denúncias,
    // notificações, o desafio e o contador do usuário. Se qualquer passo falhar,
    // nada é apagado.
    // Todo comando recebe { transaction: t }; sem isso ele rodaria numa conexão
    // à parte, fora do rollback.
    await sequelize.transaction(async (t) => {
        const challenge = await findOwned(id, userId, t, isAdmin);
        filename = challenge.sourceCode;
        // O contador que cai é o do DONO do desafio. Na exclusão pelo painel, userId
        // é o do administrador; descontar dele deixaria o dono com um a mais.
        const ownerId = challenge.userId;

        await Like.destroy({ where: { challengeId: id }, transaction: t });
        await Comment.destroy({ where: { challengeId: id }, transaction: t });

        // Aula 13: o ON DELETE CASCADE apagaria as linhas da junção sozinho, mas
        // NÃO desconta challengesCount de cada coleção (é um contador guardado,
        // não um COUNT(*)). Sem este bloco, a coleção diria "3 desafios" mostrando 2.
        // O índice único garante uma linha por coleção: cada uma perde exatamente 1.
        // lock (FOR UPDATE): a leitura trava as linhas e enxerga a versão mais
        // recente. Uma remoção concorrente da mesma linha (collectionService) espera
        // este commit; sem o lock, as duas descontariam o mesmo item (contador -1).
        const collectionRows = await CollectionChallenge.findAll({
            where: { challengeId: id },
            attributes: ['collectionId'],
            transaction: t,
            lock: t.LOCK.UPDATE
        });
        if (collectionRows.length > 0) {
            await Collection.decrement('challengesCount', {
                by: 1,
                where: { id: collectionRows.map((row) => row.collectionId) },
                transaction: t
            });
            await CollectionChallenge.destroy({ where: { challengeId: id }, transaction: t });
        }

        // Aula 14: filhas antes do pai, como sempre. As duas FKs se comportam de
        // jeitos diferentes se ficarem linhas para trás (ver config/associations.js):
        //   - reports.challenge_id é NOT NULL -> ON DELETE NO ACTION: o destroy abaixo
        //     falharia com 500 ("a foreign key constraint fails ... reports");
        //   - notifications.challenge_id é NULL -> ON DELETE SET NULL: o destroy
        //     funcionaria, mas deixaria avisos órfãos ("curtiu o seu desafio" sem desafio).
        await Report.destroy({ where: { challengeId: id }, transaction: t });
        await Notification.destroy({ where: { challengeId: id }, transaction: t });

        await challenge.destroy({ transaction: t });
        await User.decrement('challengesCount', { by: 1, where: { id: ownerId }, transaction: t });
    });

    // Disco só depois do commit (mesma regra do update): se a transação falhar,
    // o arquivo continua lá e o registro continua válido.
    await removeFile(filename);
}

module.exports = {
    createChallenge, getChallengeDetails, getFeed, getFollowingChallenges,
    getMyChallenges, getChallengeForEdit, updateChallenge, deleteChallenge,
    // Aula 10: reaproveitados pelos módulos like (liked-challenges) e comment (autor).
    AUTHOR_ATTRIBUTES, serializeChallenge
};

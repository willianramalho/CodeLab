const sequelize = require('../../config/database');
const Collection = require('./collectionModel');
const CollectionChallenge = require('./collectionChallengeModel');
const Challenge = require('../challenge/challengeModel');
const User = require('../user/userModel');
const { AUTHOR_ATTRIBUTES, serializeChallenge } = require('../challenge/challengeService');
const { COLLECTION } = require('../../config/constants');
const { decidirAdicao } = require('./collectionRules');

// Da mais nova para a mais antiga. O id desempata: createdAt tem precisão de
// SEGUNDOS no MySQL, e duas coleções criadas no mesmo segundo teriam datas
// iguais (a ordem entre elas ficaria por conta do banco).
const NEWEST_FIRST = [['createdAt', 'DESC'], ['id', 'DESC']];

function httpError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function serializeCollection(collection) {
    return {
        id: collection.id,
        title: collection.title,
        description: collection.description,
        isPublic: collection.isPublic,
        challengesCount: collection.challengesCount,
        userId: collection.userId,
        createdAt: collection.createdAt,
        updatedAt: collection.updatedAt
    };
}

// "Existe?" (404) sempre antes de "é sua?" (403), como no findOwned do desafio.
// Usada por adicionar, remover e excluir. Dentro de uma transação, o SELECT usa
// FOR UPDATE: duas operações na MESMA coleção (dois cliques, duas abas) esperam
// uma pela outra, e uma exclusão concorrente faz a outra receber 404.
async function findOwnedCollectionOrFail(id, userId, transaction) {
    const collection = await Collection.findByPk(id, transaction ? { transaction, lock: transaction.LOCK.UPDATE } : undefined);

    if (!collection) {
        throw httpError('Coleção não encontrada.', 404);
    }

    if (collection.userId !== userId) {
        throw httpError('Você não tem permissão para alterar esta coleção.', 403);
    }

    return collection;
}

async function createCollection(userId, { title, description, isPublic }) {
    const collection = await Collection.create({
        title,
        // '' (campo apagado no formulário) vira null, igual a "não informado".
        description: description || null,
        // Só o booleano true torna pública. Boolean("false") seria true: o texto
        // "false" deixaria pública uma coleção que a pessoa quis privada.
        isPublic: isPublic === true,
        userId
    });

    return serializeCollection(collection);
}

async function getUserCollections(userId) {
    const collections = await Collection.findAll({ where: { userId }, order: NEWEST_FIRST });

    return collections.map(serializeCollection);
}

// currentUserId vem de optionalAuth: null para visitante.
async function getCollectionById(id, currentUserId = null) {
    const collection = await Collection.findByPk(id, {
        include: [{ model: User, as: 'owner', attributes: AUTHOR_ATTRIBUTES }]
    });

    if (!collection) {
        throw httpError('Coleção não encontrada.', 404);
    }

    // currentUserId !== null PRIMEIRO: sem ele, um visitante (null) "seria dono"
    // de qualquer registro cujo userId também viesse null/undefined.
    const isOwner = currentUserId !== null && collection.userId === currentUserId;

    // Privada de outra pessoa: 403 (a coleção existe, mas você não pode vê-la).
    // A alternativa seria 404 (esconder até que ela existe); escolhemos 403 para a
    // tela poder dizer "esta coleção é privada".
    if (!collection.isPublic && !isOwner) {
        throw httpError('Esta coleção é privada.', 403);
    }

    // Itens da coleção: o desafio de cada linha da junção, com o autor aninhado.
    // O mais recentemente adicionado primeiro (id desempata o mesmo segundo).
    const rows = await CollectionChallenge.findAll({
        where: { collectionId: collection.id },
        include: [{
            model: Challenge,
            as: 'challenge',
            include: [{ model: User, as: 'author', attributes: AUTHOR_ATTRIBUTES }]
        }],
        order: NEWEST_FIRST
    });

    return {
        collection: { ...serializeCollection(collection), owner: collection.owner },
        challenges: rows.map((row) => serializeChallenge(row.challenge)),
        isOwner
    };
}

// Idempotente: adicionar o que já está lá não é erro, só não muda nada.
async function addToCollection(collectionId, challengeId, userId) {
    return sequelize.transaction(async (t) => {
        const collection = await findOwnedCollectionOrFail(collectionId, userId, t);

        const challenge = await Challenge.findByPk(challengeId, { transaction: t, attributes: ['id'] });
        if (!challenge) {
            throw httpError('Desafio não encontrado.', 404);
        }

        // Regra da Issue #4 (teto por coleção), antes de gravar a junção. Repetir um
        // desafio que já está na coleção é 'ignorar'; coleção cheia recusa o novo.
        const jaExiste = Boolean(await CollectionChallenge.findOne({
            where: { collectionId, challengeId },
            transaction: t
        }));
        const decisao = decidirAdicao({ jaExiste, challengesCount: collection.challengesCount });
        if (decisao === 'recusar') {
            throw httpError(`Esta coleção já tem o máximo de ${COLLECTION.MAX_CHALLENGES} desafios.`, 400);
        }
        if (decisao === 'ignorar') {
            return { added: false, challengesCount: collection.challengesCount };
        }

        // Duas escritas, uma transação: a linha da junção e o contador. O
        // increment fica DENTRO do if: repetir o clique não pode somar de novo.
        let created;
        try {
            [, created] = await CollectionChallenge.findOrCreate({
                where: { collectionId, challengeId },
                transaction: t
            });
        } catch (err) {
            // O desafio foi excluído por outra requisição entre a checagem acima e o
            // INSERT: a FK recusa a linha. Para o cliente, é o mesmo "não existe".
            if (err.name === 'SequelizeForeignKeyConstraintError') {
                throw httpError('Desafio não encontrado.', 404);
            }
            throw err;
        }

        if (created) {
            await collection.increment('challengesCount', { by: 1, transaction: t });
        }

        // increment() faz UPDATE ... SET x = x + 1 no banco e não atualiza a
        // instância; o reload() traz o valor real.
        await collection.reload({ transaction: t });

        return { added: created, challengesCount: collection.challengesCount };
    });
}

async function removeFromCollection(collectionId, challengeId, userId) {
    return sequelize.transaction(async (t) => {
        const collection = await findOwnedCollectionOrFail(collectionId, userId, t);

        // destroy com where devolve QUANTAS linhas apagou (0 ou 1, pelo índice único).
        const deleted = await CollectionChallenge.destroy({ where: { collectionId, challengeId }, transaction: t });

        // Remover o que não está lá é 404: o recurso "este desafio nesta coleção"
        // não existe. O decrement só roda se algo foi apagado.
        if (deleted === 0) {
            throw httpError('Este item não está na coleção.', 404);
        }

        await collection.decrement('challengesCount', { by: 1, transaction: t });
        await collection.reload({ transaction: t });

        return { removed: true, challengesCount: collection.challengesCount };
    });
}

async function deleteCollection(collectionId, userId) {
    await sequelize.transaction(async (t) => {
        const collection = await findOwnedCollectionOrFail(collectionId, userId, t);

        // Linhas da junção ANTES da coleção (o CASCADE faria o mesmo, mas aqui fica
        // explícito e dentro da mesma transação). Os desafios continuam existindo.
        await CollectionChallenge.destroy({ where: { collectionId }, transaction: t });
        await collection.destroy({ transaction: t });
    });
}

// Para o modal "Salvar": as MINHAS coleções, cada uma dizendo se já contém o desafio.
async function getCollectionsStatusForChallenge(userId, challengeId) {
    const challenge = await Challenge.findByPk(challengeId, { attributes: ['id'] });
    if (!challenge) {
        throw httpError('Desafio não encontrado.', 404);
    }

    const collections = await Collection.findAll({ where: { userId }, order: NEWEST_FIRST });

    // Duas consultas em vez de uma por coleção: as linhas da junção deste desafio
    // nas minhas coleções viram um Set de ids, e cada coleção só pergunta "has".
    const rows = collections.length === 0 ? [] : await CollectionChallenge.findAll({
        where: { challengeId, collectionId: collections.map((c) => c.id) },
        attributes: ['collectionId']
    });
    const withChallenge = new Set(rows.map((row) => row.collectionId));

    return collections.map((c) => ({
        id: c.id,
        title: c.title,
        isPublic: c.isPublic,
        challengesCount: c.challengesCount,
        hasChallenge: withChallenge.has(c.id)
    }));
}

module.exports = {
    findOwnedCollectionOrFail, createCollection, getUserCollections, getCollectionById,
    addToCollection, removeFromCollection, deleteCollection, getCollectionsStatusForChallenge
};

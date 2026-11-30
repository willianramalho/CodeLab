const collectionService = require('./collectionService');
const { success } = require('../../middlewares/apiResponse');
const { parseId } = require('../../utils/parseId');

// Todo id que vem de fora (req.params e req.body) passa por parseId: vira inteiro
// positivo ou 400. Ordem nas rotas de escrita: 400 (entrada) → 404 (existe?) →
// 403 (é sua?).

exports.getMyCollections = async (req, res) => {
    const collections = await collectionService.getUserCollections(req.user.id);

    return success(res, collections);
};

exports.createCollection = async (req, res) => {
    const { title, description, isPublic } = req.body;

    const collection = await collectionService.createCollection(req.user.id, { title, description, isPublic });

    return success(res, collection, 'Coleção criada com sucesso.', 201);
};

// Rota pública (optionalAuth): req.user é undefined para visitante. O service
// espera null nesse caso (currentUserId !== null).
exports.getCollectionDetails = async (req, res) => {
    const id = parseId(req.params.id, 'coleção');
    const currentUserId = req.user ? req.user.id : null;

    const { collection, challenges, isOwner } = await collectionService.getCollectionById(id, currentUserId);

    return success(res, { ...collection, challenges, isOwner });
};

exports.deleteCollection = async (req, res) => {
    const id = parseId(req.params.id, 'coleção');

    await collectionService.deleteCollection(id, req.user.id);

    return success(res, null, 'Coleção excluída com sucesso.');
};

// Idempotente: 201 quando a linha foi criada, 200 quando o desafio já estava lá
// (nada mudou, o contador fica igual).
exports.addChallenge = async (req, res) => {
    const id = parseId(req.params.id, 'coleção');
    const challengeId = parseId(req.body.challengeId, 'desafio');

    const result = await collectionService.addToCollection(id, challengeId, req.user.id);

    if (result.added) {
        return success(res, result, 'Desafio adicionado à coleção.', 201);
    }
    return success(res, result, 'Este desafio já estava na coleção.');
};

exports.removeChallenge = async (req, res) => {
    const id = parseId(req.params.id, 'coleção');
    const challengeId = parseId(req.params.challengeId, 'desafio');

    const result = await collectionService.removeFromCollection(id, challengeId, req.user.id);

    return success(res, result, 'Desafio removido da coleção.');
};

exports.getCollectionsStatus = async (req, res) => {
    const challengeId = parseId(req.params.challengeId, 'desafio');

    const status = await collectionService.getCollectionsStatusForChallenge(req.user.id, challengeId);

    return success(res, status);
};

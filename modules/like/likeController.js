const likeService = require('./likeService');
const { success } = require('../../middlewares/apiResponse');

// Mesma regra do parseId do challengeController, mas a rota aqui usa :challengeId.
function parseChallengeId(req) {
    const challengeId = Number(req.params.challengeId);

    if (!Number.isInteger(challengeId) || challengeId < 1) {
        const error = new Error('Identificador de desafio inválido.');
        error.status = 400;
        throw error;
    }

    return challengeId;
}

// 201 quando a curtida é criada, 200 quando é removida: o status diz o que mudou.
exports.toggleLike = async (req, res) => {
    const userId = req.user.id;
    const challengeId = parseChallengeId(req);

    const result = await likeService.toggleLike(userId, challengeId);

    if (result.liked) {
        return success(res, result, 'Desafio curtido.', 201);
    }
    return success(res, result, 'Curtida removida.');
};

exports.getLikeStatus = async (req, res) => {
    const userId = req.user ? req.user.id : undefined;
    const challengeId = parseChallengeId(req);

    const status = await likeService.getLikeStatus(userId, challengeId);

    return success(res, status);
};

exports.getLikedChallenges = async (req, res) => {
    const challenges = await likeService.getLikedChallenges(req.user.id);

    return success(res, challenges);
};

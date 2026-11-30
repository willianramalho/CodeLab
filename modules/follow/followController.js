const followService = require('./followService');
const challengeService = require('../challenge/challengeService');
const { success } = require('../../middlewares/apiResponse');
const { parsePagination } = require('../../utils/pagination');
const { parseId } = require('../../utils/parseId');

// A conversão acontece AQUI, na borda (Aula 13: via utils/parseId, que substituiu
// o parseUserId local): tudo que vem de req.params é STRING. Sem ela, o service
// compararia '5' === 5 (sempre false) e a pessoa conseguiria seguir a si mesma.

// 201 quando passou a seguir (linha criada), 200 quando deixou de seguir.
// Ordem padronizada em todo o módulo: service.x(followerId, followingId).
exports.toggleFollow = async (req, res) => {
    const followerId = req.user.id;
    const followingId = parseId(req.params.userId, 'usuário');

    const { created, ...result } = await followService.toggleFollow(followerId, followingId);

    if (created) {
        return success(res, result, 'Agora você segue este usuário.', 201);
    }
    return success(res, result, 'Você deixou de seguir este usuário.');
};

exports.getFollowStatus = async (req, res) => {
    const followerId = req.user.id;
    const followingId = parseId(req.params.userId, 'usuário');

    const isFollowing = await followService.getFollowStatus(followerId, followingId);

    return success(res, { isFollowing });
};

exports.getFollowers = async (req, res) => {
    const followers = await followService.getFollowers(parseId(req.params.userId, 'usuário'));

    return success(res, followers);
};

exports.getFollowing = async (req, res) => {
    const following = await followService.getFollowing(parseId(req.params.userId, 'usuário'));

    return success(res, following);
};

// Feed filtrado: a mesma paginação do getFeed (userController.js). Aula 12: padrão
// e teto saíram daqui para config/constants.js (PAGINATION) via utils/pagination.js.
exports.getFollowingChallenges = async (req, res) => {
    const { page, limit } = parsePagination(req.query);

    const feed = await challengeService.getFollowingChallenges(req.user.id, page, limit);

    return success(res, feed);
};

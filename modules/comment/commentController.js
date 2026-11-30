const commentService = require('./commentService');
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

exports.createComment = async (req, res) => {
    const userId = req.user.id;
    const challengeId = parseChallengeId(req);
    // req.body.content já passou pelo trim() do validador: é o texto aparado.
    const content = req.body.content;

    const comment = await commentService.createComment(userId, challengeId, content);

    return success(res, comment, 'Comentário publicado com sucesso!', 201);
};

exports.getComments = async (req, res) => {
    const comments = await commentService.getComments(parseChallengeId(req));

    return success(res, comments);
};

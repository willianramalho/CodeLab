const { Op } = require('sequelize');
const Challenge = require('../challenge/challengeModel');
const User = require('../user/userModel');
const { AUTHOR_ATTRIBUTES, serializeChallenge } = require('../challenge/challengeService');
const { SEARCH } = require('../../config/constants');
// Aula 15: o escape dos curingas do LIKE saiu daqui para utils/ (o painel de
// administração também busca); a explicação está em utils/escapeLike.js.
const { escapeLike } = require('../../utils/escapeLike');

// Aula 13: a busca de verdade (antes, um stub que devolvia listas vazias).

// Desafios cujo título contém o termo. A collation do MySQL (utf8mb4_*_ci) já
// ignora maiúsculas/minúsculas. Autor só com os atributos públicos (sem e-mail
// nem senha), mesma ordem do feed: mais novo primeiro, id desempatando.
async function searchChallenges(query) {
    const challenges = await Challenge.findAll({
        where: { title: { [Op.like]: `%${escapeLike(query)}%` } },
        include: [{ model: User, as: 'author', attributes: AUTHOR_ATTRIBUTES }],
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        limit: SEARCH.LIMIT
    });

    return challenges.map(serializeChallenge);
}

// Pessoas cujo username OU nome completo contém o termo.
async function searchUsers(query) {
    const pattern = `%${escapeLike(query)}%`;

    return User.findAll({
        where: {
            [Op.or]: [
                { username: { [Op.like]: pattern } },
                { fullName: { [Op.like]: pattern } }
            ]
        },
        attributes: AUTHOR_ATTRIBUTES,
        order: [['username', 'ASC']],
        limit: SEARCH.LIMIT
    });
}

// As duas consultas são independentes: Promise.all dispara as duas juntas, e o
// tempo total é o da mais lenta (não a soma). Chamadas diretas, sem `this`: a
// função pode ser passada adiante sem perder o contexto.
async function globalSearch(query) {
    const [challenges, users] = await Promise.all([
        searchChallenges(query),
        searchUsers(query)
    ]);

    return { challenges, users };
}

module.exports = { searchChallenges, searchUsers, globalSearch };

const adminService = require('./adminService');
const challengeService = require('../challenge/challengeService');
const { success } = require('../../middlewares/apiResponse');
const { parsePagination } = require('../../utils/pagination');
const { parseId } = require('../../utils/parseId');
const { SEARCH, REPORT } = require('../../config/constants');

// Aula 15: o termo de busca do painel (?search=). Só texto conta: ?search=a&search=b
// chega como array e ?search[x]=1 como objeto; chamar .trim() neles daria 500.
// Qualquer outra coisa vira "sem filtro". Cortado em SEARCH.MAX_LENGTH, como a busca pública.
function readSearch(query) {
    const raw = typeof query.search === 'string' ? query.search : '';
    return raw.trim().slice(0, SEARCH.MAX_LENGTH);
}

exports.getDashboard = async (req, res) => {
    const stats = await adminService.getDashboardStats();

    return success(res, stats);
};

exports.getReports = async (req, res) => {
    const { page, limit } = parsePagination(req.query);
    // Sem ?status=, a fila de trabalho: as pendentes. O validator já recusou o resto.
    const status = req.query.status || REPORT.STATUS.PENDING;

    const result = await adminService.getReports(status, page, limit);

    return success(res, result);
};

exports.reviewReport = async (req, res) => {
    const id = parseId(req.params.id, 'denúncia');

    const report = await adminService.reviewReport(id);

    return success(res, report, 'Denúncia marcada como revisada.');
};

exports.getUsers = async (req, res) => {
    const { page, limit } = parsePagination(req.query);

    const result = await adminService.getUsers(readSearch(req.query), page, limit);

    return success(res, result);
};

exports.setUserBlocked = async (req, res) => {
    const id = parseId(req.params.id, 'usuário');
    // Quem bloqueia vem SEMPRE do token (req.user), nunca do corpo ou da URL.
    const user = await adminService.setUserBlocked(id, req.body.isBlocked, req.user.id);

    return success(res, user, user.isBlocked ? 'Usuário bloqueado.' : 'Usuário desbloqueado.');
};

exports.getChallenges = async (req, res) => {
    const { page, limit } = parsePagination(req.query);

    const result = await adminService.getChallenges(readSearch(req.query), page, limit);

    return success(res, result);
};

// Nenhuma linha nova de destroy: a MESMA exclusão do dono (challengeService),
// com isAdmin = true no último argumento. Curtidas, comentários, coleções,
// denúncias, notificações, o contador do dono e o arquivo em disco saem juntos.
exports.deleteChallenge = async (req, res) => {
    const id = parseId(req.params.id, 'desafio');

    await challengeService.deleteChallenge(id, req.user.id, true);

    return success(res, null, 'Desafio excluído pela administração.');
};

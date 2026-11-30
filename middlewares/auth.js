const { verifyToken } = require('../config/jwt');
const User = require('../modules/user/userModel');
const { MESSAGES } = require('../config/constants');

function httpError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Aula 15: AUTENTICAÇÃO ("quem é você?") que consulta o banco a cada requisição.
//
// Antes, o req.user era o conteúdo do token (id e username, assinados no login) e
// valia até o token expirar (1 h). Isso deixava três buracos:
//   - o usuário BLOQUEADO continuaria usando a conta com o token que já tinha;
//   - o administrador REBAIXADO continuaria entrando no painel (se o papel viesse do
//     token, o token antigo diria "admin" até expirar);
//   - a conta APAGADA continuaria "logada" (e cada escrita daria 500 de chave estrangeira).
// Agora o token só prova a identidade (o id); o estado ATUAL da conta (existe? está
// bloqueada? é administradora?) vem do banco. Custo: um SELECT pela chave primária
// por requisição autenticada.
//
// async + next(err) explícito: os erros chegam ao errorHandler como sempre, e o
// next() do caminho feliz fica FORA dos try/catch (um erro de quem vem depois não
// pode ser confundido com um erro daqui).
async function isAuthenticated(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(httpError('Token de autenticação não informado.', 401));
    }

    const token = authHeader.split(' ')[1];

    // (a) try/catch SÓ da verificação do token: assinatura errada, token lixo ou
    // expirado são 401.
    let decoded;
    try {
        decoded = verifyToken(token);
    } catch (err) {
        return next(httpError('Token inválido ou expirado.', 401));
    }

    // (b) e (f) a consulta, num segundo try/catch: um erro inesperado do banco não é
    // "token inválido", é um 500, e vai ao errorHandler pelo next(err).
    let user;
    try {
        user = await User.findByPk(decoded.id, { attributes: ['id', 'username', 'isAdmin', 'isBlocked'] });
    } catch (err) {
        return next(err);
    }

    // (c) token válido de uma conta que não existe mais (apagada): 401, como um token inválido.
    if (!user) {
        return next(httpError('Conta não encontrada. Faça login novamente.', 401));
    }

    // (d) conta bloqueada: 401 (a credencial que veio não vale mais), com a mensagem do bloqueio.
    if (user.isBlocked) {
        return next(httpError(MESSAGES.ACCOUNT_BLOCKED, 401));
    }

    // (e) montado a partir do BANCO, não do token: o isAdmin é o de agora.
    req.user = { id: user.id, username: user.username, isAdmin: user.isAdmin };
    next();
}

// Aula 15: AUTORIZAÇÃO ("você pode fazer isto?"). Só funciona DEPOIS do
// isAuthenticated, que é quem monta o req.user; antes dele, req.user é undefined e
// todo mundo (até o administrador) receberia 403.
function isAdmin(req, res, next) {
    if (!req.user || !req.user.isAdmin) {
        return next(httpError(MESSAGES.ADMIN_ONLY, 403));
    }

    next();
}

// As rotas antigas fazem `const isAuthenticated = require('../../middlewares/auth')`
// e continuam funcionando sem alteração (a exportação padrão é o isAuthenticated);
// as novas pegam os dois por nome: `const { isAuthenticated, isAdmin } = require(...)`.
module.exports = isAuthenticated;
module.exports.isAuthenticated = isAuthenticated;
module.exports.isAdmin = isAdmin;

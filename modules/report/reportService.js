const Report = require('./reportModel');
const Challenge = require('../challenge/challengeModel');

function httpError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Ordem dos parâmetros FIXA: (userId, challengeId, reason).
//
// Sem transação: é UMA escrita só (a linha em reports; não há contador junto).
// Sem notificar o dono: a denúncia é um aviso para a MODERAÇÃO, não para quem
// publicou (avisar o dono exporia quem denunciou e convidaria a retaliação).
async function reportChallenge(userId, challengeId, reason) {
    // 1) O desafio existe? (404)
    const challenge = await Challenge.findByPk(challengeId, { attributes: ['id', 'userId'] });

    if (!challenge) {
        throw httpError('Desafio não encontrado.', 404);
    }

    // 2) É meu? Ninguém denuncia o próprio desafio (400: o pedido não faz sentido;
    //    para tirar o desafio do ar, o dono pode excluí-lo).
    if (challenge.userId === userId) {
        throw httpError('Você não pode denunciar o seu próprio desafio.', 400);
    }

    // 3) findOrCreate por (userId, challengeId): created false = já existia = 409.
    //    Denunciar de novo NÃO é idempotente como "adicionar à coleção" (200): lá o
    //    pedido "o desafio deve estar na coleção" já está atendido; aqui é uma ação
    //    que a pessoa já fez, e a tela precisa dizer isso ("Você já denunciou...").
    //    Dois cliques simultâneos: os dois podem não achar a linha, mas o índice único
    //    idx_unique_report_user_challenge recusa o segundo INSERT; o findOrCreate
    //    trata esse Duplicate entry buscando de novo e devolve created false -> 409.
    let report;
    let created;
    try {
        [report, created] = await Report.findOrCreate({
            where: { userId, challengeId },
            defaults: { reason }
        });
    } catch (err) {
        // O desafio foi excluído entre a checagem acima e o INSERT: a FK recusa a
        // linha. Para quem denunciou, é o mesmo "não existe".
        if (err.name === 'SequelizeForeignKeyConstraintError') {
            throw httpError('Desafio não encontrado.', 404);
        }
        throw err;
    }

    if (!created) {
        throw httpError('Você já denunciou este desafio.', 409);
    }

    return { id: report.id, challengeId: report.challengeId, reason: report.reason };
}

module.exports = { reportChallenge };

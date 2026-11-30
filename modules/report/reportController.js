const reportService = require('./reportService');
const { success } = require('../../middlewares/apiResponse');
const { parseId } = require('../../utils/parseId');

// O validator (reason) roda ANTES deste controller; o id da URL é convertido aqui.
// Ordem completa dos erros: 401 (token) → 400 (motivo) → 400 (id) → 404 (existe?)
// → 400 (próprio desafio) → 409 (já denunciou).
exports.reportChallenge = async (req, res) => {
    const challengeId = parseId(req.params.challengeId, 'desafio');

    const report = await reportService.reportChallenge(req.user.id, challengeId, req.body.reason);

    // 201 com SÓ { id, challengeId, reason }: quem denunciou não precisa de mais
    // nada (nem dos dados do desafio, nem de quem mais denunciou).
    return success(res, report, 'Denúncia enviada. Obrigado por avisar.', 201);
};

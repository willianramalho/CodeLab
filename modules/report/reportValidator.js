const { body, validationResult } = require('express-validator');
const { REPORT } = require('../../config/constants');

// Mesma função de validate dos outros módulos (sem upload, sem unlink).
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) {
        return next();
    }

    const firstError = errors.array()[0].msg;

    const error = new Error(firstError);
    error.status = 400;
    error.errors = errors.array();
    throw error;
};

// Primeira defesa do motivo (a segunda é o ENUM da coluna). Só as cinco CHAVES
// passam; o rótulo da tela ("Spam ou golpes"), um texto inventado ou a ausência do
// campo dão 400 antes de qualquer consulta ao banco.
exports.reportValidator = [
    // Guarda de tipo: o isIn valida CADA item de um array, então ["spam"] (array
    // vindo do JSON) passaria e só estouraria no banco. Texto, e nada mais.
    body('reason')
        .custom((value) => typeof value === 'string')
        .withMessage('Escolha um motivo válido para a denúncia.')
        .bail()
        .isIn(REPORT.REASONS)
        .withMessage('Escolha um motivo válido para a denúncia.'),
    validate
];

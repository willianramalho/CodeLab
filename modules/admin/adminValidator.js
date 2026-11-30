const { query, body, validationResult } = require('express-validator');
const { ADMIN } = require('../../config/constants');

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

// GET /admin/reports?status=: opcional (sem ele, o controller usa 'pending'), mas,
// se vier, tem de ser um dos três filtros. Guarda de tipo antes do isIn (como no
// reportValidator): ?status=all&status=xyz chega como ARRAY, e o isIn validaria
// cada item, deixando passar ['pending', 'all'].
exports.reportsFilterValidator = [
    query('status')
        .optional()
        .custom((value) => typeof value === 'string')
        .withMessage('Filtro de situação inválido. Use pending, reviewed ou all.')
        .bail()
        .isIn(ADMIN.REPORT_FILTERS)
        .withMessage('Filtro de situação inválido. Use pending, reviewed ou all.'),
    validate
];

// PATCH /admin/users/:id/block: { "isBlocked": true | false }.
// .exists() recusa o corpo sem o campo ({}); o .bail() para ali (sem ele, o mesmo
// campo ganharia a segunda mensagem também); strict: true aceita SÓ os booleanos do
// JSON (true/false): o texto "true", o número 1 e o null dão 400. Sem o strict, o
// texto "true" passaria, e o service (que compara com ===) nunca o acharia igual ao
// booleano do banco.
exports.blockUserValidator = [
    body('isBlocked')
        .exists()
        .withMessage('Informe isBlocked (true ou false).')
        .bail()
        .isBoolean({ strict: true })
        .withMessage('isBlocked deve ser true ou false (booleano, sem aspas).'),
    validate
];

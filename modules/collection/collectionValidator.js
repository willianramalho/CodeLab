const { body, validationResult } = require('express-validator');
const { VALIDATION } = require('../../config/constants');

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

exports.createCollectionValidator = [
    // Guardas de tipo, numa cadeia À PARTE e ANTES do trim (mesmo motivo do
    // commentValidator): um objeto/array/número vindo do JSON viraria texto no
    // trim() ("[object Object]") e passaria em tudo que vem depois.
    body('title')
        .custom((value) => value === undefined || typeof value === 'string')
        .withMessage('O título deve ser um texto.'),
    body('description')
        .custom((value) => value === undefined || value === null || typeof value === 'string')
        .withMessage('A descrição deve ser um texto.'),
    // .trim() ANTES de .notEmpty(): a cadeia roda na ordem em que foi escrita. Com
    // notEmpty() primeiro, "     " passaria (5 caracteres) e só depois viraria "".
    // O valor aparado é o que o controller recebe e grava.
    body('title')
        .trim()
        .notEmpty()
        .withMessage('O título da coleção é obrigatório.')
        .isLength({ min: VALIDATION.COLLECTION_TITLE_MIN, max: VALIDATION.COLLECTION_TITLE_MAX })
        .withMessage(`O título da coleção deve ter entre ${VALIDATION.COLLECTION_TITLE_MIN} e ${VALIDATION.COLLECTION_TITLE_MAX} caracteres.`),
    // Opcional: '', null e ausente pulam a regra (checkFalsy). O service grava null.
    body('description')
        .optional({ checkFalsy: true })
        .trim()
        .isLength({ max: VALIDATION.COLLECTION_DESCRIPTION_MAX })
        .withMessage(`A descrição deve ter no máximo ${VALIDATION.COLLECTION_DESCRIPTION_MAX} caracteres.`),
    // strict: só aceita o booleano de verdade (true/false). Sem strict, "true",
    // "false", 1 e 0 passariam; "sim" é recusado nos dois modos.
    body('isPublic')
        .optional()
        .isBoolean({ strict: true })
        .withMessage('O campo isPublic deve ser true ou false.'),
    validate
];

const { body, validationResult } = require('express-validator');
const { VALIDATION } = require('../../config/constants');

// Mesma função de validate dos outros módulos, sem o unlink de arquivo
// (comentário não tem upload).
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

exports.createCommentValidator = [
    // Guarda de tipo, numa cadeia À PARTE e ANTES do trim: um objeto/array/número
    // vindo do JSON seria convertido pelo trim() em texto ("[object Object]") e
    // passaria em tudo que vem depois. Ausente (undefined) passa aqui e cai no
    // "obrigatório" da cadeia principal.
    body('content')
        .custom((value) => value === undefined || typeof value === 'string')
        .withMessage('O comentário deve ser um texto.'),
    // .trim() PRIMEIRO: a cadeia roda na ordem em que foi escrita. Com notEmpty()
    // antes, "     " passaria (tem 5 caracteres) e só depois seria aparado para "".
    // Aparando antes, o texto já chega limpo em notEmpty() e em isLength(), e o
    // valor aparado é o que o controller grava.
    body('content')
        .trim()
        .notEmpty()
        .withMessage('O comentário é obrigatório.')
        .isLength({ max: VALIDATION.COMMENT_MAX })
        .withMessage(`O comentário deve ter no máximo ${VALIDATION.COMMENT_MAX} caracteres.`)
        // O isLength do validator desconta alguns caracteres (ex.: o seletor U+FE0F
        // de "❤️" conta como 0), mas o MySQL (VARCHAR) e o front contam pontos de
        // código. Sem esta checagem, 400 x "❤️" passaria aqui e estouraria a coluna
        // no INSERT (500). O Array.from conta igual ao banco e ao CommentSection.vue.
        .custom((value) => typeof value !== 'string' || Array.from(value).length <= VALIDATION.COMMENT_MAX)
        .withMessage(`O comentário deve ter no máximo ${VALIDATION.COMMENT_MAX} caracteres.`),
    validate
];

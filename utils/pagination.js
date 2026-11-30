const { PAGINATION } = require('../config/constants');

// Aula 12: converte um valor da query string ('2', '-3', 'abc', undefined) num
// inteiro positivo, ou devolve o padrão.
//
// Number.parseInt('abc') é NaN, e QUALQUER comparação com NaN dá false, então
// `NaN >= 1` cai no padrão sem precisar de um teste separado para "não é número".
// O mesmo `>= 1` recusa 0 e negativos (?limit=-3, ?page=-2).
// Atenção: é `>= 1`, não `> 1`. Com `> 1`, ?limit=1 cairia no padrão (12) e
// ?page=2&limit=1 devolveria a página errada.
function toPositiveInt(value, fallback) {
    const number = Number.parseInt(value, 10);

    return number >= 1 ? number : fallback;
}

// Lê page/limit de req.query, com padrão e teto vindos de config/constants.js.
// O teto existe para o cliente não conseguir pedir a tabela inteira de uma vez
// (?limit=100000): o banco leria e a API serializaria tudo numa resposta só.
function parsePagination(query = {}) {
    const page = toPositiveInt(query.page, PAGINATION.DEFAULT_PAGE);
    const limit = Math.min(toPositiveInt(query.limit, PAGINATION.DEFAULT_LIMIT), PAGINATION.MAX_LIMIT);

    return { page, limit };
}

module.exports = { parsePagination };

const searchService = require('./searchService');
const { success } = require('../../middlewares/apiResponse');
const { SEARCH } = require('../../config/constants');

// GET /api/search?q=...
// typeof: req.query.q nem sempre é texto. ?q=ab&q=cd chega como ['ab','cd'] e
// ?q[x]=1 como { x: '1' }; chamar .trim() neles derrubaria a rota com 500.
// Qualquer coisa que não seja string vira busca vazia.
exports.search = async (req, res) => {
    const raw = typeof req.query.q === 'string' ? req.query.q : '';
    const query = raw.trim().slice(0, SEARCH.MAX_LENGTH);

    let results = { challenges: [], users: [] };

    // Abaixo do mínimo, nem consulta o banco (1 letra casaria com quase tudo).
    // O await é essencial: sem ele, results seria uma Promise e o ...results
    // abaixo espalharia NADA (as listas sumiriam da resposta, com status 200).
    if (query.length >= SEARCH.MIN_LENGTH) {
        results = await searchService.globalSearch(query);
    }

    return success(res, { query, ...results });
};

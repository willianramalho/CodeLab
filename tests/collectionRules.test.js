// Testes da regra da Issue #4: teto de desafios por coleção.
// Rodam com `npm test` (node:test, sem banco de dados).
const test = require('node:test');
const assert = require('node:assert/strict');
const { decidirAdicao } = require('../modules/collection/collectionRules');
const { COLLECTION } = require('../config/constants');

test('o limite de desafios por coleção é 50', () => {
    assert.equal(COLLECTION.MAX_CHALLENGES, 50);
});

test('adiciona um desafio novo quando a coleção ainda tem espaço', () => {
    assert.equal(
        decidirAdicao({ jaExiste: false, challengesCount: COLLECTION.MAX_CHALLENGES - 1 }),
        'adicionar'
    );
});

test('recusa um desafio novo quando a coleção já tem o limite', () => {
    assert.equal(
        decidirAdicao({ jaExiste: false, challengesCount: COLLECTION.MAX_CHALLENGES }),
        'recusar'
    );
});

test('ignora um desafio que já está na coleção, mesmo com a coleção cheia', () => {
    assert.equal(
        decidirAdicao({ jaExiste: true, challengesCount: COLLECTION.MAX_CHALLENGES }),
        'ignorar'
    );
});

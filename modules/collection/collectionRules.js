const { COLLECTION } = require('../../config/constants');

// Regra da Issue #4: uma coleção aceita no máximo COLLECTION.MAX_CHALLENGES desafios.
//
// Função pura (não toca no banco) para ser testada com `node --test`. O
// collectionService chama esta função antes de gravar a junção.
//
// Devolve:
//   'ignorar'  o desafio já está na coleção: nada muda (idempotente)
//   'recusar'  a coleção está cheia e o desafio é novo
//   'adicionar' há espaço e o desafio é novo
function decidirAdicao({ jaExiste, challengesCount }) {
    if (jaExiste) {
        return 'ignorar';
    }
    if (challengesCount >= COLLECTION.MAX_CHALLENGES) {
        return 'recusar';
    }
    return 'adicionar';
}

module.exports = { decidirAdicao };

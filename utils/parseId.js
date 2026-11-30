// Aula 13: conversão de identificador num lugar só (antes, parseUserId morava
// dentro do followController). Tudo que vem de req.params ou do corpo chega como
// texto ('5', 'abc', '-1', '1.5') ou como outro tipo qualquer (JSON); aqui vira
// um inteiro positivo ou um 400 com a mensagem "Identificador de <label> inválido.".
//
// Sem a conversão, o service compararia '5' === 5 (sempre false) e as checagens
// de dono/autor falhariam em silêncio. req.user.id (do JWT) já é número.
// Texto só com dígitos (sem sinal, espaço, ponto, "1e3" ou "0x10", que o Number()
// aceitaria); número (do JSON) só se for inteiro. isSafeInteger recusa valores
// acima de 2^53, que perderiam precisão.
const DIGITS_ONLY = /^[1-9]\d*$/;

function parseId(rawValue, label) {
    let id = NaN;
    if (typeof rawValue === 'number') id = rawValue;
    else if (typeof rawValue === 'string' && DIGITS_ONLY.test(rawValue)) id = Number(rawValue);

    if (!Number.isSafeInteger(id) || id < 1) {
        const error = new Error(`Identificador de ${label} inválido.`);
        error.status = 400;
        throw error;
    }

    return id;
}

module.exports = { parseId };

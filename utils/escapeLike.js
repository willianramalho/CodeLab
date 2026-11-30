// Aula 15: extraída do searchService (Aula 13) no SEGUNDO uso. A busca pública e
// as buscas do painel (usuários e desafios) escapam o termo do mesmo jeito; uma
// cópia em cada arquivo poderia ser corrigida num lugar e esquecida no outro.
//
// No LIKE, % (qualquer sequência) e _ (um caractere) são CURINGAS. Sem o escape,
// digitar "%%" virava '%%%%' e casava com TUDO; "__" casava com qualquer texto de
// 2+ letras. Com uma barra antes, o MySQL lê \% e \_ como os caracteres literais
// (a barra é o caractere de escape padrão do LIKE). A própria barra também é
// escapada, senão "\" no fim do termo "comeria" o % que fecha o padrão.
function escapeLike(text) {
    return text.replace(/[\\%_]/g, '\\$&');
}

module.exports = { escapeLike };

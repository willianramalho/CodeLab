const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Aula 11: uma linha = "followerId segue followingId".
// Diferente de likes/comments, esta tabela liga a tabela users A ELA MESMA, duas
// vezes: as duas colunas apontam para users.id. Por isso as associações em
// config/associations.js precisam de apelidos (Follower / Following).
const Follow = sequelize.define('Follow',
    {
        id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        // Quem SEGUE (o lado que clicou em "Seguir").
        followerId:  { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
        // Quem É SEGUIDO (o dono do perfil onde o botão foi clicado).
        followingId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } }
    },
    {
        timestamps: true,
        tableName: 'follows',
        // `fields` usa o nome da COLUNA (snake_case), não o do atributo: o projeto
        // roda com `underscored: true` (config/database.js) e o Sequelize não
        // converte `fields` de índice de model (mesmo cuidado do likeModel.js).
        indexes: [
            // 1) Único composto: "uma pessoa só segue a outra uma vez" mora no BANCO.
            //    Dois cliques simultâneos que passem juntos pelo findOrCreate ainda
            //    esbarram aqui (ERROR 1062 Duplicate entry).
            //    A ORDEM importa: um índice composto funciona como uma lista
            //    telefônica ordenada por (follower_id, following_id). Ele serve para
            //    qualquer busca que comece pela coluna da esquerda — "quem eu sigo"
            //    (WHERE follower_id = ?), o feed filtrado e o toggle/status
            //    (WHERE follower_id = ? AND following_id = ?) —, mas NÃO serve para
            //    uma busca só pela coluna da direita.
            { unique: true, fields: ['follower_id', 'following_id'], name: 'idx_unique_follow_follower_following' },
            // 2) Simples em following_id: cobre exatamente o caso que o índice acima
            //    não cobre, "quem segue X" (lista de seguidores, WHERE following_id = ?).
            //    Sem ele, getFollowers leria a tabela inteira. Ele também é o índice
            //    que o MySQL usa para a foreign key de following_id.
            { fields: ['following_id'], name: 'idx_follow_following' }
        ]
    }
);

module.exports = Follow;

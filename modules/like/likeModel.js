const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Aula 10: uma linha = "este usuário curtiu este desafio".
// userId e challengeId NÃO são declarados aqui: nascem das associações em
// config/associations.js (mesmo motivo do Challenge: evitar require circular).
const Like = sequelize.define('Like',
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true }
    },
    {
        timestamps: true,
        tableName: 'likes',
        indexes: [
            // A regra "uma pessoa só curte uma vez" mora no BANCO: o índice único
            // composto recusa a segunda linha igual mesmo que duas requisições
            // passem juntas pela checagem do código (race condition).
            // `fields` usa o nome da COLUNA (snake_case), não o do atributo: o
            // projeto roda com `underscored: true` (config/database.js) e o
            // Sequelize não converte `fields` de índice de model.
            { unique: true, fields: ['user_id', 'challenge_id'], name: 'idx_unique_like_user_challenge' }
        ]
    }
);

module.exports = Like;

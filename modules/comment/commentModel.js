const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { VALIDATION } = require('../../config/constants');

// Aula 10: comentário de um usuário em um desafio.
// userId e challengeId vêm das associações (config/associations.js).
const Comment = sequelize.define('Comment',
    {
        id:      { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        content: { type: DataTypes.STRING(VALIDATION.COMMENT_MAX), allowNull: false }
    },
    {
        timestamps: true,
        tableName: 'comments',
        indexes: [
            // Listagem por desafio (GET /challenges/:challengeId/comments) filtra por
            // challenge_id e ordena por created_at. Nome da COLUNA em snake_case
            // (ver o comentário em modules/like/likeModel.js).
            { name: 'idx_comments_challenge_created', fields: ['challenge_id', 'created_at'] }
        ]
    }
);

module.exports = Comment;

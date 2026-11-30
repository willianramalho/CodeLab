const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { VALIDATION } = require('../../config/constants');

// Aula 13: a coleção pessoal de Desafios ("Minhas Coleções").
// A ligação coleção ↔ desafio NÃO mora aqui: é muitos-para-muitos (uma coleção tem
// vários desafios, e um desafio pode estar em várias coleções), então precisa de
// uma tabela própria, a de junção (collectionChallengeModel.js).
const Collection = sequelize.define('Collection',
    {
        id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        title:       { type: DataTypes.STRING(VALIDATION.COLLECTION_TITLE_MAX), allowNull: false },
        description: { type: DataTypes.STRING(VALIDATION.COLLECTION_DESCRIPTION_MAX), allowNull: true },
        // Privada por padrão: quem esquece de marcar não expõe a coleção.
        isPublic:    { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        // Contador GUARDADO (denormalizado), como likesCount/commentsCount: só muda
        // dentro de transação, junto com a linha da junção (collectionService e
        // challengeService.deleteChallenge).
        challengesCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        // Mesma especificação da associação em config/associations.js.
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'users', key: 'id' }
        }
    },
    {
        timestamps: true,
        tableName: 'collections',
        indexes: [
            // "As minhas coleções" filtra por dono em toda listagem e no status.
            // `fields` em snake_case: o projeto roda com underscored: true.
            { name: 'idx_collections_user_id', fields: ['user_id'] }
        ]
    }
);

module.exports = Collection;

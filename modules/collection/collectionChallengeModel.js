const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Aula 13: tabela de JUNÇÃO. Uma linha = "este desafio está nesta coleção".
// Coleção ↔ desafio é muitos-para-muitos: não cabe uma coluna challenge_id em
// collections (teria um desafio só) nem collection_id em challenges (estaria numa
// coleção só). Cada par vira uma linha aqui.
const CollectionChallenge = sequelize.define('CollectionChallenge',
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        collectionId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'collections', key: 'id' }
        },
        challengeId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'challenges', key: 'id' }
        }
    },
    {
        timestamps: true,
        tableName: 'collection_challenges',
        indexes: [
            // Índice ÚNICO composto: o banco recusa o mesmo desafio duas vezes na
            // mesma coleção, mesmo que duas requisições passem juntas pelo código.
            // Como começa por collection_id, também acelera "os itens da coleção X".
            { unique: true, name: 'idx_unique_collection_challenge', fields: ['collection_id', 'challenge_id'] },
            // Índice simples na OUTRA ponta: "em quais coleções está o desafio Y?"
            // (status do modal "Salvar" e a exclusão do desafio). O composto acima
            // não serve para isso, porque challenge_id não é a primeira coluna dele.
            { name: 'idx_collection_challenges_challenge_id', fields: ['challenge_id'] }
        ]
    }
);

module.exports = CollectionChallenge;

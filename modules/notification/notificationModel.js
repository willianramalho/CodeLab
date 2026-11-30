const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { NOTIFICATION } = require('../../config/constants');

// Aula 14: um aviso para o DONO de algo, gerado quando OUTRA pessoa curte ou
// comenta um desafio dele, ou passa a segui-lo. Uma linha = "actorId fez <type>
// e userId precisa saber".
const Notification = sequelize.define('Notification',
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        // Quem RECEBE o aviso (o dono do desafio, ou quem foi seguido).
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'users', key: 'id' }
        },
        // Quem AGIU (curtiu, comentou, seguiu).
        actorId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'users', key: 'id' }
        },
        // ENUM: o banco só aceita estes três valores (Data truncated para o resto).
        type: {
            type: DataTypes.ENUM(...Object.values(NOTIFICATION.TYPES)),
            allowNull: false
        },
        // OPCIONAL: curtir e comentar apontam para um desafio; seguir não aponta para
        // nenhum (o aviso é sobre a pessoa). allowNull: true também faz a FK nascer
        // com ON DELETE SET NULL (ver config/associations.js).
        challengeId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: { model: 'challenges', key: 'id' }
        },
        // Toda notificação nasce NÃO lida.
        isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
    },
    {
        timestamps: true,
        tableName: 'notifications',
        // `fields` usa o nome da COLUNA (snake_case): o projeto roda com
        // `underscored: true` e o Sequelize não converte `fields` de índice de model.
        indexes: [
            // 1) Composto (user_id, is_read): as duas perguntas do sino são "as minhas"
            //    (lista, WHERE user_id = ?) e "as minhas NÃO lidas" (contador, WHERE
            //    user_id = ? AND is_read = false). O contador roda a cada 30 s para cada
            //    pessoa logada: com o índice ele conta só as linhas dela, sem ler a tabela.
            { name: 'idx_notifications_user_read', fields: ['user_id', 'is_read'] },
            // 2) Simples em challenge_id: a exclusão do desafio apaga "as notificações
            //    deste desafio" (WHERE challenge_id = ?). O índice acima não serve para
            //    isso (challenge_id nem está nele).
            { name: 'idx_notifications_challenge_id', fields: ['challenge_id'] }
        ]
    }
);

module.exports = Notification;

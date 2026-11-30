const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');
const { REPORT } = require('../../config/constants');

// Aula 14: uma denúncia = "userId avisou a moderação de que o desafio challengeId
// merece revisão, pelo motivo reason". Quem lê estas linhas é o painel de
// administração (Aula 15), que também acrescentou a situação (status/reviewedAt).
const Report = sequelize.define('Report',
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        // Quem denunciou.
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'users', key: 'id' }
        },
        // O desafio denunciado. OBRIGATÓRIO (diferente da notificação): uma denúncia
        // sem desafio não significa nada. allowNull: false faz a FK nascer com
        // ON DELETE NO ACTION: o banco RECUSA excluir um desafio que ainda tem
        // denúncias (por isso o deleteChallenge apaga as denúncias antes).
        challengeId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: { model: 'challenges', key: 'id' }
        },
        // Segunda defesa do motivo (a primeira é o validator): o banco só aceita uma
        // das cinco chaves; qualquer outro texto dá "Data truncated for column 'reason'".
        reason: {
            type: DataTypes.ENUM(...REPORT.REASONS),
            allowNull: false
        },
        // Aula 15: a situação no painel. Toda denúncia nasce pendente; o administrador
        // a marca como revisada (PATCH /api/admin/reports/:id/review).
        // O defaultValue tem um segundo papel: a tabela JÁ TINHA linhas quando a
        // coluna chegou. O sync({ alter: true }) gera
        //   ALTER TABLE `reports` ADD `status` ENUM('pending', 'reviewed') NOT NULL DEFAULT 'pending'
        // e o MySQL preenche as linhas antigas com o padrão: as denúncias de antes
        // da Aula 15 ficam 'pending' (ainda ninguém as revisou), por escolha nossa,
        // escrita no model, e não por acaso. Sem o DEFAULT, uma coluna NOT NULL nova
        // não tem valor para as linhas que já existem: um DATETIME NOT NULL faz o ALTER
        // falhar, e um ENUM recebe em silêncio o PRIMEIRO valor da lista (conferido no
        // MySQL 9.7 do projeto: com a ordem invertida, todas virariam 'reviewed').
        status: {
            type: DataTypes.ENUM(...Object.values(REPORT.STATUS)),
            allowNull: false,
            defaultValue: REPORT.STATUS.PENDING
        },
        // Quando foi revisada. NULL enquanto pendente (e nas linhas antigas).
        reviewedAt: {
            type: DataTypes.DATE,
            allowNull: true
        }
    },
    {
        timestamps: true,
        tableName: 'reports',
        indexes: [
            // 1) ÚNICO composto: "uma pessoa denuncia o mesmo desafio uma vez só" mora
            //    no BANCO. Dois cliques simultâneos que passem juntos pela checagem do
            //    código ainda esbarram aqui (Duplicate entry), e o findOrCreate do
            //    service transforma isso em 409.
            { unique: true, name: 'idx_unique_report_user_challenge', fields: ['user_id', 'challenge_id'] },
            // 2) Simples em challenge_id: "as denúncias deste desafio" (exclusão do
            //    desafio hoje; a lista do painel na Aula 15). O composto acima começa por
            //    user_id e não serve para essa busca.
            { name: 'idx_reports_challenge_id', fields: ['challenge_id'] },
            // 3) Aula 15: a lista do painel filtra por situação (WHERE status = 'pending'),
            //    e o Dashboard conta pendentes e revisadas. O nome da coluna é igual ao do
            //    atributo (uma palavra só), então o underscored não muda nada aqui.
            { name: 'idx_reports_status', fields: ['status'] }
        ]
    }
);

module.exports = Report;

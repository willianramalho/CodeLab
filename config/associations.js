// Centraliza todas as associações entre models da aplicação.
//
// Por quê aqui, e não dentro dos models? Se challengeModel.js desse
// require('../user/userModel') para declarar o belongsTo, e userModel.js
// desse require('../challenge/challengeModel') para declarar o hasMany,
// teríamos um ciclo de require no CommonJS: um dos dois receberia o
// module.exports do outro ainda incompleto, e a chamada de associação
// explodiria. Importando os dois aqui, depois que ambos já estão
// totalmente definidos, o ciclo não existe.
//
// Este arquivo precisa ser carregado ANTES de sequelize.sync(), senão a
// tabela challenges nasce sem a foreign key.
const User = require('../modules/user/userModel');
const Challenge = require('../modules/challenge/challengeModel');
const Like = require('../modules/like/likeModel');
const Comment = require('../modules/comment/commentModel');
const Follow = require('../modules/follow/followModel');
const Collection = require('../modules/collection/collectionModel');
const CollectionChallenge = require('../modules/collection/collectionChallengeModel');
const Notification = require('../modules/notification/notificationModel');
const Report = require('../modules/report/reportModel');

// As duas pontas declaram a MESMA especificação de foreignKey. No Sequelize
// 6.37.8, a primeira associação declarada fixa allowNull/onDelete da FK
// (mergeDefaults não sobrescreve), então deixar os dois lados idênticos
// evita depender da ordem das linhas abaixo.
User.hasMany(Challenge, {
    foreignKey: { name: 'userId', allowNull: false },
    as: 'challenges',
    onDelete: 'CASCADE'
});

Challenge.belongsTo(User, {
    foreignKey: { name: 'userId', allowNull: false },
    as: 'author',
    onDelete: 'CASCADE'
});

// --- Aula 10: curtidas e comentários ---
// Mesma regra: FK idêntica nas duas pontas, NOT NULL e ON DELETE CASCADE
// (apagar o usuário ou o desafio leva junto as curtidas/comentários que dependem dele).
// O CASCADE é a rede de segurança; a exclusão do desafio também apaga likes e
// comments explicitamente, dentro da transação (challengeService.deleteChallenge).

// Curtida -> usuário que curtiu
User.hasMany(Like, {
    foreignKey: { name: 'userId', allowNull: false },
    as: 'likes',
    onDelete: 'CASCADE'
});

Like.belongsTo(User, {
    foreignKey: { name: 'userId', allowNull: false },
    as: 'user',
    onDelete: 'CASCADE'
});

// Curtida -> desafio curtido
Challenge.hasMany(Like, {
    foreignKey: { name: 'challengeId', allowNull: false },
    as: 'likes',
    onDelete: 'CASCADE'
});

Like.belongsTo(Challenge, {
    foreignKey: { name: 'challengeId', allowNull: false },
    as: 'challenge',
    onDelete: 'CASCADE'
});

// Comentário -> autor do comentário (alias 'author', como no Challenge)
User.hasMany(Comment, {
    foreignKey: { name: 'userId', allowNull: false },
    as: 'comments',
    onDelete: 'CASCADE'
});

Comment.belongsTo(User, {
    foreignKey: { name: 'userId', allowNull: false },
    as: 'author',
    onDelete: 'CASCADE'
});

// Comentário -> desafio comentado
Challenge.hasMany(Comment, {
    foreignKey: { name: 'challengeId', allowNull: false },
    as: 'comments',
    onDelete: 'CASCADE'
});

Comment.belongsTo(Challenge, {
    foreignKey: { name: 'challengeId', allowNull: false },
    as: 'challenge',
    onDelete: 'CASCADE'
});

// --- Aula 11: seguir pessoas ---
// follows liga users A ELA MESMA, duas vezes: follower_id e following_id apontam
// ambas para users.id. Sem apelido, o Sequelize teria dois "Follow.belongsTo(User)"
// com o mesmo nome padrão (User) e não saberia qual das duas colunas usar num
// include. O `as` dá um nome a cada lado e, no include, escolhe o JOIN certo:
//   - 'Follower'  -> "a linha aponta, por follower_id, para quem SEGUE";
//   - 'Following' -> "a linha aponta, por following_id, para quem É SEGUIDO".
// Lendo em voz alta: getFollowers(X) = linhas em que X é o seguido
// (where followingId = X), trazendo o lado 'Follower'; getFollowing(X) = linhas em
// que X é o seguidor (where followerId = X), trazendo o lado 'Following'.
// FK com a mesma especificação do model (NOT NULL) e ON DELETE CASCADE, como em
// likes/comments: apagar um usuário leva junto as relações de seguir dele.
Follow.belongsTo(User, {
    as: 'Follower',
    foreignKey: { name: 'followerId', allowNull: false },
    onDelete: 'CASCADE'
});

Follow.belongsTo(User, {
    as: 'Following',
    foreignKey: { name: 'followingId', allowNull: false },
    onDelete: 'CASCADE'
});

// --- Aula 13: coleções (muitos-para-muitos entre Collection e Challenge) ---
// A relação N:N é modelada como DUAS relações 1:N com a tabela de junção
// (collection_challenges) no meio. Mesma regra das outras: FK idêntica nas duas
// pontas, NOT NULL e ON DELETE CASCADE (rede de segurança: apagar a coleção, o
// desafio ou o usuário leva junto as linhas que dependem dele). O CASCADE NÃO
// acerta o contador challengesCount: isso é feito no código, dentro da transação
// (collectionService e challengeService.deleteChallenge).

// Coleção -> dona
User.hasMany(Collection, {
    foreignKey: { name: 'userId', allowNull: false },
    as: 'collections',
    onDelete: 'CASCADE'
});

Collection.belongsTo(User, {
    foreignKey: { name: 'userId', allowNull: false },
    as: 'owner',
    onDelete: 'CASCADE'
});

// Junção -> coleção
Collection.hasMany(CollectionChallenge, {
    foreignKey: { name: 'collectionId', allowNull: false },
    as: 'items',
    onDelete: 'CASCADE'
});

CollectionChallenge.belongsTo(Collection, {
    foreignKey: { name: 'collectionId', allowNull: false },
    as: 'collection',
    onDelete: 'CASCADE'
});

// Junção -> desafio
Challenge.hasMany(CollectionChallenge, {
    foreignKey: { name: 'challengeId', allowNull: false },
    as: 'collectionItems',
    onDelete: 'CASCADE'
});

CollectionChallenge.belongsTo(Challenge, {
    foreignKey: { name: 'challengeId', allowNull: false },
    as: 'challenge',
    onDelete: 'CASCADE'
});

// --- Aula 14: notificações e denúncias ---
// Diferente das associações acima: SÓ o sentido belongsTo e SEM onDelete
// explícito. O ON DELETE da FK passa a vir da regra padrão do Sequelize para o
// belongsTo, que olha o allowNull da coluna no model:
//   - coluna NOT NULL (reports.challenge_id, user_id, actor_id) -> ON DELETE NO ACTION:
//     o banco RECUSA apagar o pai enquanto houver filhas;
//   - coluna NULL (notifications.challenge_id)                  -> ON DELETE SET NULL:
//     o banco apaga o pai e deixa a filha "órfã", com o id NULL.
// Um hasMany do outro lado entraria nessa conta (o padrão dele é CASCADE/SET NULL)
// e mudaria a FK. Por isso a exclusão do desafio apaga denúncias e notificações
// explicitamente, na transação (challengeService.deleteChallenge).

// Notificação -> quem recebe. Dois belongsTo para a MESMA tabela users (como em
// follows): os apelidos dizem qual coluna cada include usa.
Notification.belongsTo(User, { as: 'Recipient', foreignKey: 'userId' });
// Notificação -> quem agiu (o include da lista traz este lado).
Notification.belongsTo(User, { as: 'Actor', foreignKey: 'actorId' });
// Notificação -> desafio (opcional: o aviso de "seguir" não tem desafio).
Notification.belongsTo(Challenge, { as: 'challenge', foreignKey: 'challengeId' });

// Denúncia -> quem denunciou.
Report.belongsTo(User, { as: 'Reporter', foreignKey: 'userId' });
// Denúncia -> desafio denunciado.
Report.belongsTo(Challenge, { as: 'challenge', foreignKey: 'challengeId' });

module.exports = { User, Challenge, Like, Comment, Follow, Collection, CollectionChallenge, Notification, Report };

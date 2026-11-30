const User = require('./userModel');
const Challenge = require('../challenge/challengeModel');
const Follow = require('../follow/followModel');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { generateToken } = require('../../config/jwt');
const { MESSAGES } = require('../../config/constants');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'public', 'uploads', 'profiles');
const DEFAULT_PROFILE_PICTURE = 'default-profile.png';

async function registerUser(username, email, password, fullName) {
    const emailExists = await User.findOne({ where: { email } });
    const usernameExists = await User.findOne({ where: { username } });
    if (emailExists || usernameExists) {
        // Aula 13 (ADR-013): erro de negócio com status HTTP. Sem .status, o
        // errorHandler respondia 500 ("erro do servidor") para um conflito que é do
        // cliente. 409 Conflict: o recurso já existe.
        const error = new Error('Este e-mail ou usuário já está cadastrado.');
        error.status = 409;
        throw error;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // A checagem acima não fecha a corrida: dois cadastros simultâneos passam por
    // ela juntos, e o índice único do banco recusa o segundo. Esse caso também é
    // um conflito (409), não um erro do servidor (500).
    let newUser;
    try {
        newUser = await User.create({
            username,
            email,
            password: hashedPassword,
            fullName
        });
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            const error = new Error('Este e-mail ou usuário já está cadastrado.');
            error.status = 409;
            throw error;
        }
        throw err;
    }

    return {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
    };
}

// Aula 13 (ADR-013): 401 para credenciais erradas (antes, 500). A MESMA mensagem
// para e-mail inexistente e senha errada: responder diferente revelaria quais
// e-mails têm conta.
function invalidCredentialsError() {
    const error = new Error('E-mail ou senha inválidos.');
    error.status = 401;
    return error;
}

async function loginUser(email, password) {
    // Senha que não é texto (número, array vindo do JSON) faria o bcrypt.compare
    // lançar "Illegal arguments" (500) só para e-mails que existem; com e-mail
    // inexistente a resposta seria 401. A diferença revelaria quais e-mails têm
    // conta. Aqui os dois casos dão o mesmo 401.
    if (typeof password !== 'string') {
        throw invalidCredentialsError();
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
        throw invalidCredentialsError();
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
        throw invalidCredentialsError();
    }

    // Aula 15: conta bloqueada não entra. A checagem vem DEPOIS da senha: antes dela,
    // qualquer pessoa descobriria, só com o e-mail, que a conta existe e está
    // bloqueada. Com a senha errada, o bloqueado recebe o mesmo 401 genérico de todo
    // mundo. 403 (e não 401): a credencial está certa, mas a conta não tem permissão
    // de entrar.
    if (user.isBlocked) {
        const error = new Error(MESSAGES.ACCOUNT_BLOCKED);
        error.status = 403;
        throw error;
    }

    const token = generateToken({ id: user.id, username: user.username });

    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            fullName: user.fullName,
            profilePicture: user.profilePicture,
            isAdmin: user.isAdmin
        }
    };
}

async function getUserProfile(userId) {
    const user = await User.findByPk(userId, {
        attributes: ['id', 'username', 'email', 'fullName', 'bio', 'profilePicture', 'followersCount', 'followingCount', 'challengesCount', 'isAdmin']
    });

    if (!user) {
        const error = new Error('Usuário não encontrado.');
        error.status = 404;
        throw error;
    }

    return user;
}

async function getPublicProfile(username, viewerId) {
    const user = await User.findOne({
        where: { username },
        attributes: ['id', 'username', 'fullName', 'bio', 'profilePicture', 'followersCount', 'followingCount', 'challengesCount'],
        include: [{
            model: Challenge,
            as: 'challenges',
            // Aula 10: o card do perfil também exibe curtidas e comentários.
            attributes: ['id', 'title', 'description', 'sourceCode', 'viewsCount', 'likesCount', 'commentsCount', 'userId', 'createdAt']
        }],
        order: [[{ model: Challenge, as: 'challenges' }, 'createdAt', 'DESC'], [{ model: Challenge, as: 'challenges' }, 'id', 'DESC']]
    });

    if (!user) {
        const error = new Error('Usuário não encontrado.');
        error.status = 404;
        throw error;
    }

    const profile = user.toJSON();
    // Cada item do perfil também precisa do autor para o card reutilizável.
    profile.challenges = profile.challenges.map((c) => ({
        ...c,
        author: { id: user.id, username: user.username, fullName: user.fullName, profilePicture: user.profilePicture }
    }));

    const isOwner = viewerId !== undefined && viewerId === user.id;

    // Aula 11: "eu sigo esta pessoa?". Só consulta follows quando faz sentido:
    // visitante (viewerId undefined) nunca segue ninguém, e o dono não segue a si
    // mesmo. Nos dois casos a resposta já é false, sem ir ao banco.
    let isFollowing = false;
    if (viewerId !== undefined && !isOwner) {
        const follow = await Follow.findOne({ where: { followerId: viewerId, followingId: user.id }, attributes: ['id'] });
        isFollowing = follow !== null;
    }

    return { ...profile, isOwner, isFollowing };
}

async function updateUserProfile(userId, { fullName, bio, photoFilename }) {
    const user = await User.findByPk(userId);

    if (!user) {
        const error = new Error('Usuário não encontrado.');
        error.status = 404;
        throw error;
    }

    user.fullName = fullName;
    user.bio = bio || null;

    if (photoFilename) {
        const oldPicture = user.profilePicture;

        if (oldPicture && oldPicture !== DEFAULT_PROFILE_PICTURE) {
            fs.unlink(path.join(UPLOADS_DIR, oldPicture), () => {});
        }

        user.profilePicture = photoFilename;
    }

    await user.save();

    return {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        bio: user.bio,
        profilePicture: user.profilePicture,
        followersCount: user.followersCount,
        followingCount: user.followingCount,
        challengesCount: user.challengesCount,
        isAdmin: user.isAdmin
    };
}

module.exports = { registerUser, loginUser, getUserProfile, getPublicProfile, updateUserProfile };

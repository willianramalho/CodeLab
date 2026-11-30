const userService = require('./userService');
const challengeService = require('../challenge/challengeService');
const { success } = require('../../middlewares/apiResponse');
const { parsePagination } = require('../../utils/pagination');

exports.register = async (req, res) => {
    const { username, email, password, fullName } = req.body;

    const newUser = await userService.registerUser(username, email, password, fullName);

    return success(res, newUser, 'Conta criada com sucesso! Faça login para continuar.', 201);
};

exports.getPublicProfile = async (req, res) => {
    const user = await userService.getPublicProfile(req.params.username, req.user ? req.user.id : undefined);

    return success(res, user);
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    const result = await userService.loginUser(email, password);

    return success(res, result, 'Login realizado com sucesso!');
};

exports.logout = async (req, res) => {
    return success(res, null, 'Logout realizado com sucesso.');
};

exports.getMyProfile = async (req, res) => {
    const user = await userService.getUserProfile(req.user.id);

    return success(res, user);
};

exports.updateProfile = async (req, res) => {
    const { fullName, bio } = req.body;
    const photoFilename = req.file ? req.file.filename : undefined;

    const updatedUser = await userService.updateUserProfile(req.user.id, { fullName, bio, photoFilename });

    return success(res, updatedUser, 'Perfil atualizado com sucesso!');
};

exports.getFeed = async (req, res) => {
    // Aula 12: padrão e teto em config/constants.js (PAGINATION), via utils/pagination.js.
    const { page, limit } = parsePagination(req.query);

    const feed = await challengeService.getFeed(page, limit);

    return success(res, feed);
};

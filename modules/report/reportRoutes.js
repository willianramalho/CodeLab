const express = require('express');
const router = express.Router();
const reportController = require('./reportController');
const { reportValidator } = require('./reportValidator');
const asyncHandler = require('../../middlewares/asyncHandler');
const isAuthenticated = require('../../middlewares/auth');

// Aula 14: denunciar um desafio. Nessa ordem: autenticação (sem token é 401, nunca
// 400), depois o motivo (validator), depois o controller (id, existe, é meu, já denunciei).
router.post('/challenges/:challengeId/report', isAuthenticated, reportValidator, asyncHandler(reportController.reportChallenge));

module.exports = router;

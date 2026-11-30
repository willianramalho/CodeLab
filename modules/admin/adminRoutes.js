const express = require('express');
const router = express.Router();
const adminController = require('./adminController');
const { reportsFilterValidator, blockUserValidator } = require('./adminValidator');
const asyncHandler = require('../../middlewares/asyncHandler');
const { isAuthenticated, isAdmin } = require('../../middlewares/auth');

// Aula 15: UMA guarda para o painel inteiro, na primeira linha. Vale para TODA
// requisição que começa com /api/admin, inclusive as rotas que ainda não existem
// (GET /api/admin/rota-inexistente dá 401/403, e não 404, para quem não é admin) e
// as que forem criadas depois: ninguém consegue esquecer o isAdmin numa rota nova.
// A ordem importa: isAuthenticated monta o req.user (com o isAdmin do banco) e só
// então o isAdmin pode lê-lo. Invertidos, todo mundo receberia 403.
router.use('/admin', isAuthenticated, isAdmin);

router.get('/admin/dashboard', asyncHandler(adminController.getDashboard));

router.get('/admin/reports', reportsFilterValidator, asyncHandler(adminController.getReports));
router.patch('/admin/reports/:id/review', asyncHandler(adminController.reviewReport));

router.get('/admin/users', asyncHandler(adminController.getUsers));
router.patch('/admin/users/:id/block', blockUserValidator, asyncHandler(adminController.setUserBlocked));

router.get('/admin/challenges', asyncHandler(adminController.getChallenges));
router.delete('/admin/challenges/:id', asyncHandler(adminController.deleteChallenge));

module.exports = router;

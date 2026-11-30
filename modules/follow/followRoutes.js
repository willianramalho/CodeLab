const express = require('express');
const router = express.Router();
const followController = require('./followController');
const asyncHandler = require('../../middlewares/asyncHandler');
const isAuthenticated = require('../../middlewares/auth');

// Seguir e consultar "eu sigo?" exigem saber quem pergunta: autenticadas.
router.post('/users/:userId/toggle-follow', isAuthenticated, asyncHandler(followController.toggleFollow));
router.get('/users/:userId/follow-status', isAuthenticated, asyncHandler(followController.getFollowStatus));

// As listas são públicas, como o próprio perfil (visitante também vê quem segue quem).
router.get('/users/:userId/followers', asyncHandler(followController.getFollowers));
router.get('/users/:userId/following', asyncHandler(followController.getFollowing));

// Feed de quem eu sigo: depende de quem está logado.
router.get('/following-challenges', isAuthenticated, asyncHandler(followController.getFollowingChallenges));

module.exports = router;

const express = require('express');
const router = express.Router();
const collectionController = require('./collectionController');
const { createCollectionValidator } = require('./collectionValidator');
const asyncHandler = require('../../middlewares/asyncHandler');
const isAuthenticated = require('../../middlewares/auth');
const optionalAuth = require('../../middlewares/optionalAuth');

// Aula 13: coleções. Só a leitura de UMA coleção é pública (optionalAuth): a
// pública abre para qualquer um, a privada só para a dona. O resto exige login.
router.get('/my-collections', isAuthenticated, asyncHandler(collectionController.getMyCollections));
router.post('/collections', isAuthenticated, createCollectionValidator, asyncHandler(collectionController.createCollection));
router.get('/collections/:id', optionalAuth, asyncHandler(collectionController.getCollectionDetails));
router.delete('/collections/:id', isAuthenticated, asyncHandler(collectionController.deleteCollection));
router.post('/collections/:id/challenges', isAuthenticated, asyncHandler(collectionController.addChallenge));
router.delete('/collections/:id/challenges/:challengeId', isAuthenticated, asyncHandler(collectionController.removeChallenge));
// Status do modal "Salvar": as minhas coleções com hasChallenge.
router.get('/challenges/:challengeId/collections-status', isAuthenticated, asyncHandler(collectionController.getCollectionsStatus));

module.exports = router;

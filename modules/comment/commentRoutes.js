const express = require('express');
const router = express.Router();
const commentController = require('./commentController');
const { createCommentValidator } = require('./commentValidator');
const asyncHandler = require('../../middlewares/asyncHandler');
const isAuthenticated = require('../../middlewares/auth');

// POST: autenticação antes do validador (sem token é 401, nunca 400).
router.post('/challenges/:challengeId/comments', isAuthenticated, createCommentValidator, asyncHandler(commentController.createComment));
// GET: público, qualquer visitante lê os comentários.
router.get('/challenges/:challengeId/comments', asyncHandler(commentController.getComments));

module.exports = router;

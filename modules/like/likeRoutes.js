const express = require('express');
const router = express.Router();
const likeController = require('./likeController');
const asyncHandler = require('../../middlewares/asyncHandler');
const isAuthenticated = require('../../middlewares/auth');
const optionalAuth = require('../../middlewares/optionalAuth');

router.post('/challenges/:challengeId/toggle-like', isAuthenticated, asyncHandler(likeController.toggleLike));
router.get('/challenges/:challengeId/like-status', optionalAuth, asyncHandler(likeController.getLikeStatus));
router.get('/liked-challenges', isAuthenticated, asyncHandler(likeController.getLikedChallenges));

module.exports = router;

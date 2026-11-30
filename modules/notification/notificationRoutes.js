const express = require('express');
const router = express.Router();
const notificationController = require('./notificationController');
const asyncHandler = require('../../middlewares/asyncHandler');
const isAuthenticated = require('../../middlewares/auth');

// Aula 14: as três rotas são da pessoa logada (isAuthenticated em todas).
// unread-count é uma rota À PARTE da lista: o sino pergunta a cada 30 s só o
// número (um COUNT), sem baixar a lista inteira com includes a cada vez.
router.get('/notifications', isAuthenticated, asyncHandler(notificationController.getMyNotifications));
router.get('/notifications/unread-count', isAuthenticated, asyncHandler(notificationController.getUnreadCount));
// PUT: marcar como lida é idempotente (repetir deixa o mesmo estado e o mesmo número).
router.put('/notifications/:id/read', isAuthenticated, asyncHandler(notificationController.markAsRead));

module.exports = router;

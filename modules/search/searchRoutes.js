const express = require('express');
const router = express.Router();
const searchController = require('./searchController');
const asyncHandler = require('../../middlewares/asyncHandler');

// Busca global. Rota pública. asyncHandler: um erro do banco vira resposta do
// errorHandler em vez de uma Promise rejeitada sem ninguém para tratar.
router.get('/search', asyncHandler(searchController.search));

module.exports = router;

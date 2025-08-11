const express = require('express');
const router = express.Router();
const productosController = require('./productosController');

// Rutas para usuarios
router.get('/', productosController.gridProductos);

module.exports = router;
const express = require('express');
const router = express.Router();
const usuariosController = require('./usuariosController');

// Rutas para usuarios
router.get('/', usuariosController.getUsuarios);
router.post('/', usuariosController.addUsuario);

module.exports = router;
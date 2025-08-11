const express = require('express');
const router = express.Router();
//const { cargarPaginaGeneral } = require('../controllers/generalController');
const productosController = require('../controllers/productosController'); // Importa productosController

// Ruta para la página general
//router.get('/', cargarPaginaGeneral);

// Ruta para productos
router.get('/', productosController.obtenerProductos);

module.exports = router;
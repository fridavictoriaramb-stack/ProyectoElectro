const pool = require('../db');

// Función para obtener todos los productos
const obtenerProductos = async () => {
  const [productos] = await pool.query('SELECT * FROM productos');
  return productos.map(producto => ({
    ...producto,
    precio: Number(producto.precio) // Convertir precios a números
  }));
};

module.exports = {
  obtenerProductos
};
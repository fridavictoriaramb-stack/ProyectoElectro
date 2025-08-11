const pool = require('../database'); // Asegúrate de que esta conexión esté configurada correctamente

exports.obtenerTodosLosProductos = async () => {
    const [productos] = await pool.query(`SELECT 
                                            p.id_producto as id, 
                                            p.nombre as nombreProducto, 
                                            p.precio as precio, 
                                            c.nombre as nombreCategoria 
                                        FROM productos p 
                                        INNER JOIN categorias c ON p.id_categoria = c.id_categoria;`);
    return productos;
};

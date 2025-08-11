const express = require('express');
const router = express.Router();
const passport = require('passport');
const pool = require('../database'); // Ajusta la ruta si es necesario
const LocalStrategy = require('passport-local').Strategy;




router.post('/consulta', async (req, res) => {
  const { estatus } = req.body; // Solo necesitas el correo para la consulta
  try {
    // Realiza la consulta a la base de datos

    const usuarioId = req.session.usuario.id; // Aquí accedes al ID del usuario

    const pedido = await pool.query(`select 
      p.id_pedido,p.monto_total, date_format(p.fecha_creacion,'%d/%m/%Y') as fecha_creacion, d.nombre as nombre_direccion
      from pedidos p
      inner join direcciones d on p.id_direccion = d.id_direccion
      where p.id_usuario = ?
      ORDER BY id_pedido DESC;`, usuarioId);


      
      const pedidosProductos = await pool.query(`select 
        p.id_pedido, ip.cantidad, ip.precio_unitario, p2.nombre, pi2.imagen 
        from pedidos p
        inner join direcciones d on p.id_direccion = d.id_direccion
        inner join items_pedido ip on p.id_pedido = ip.id_pedido
        inner join productos p2 on ip.id_producto = p2.id_producto 
        inner join producto_imagenes pi2 on p2.id_producto = pi2.id_producto  and pi2.principal = 1
        where p.id_usuario = ?;`, usuarioId);

      // Redirige a la pantalla de inicio
      return res.status(200).json({ 
        success: true,
        pedido : pedido[0],
        pedidoProductos : pedidosProductos[0],
      });
  } catch (error) {
    console.error('Error al consultar usuarios:', error);
    res.status(500).json({ error: 'Error al consultar usuarios' });
  }
});



module.exports = router;
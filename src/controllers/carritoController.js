const express = require('express');
const router = express.Router();
const passport = require('passport');
const pool = require('../database'); // Ajusta la ruta si es necesario
const LocalStrategy = require('passport-local').Strategy;


/* router.post('/addCart', async (req, res) => {
    const { idProducto } = req.body;
     
    try { 

      const usuarioId = req.session.usuario.id; // Aquí accedes al ID del usuario
      // Insertar nuevo usuario en la base de datos
      await pool.query(
          'INSERT INTO carrito (id_producto, id_usuario) VALUES (?, ?)',
          [idProducto, usuarioId]
      ); 
  
      //req.flash('success', 'Registro exitoso. Por favor inicia sesión.');
      //req.session.carrito = (req.session.carrito)+1;
      
      res.json({ 
          success: true, 
          message: 'Registro exitoso' 
      });
    } catch (error) {
      console.error('Error al agregar al carrito:', error);
      res.status(500).json({ error: 'Error al agregar al carrito' });
    } 
}); */

router.post('/deleteCart', async (req, res) => {
  const { idCarrito } = req.body;
   
  try { 

    const usuarioId = req.session.usuario.id; // Aquí accedes al ID del usuario

    
    // Realiza la consulta a la base de datos
    await pool.query("DELETE FROM carrito WHERE id_carrito = ?", [idCarrito]);

    //req.flash('success', 'Registro exitoso. Por favor inicia sesión.');
    
    req.session.carrito = {
      cantidad: req.session.carrito.cantidad ? req.session.carrito.cantidad - 1 : 0 // Incrementa la cantidad en el carrito
    };
    
    res.json({ 
        success: true, 
        message: 'Registro exitoso' 
    });
  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    res.status(500).json({ error: 'Error al agregar al carrito' });
  } 
});


router.post('/addCart', async (req, res) => {
  const { idProducto, cantidad } = req.body;
   
  try { 

    const usuarioId = req.session.usuario.id; // Aquí accedes al ID del usuario

    
    // Realiza la consulta a la base de datos
    const existe = await pool.query("select count(*) as total from carrito where id_usuario = ? and id_producto = ?", [usuarioId, idProducto]);

    if (parseInt(existe[0][0].total) > 0) {
      
      // Insertar nuevo usuario en la base de datos
      await pool.query(
          'UPDATE carrito SET cantidad = ( cantidad + ? ) WHERE id_usuario = ? and id_producto = ?', [cantidad, usuarioId, idProducto]
      ); 

    }else{

      // Insertar nuevo usuario en la base de datos
      await pool.query(
          'INSERT INTO carrito (id_producto, id_usuario) VALUES (?, ?)',
          [idProducto, usuarioId]
      ); 

    }


    //req.flash('success', 'Registro exitoso. Por favor inicia sesión.');
    
    req.session.carrito = {
      cantidad: req.session.carrito.cantidad ? req.session.carrito.cantidad + 1 : 1 // Incrementa la cantidad en el carrito
    };
    
    res.json({ 
        success: true, 
        message: 'Registro exitoso' 
    });
  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    res.status(500).json({ error: 'Error al agregar al carrito' });
  } 
});


router.post('/getCart', async (req, res) => {
  const { estatus } = req.body; // Solo necesitas el correo para la consulta
  try {
    // Realiza la consulta a la base de datos
    const carrito = await pool.query(`select
              c.id_carrito,
              p.nombre,
              p.precio as precio,
              (p.precio*c.cantidad) as total,
              pi2.imagen as imagen,
              c.cantidad as cantidad
            from carrito c
            inner join productos p on c.id_producto = p.id_producto
            inner join producto_imagenes pi2 on p.id_producto = pi2.id_producto and pi2.principal = 1
            where c.id_usuario  = ?;`, [req.session.usuario.id]);

      // Redirige a la pantalla de inicio
      return res.status(200).json({ 
        success: true,
        data : carrito[0],
      });
  } catch (error) {
    console.error('Error al consultar usuarios:', error);
    res.status(500).json({ error: 'Error al consultar usuarios' });
  }
});


router.post('/checkout', async (req, res) => {
  const { idDireccion,idMetodo } = req.body;
   
  try { 

    const usuarioId = req.session.usuario.id; // Aquí accedes al ID del usuario

    
     // Realiza la consulta a la base de datos
    const existe = await pool.query(`select 
                                        sum(p.precio*c.cantidad) as total
                                      from carrito c
                                      inner join productos p on c.id_producto = p.id_producto
                                      inner join producto_imagenes pi2 on p.id_producto = pi2.id_producto and pi2.principal = 1
                                      where c.id_usuario  = ?
                                      group by c.id_usuario`, [usuarioId]);

    if (parseInt(existe[0][0].total) > 0) {
        // Insertar nuevo usuario en la base de datos
        const result =  await pool.query(
          'INSERT INTO pedidos (id_usuario,monto_total,id_direccion,metodo_pago,fecha_creacion) VALUES (?, ?, ?, ?, NOW())',
          [usuarioId, existe[0][0].total, idDireccion, idMetodo]
      ); 
      
      const lastID = result[0].insertId;

      
 
      const items = await pool.query(
        `select 
            p.id_producto,
            c.cantidad,
            p.precio as precio_unitario
          from carrito c
          inner join productos p on c.id_producto = p.id_producto
          where c.id_usuario = ?`, 
        [usuarioId]
      );

      items[0].forEach(async (item) => {
        await pool.query(
          'INSERT INTO items_pedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
          [lastID, item.id_producto, item.cantidad, item.precio_unitario]
        );
      });

      // Vaciar el carrito después de realizar el pedido
      await pool.query('DELETE FROM carrito WHERE id_usuario = ?', [usuarioId]);
      
     }else{
      console.error('No tienes articulos para comprar:', error);
      res.status(500).json({ error: 'No tienes articulos para comprar' });
      

    }


    //req.flash('success', 'Registro exitoso. Por favor inicia sesión.');
    
    req.session.carrito = {
      cantidad: req.session.carrito.cantidad ? req.session.carrito.cantidad + 1 : 1 // Incrementa la cantidad en el carrito
    };
    
    res.json({ 
        success: true, 
        message: 'Registro exitoso' 
    });
  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    res.status(500).json({ error: 'Error al agregar al carrito: ' + error });
  } 
});





module.exports = router;
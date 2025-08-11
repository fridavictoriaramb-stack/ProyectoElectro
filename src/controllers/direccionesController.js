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

    const carrito = await pool.query(`select id_direccion, concat(calle, "#", numero_exterior, ". ", colonia) as direccion  from direcciones where id_usuario = ?;`, [usuarioId]);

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


router.post('/agregar', async (req, res) => {
  const { nombre,apellidos,correo,telefono,calle,numero_exterior,numero_interior,colonia,estado,ciudad,zip_code } = req.body;
   
  try { 

    const usuarioId = req.session.usuario.id; // Aquí accedes al ID del usuario

    
    // Realiza la consulta a la base de datos
    const existe = await pool.query("select count(*) as total from direcciones where id_usuario = ?", [usuarioId]);
    
    var principal = 0;
    if (parseInt(existe[0][0].total) > 0) {
        principal = 0;
    }else{
        principal = 1;
    }

    // Insertar nuevo usuario en la base de datos
    await pool.query(
        `INSERT INTO direcciones (id_usuario,nombre,apellidos,telefono,correo,codigo_postal,calle,numero_exterior,numero_interior,colonia,ciudad,estado,principal) 
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [usuarioId,nombre,apellidos,telefono,correo,zip_code,calle,numero_exterior,numero_interior,colonia,ciudad,estado,principal]
    ); 

    res.json({ 
        success: true, 
        message: 'Registro exitoso' 
    });
  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    res.status(500).json({ error: 'Error al agregar al carrito' });
  } 
});



module.exports = router;
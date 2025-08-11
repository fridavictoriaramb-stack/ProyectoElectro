const express = require('express');
const router = express.Router();
const passport = require('passport');
const bcryptjs = require('bcryptjs');
const pool = require('../database'); // Ajusta la ruta si es necesario
const LocalStrategy = require('passport-local').Strategy;


// Ruta para consultar "SELECT * FROM usuarios"
router.post('/consulta', async (req, res) => {
  const { correo, password } = req.body; // Solo necesitas el correo para la consulta
  try {
    // Realiza la consulta a la base de datos
    const usuarios = await pool.query("SELECT * FROM usuarios WHERE correo = ?", [correo]);

    if (usuarios[0][0].id_usuario > 0) {
      
      const usuario = usuarios[0][0];

      // Verifica la contraseña usando bcrypt
      const passwordMatch = await bcryptjs.compare(password, usuarios[0][0].password);
      if (!passwordMatch) {
        return res.status(200).json({ 
        success: false, 
        message: 'La contraseña es incorrecta' 
      });
      }
    }

    if (usuarios[0][0].id_usuario > 0) {
      const usuario = usuarios[0][0]; // Obtén el primer usuario encontrado

      // Guarda los campos en la sesión
      req.session.usuario = {
        id: usuario.id_usuario,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        rol: usuario.rol
      };

      req.session.carrito = {
        cantidad: usuario.id_usuario
      };
      // Redirige a la pantalla de inicio
      return res.status(200).json({ 
        success: true,
        rol : usuario.rol,
      });
    } else {
      req.flash('success', 'El email no está registrado');
      return res.status(400).json({ 
        success: false, 
        message: 'El email no está registrado' 
      });
    }
  } catch (error) {
    console.error('Error al consultar usuarios:', error);
    res.status(500).json({ error: 'Error al consultar usuarios' });
  }
});


router.post('/registro', async (req, res) => {
  const { nombre, apellidos, correo, password, confirmPassword } = req.body;

  
  try {



    // Realiza la consulta a la base de datos
    const [existingUser] = await pool.query('SELECT * FROM usuarios WHERE correo = ?', [correo]);


    
    if (existingUser.length > 0) {
        req.flash('error', 'El email ya está registrado');
        return res.status(400).json({ 
            success: false, 
            message: 'El email ya está registrado' 
        });
    }
      
     // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Insertar nuevo usuario en la base de datos
    const result = await pool.query(
        'INSERT INTO usuarios (nombre, apellidos, correo, password, fecha_creacion) VALUES (?, ?, ?, ?, NOW())',
        [nombre, apellidos, correo, hashedPassword]
    );

    const lastID = result[0].insertId;
    //req.flash('success', 'Registro exitoso. Por favor inicia sesión.');
    
    req.session.usuario = {
      id: lastID,
      nombre: nombre,
      apellidos: apellidos,
      correo: correo,
      rol: 'cliente'
    };
    
    res.json({ 
        success: true,
        lastID: lastID,
        message: 'Registro exitoso' 
    });
  } catch (error) {
    console.error('Error al consultar usuarios:', error);
    res.status(500).json({ error: 'Error al consultar usuarios' });
  } 
});

module.exports = router;
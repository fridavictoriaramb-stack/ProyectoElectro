const express = require('express');
const router = express.Router();
const passport = require('passport');
const pool = require('../database'); // Ajusta la ruta si es necesario
const LocalStrategy = require('passport-local').Strategy;


passport.use(new LocalStrategy(
  async (username, password, done) => {
    try {
      const [user] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [username]);
      if (!user[0]) return done(null, false, { message: 'Usuario no encontrado' });

      const isValid = await bcrypt.compare(password, user[0].password_hash);
      if (!isValid) return done(null, false, { message: 'Contraseña incorrecta' });

      return done(null, user[0]);
    } catch (error) {
      return done(error);
    }
  }
));

// Serializar usuario
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  const [user] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [id]);
  done(null, user[0]);
});


// Ruta GET /login (formulario)
router.get('/login', (req, res) => {
  res.render('auth/login'); // Asegúrate que esta vista exista
});

// Ruta POST /login (procesar formulario)
router.post('/login', (req, res) => {
  // Lógica de autenticación aquí
  res.redirect('/');
});

// Ruta GET /register (formulario de registro)
router.get('/register', (req, res) => {
    const messages = req.flash(); // Asegúrate de que req.flash esté configurado
    res.render('auth/register', { messages,
        title: 'Registro de Usuario', 
        isLogin: false  });
});

router.get('/auth/register', (req, res) => {
    res.render('auth/register', { 
        title: 'Registro de Usuario', 
        isLogin: false 
    });
});

router.get('/auth/login', (req, res) => {
    res.render('auth/login', { 
        title: 'Iniciar Sesión', 
        isLogin: true 
    });
});

// Ruta POST /register (procesar formulario de registro)
// Ruta para procesar el registro
router.post('/register', async (req, res) => {
    const { nombre, apellidos, email, password, confirmPassword } = req.body;
    try {
        // Validaciones básicas
        if (password !== confirmPassword) {
            req.flash('error', 'Las contraseñas no coinciden');
            return res.status(400).json({ 
                success: false, 
                message: 'Las contraseñas no coinciden' 
            });
        }

        // Verificar si el email ya existe
        const [existingUser] = await pool.query('SELECT * FROM usuarios WHERE correo = ?', [email]);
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
        await pool.query(
            'INSERT INTO usuarios (nombre, apellidos, email, password, rol, fecha_creacion) VALUES (?, ?, ?, "cliente", NOW())',
            [nombre, apellidos, email, hashedPassword]
        );

        req.flash('success', 'Registro exitoso. Por favor inicia sesión.');
        res.json({ 
            success: true, 
            message: 'Registro exitoso' 
        });

    } catch (error) {
        console.error('Error en el registro:', error);
        req.flash('error', 'Error en el servidor');
        res.status(500).json({ 
            success: false, 
            message: 'Error en el servidor' 
        });
    }
});

module.exports = router;
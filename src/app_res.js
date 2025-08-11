const express = require('express');
const app = express();
const path = require('path');
const session = require('express-session');
const passport = require('passport');
app.use(express.json());

const authController = require('./controllers/authController');
app.use('/auth', authController);

const generalRoute = require('./routes/generalRoute'); // Importa la ruta
app.use('/general', generalRoute); // Habilita el middleware

const pool = require('./database'); // Importamos la conexión
const expressLayouts = require('express-ejs-layouts'); // Agrega esto al inicio

const PORT = 3000;

// Configura EJS como motor de plantillas
app.set('view engine', 'ejs');
app.set('views', './src/views');

app.use(express.static(path.join(__dirname, 'public')));


app.use(expressLayouts);
app.set('layout', 'layouts/main'); // Ruta del layout base
app.set('view engine', 'ejs');

// Middleware para archivos estáticos (CSS, JS, imágenes)
app.use(express.static('public'));

app.use(session({
  secret: 'tu_clave_secreta',
  resave: false,
  saveUninitialized: false
}));

app.use((req, res, next) => {
    res.locals.usuario = req.user || null; // Datos del usuario logueado
    next();
});

// Ruta principal
app.get('/', (req, res) => {
    res.render('general', { title: 'Inicio', isLogin: false, isGeneral: true });
});




// Inicializa Passport
app.use(passport.initialize());
app.use(passport.session());

// Importa el controlador de autenticación
// Configura las rutas de autenticación

app.get('/login', (req, res) => {
    res.render('auth/login', { title: 'Iniciar sesion', isLogin: true });
});

// Ruta para topsellers
app.get('/topsellers', (req, res) => {
    res.render('topsellers', { title: 'Topsellers' });
});

app.get('/general', async (req, res) => {  
  try {
    
    const [productos] = await pool.query('SELECT * FROM productos');
    // Convertir precios a número
    const productosConPrecioNumero = productos.map(producto => ({
      ...producto,
      precio: Number(producto.precio)  // o parseFloat(producto.precio)
    }));
    
    res.render('general', { title: 'Inicio', isLogin: true, isGeneral: true });
    
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar productos');
  }
});

app.get('/productos', async (req, res) => {
  try {
    
    const [productos] = await pool.query('SELECT * FROM productos');
    // Convertir precios a número
    const productosConPrecioNumero = productos.map(producto => ({
      ...producto,
      precio: Number(producto.precio)  // o parseFloat(producto.precio)
    }));
    res.render('productos', { productos: productosConPrecioNumero 
        , title: 'Productos',  // Agregamos el título aquí
        isLogin: false, // Cambia esto según tu lógica de autenticación
    });
    
    
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar productos');
  }
});

app.get('/test-db', async (req, res) => {
  try {
    const [result] = await pool.query('SELECT 1 + 1 AS solution');
    res.json({
      success: true,
      message: '¡Conexión a MySQL exitosa!',
      data: result[0].solution // Debería devolver 2
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al conectar con MySQL',
      error: error.message
    });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);  // Backticks aquí
});
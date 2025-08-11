const express = require('express');
const app = express();
const path = require('path');
const session = require('express-session');
const passport = require('passport');
const flash = require('connect-flash');
require('dotenv').config(); 

app.use(express.json());


const pool = require('./database'); // Importamos la conexión
const expressLayouts = require('express-ejs-layouts'); // Agrega esto al inicio

const PORT = 3000; // const jija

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
    secret: process.env.SESSION_SECRET, // Cambia esto por una clave secreta segura
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false, // Cambia a true si usas HTTPS
        maxAge: 30 * 60 * 1000 // 30 minutos en milisegundos
    }
}));

app.use(flash()); // Configura connect-flash

// Middleware para pasar mensajes flash a las vistas
app.use((req, res, next) => {
    res.locals.usuario = req.session?.usuario || null; // Asegúrate de que req.session.usuario esté configurado
    res.locals.currentPath = req.path; // Guarda la ruta actual
    //req.locals.carrito = req.session?.carrito || null;
    res.locals.messages = req.flash();
    next();
});


// Ruta principal
// app.get('/', (req, res) => {
//     res.render('general', { title: 'Inicio', isAdmin: false, isLogin: false, isGeneral: true });
// });




// Inicializa Passport
app.use(passport.initialize());
app.use(passport.session());

// Importa el controlador de autenticación
const authController = require('./controllers/authController');
app.use('/auth', authController);

const usuariosController = require('./controllers/usuariosController');
app.use('/usuarios', usuariosController);

const productosController = require('./controllers/productosController');
app.use('/productos', productosController);


const carritoController = require('./controllers/carritoController');
app.use('/carrito', carritoController);

const direccionesController = require('./controllers/direccionesController');
app.use('/direcciones', direccionesController);

const pedidosController = require('./controllers/pedidosController');
app.use('/pedidos', pedidosController);


app.get('/login', (req, res) => {
    res.render('auth/login', { title: 'Iniciar sesion', isAdmin: false, isLogin: true });
});

app.get('/logout', (req, res) => {
    // Destruye la sesión del usuario
    req.session.destroy((err) => {
        if (err) {
            console.error('Error al destruir la sesión:', err);
            return res.redirect('/'); // Redirige a la página principal en caso de error
        }
        // Redirige al usuario a la página de inicio o login
        res.redirect('/login');
    });
});


app.get('/admin', (req, res) => {
    if (!req.session.usuario) {
        // Redirige al usuario a la página principal si no está autenticado
        return res.redirect('/');
    }
    res.render('admin/index', { title: 'Administrador', isAdmin: true, isLogin: false });
});

app.get('/admin/productos', (req, res) => {
    if (!req.session.usuario) {
        // Redirige al usuario a la página principal si no está autenticado
        return res.redirect('/');
    }
    res.render('admin/productos', { title: 'Administrador', isAdmin: true, isLogin: false });
});


app.get('/auth/register', (req, res) => {
  return res.redirect('/register');
   // res.render('auth/register', { title: 'Iniciar sesion', isAdmin: false, isLogin: true });
});



app.get('/register', (req, res) => {
    res.render('auth/register', { title: 'Iniciar sesion', isAdmin: false, isLogin: true });
});

// Ruta para topsellers
app.get('/topsellers', (req, res) => {
    res.render('topsellers', { title: 'Topsellers' });
});



app.get('/', async (req, res) => {
  try {
    const [ultimosProductos] = await pool.query(`SELECT 
                                                  p.id_producto as id, p.nombre as nombreProducto, p.precio as precio, c.nombre as nombreCategoria,
                                                  pi2.imagen as imagen
                                                FROM productos p
                                                INNER join categorias c ON p.id_categoria = c.id_categoria
                                                LEFT join producto_imagenes pi2 on p.id_producto = pi2.id_producto and pi2.visible =1 and pi2.principal =1
                                                WHERE p.estatus= 1
                                                AND p.cantidad_inventario > 0
                                                ORDER BY p.fecha_creacion DESC`);
    // Convertir precios a número
    const UltimosProductosConPrecioNumero = ultimosProductos.map(producto => ({
      ...producto,
      precio: Number(producto.precio)  // o parseFloat(producto.precio)
    }));
    
    const [MejoresProductos] = await pool.query(`select 
                                                    p.id_producto as id,
                                                    p.nombre as nombreProducto,
                                                    p.precio as precio, 
                                                    c.nombre as nombreCategoria,
                                                    count(ip.id_item) as total
                                                  from productos p
                                                  inner join categorias c ON p.id_categoria = c.id_categoria
                                                  left join items_pedido ip on p.id_producto = ip.id_producto
                                                  group by p.id_producto;`);
    // Convertir precios a número
    const MejoresProductosConPrecioNumero = MejoresProductos.map(producto => ({
      ...producto,
      precio: Number(producto.precio)  // o parseFloat(producto.precio)
    }));

    
    const [Categorias] = await pool.query(`select 
                                                    p.id_producto as id,
                                                    p.nombre as nombreProducto,
                                                    p.precio as precio, 
                                                    c.nombre as nombreCategoria,
                                                    count(ip.id_item) as total
                                                  from productos p
                                                  inner join categorias c ON p.id_categoria = c.id_categoria
                                                  left join items_pedido ip on p.id_producto = ip.id_producto
                                                  group by p.id_producto;`);
    

    // Pasar productos a la vista
    res.render('general', { 
      title: 'Inicio', 
      isAdmin: false, isLogin: false, 
      isGeneral: true, 
      ultimosProductos: UltimosProductosConPrecioNumero, // Aquí pasamos la variable a la vista
      mejoresProductos: MejoresProductosConPrecioNumero, // Aquí pasamos la variable a la vista
      Categorias: Categorias // Aquí pasamos la variable a la vista
    });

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

    const [imagenes] = await pool.query(`select id_imagen,id_producto,imagen,visible,principal from producto_imagenes pi2
            where pi2.id_producto =2
            order by principal, id_imagen;`);

    res.render('productos', { 
      productos: productosConPrecioNumero,
      imagenes: imagenes, // Aquí pasamos la variable a la vista
      title: 'Productos',  // Agregamos el título aquí
      isAdmin: false, isLogin: false, // Cambia esto según tu lógica de autenticación
    });
    
    
  } catch (error) {
    console.error(error);
    res.status(500).send('Error al cargar productos');
  }
});

app.get('/producto', async (req, res) => {
  try {

    const { id } = req.query;

    // Verificar si se recibió el parámetro "id"
    if (!id && id !== '' && id !== undefined  && id !== null ) {
      return res.redirect('/'); // Redirige a la página principal en caso de error
    }

    const [productos] = await pool.query(`SELECT 
                                      p.id_producto,
                                      p.nombre,
                                      p.descripcion,
                                      p.precio,
                                      c.nombre as nombre_categoria
                                    FROM productos p
                                    inner join categorias c on p.id_categoria = c.id_categoria
                                    WHERE id_producto = ?;`, [id]);
    
    // Convertir precios a número
    const productosConPrecioNumero = productos.map(producto => ({
      ...producto,
      precio: parseFloat(producto.precio)  // o parseFloat(producto.precio)
    }));

    
    const [imagenes] = await pool.query(`select id_imagen,id_producto,imagen,visible,principal from producto_imagenes pi2
      where pi2.id_producto =?
      order by principal, id_imagen;`, [id]);

    res.render('producto', { 
      producto: productos[0],
      imagenes: imagenes, // Aquí pasamos la variable a la vista
      title: 'Producto',  // Agregamos el título aquí
      isAdmin: false, isLogin: false, // Cambia esto según tu lógica de autenticación
    }); 
    
    /* res.json({
      success: true,
      msg: 'Producto encontrado',
      data: productosConPrecioNumero[0] // Debería devolver 2
    }); */

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al conectar con MySQL',
      error: error.message
    });
  }
});


app.get('/pedidos', async (req, res) => {
  try {


    
    const [pedidos] = await pool.query(`select 
      p.id_pedido,p.monto_total, date_format(p.fecha_creacion,'%d/%m/%Y') as fecha_creacion, d.nombre as nombre_direccion
      -- ,ip.cantidad, p2.nombre
      from pedidos p
      inner join direcciones d on p.id_direccion = d.id_direccion
      -- inner join items_pedido ip on p.id_pedido = ip.id_pedido
      -- inner join productos p2 on ip.id_producto = p2.id_producto 
      -- inner join producto_imagenes pi2 on p2.id_producto = pi2.id_producto 
      where p.id_usuario = ?;`, 10);


    res.render('pedidos', { 
      pedidos: pedidos, // Aquí pasamos la variable a la vista
      title: 'Pedidos',  // Agregamos el título aquí
      isAdmin: false, isLogin: false, // Cambia esto según tu lógica de autenticación
    });
    
    /* res.json({
      success: true,
      msg: 'Producto encontrado',
      data: productosConPrecioNumero[0] // Debería devolver 2
    }); */

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al conectar con MySQL',
      error: error.message
    });
  }
});

app.get('/checkout', async (req, res) => {
  try {

    if (!req.session.usuario) {
        // Redirige al usuario a la página principal si no está autenticado
        return res.redirect('/');
    }
    const usuarioId = req.session.usuario.id; // Aquí accedes al ID del usuario

    const [ultimosProductos] = await pool.query(`select 
                                                      p.nombre,
                                                      p.precio as precio,
                                                      (p.precio*c.cantidad) as total,
                                                      pi2.imagen as imagen,
                                                      c.cantidad as cantidad
                                                    from carrito c
                                                    inner join productos p on c.id_producto = p.id_producto
                                                    inner join producto_imagenes pi2 on p.id_producto = pi2.id_producto and pi2.principal = 1
                                                    where c.id_usuario  = ?;`, [usuarioId]);
    // Convertir precios a número
    const UltimosProductosConPrecioNumero = ultimosProductos.map(producto => ({
      ...producto,
      precio: Number(producto.precio)  // o parseFloat(producto.precio)
    }));

    // Pasar productos a la vista
    res.render('checkout', { 
      title: 'Inicio', 
      isAdmin: false, isLogin: false, 
      isGeneral: true, 
      ultimosProductos: UltimosProductosConPrecioNumero // Aquí pasamos la variable a la vista
    });
    
    /* res.json({
      success: true,
      msg: 'Producto encontrado',
      data: productosConPrecioNumero[0] // Debería devolver 2
    }); */

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al conectar con MySQL',
      error: error.message
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('Servidor en http://0.0.0.0:${PORT}');
});
const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const pool = require('../database'); // Ajusta la ruta si es necesario



// Configuración de almacenamiento para multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/images/productos')); // Ruta relativa a tu proyecto
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // Renombra el archivo
  }
});

// Inicializar multer con la configuración de almacenamiento
const upload = multer({ storage: storage });

router.post('/gridProductos', async (req, res) => {
  const { estatus } = req.body; // Solo necesitas el correo para la consulta
  try {
    // Realiza la consulta a la base de datos
    const productos = await pool.query(`SELECT 
            p.id_producto,
            p.nombre,
            p.descripcion,
            p.precio,
            p.id_categoria,
            p.cantidad_inventario,
            p.imagen_url,
            p.estatus,
            p.fecha_creacion,
            pi2.imagen as imagen
        FROM productos p
        inner join producto_imagenes pi2 on p.id_producto = pi2.id_producto and pi2.principal=1;`);

      // Redirige a la pantalla de inicio
      return res.status(200).json({ 
        success: true,
        data : productos[0],
      });
  } catch (error) {
    console.error('Error al consultar usuarios:', error);
    res.status(500).json({ error: 'Error al consultar usuarios' });
  }
});


router.post('/obtenDatosProducto', async (req, res) => {
  const { id } = req.body; // Solo necesitas el correo para la consulta
  try {
    // Realiza la consulta a la base de datos
    const productos = await pool.query(`SELECT 
            p.id_producto,
            p.nombre,
            p.descripcion,
            p.precio,
            p.id_categoria,
            p.cantidad_inventario,
            p.imagen_url,
            p.estatus,
            p.fecha_creacion,
            pi2.imagen as imagen
        FROM productos p
        inner join producto_imagenes pi2 on p.id_producto = pi2.id_producto and pi2.principal=1
        WHERE p.id_producto = ?;`, [id]);

      // Redirige a la pantalla de inicio
      return res.status(200).json({ 
        success: true,
        data : productos,
      });
  } catch (error) {
    console.error('Error al consultar usuarios:', error);
    res.status(500).json({ error: 'Error al consultar usuarios' });
  }
});

// Ruta para manejar la subida de archivos
router.post('/guardar', upload.single('file'), (req, res) => {
    const { nombre, stock, descripcion, precio, categoria, lastID } = req.body; // Obtén los datos del formulario
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se ha enviado ningún archivo' });
    }
    // Aquí puedes guardar la información del producto en la base de datos


    
    const result = pool.query(
        'INSERT INTO productos (id_producto,nombre, descripcion, precio, id_categoria, cantidad_inventario, imagen_url, estatus, fecha_creacion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())',
        [lastID,nombre, descripcion, precio,  categoria, 0, req.file.filename, 1]
    );

    
    
    pool.query(
        "INSERT INTO producto_imagenes ( id_producto, imagen, visible, principal) VALUES ("+lastID+", '"+req.file.filename+"', 1, 1)"
    );

    /* 
    // Insertar nuevo usuario en la base de datos
    pool.query(
        'INSERT INTO usuarios (nombre, apellidos, correo, password, fecha_creacion) VALUES (?, ?, ?, ?, NOW())',
        [nombre, apellidos, correo, hashedPassword]
    ); */

    
    res.status(200).json({ error: 0,message: `Archivo subido correctamente: ${req.file.filename}` });

  } catch (error) {
    console.error('Error al subir archivo:', error);
    res.status(500).json({ error: 1, message: 'Error al subir el archivo' });
  }
});



router.post('/lastID', async (req, res) => {
  const { estatus } = req.body; // Solo necesitas el correo para la consulta
  try {
    // Realiza la consulta a la base de datos
    const productos = await pool.query(`SELECT id_producto+1 as lastID FROM productos ORDER BY id_producto DESC LIMIT 1;`);

      // Redirige a la pantalla de inicio
      return res.status(200).json({ 
        success: true,
        data : productos[0],
      });
  } catch (error) {
    console.error('Error al consultar usuarios:', error);
    res.status(500).json({ error: 'Error al consultar usuarios' });
  }
}); 


router.post('/selectCategorias', async (req, res) => {
  const { estatus } = req.body; // Solo necesitas el correo para la consulta
  try {
    // Realiza la consulta a la base de datos
    const categorias = await pool.query(`SELECT * FROM categorias;`);

      // Redirige a la pantalla de inicio
      return res.status(200).json({ 
        success: true,
        data : categorias[0],
      });
  } catch (error) {
    console.error('Error al consultar usuarios:', error);
    res.status(500).json({ error: 'Error al consultar usuarios' });
  }
});

module.exports = router;
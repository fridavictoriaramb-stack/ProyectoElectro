require('dotenv').config(); 
const mysql = require('mysql2/promise'); // Usamos la versión con Promesas

// Configuración de la conexión (ajusta estos valores)
const config = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,    // Número máximo de conexiones
};

// Crear el pool de conexiones
const pool = mysql.createPool(config);

// Exportar para usarlo en otras partes del proyecto
module.exports = pool;
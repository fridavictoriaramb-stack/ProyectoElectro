const pool = require('./database');

// Función para insertar un nuevo usuario
async function insertUser(userData) {
  const { correo, password, nombre, apellidos, direccion, telefono, rol } = userData;

  const query = `
    INSERT INTO usuarios (correo, password, nombre, apellidos, direccion, telefono, rol, fecha_creacion)
    VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
  `;
  const values = [correo, password, nombre, apellidos, direccion, telefono, rol];

  try {
    const [result] = await pool.query(query, values);
    return result.insertId; // Retornar el ID del usuario insertado
  } catch (error) {
    throw error; // Manejo de errores
  }
}

module.exports = {
  insertUser,
};
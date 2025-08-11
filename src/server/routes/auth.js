const express = require("express");
const router = express.Router();
const db = require("./database"); // Usar la conexión existente a la base de datos

// Ruta para registrar un usuario
router.post("/register", async (req, res) => {
  const { correo, password, nombre, apellidos, direccion, telefono, rol } = req.body;

  // Validar datos requeridos
  if (!correo || !password || !nombre || !apellidos) {
    return res.status(400).json({ message: "Faltan campos obligatorios." });
  }

  try {
    // Insertar datos en la base de datos
    const query = `
      INSERT INTO usuarios (correo, password, nombre, apellidos, direccion, telefono, rol, fecha_creacion)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    await db.execute(query, [correo, password, nombre, apellidos, direccion || null, telefono || null, rol || "cliente"]);

    res.status(201).json({ message: "Usuario registrado exitosamente." });
  } catch (error) {
    console.error("Error al registrar usuario:", error);
    res.status(500).json({ message: "Error interno del servidor." });
  }
});

module.exports = router;

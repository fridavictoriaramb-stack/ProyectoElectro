const express = require("express");
const bodyParser = require("body-parser");
const authRoutes = require("./routes/auth"); // Importar las rutas de auth.js

const app = express();

// Middleware para analizar el cuerpo de las solicitudes
app.use(bodyParser.json());

// Middleware para registrar las rutas de autenticación
app.use("/api", authRoutes); // Las rutas de auth.js estarán bajo el prefijo "/api"

// Ruta base para verificar que el servidor está funcionando
app.get("/", (req, res) => {
  res.send("Servidor funcionando correctamente");
});

// Middleware para manejar rutas no encontradas
app.use((req, res, next) => {
  res.status(404).json({ message: "Ruta no encontrada" });
});

// Middleware para manejar errores
app.use((err, req, res, next) => {
  console.error("Error interno del servidor:", err);
  res.status(500).json({ message: "Error interno del servidor" });
});

// Iniciar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});

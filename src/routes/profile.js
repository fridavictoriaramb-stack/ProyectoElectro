// routes/profile.js
const express = require('express');
const router = express.Router();

// Middleware de autenticación (reusable)
function checkAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/auth/login');
}

// Ruta protegida
router.get('/perfil', checkAuth, (req, res) => {
  res.render('perfil', { user: req.user });
});

module.exports = router;
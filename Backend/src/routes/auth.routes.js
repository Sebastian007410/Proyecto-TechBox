const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

router.get('/test', (req, res) => {
    res.json({
        mensaje: 'Las rutas de autenticación funcionan correctamente'
    });
});

// Ruta para registrar un nuevo usuario
router.post('/register', authController.register);

// Ruta para iniciar sesión
router.post('/login', authController.login);

// Ruta protegida para consultar el perfil del usuario
router.get('/profile', verificarToken, (req, res) => {
    res.status(200).json({
        mensaje: 'Acceso autorizado',
        usuario: req.usuario
    });
});

// Ruta exclusiva para Administradores
router.get(
    '/admin',
    verificarToken,
    verificarRol('Administrador'),
    (req, res) => {
        res.status(200).json({
            mensaje: 'Bienvenido al panel de administración de TechBox',
            usuario: req.usuario
        });
    }
);

module.exports = router;
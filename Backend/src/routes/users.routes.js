const express = require('express');
const router = express.Router();

const usersController = require('../controllers/users.controller');
const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Listar usuarios (solo Administrador)
router.get(
    '/',
    verificarToken,
    verificarRol('Administrador'),
    usersController.getAllUsers
);

// Consultar un usuario por su ID (solo Administrador)
router.get(
    '/:id',
    verificarToken,
    verificarRol('Administrador'),
    usersController.getUserById
);


// Cambiar el estado de un usuario (solo Administrador)
router.patch(
    '/:id/status',
    verificarToken,
    verificarRol('Administrador'),
    usersController.updateUserStatus
);


// Cambiar el rol de un usuario (solo Administrador)
router.patch(
    '/:id/role',
    verificarToken,
    verificarRol('Administrador'),
    usersController.updateUserRole
);

module.exports = router;

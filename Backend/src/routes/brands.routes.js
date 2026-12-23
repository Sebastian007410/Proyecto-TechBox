const express = require('express');
const router = express.Router();

const brandsController = require('../controllers/brands.controller');
const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Listar todas las marcas
router.get(
    '/',
    brandsController.getAllBrands
);

// Registrar una nueva marca (solo Administrador)
router.post(
    '/',
    verificarToken,
    verificarRol('Administrador'),
    brandsController.createBrand
);

// Obtener una marca por su ID
router.get(
    '/:id',
    brandsController.getBrandById
);

// Actualizar una marca (solo Administrador)
router.put(
    '/:id',
    verificarToken,
    verificarRol('Administrador'),
    brandsController.updateBrand
);

// Activar o desactivar una marca (solo Administrador)
router.patch(
    '/:id/status',
    verificarToken,
    verificarRol('Administrador'),
    brandsController.updateBrandStatus
);

module.exports = router;
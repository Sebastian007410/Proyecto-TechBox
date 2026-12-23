const express = require('express');
const router = express.Router();

const categoriesController = require('../controllers/categories.controller');
const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Listar todas las categorías
router.get(
    '/',
    categoriesController.getAllCategories
);

// Obtener una categoría por su ID
router.get(
    '/:id',
    categoriesController.getCategoryById
);

// Registrar una nueva categoría (solo Administrador)
router.post(
    '/',
    verificarToken,
    verificarRol('Administrador'),
    categoriesController.createCategory
);

// Actualizar una categoría (solo Administrador)
router.put(
    '/:id',
    verificarToken,
    verificarRol('Administrador'),
    categoriesController.updateCategory
);

// Activar o desactivar una categoría (solo Administrador)
router.patch(
    '/:id/status',
    verificarToken,
    verificarRol('Administrador'),
    categoriesController.updateCategoryStatus
);

module.exports = router;

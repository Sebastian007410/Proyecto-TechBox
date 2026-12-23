const express = require('express');
const router = express.Router();

const productsController = require('../controllers/products.controller');

const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Obtener todos los productos
router.get('/', productsController.getAllProducts);

// Obtener imágenes de un producto
router.get('/:id/images', productsController.getProductImages);

// Agregar una imagen a un producto (solo Administrador)
router.post(
    '/:id/images',
    verificarToken,
    verificarRol('Administrador'),
    productsController.addProductImage
);

// Establecer imagen principal (solo Administrador)
router.put(
    '/:id/images/:id_imagen/main',
    verificarToken,
    verificarRol('Administrador'),
    productsController.setMainProductImage
);

// Eliminar una imagen de un producto (solo Administrador)
router.delete(
    '/:id/images/:id_imagen',
    verificarToken,
    verificarRol('Administrador'),
    productsController.deleteProductImage
);

// Obtener un producto por su ID
router.get('/:id', productsController.getProductById);

// Registrar un producto (solo Administrador)
router.post(
    '/',
    verificarToken,
    verificarRol('Administrador'),
    productsController.createProduct
);

// Actualizar un producto (solo Administrador)
router.put(
    '/:id',
    verificarToken,
    verificarRol('Administrador'),
    productsController.updateProduct
);

// Cambiar estado de un producto (solo Administrador)
router.patch(
    '/:id/status',
    verificarToken,
    verificarRol('Administrador'),
    productsController.updateProductStatus
);

module.exports = router;
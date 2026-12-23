const express = require('express');
const router = express.Router();

const inventoryController = require('../controllers/inventory.controller');
const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Consultar todo el inventario
router.get(
    '/',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.getAllInventory
);

// Consultar inventario de un producto
router.get(
    '/:id',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.getInventoryByProduct
);

// Actualizar stock de un producto
router.patch(
    '/:id/stock',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.updateStock
);

// Actualizar stock mínimo de un producto
router.patch(
    '/:id/minimum-stock',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.updateMinimumStock
);

module.exports = router;
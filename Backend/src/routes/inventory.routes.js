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

// Consultar historial de movimientos
router.get(
    '/movements',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.getAllMovements
);

// Consultar inventario de un producto
router.get(
    '/:id',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.getInventoryByProduct
);

// Actualizar stock mínimo
router.patch(
    '/:id/minimum-stock',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.updateMinimumStock
);

// Registrar entrada de productos
router.post(
    '/:id/entrada',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.registrarEntrada
);

// Registrar salida de productos
router.post(
    '/:id/salida',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.registrarSalida
);

// Registrar ajuste de inventario
router.post(
    '/:id/ajuste',
    verificarToken,
    verificarRol('Administrador', 'Personal de almacen'),
    inventoryController.registrarAjuste
);

module.exports = router;
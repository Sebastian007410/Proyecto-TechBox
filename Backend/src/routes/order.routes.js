
const express = require('express');
const router = express.Router();

const orderController = require('../controllers/order.controller');
const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Crear una orden de venta
router.post('/', verificarToken, orderController.createOrder);

// Obtener historial de órdenes
router.get('/', verificarToken, orderController.getOrdersByUser);

// Obtener detalle de una orden
router.get('/:id', verificarToken, orderController.getOrderById);

// Actualizar estado de una orden (solo Administrador)
router.patch(
    '/:id/status',
    verificarToken,
    verificarRol('Administrador'),
    orderController.updateOrderStatus
);

module.exports = router;


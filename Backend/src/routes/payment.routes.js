const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/payment.controller');
const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Registrar un pago
router.post(
    '/',
    verificarToken,
    paymentController.createPayment
);

// Obtener los pagos del usuario
router.get(
    '/',
    verificarToken,
    paymentController.getPaymentsByUser
);

// Obtener el detalle de un pago
router.get(
    '/:id',
    verificarToken,
    paymentController.getPaymentById
);

// Actualizar el estado de un pago (solo administrador)
router.patch(
    '/:id/status',
    verificarToken,
    verificarRol('Administrador'),
    paymentController.updatePaymentStatus
);

module.exports = router;
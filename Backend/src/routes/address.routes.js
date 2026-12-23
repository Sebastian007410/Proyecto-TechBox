const express = require('express');
const router = express.Router();

const addressController = require('../controllers/address.controller');
const verificarToken = require('../middlewares/auth.middleware');

// Consultar todas las direcciones del usuario autenticado
router.get(
    '/',
    verificarToken,
    addressController.getAddressesByUser
);

// Consultar una dirección específica
router.get(
    '/:id',
    verificarToken,
    addressController.getAddressById
);

// Registrar una dirección
router.post(
    '/',
    verificarToken,
    addressController.createAddress
);

// Actualizar una dirección
router.put(
    '/:id',
    verificarToken,
    addressController.updateAddress
);

// Eliminar una dirección
router.delete(
    '/:id',
    verificarToken,
    addressController.deleteAddress
);

// Establecer una dirección como predeterminada
router.patch(
    '/:id/default',
    verificarToken,
    addressController.setDefaultAddress
);

module.exports = router;
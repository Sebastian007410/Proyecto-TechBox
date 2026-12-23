const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cart.controller');
const verificarToken = require('../middlewares/auth.middleware');

// Obtener el carrito del usuario autenticado
router.get('/', verificarToken, cartController.getCart);

// Agregar un producto al carrito
router.post('/items', verificarToken, cartController.addProductToCart);

// Actualizar cantidad de un producto del carrito
router.put('/items/:id', verificarToken, cartController.updateCartItemQuantity);

// Eliminar un producto del carrito
router.delete('/items/:id', verificarToken, cartController.removeProductFromCart);

// Consultar carrito del usuario autenticado
router.get(
    '/',
    verificarToken,
    cartController.getCart
);

// Agregar un producto al carrito
router.post(
    '/items',
    verificarToken,
    cartController.addProductToCart
);

module.exports = router;
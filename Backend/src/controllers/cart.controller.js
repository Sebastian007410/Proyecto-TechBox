const cartService = require('../services/cart.service');

// Obtener el carrito del usuario autenticado
const getCart = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        // Obtener o crear el carrito
        const carrito = await cartService.getOrCreateCart(id_usuario);

        // Obtener los artículos del carrito
        const articulos = await cartService.getCartItems(
            carrito.id_carrito
        );

        // Calcular el total
        const total = articulos.reduce(
            (acumulado, articulo) => acumulado + Number(articulo.subtotal),
            0
        );

        return res.status(200).json({
            mensaje: 'Carrito obtenido correctamente',
            carrito: {
                id_carrito: carrito.id_carrito,
                id_usuario: carrito.id_usuario,
                estado: carrito.estado,
                articulos,
                cantidad_articulos: articulos.length,
                total: Number(total.toFixed(2))
            }
        });

    } catch (error) {
        console.error('Error al obtener carrito:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener el carrito'
        });
    }
};

// Agregar un producto al carrito
const addProductToCart = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;
        const { id_producto, cantidad } = req.body;

        // Validar ID del producto
        if (!Number.isInteger(id_producto) || id_producto <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        // Validar cantidad
        if (!Number.isInteger(cantidad) || cantidad <= 0) {
            return res.status(400).json({
                mensaje: 'La cantidad debe ser un número entero mayor que cero'
            });
        }

        // Obtener o crear carrito
        const carrito = await cartService.getOrCreateCart(id_usuario);

        // Agregar producto
        const resultado = await cartService.addProductToCart(
            carrito.id_carrito,
            id_producto,
            cantidad
        );

        return res.status(200).json({
            mensaje: resultado === 'CREATED'
                ? 'Producto agregado al carrito correctamente'
                : 'Cantidad del producto actualizada correctamente'
        });

    } catch (error) {
        console.error('Error al agregar producto al carrito:', error);

        return res.status(500).json({
            mensaje: 'Error interno al agregar el producto al carrito'
        });
    }
};

// Actualizar cantidad de un producto del carrito
const updateCartItemQuantity = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;
        const id_articulo = Number(req.params.id);
        const { cantidad } = req.body;

        if (!Number.isInteger(id_articulo) || id_articulo <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del artículo no es válido'
            });
        }

        if (!Number.isInteger(cantidad) || cantidad <= 0) {
            return res.status(400).json({
                mensaje: 'La cantidad debe ser un número entero mayor que cero'
            });
        }

        const carrito = await cartService.getOrCreateCart(id_usuario);

        const actualizado = await cartService.updateCartItemQuantity(
            carrito.id_carrito,
            id_articulo,
            cantidad
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'El artículo no existe en tu carrito'
            });
        }

        return res.status(200).json({
            mensaje: 'Cantidad del producto actualizada correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar cantidad del carrito:', error);
        return res.status(500).json({
            mensaje: 'Error interno al actualizar la cantidad'
        });
    }
};

// Eliminar un producto del carrito
const removeProductFromCart = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;
        const id_articulo = Number(req.params.id);

        if (!Number.isInteger(id_articulo) || id_articulo <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del artículo no es válido'
            });
        }

        const carrito = await cartService.getOrCreateCart(id_usuario);

        const eliminado = await cartService.removeProductFromCart(
            carrito.id_carrito,
            id_articulo
        );

        if (!eliminado) {
            return res.status(404).json({
                mensaje: 'El artículo no existe en tu carrito'
            });
        }

        return res.status(200).json({
            mensaje: 'Producto eliminado del carrito correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar producto del carrito:', error);
        return res.status(500).json({
            mensaje: 'Error interno al eliminar el producto'
        });
    }
};

module.exports = {
    getCart,
    addProductToCart,
    updateCartItemQuantity,
    removeProductFromCart
};
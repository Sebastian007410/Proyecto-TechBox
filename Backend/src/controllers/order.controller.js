const orderService = require('../services/order.service');

// Crear una orden de venta
const createOrder = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;
        const { id_direccion, notas } = req.body;

        if (
            id_direccion !== undefined &&
            id_direccion !== null &&
            (!Number.isInteger(id_direccion) || id_direccion <= 0)
        ) {
            return res.status(400).json({
                mensaje: 'El ID de la dirección no es válido'
            });
        }

        if (notas !== undefined && notas !== null &&
            (typeof notas !== 'string' || notas.length > 500)) {
            return res.status(400).json({
                mensaje: 'Las notas deben tener máximo 500 caracteres'
            });
        }

        const orden = await orderService.createOrder(
            id_usuario,
            id_direccion,
            notas
        );

        return res.status(201).json({
            mensaje: 'Orden de venta creada correctamente',
            orden
        });

    } catch (error) {
        console.error('Error al crear orden:', error);

        return res.status(400).json({
            mensaje: error.message || 'Error al crear la orden de venta'
        });
    }
};

// Obtener historial de órdenes del usuario
const getOrdersByUser = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const ordenes = await orderService.getOrdersByUser(id_usuario);

        return res.status(200).json({
            mensaje: 'Historial de órdenes obtenido correctamente',
            cantidad: ordenes.length,
            ordenes
        });

    } catch (error) {
        console.error('Error al obtener órdenes:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener el historial de órdenes'
        });
    }
};

// Obtener detalle de una orden
const getOrderById = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;
        const id_orden = Number(req.params.id);

        if (!Number.isInteger(id_orden) || id_orden <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la orden no es válido'
            });
        }

        const orden = await orderService.getOrderById(
            id_orden,
            id_usuario
        );

        if (!orden) {
            return res.status(404).json({
                mensaje: 'La orden no existe o no te pertenece'
            });
        }

        return res.status(200).json({
            mensaje: 'Detalle de la orden obtenido correctamente',
            orden
        });

    } catch (error) {
        console.error('Error al obtener detalle de orden:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener el detalle de la orden'
        });
    }
};

// Actualizar estado de una orden
const updateOrderStatus = async (req, res) => {
    try {
        const id_orden = Number(req.params.id);
        const { estado_orden } = req.body;

        if (!Number.isInteger(id_orden) || id_orden <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la orden no es válido'
            });
        }

        const estadosPermitidos = [
            'PENDING',
            'CONFIRMED',
            'PROCESSING',
            'SHIPPED',
            'DELIVERED',
            'CANCELLED'
        ];

        if (!estadosPermitidos.includes(estado_orden)) {
            return res.status(400).json({
                mensaje: 'El estado de la orden no es válido'
            });
        }

        const actualizado = await orderService.updateOrderStatus(
            id_orden,
            estado_orden
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'La orden no existe'
            });
        }

        return res.status(200).json({
            mensaje: 'Estado de la orden actualizado correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar estado de orden:', error);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el estado de la orden'
        });
    }
};

module.exports = {
    createOrder,
    getOrdersByUser,
    getOrderById,
    updateOrderStatus
};
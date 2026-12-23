const paymentService = require('../services/payment.service');

// Registrar un pago
const createPayment = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;
        const { id_orden, metodo_pago } = req.body;

        if (!id_orden || !metodo_pago) {
            return res.status(400).json({
                mensaje: 'El ID de la orden y el método de pago son obligatorios'
            });
        }

        const metodosPermitidos = [
            'CASH',
            'BANK_TRANSFER',
            'CARD',
            'YAPE',
            'PLIN',
            'SIMULATED'
        ];

        if (!metodosPermitidos.includes(metodo_pago)) {
            return res.status(400).json({
                mensaje: 'Método de pago no válido'
            });
        }

        const pago = await paymentService.createPayment(
            id_usuario,
            id_orden,
            metodo_pago
        );

        return res.status(201).json({
            mensaje: 'Pago registrado correctamente',
            pago
        });

    } catch (error) {
        return res.status(400).json({
            mensaje: error.message
        });
    }
};

// Obtener los pagos de un usuario
const getPaymentsByUser = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const pagos = await paymentService.getPaymentsByUser(id_usuario);

        return res.status(200).json(pagos);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al obtener los pagos',
            error: error.message
        });
    }
};

// Obtener el detalle de un pago
const getPaymentById = async (req, res) => {
    try {
        const id_pago = Number(req.params.id);
        const id_usuario = req.usuario.id_usuario;

        if (!Number.isInteger(id_pago) || id_pago <= 0) {
            return res.status(400).json({
                mensaje: 'ID de pago no válido'
            });
        }

        const pago = await paymentService.getPaymentById(
            id_pago,
            id_usuario
        );

        if (!pago) {
            return res.status(404).json({
                mensaje: 'Pago no encontrado'
            });
        }

        return res.status(200).json(pago);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al obtener el pago',
            error: error.message
        });
    }
};

// Actualizar el estado de un pago
const updatePaymentStatus = async (req, res) => {
    try {
        const id_pago = Number(req.params.id);
        const { estado_pago, codigo_transaccion } = req.body;

        if (!Number.isInteger(id_pago) || id_pago <= 0) {
            return res.status(400).json({
                mensaje: 'ID de pago no válido'
            });
        }

        const estadosPermitidos = [
            'PENDING',
            'APPROVED',
            'REJECTED',
            'REFUNDED'
        ];

        if (!estadosPermitidos.includes(estado_pago)) {
            return res.status(400).json({
                mensaje: 'Estado de pago no válido'
            });
        }

        const actualizado = await paymentService.updatePaymentStatus(
            id_pago,
            estado_pago,
            codigo_transaccion
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'Pago no encontrado'
            });
        }

        return res.status(200).json({
            mensaje: 'Estado del pago actualizado correctamente'
        });

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al actualizar el pago',
            error: error.message
        });
    }
};

module.exports = {
    createPayment,
    getPaymentsByUser,
    getPaymentById,
    updatePaymentStatus
};
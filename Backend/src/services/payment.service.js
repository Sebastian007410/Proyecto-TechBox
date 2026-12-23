const db = require('../config/database');

// Registrar un pago
const createPayment = async (id_usuario, id_orden, metodo_pago) => {
    const conexion = await db.getConnection();

    try {
        await conexion.beginTransaction();

        // Verificar que la orden pertenezca al usuario
        const [ordenes] = await conexion.query(
            `SELECT
                id_orden,
                id_usuario,
                total,
                estado_orden
             FROM OrdenVenta
             WHERE id_orden = ?
             AND id_usuario = ?
             FOR UPDATE`,
            [id_orden, id_usuario]
        );

        if (ordenes.length === 0) {
            throw new Error('La orden no existe o no te pertenece');
        }

        const orden = ordenes[0];

        // Verificar que la orden no esté cancelada
        if (orden.estado_orden === 'CANCELLED') {
            throw new Error('No se puede pagar una orden cancelada');
        }

        // Verificar si la orden ya tiene un pago aprobado
        const [pagosAprobados] = await conexion.query(
            `SELECT id_pago
             FROM Pagos
             WHERE id_orden = ?
             AND estado_pago = 'APPROVED'`,
            [id_orden]
        );

        if (pagosAprobados.length > 0) {
            throw new Error('Esta orden ya tiene un pago aprobado');
        }

        // Registrar el pago
        const [resultado] = await conexion.query(
            `INSERT INTO Pagos (
                id_orden,
                metodo_pago,
                monto,
                estado_pago
            ) VALUES (?, ?, ?, 'PENDING')`,
            [
                id_orden,
                metodo_pago,
                orden.total
            ]
        );

        await conexion.commit();

        return {
            id_pago: resultado.insertId,
            id_orden: orden.id_orden,
            metodo_pago,
            monto: Number(orden.total),
            estado_pago: 'PENDING'
        };

    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
};

// Obtener los pagos de un usuario
const getPaymentsByUser = async (id_usuario) => {
    const [pagos] = await db.query(
        `SELECT
            p.id_pago,
            p.id_orden,
            o.numero_orden,
            p.metodo_pago,
            p.monto,
            p.estado_pago,
            p.codigo_transaccion,
            p.fecha_pago,
            p.fecha_creacion
         FROM Pagos p
         INNER JOIN OrdenVenta o
            ON p.id_orden = o.id_orden
         WHERE o.id_usuario = ?
         ORDER BY p.fecha_creacion DESC`,
        [id_usuario]
    );

    return pagos;
};

// Obtener el detalle de un pago
const getPaymentById = async (id_pago, id_usuario) => {
    const [pagos] = await db.query(
        `SELECT
            p.id_pago,
            p.id_orden,
            o.numero_orden,
            o.id_usuario,
            p.metodo_pago,
            p.monto,
            p.estado_pago,
            p.codigo_transaccion,
            p.fecha_pago,
            p.fecha_creacion
         FROM Pagos p
         INNER JOIN OrdenVenta o
            ON p.id_orden = o.id_orden
         WHERE p.id_pago = ?
         AND o.id_usuario = ?`,
        [id_pago, id_usuario]
    );

    return pagos.length > 0 ? pagos[0] : null;
};

// Actualizar el estado de un pago
const updatePaymentStatus = async (id_pago, estado_pago, codigo_transaccion) => {
    const [resultado] = await db.query(
        `UPDATE Pagos
         SET
            estado_pago = ?,
            codigo_transaccion = ?,
            fecha_pago = CASE
                WHEN ? = 'APPROVED' THEN NOW()
                ELSE fecha_pago
            END
         WHERE id_pago = ?`,
        [
            estado_pago,
            codigo_transaccion || null,
            estado_pago,
            id_pago
        ]
    );

    return resultado.affectedRows > 0;
};

module.exports = {
    createPayment,
    getPaymentsByUser,
    getPaymentById,
    updatePaymentStatus
};

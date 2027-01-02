const db = require('../config/database');

// Obtener todo el inventario
const getAllInventory = async () => {
    const [inventario] = await db.query(
        `SELECT
            i.id_inventario,
            i.id_producto,
            p.nombre_producto,
            p.sku,
            i.stock,
            i.stock_minimo,
            i.fecha_actualizacion,
            CASE
                WHEN i.stock = 0 THEN 'SIN STOCK'
                WHEN i.stock <= i.stock_minimo THEN 'STOCK BAJO'
                ELSE 'DISPONIBLE'
            END AS estado_stock
         FROM Inventario i
         INNER JOIN Productos p
            ON i.id_producto = p.id_producto
         ORDER BY i.id_inventario DESC`
    );

    return inventario;
};

// Obtener inventario de un producto
const getInventoryByProduct = async (id_producto) => {
    const [inventario] = await db.query(
        `SELECT
            i.id_inventario,
            i.id_producto,
            p.nombre_producto,
            p.sku,
            i.stock,
            i.stock_minimo,
            i.fecha_actualizacion
         FROM Inventario i
         INNER JOIN Productos p
            ON i.id_producto = p.id_producto
         WHERE i.id_producto = ?`,
        [id_producto]
    );

    return inventario[0] || null;
};


// Obtener historial de movimientos
const getAllMovements = async () => {
    const [movimientos] = await db.query(
        `SELECT
            m.id_movimiento,
            m.id_producto,
            p.nombre_producto,
            p.sku,
            m.id_usuario,
            u.email AS usuario_responsable,
            m.tipo_movimiento,
            m.cantidad,
            m.stock_anterior,
            m.stock_nuevo,
            m.motivo,
            m.fecha_movimiento
         FROM MovimientosInventario m
         INNER JOIN Productos p
            ON m.id_producto = p.id_producto
         INNER JOIN Usuarios u
            ON m.id_usuario = u.id_usuario
         ORDER BY m.fecha_movimiento DESC`
    );

    return movimientos;
};


// Actualizar stock mínimo
const updateMinimumStock = async (id_producto, stock_minimo) => {
    const [resultado] = await db.query(
        `UPDATE Inventario
         SET stock_minimo = ?
         WHERE id_producto = ?`,
        [stock_minimo, id_producto]
    );

    return resultado.affectedRows > 0;
};

// Registrar un movimiento de inventario
const registrarMovimiento = async (
    id_producto,
    id_usuario,
    tipo_movimiento,
    cantidad,
    motivo
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Bloquear el registro para evitar modificaciones simultáneas
        const [inventario] = await connection.query(
            `SELECT stock
             FROM Inventario
             WHERE id_producto = ?
             FOR UPDATE`,
            [id_producto]
        );

        if (inventario.length === 0) {
            throw new Error('INVENTARIO_NO_ENCONTRADO');
        }

        const stock_anterior = Number(inventario[0].stock);
        let stock_nuevo;

        if (tipo_movimiento === 'ENTRADA') {
            stock_nuevo = stock_anterior + cantidad;
        } else if (tipo_movimiento === 'SALIDA') {
            stock_nuevo = stock_anterior - cantidad;

            if (stock_nuevo < 0) {
                throw new Error('STOCK_INSUFICIENTE');
            }
        } else {
            throw new Error('TIPO_MOVIMIENTO_INVALIDO');
        }

        // Actualizar stock
        await connection.query(
            `UPDATE Inventario
             SET stock = ?
             WHERE id_producto = ?`,
            [stock_nuevo, id_producto]
        );

        // Registrar historial
        await connection.query(
            `INSERT INTO MovimientosInventario
                (id_producto, id_usuario, tipo_movimiento,
                 cantidad, stock_anterior, stock_nuevo, motivo)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                id_producto,
                id_usuario,
                tipo_movimiento,
                cantidad,
                stock_anterior,
                stock_nuevo,
                motivo || null
            ]
        );

        await connection.commit();

        return {
            id_producto,
            tipo_movimiento,
            cantidad,
            stock_anterior,
            stock_nuevo
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

// Registrar entrada
const registrarEntrada = async (
    id_producto,
    id_usuario,
    cantidad,
    motivo
) => {
    return registrarMovimiento(
        id_producto,
        id_usuario,
        'ENTRADA',
        cantidad,
        motivo
    );
};

// Registrar salida
const registrarSalida = async (
    id_producto,
    id_usuario,
    cantidad,
    motivo
) => {
    return registrarMovimiento(
        id_producto,
        id_usuario,
        'SALIDA',
        cantidad,
        motivo
    );
};

// Registrar ajuste de stock
const registrarAjuste = async (
    id_producto,
    id_usuario,
    stock_nuevo,
    motivo
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [inventario] = await connection.query(
            `SELECT stock
             FROM Inventario
             WHERE id_producto = ?
             FOR UPDATE`,
            [id_producto]
        );

        if (inventario.length === 0) {
            throw new Error('INVENTARIO_NO_ENCONTRADO');
        }

        const stock_anterior = Number(inventario[0].stock);
        const cantidad = Math.abs(stock_nuevo - stock_anterior);

        await connection.query(
            `UPDATE Inventario
             SET stock = ?
             WHERE id_producto = ?`,
            [stock_nuevo, id_producto]
        );

        await connection.query(
            `INSERT INTO MovimientosInventario
                (id_producto, id_usuario, tipo_movimiento,
                 cantidad, stock_anterior, stock_nuevo, motivo)
             VALUES (?, ?, 'AJUSTE', ?, ?, ?, ?)`,
            [
                id_producto,
                id_usuario,
                cantidad,
                stock_anterior,
                stock_nuevo,
                motivo || null
            ]
        );

        await connection.commit();

        return {
            id_producto,
            tipo_movimiento: 'AJUSTE',
            cantidad,
            stock_anterior,
            stock_nuevo
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

module.exports = {
    getAllInventory,
    getInventoryByProduct,
    updateMinimumStock,
    registrarEntrada,
    registrarSalida,
    registrarAjuste,
    getAllMovements
};
const db = require('../config/database');

// Crear una orden de venta
const createOrder = async (id_usuario, id_direccion, notas) => {
    const conexion = await db.getConnection();

    try {
        await conexion.beginTransaction();

        // Obtener el carrito activo del usuario
        const [carritos] = await conexion.query(
            `SELECT id_carrito
             FROM Carrito
             WHERE id_usuario = ?
             AND estado = 'ACTIVE'
             FOR UPDATE`,
            [id_usuario]
        );

        if (carritos.length === 0) {
            throw new Error('El usuario no tiene un carrito activo');
        }

        const id_carrito = carritos[0].id_carrito;

        // Obtener los productos del carrito
        const [articulos] = await conexion.query(
            `SELECT
                a.id_producto,
                a.cantidad,
                p.nombre_producto,
                p.sku,
                p.precio,
                p.descuento,
                p.estado,
                i.stock,
                ROUND(
                    p.precio * (1 - COALESCE(p.descuento, 0) / 100),
                    2
                ) AS precio_final
             FROM Articulos a
             INNER JOIN Productos p
                ON a.id_producto = p.id_producto
             INNER JOIN Inventario i
                ON p.id_producto = i.id_producto
             WHERE a.id_carrito = ?
             FOR UPDATE`,
            [id_carrito]
        );

        if (articulos.length === 0) {
            throw new Error('El carrito se encuentra vacío');
        }

        // Validar productos y stock
        for (const articulo of articulos) {
            if (articulo.estado !== 'ACTIVE') {
                throw new Error(
                    `El producto ${articulo.nombre_producto} no está disponible`
                );
            }

            if (articulo.stock < articulo.cantidad) {
                throw new Error(
                    `Stock insuficiente para ${articulo.nombre_producto}`
                );
            }
        }

        // Calcular subtotal e importe de descuento
        const subtotal = articulos.reduce(
            (total, articulo) =>
                total + Number(articulo.precio) * articulo.cantidad,
            0
        );

        const totalConDescuento = articulos.reduce(
            (total, articulo) =>
                total + Number(articulo.precio_final) * articulo.cantidad,
            0
        );

        const importe_descuento = Number(
            (subtotal - totalConDescuento).toFixed(2)
        );

        const costo_envio = 0;
        const total = Number(
            (totalConDescuento + costo_envio).toFixed(2)
        );

        // Generar número de orden
        const numero_orden = `TB-${Date.now()}-${id_usuario}`;

        // Registrar la orden
        const [resultadoOrden] = await conexion.query(
            `INSERT INTO OrdenVenta (
                numero_orden,
                id_usuario,
                id_direccion,
                subtotal,
                importe_descuento,
                costo_envio,
                total,
                notas
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                numero_orden,
                id_usuario,
                id_direccion || null,
                subtotal.toFixed(2),
                importe_descuento.toFixed(2),
                costo_envio.toFixed(2),
                total.toFixed(2),
                notas || null
            ]
        );

        const id_orden = resultadoOrden.insertId;

        // Registrar los productos de la orden
        for (const articulo of articulos) {
            const precio_unitario = Number(articulo.precio_final);
            const subtotal_articulo = Number(
                (precio_unitario * articulo.cantidad).toFixed(2)
            );

            await conexion.query(
                `INSERT INTO OrdenArticulo (
                    id_orden,
                    id_producto,
                    nombre_producto,
                    sku_producto,
                    precio_unitario,
                    cantidad,
                    subtotal
                ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    id_orden,
                    articulo.id_producto,
                    articulo.nombre_producto,
                    articulo.sku,
                    precio_unitario.toFixed(2),
                    articulo.cantidad,
                    subtotal_articulo.toFixed(2)
                ]
            );

            // Descontar stock
            await conexion.query(
                `UPDATE Inventario
                 SET stock = stock - ?
                 WHERE id_producto = ?`,
                [articulo.cantidad, articulo.id_producto]
            );
        }

        // Marcar el carrito como completado
        await conexion.query(
            `UPDATE Carrito
             SET estado = 'COMPLETED'
             WHERE id_carrito = ?`,
            [id_carrito]
        );

        await conexion.commit();

        return {
            id_orden,
            numero_orden,
            subtotal: Number(subtotal.toFixed(2)),
            importe_descuento,
            costo_envio,
            total
        };

    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
};

// Obtener las órdenes de un usuario
const getOrdersByUser = async (id_usuario) => {
    const [ordenes] = await db.query(
        `SELECT
            o.id_orden,
            o.numero_orden,
            o.subtotal,
            o.importe_descuento,
            o.costo_envio,
            o.total,
            o.estado_orden,
            o.fecha_pedido,
            COUNT(oa.id_orden_articulo) AS cantidad_articulos
         FROM OrdenVenta o
         LEFT JOIN OrdenArticulo oa
            ON o.id_orden = oa.id_orden
         WHERE o.id_usuario = ?
         GROUP BY
            o.id_orden,
            o.numero_orden,
            o.subtotal,
            o.importe_descuento,
            o.costo_envio,
            o.total,
            o.estado_orden,
            o.fecha_pedido
         ORDER BY o.fecha_pedido DESC`,
        [id_usuario]
    );

    return ordenes;
};

// Obtener el detalle de una orden
const getOrderById = async (id_orden, id_usuario) => {
    // Obtener información general de la orden
    const [ordenes] = await db.query(
        `SELECT
            o.id_orden,
            o.numero_orden,
            o.id_usuario,
            o.id_direccion,
            o.subtotal,
            o.importe_descuento,
            o.costo_envio,
            o.total,
            o.estado_orden,
            o.notas,
            o.fecha_pedido
         FROM OrdenVenta o
         WHERE o.id_orden = ?
         AND o.id_usuario = ?`,
        [id_orden, id_usuario]
    );

    if (ordenes.length === 0) {
        return null;
    }

    // Obtener los productos de la orden
    const [articulos] = await db.query(
        `SELECT
            id_orden_articulo,
            id_producto,
            nombre_producto,
            sku_producto,
            precio_unitario,
            cantidad,
            subtotal
         FROM OrdenArticulo
         WHERE id_orden = ?
         ORDER BY id_orden_articulo ASC`,
        [id_orden]
    );

    return {
        ...ordenes[0],
        articulos
    };
};

// Actualizar estado de una orden
const updateOrderStatus = async (id_orden, estado_orden) => {
    const [resultado] = await db.query(
        `UPDATE OrdenVenta
         SET estado_orden = ?
         WHERE id_orden = ?`,
        [estado_orden, id_orden]
    );

    return resultado.affectedRows > 0;
};

module.exports = {
    createOrder,
    getOrdersByUser,
    getOrderById,
    updateOrderStatus
};

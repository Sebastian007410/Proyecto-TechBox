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

// Actualizar stock de un producto
const updateStock = async (id_producto, stock) => {
    const [resultado] = await db.query(
        `UPDATE Inventario
         SET stock = ?
         WHERE id_producto = ?`,
        [stock, id_producto]
    );

    return resultado.affectedRows > 0;
};

// Actualizar stock mínimo de un producto
const updateMinimumStock = async (id_producto, stock_minimo) => {
    const [resultado] = await db.query(
        `UPDATE Inventario
         SET stock_minimo = ?
         WHERE id_producto = ?`,
        [stock_minimo, id_producto]
    );

    return resultado.affectedRows > 0;
};

module.exports = {
    getAllInventory,
    getInventoryByProduct,
    updateStock,
    updateMinimumStock
};
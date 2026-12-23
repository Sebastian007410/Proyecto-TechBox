const db = require('../config/database');

// Obtener el carrito del usuario o crearlo si no existe
const getOrCreateCart = async (id_usuario) => {
    // Buscar un carrito activo del usuario
    const [carritos] = await db.query(
        `SELECT *
         FROM Carrito
         WHERE id_usuario = ?
         AND estado = 'ACTIVE'
         LIMIT 1`,
        [id_usuario]
    );

    if (carritos.length > 0) {
        return carritos[0];
    }

    // Crear un nuevo carrito si no existe uno activo
    const [resultado] = await db.query(
        `INSERT INTO Carrito (id_usuario, estado)
         VALUES (?, 'ACTIVE')`,
        [id_usuario]
    );

    const [nuevoCarrito] = await db.query(
        `SELECT *
         FROM Carrito
         WHERE id_carrito = ?`,
        [resultado.insertId]
    );

    return nuevoCarrito[0];
};


// Obtener los artículos de un carrito
const getCartItems = async (id_carrito) => {
    const [articulos] = await db.query(
        `SELECT
            a.id_articulo,
            a.id_carrito,
            a.id_producto,
            p.nombre_producto,
            p.sku,
            p.precio,
            p.descuento,
            a.cantidad,
            ip.url_imagen,
            ROUND(
                p.precio * (1 - COALESCE(p.descuento, 0) / 100),
                2
            ) AS precio_final,
            ROUND(
                a.cantidad * p.precio *
                (1 - COALESCE(p.descuento, 0) / 100),
                2
            ) AS subtotal
         FROM Articulos a
         INNER JOIN Productos p
            ON a.id_producto = p.id_producto
         LEFT JOIN ImagenProducto ip
            ON p.id_producto = ip.id_producto
            AND ip.principal = 1
         WHERE a.id_carrito = ?
         ORDER BY a.fecha_creacion DESC`,
        [id_carrito]
    );

    return articulos;
};

// Agregar un producto al carrito
const addProductToCart = async (id_carrito, id_producto, cantidad) => {
    // Verificar si el producto ya está en el carrito
    const [articulos] = await db.query(
        `SELECT id_articulo, cantidad
         FROM Articulos
         WHERE id_carrito = ?
         AND id_producto = ?`,
        [id_carrito, id_producto]
    );

    if (articulos.length > 0) {
        // Si existe, aumentar la cantidad
        await db.query(
            `UPDATE Articulos
             SET cantidad = cantidad + ?
             WHERE id_articulo = ?`,
            [cantidad, articulos[0].id_articulo]
        );

        return 'UPDATED';
    }

    // Si no existe, registrar el producto
    await db.query(
        `INSERT INTO Articulos (
            id_carrito,
            id_producto,
            cantidad
        ) VALUES (?, ?, ?)`,
        [id_carrito, id_producto, cantidad]
    );

    return 'CREATED';
};

// Actualizar cantidad de un producto del carrito
const updateCartItemQuantity = async (id_carrito, id_articulo, cantidad) => {

    // Verificar que el artículo pertenezca al carrito
    const [articulos] = await db.query(
        `SELECT id_articulo
         FROM Articulos
         WHERE id_articulo = ?
         AND id_carrito = ?`,
        [id_articulo, id_carrito]
    );

    if (articulos.length === 0) {
        return false;
    }

    // Actualizar cantidad
    await db.query(
        `UPDATE Articulos
         SET cantidad = ?
         WHERE id_articulo = ?
         AND id_carrito = ?`,
        [cantidad, id_articulo, id_carrito]
    );

    return true;
};

// Eliminar un producto del carrito
const removeProductFromCart = async (id_carrito, id_articulo) => {

    const [resultado] = await db.query(
        `DELETE FROM Articulos
         WHERE id_articulo = ?
         AND id_carrito = ?`,
        [id_articulo, id_carrito]
    );

    return resultado.affectedRows > 0;
};

module.exports = {
    getOrCreateCart,
    getCartItems,
    addProductToCart,
    updateCartItemQuantity,
    removeProductFromCart
};
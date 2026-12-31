const db = require('../config/database');

// Obtener todos los productos
const getAllProducts = async () => {
    const [productos] = await db.query(`
        SELECT
            p.id_producto,
            p.id_categoria,
            c.nombre_categoria,
            p.id_marca,
            m.nombre_marca,
            p.sku,
            p.nombre_producto,
            p.slug,
            p.descripcion,
            p.precio,
            p.descuento,
            p.tipo_producto,
            p.plataforma,
            p.modelo,
            p.mes_garantia,
            p.estado,
            i.stock,
            i.stock_minimo
        FROM Productos p
        INNER JOIN Categorias c ON p.id_categoria = c.id_categoria
        LEFT JOIN Marcas m ON p.id_marca = m.id_marca
        LEFT JOIN Inventario i ON p.id_producto = i.id_producto
        ORDER BY p.id_producto DESC
    `);

    return productos;
};

// Obtener un producto por su ID
const getProductById = async (id) => {
    const [productos] = await db.query(`
        SELECT
            p.id_producto,
            p.id_categoria,
            c.nombre_categoria,
            p.id_marca,
            m.nombre_marca,
            p.sku,
            p.nombre_producto,
            p.slug,
            p.descripcion,
            p.precio,
            p.descuento,
            p.tipo_producto,
            p.plataforma,
            p.modelo,
            p.mes_garantia,
            p.estado,
            i.stock,
            i.stock_minimo
        FROM Productos p
        INNER JOIN Categorias c ON p.id_categoria = c.id_categoria
        LEFT JOIN Marcas m ON p.id_marca = m.id_marca
        LEFT JOIN Inventario i ON p.id_producto = i.id_producto
        WHERE p.id_producto = ?
    `, [id]);

    return productos[0] || null;
};

// Registrar un producto con imágenes e inventario
const createProduct = async (producto) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const {
            id_categoria,
            id_marca,
            sku,
            nombre_producto,
            slug,
            descripcion,
            precio,
            descuento,
            tipo_producto,
            plataforma,
            modelo,
            mes_garantia,
            imagenes,
            stock,
            stock_minimo
        } = producto;

        // Registrar producto
        const [resultado] = await connection.query(
            `INSERT INTO Productos (
                id_categoria,
                id_marca,
                sku,
                nombre_producto,
                slug,
                descripcion,
                precio,
                descuento,
                tipo_producto,
                plataforma,
                modelo,
                mes_garantia
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id_categoria,
                id_marca || null,
                sku,
                nombre_producto,
                slug || null,
                descripcion || null,
                precio,
                descuento || 0,
                tipo_producto || 'ELECTRONIC',
                plataforma || null,
                modelo || null,
                mes_garantia || 0
            ]
        );

        const id_producto = resultado.insertId;

        // Registrar imágenes
        if (imagenes && imagenes.length > 0) {
            for (const imagen of imagenes) {
                await connection.query(
                    `INSERT INTO ImagenProducto (
                        id_producto,
                        url_imagen,
                        principal
                    ) VALUES (?, ?, ?)`,
                    [
                        id_producto,
                        imagen.url_imagen,
                        imagen.principal ? 1 : 0
                    ]
                );
            }
        }

        // Registrar inventario
        await connection.query(
            `INSERT INTO Inventario (
                id_producto,
                stock,
                stock_minimo
            ) VALUES (?, ?, ?)`,
            [
                id_producto,
                stock ?? 0,
                stock_minimo ?? 5
            ]
        );

        await connection.commit();

        return id_producto;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

// Actualizar un producto
const updateProduct = async (id, producto) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const {
            id_categoria,
            id_marca,
            sku,
            nombre_producto,
            slug,
            descripcion,
            precio,
            descuento,
            tipo_producto,
            plataforma,
            modelo,
            mes_garantia,
            stock,
            stock_minimo
        } = producto;

        // Actualizar información del producto
        const [resultado] = await connection.query(
            `UPDATE Productos
             SET
                id_categoria = ?,
                id_marca = ?,
                sku = ?,
                nombre_producto = ?,
                slug = ?,
                descripcion = ?,
                precio = ?,
                descuento = ?,
                tipo_producto = ?,
                plataforma = ?,
                modelo = ?,
                mes_garantia = ?
             WHERE id_producto = ?`,
            [
                id_categoria,
                id_marca || null,
                sku,
                nombre_producto,
                slug || null,
                descripcion || null,
                precio,
                descuento ?? 0,
                tipo_producto || 'ELECTRONIC',
                plataforma || null,
                modelo || null,
                mes_garantia ?? 0,
                id
            ]
        );

        // Verificar que el producto exista
        if (resultado.affectedRows === 0) {
            const [productos] = await connection.query(
                `SELECT id_producto
                 FROM Productos
                 WHERE id_producto = ?`,
                [id]
            );

            if (productos.length === 0) {
                await connection.rollback();
                return false;
            }
        }

        // Actualizar inventario
        await connection.query(
            `INSERT INTO Inventario (
                id_producto,
                stock,
                stock_minimo
            ) VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                stock = VALUES(stock),
                stock_minimo = VALUES(stock_minimo)`,
            [
                id,
                stock ?? 0,
                stock_minimo ?? 5
            ]
        );

        await connection.commit();

        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

// Actualizar estado de un producto
const updateProductStatus = async (id, estado) => {
    const [resultado] = await db.query(
        `UPDATE Productos
         SET estado = ?
         WHERE id_producto = ?`,
        [estado, id]
    );

    return resultado.affectedRows > 0;
};

// Obtener imágenes de un producto
const getProductImages = async (id_producto) => {
    const [imagenes] = await db.query(
        `SELECT
            id_imagen,
            id_producto,
            url_imagen,
            principal,
            fecha_creacion
         FROM ImagenProducto
         WHERE id_producto = ?
         ORDER BY principal DESC, id_imagen ASC`,
        [id_producto]
    );

    return imagenes;
};

// Agregar una imagen a un producto
const addProductImage = async (id_producto, url_imagen, principal) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Si será la imagen principal, quitar principal a las anteriores
        if (principal) {
            await connection.query(
                `UPDATE ImagenProducto
                 SET principal = 0
                 WHERE id_producto = ?`,
                [id_producto]
            );
        }

        // Insertar nueva imagen
        const [resultado] = await connection.query(
            `INSERT INTO ImagenProducto
             (id_producto, url_imagen, principal)
             VALUES (?, ?, ?)`,
            [id_producto, url_imagen, principal ? 1 : 0]
        );

        await connection.commit();

        return resultado.insertId;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

// Establecer imagen principal de un producto
const setMainProductImage = async (id_producto, id_imagen) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Verificar que la imagen pertenezca al producto
        const [imagenes] = await connection.query(
            `SELECT id_imagen
             FROM ImagenProducto
             WHERE id_imagen = ? AND id_producto = ?`,
            [id_imagen, id_producto]
        );

        if (imagenes.length === 0) {
            await connection.rollback();
            return false;
        }

        // Quitar la imagen principal anterior
        await connection.query(
            `UPDATE ImagenProducto
             SET principal = 0
             WHERE id_producto = ?`,
            [id_producto]
        );

        // Establecer la nueva imagen principal
        await connection.query(
            `UPDATE ImagenProducto
             SET principal = 1
             WHERE id_imagen = ? AND id_producto = ?`,
            [id_imagen, id_producto]
        );

        await connection.commit();

        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

// Eliminar una imagen de un producto
const deleteProductImage = async (id_producto, id_imagen) => {
    const [resultado] = await db.query(
        `DELETE FROM ImagenProducto
         WHERE id_producto = ? AND id_imagen = ?`,
        [id_producto, id_imagen]
    );

    return resultado.affectedRows > 0;
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    updateProductStatus,
    getProductImages,
    addProductImage,
    setMainProductImage,
    deleteProductImage
};
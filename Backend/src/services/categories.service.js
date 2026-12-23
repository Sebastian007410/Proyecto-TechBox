const pool = require('../config/database');

// Listar todas las categorías
const getAllCategories = async () => {
    const [categorias] = await pool.query(`
        SELECT
            id_categoria,
            nombre_categoria,
            descripcion,
            estado,
            fecha_creacion
        FROM Categorias
        ORDER BY id_categoria DESC
    `);

    return categorias;
};

// Registrar una nueva categoría
const createCategory = async (nombre_categoria, descripcion) => {
    const [resultado] = await pool.query(
        `INSERT INTO Categorias (nombre_categoria, descripcion)
         VALUES (?, ?)`,
        [nombre_categoria, descripcion]
    );

    return resultado.insertId;
};

// Obtener una categoría por su ID
const getCategoryById = async (id) => {
    const [categorias] = await pool.query(
        `SELECT
            id_categoria,
            nombre_categoria,
            descripcion,
            estado,
            fecha_creacion
         FROM Categorias
         WHERE id_categoria = ?`,
        [id]
    );

    return categorias.length > 0 ? categorias[0] : null;
};

// Actualizar una categoría
const updateCategory = async (id, nombre_categoria, descripcion) => {
    const [resultado] = await pool.query(
        `UPDATE Categorias
         SET nombre_categoria = ?, descripcion = ?
         WHERE id_categoria = ?`,
        [nombre_categoria, descripcion, id]
    );

    return resultado.affectedRows;
};

// Actualizar el estado de una categoría
const updateCategoryStatus = async (id, estado) => {
    const [resultado] = await pool.query(
        `UPDATE Categorias
         SET estado = ?
         WHERE id_categoria = ?`,
        [estado, id]
    );

    return resultado.affectedRows;
};

module.exports = {
    getAllCategories,
    createCategory,
    getCategoryById,
    updateCategory,
    updateCategoryStatus
};

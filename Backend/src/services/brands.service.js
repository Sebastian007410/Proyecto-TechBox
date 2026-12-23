const pool = require('../config/database');

// Listar todas las marcas
const getAllBrands = async () => {
    const [marcas] = await pool.query(`
        SELECT
            id_marca,
            nombre_marca,
            descripcion,
            estado
        FROM Marcas
        ORDER BY id_marca DESC
    `);

    return marcas;
};

// Registrar una nueva marca
const createBrand = async (nombre_marca, descripcion) => {
    const [resultado] = await pool.query(
        `INSERT INTO Marcas (nombre_marca, descripcion)
         VALUES (?, ?)`,
        [nombre_marca, descripcion]
    );

    return resultado.insertId;
};

// Obtener una marca por su ID
const getBrandById = async (id) => {
    const [marcas] = await pool.query(
        `SELECT
            id_marca,
            nombre_marca,
            descripcion,
            estado
         FROM Marcas
         WHERE id_marca = ?`,
        [id]
    );

    return marcas.length > 0 ? marcas[0] : null;
};

// Actualizar una marca
const updateBrand = async (id, nombre_marca, descripcion) => {
    const [resultado] = await pool.query(
        `UPDATE Marcas
         SET nombre_marca = ?, descripcion = ?
         WHERE id_marca = ?`,
        [nombre_marca, descripcion, id]
    );

    return resultado.affectedRows;
};

// Actualizar el estado de una marca
const updateBrandStatus = async (id, estado) => {
    const [resultado] = await pool.query(
        `UPDATE Marcas
         SET estado = ?
         WHERE id_marca = ?`,
        [estado, id]
    );

    return resultado.affectedRows;
};

module.exports = {
    getAllBrands,
    createBrand,
    getBrandById,
    updateBrand,
    updateBrandStatus
};
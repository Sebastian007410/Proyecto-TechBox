const db = require('../config/database');

// Obtener todas las direcciones de un usuario
const getAddressesByUser = async (id_usuario) => {
    const [direcciones] = await db.query(
        `SELECT
            id_direccion,
            id_usuario,
            nombre_direccion,
            departamento,
            provincia,
            distrito,
            calle,
            referencia,
            predeterminado,
            fecha_creacion
         FROM Direcciones
         WHERE id_usuario = ?
         ORDER BY predeterminado DESC, id_direccion DESC`,
        [id_usuario]
    );

    return direcciones;
};

// Obtener una dirección específica de un usuario
const getAddressById = async (id_direccion, id_usuario) => {
    const [direcciones] = await db.query(
        `SELECT *
         FROM Direcciones
         WHERE id_direccion = ?
         AND id_usuario = ?`,
        [id_direccion, id_usuario]
    );

    return direcciones[0] || null;
};

// Registrar una dirección
const createAddress = async (id_usuario, direccion) => {
    const {
        nombre_direccion,
        departamento,
        provincia,
        distrito,
        calle,
        referencia
    } = direccion;

    const [resultado] = await db.query(
        `INSERT INTO Direcciones (
            id_usuario,
            nombre_direccion,
            departamento,
            provincia,
            distrito,
            calle,
            referencia,
            predeterminado
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
        [
            id_usuario,
            nombre_direccion,
            departamento,
            provincia,
            distrito,
            calle,
            referencia || null
        ]
    );

    return resultado.insertId;
};

// Actualizar una dirección
const updateAddress = async (id_direccion, id_usuario, direccion) => {
    const {
        nombre_direccion,
        departamento,
        provincia,
        distrito,
        calle,
        referencia
    } = direccion;

    const [resultado] = await db.query(
        `UPDATE Direcciones
         SET nombre_direccion = ?,
             departamento = ?,
             provincia = ?,
             distrito = ?,
             calle = ?,
             referencia = ?
         WHERE id_direccion = ?
         AND id_usuario = ?`,
        [
            nombre_direccion,
            departamento,
            provincia,
            distrito,
            calle,
            referencia || null,
            id_direccion,
            id_usuario
        ]
    );

    return resultado.affectedRows > 0;
};

// Eliminar una dirección
const deleteAddress = async (id_direccion, id_usuario) => {
    const [resultado] = await db.query(
        `DELETE FROM Direcciones
         WHERE id_direccion = ?
         AND id_usuario = ?`,
        [id_direccion, id_usuario]
    );

    return resultado.affectedRows > 0;
};

// Establecer una dirección como predeterminada
const setDefaultAddress = async (id_direccion, id_usuario) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Verificar que la dirección pertenezca al usuario
        const [direcciones] = await connection.query(
            `SELECT id_direccion
             FROM Direcciones
             WHERE id_direccion = ?
             AND id_usuario = ?`,
            [id_direccion, id_usuario]
        );

        if (direcciones.length === 0) {
            await connection.rollback();
            return false;
        }

        // Quitar la dirección predeterminada anterior
        await connection.query(
            `UPDATE Direcciones
             SET predeterminado = 0
             WHERE id_usuario = ?`,
            [id_usuario]
        );

        // Establecer la nueva dirección predeterminada
        await connection.query(
            `UPDATE Direcciones
             SET predeterminado = 1
             WHERE id_direccion = ?
             AND id_usuario = ?`,
            [id_direccion, id_usuario]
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

module.exports = {
    getAddressesByUser,
    getAddressById,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
};
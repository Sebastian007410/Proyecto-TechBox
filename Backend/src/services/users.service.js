const pool = require('../config/database');

// Obtener todos los usuarios registrados
const getAllUsers = async () => {
    const [usuarios] = await pool.query(`
        SELECT
            u.id_usuario,
            u.email,
            u.telefono,
            u.estado,
            u.id_rol,
            r.nombre_rol
        FROM Usuarios u
        INNER JOIN Roles r ON u.id_rol = r.id_rol
        ORDER BY u.id_usuario DESC
    `);

    return usuarios;
};

module.exports = {
    getAllUsers
};

// Obtener un usuario por su ID
const getUserById = async (id) => {
    const [usuarios] = await pool.query(`
        SELECT
            u.id_usuario,
            u.email,
            u.telefono,
            u.estado,
            u.id_rol,
            r.nombre_rol
        FROM Usuarios u
        INNER JOIN Roles r ON u.id_rol = r.id_rol
        WHERE u.id_usuario = ?
    `, [id]);

    return usuarios[0] || null;
};


// Cambiar el estado de un usuario
const updateUserStatus = async (id, estado) => {
    const [resultado] = await pool.query(
        `UPDATE Usuarios
         SET estado = ?
         WHERE id_usuario = ?`,
        [estado, id]
    );

    return resultado.affectedRows;
};


// Cambiar el rol de un usuario
const updateUserRole = async (id, id_rol) => {
    const [resultado] = await pool.query(
        `UPDATE Usuarios
         SET id_rol = ?
         WHERE id_usuario = ?`,
        [id_rol, id]
    );

    return resultado.affectedRows;
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUserStatus,
    updateUserRole
};
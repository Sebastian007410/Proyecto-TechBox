const pool = require('../config/database');

const verificarRol = (...rolesPermitidos) => {

    return async (req, res, next) => {
        try {
            // Comprobar que el usuario esté autenticado
            if (!req.usuario || !req.usuario.id_rol) {
                return res.status(401).json({
                    mensaje: 'No se pudo identificar al usuario'
                });
            }

            // Obtener el nombre del rol desde MySQL
            const [roles] = await pool.query(
                `SELECT nombre_rol
                 FROM Roles
                 WHERE id_rol = ?`,
                [req.usuario.id_rol]
            );

            if (roles.length === 0) {
                return res.status(403).json({
                    mensaje: 'El rol del usuario no existe'
                });
            }

            const nombreRol = roles[0].nombre_rol;

            // Comprobar si el rol tiene autorización
            if (!rolesPermitidos.includes(nombreRol)) {
                return res.status(403).json({
                    mensaje: 'No tienes permisos para realizar esta operación'
                });
            }

            // Permitir continuar
            next();

        } catch (error) {
            console.error('Error al verificar rol:', error.message);

            return res.status(500).json({
                mensaje: 'Error interno al verificar los permisos'
            });
        }
    };
};

module.exports = verificarRol;
const usersService = require('../services/users.service');

// Listar todos los usuarios
const getAllUsers = async (req, res) => {
    try {
        const usuarios = await usersService.getAllUsers();

        return res.status(200).json({
            mensaje: 'Usuarios obtenidos correctamente',
            total: usuarios.length,
            usuarios
        });

    } catch (error) {
        console.error('Error al obtener usuarios:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener los usuarios'
        });
    }
};

// Consultar un usuario por su ID
const getUserById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID proporcionado no es válido'
            });
        }

        const usuario = await usersService.getUserById(id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        return res.status(200).json({
            mensaje: 'Usuario obtenido correctamente',
            usuario
        });

    } catch (error) {
        console.error('Error al consultar usuario:', error.message);

        return res.status(500).json({
            mensaje: 'Error al consultar el usuario'
        });
    }
};

// Cambiar el estado de un usuario
const updateUserStatus = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { estado } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID proporcionado no es válido'
            });
        }

        const estadosPermitidos = ['ACTIVE', 'INACTIVE', 'BLOCKED'];

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado no válido. Utiliza ACTIVE, INACTIVE o BLOCKED'
            });
        }

        const usuario = await usersService.getUserById(id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        await usersService.updateUserStatus(id, estado);

        return res.status(200).json({
            mensaje: 'Estado del usuario actualizado correctamente',
            id_usuario: id,
            nuevo_estado: estado
        });

    } catch (error) {
        console.error('Error al actualizar estado:', error.message);

        return res.status(500).json({
            mensaje: 'Error al actualizar el estado del usuario'
        });
    }
};


// Cambiar el rol de un usuario
const updateUserRole = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { id_rol } = req.body;

        // Validar ID del usuario
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del usuario no es válido'
            });
        }

        // Validar ID del rol
        if (!Number.isInteger(id_rol) || id_rol <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del rol no es válido'
            });
        }

        // Verificar que el usuario exista
        const usuario = await usersService.getUserById(id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        // Verificar que el rol exista
        const pool = require('../config/database');

        const [roles] = await pool.query(
            'SELECT id_rol, nombre_rol FROM Roles WHERE id_rol = ?',
            [id_rol]
        );

        if (roles.length === 0) {
            return res.status(404).json({
                mensaje: 'El rol seleccionado no existe'
            });
        }

        // Actualizar rol
        await usersService.updateUserRole(id, id_rol);

        return res.status(200).json({
            mensaje: 'Rol del usuario actualizado correctamente',
            id_usuario: id,
            nuevo_rol: roles[0].nombre_rol,
            id_rol: roles[0].id_rol
        });

    } catch (error) {
        console.error('Error al actualizar rol:', error.message);

        return res.status(500).json({
            mensaje: 'Error al actualizar el rol del usuario'
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUserStatus,
    updateUserRole
};

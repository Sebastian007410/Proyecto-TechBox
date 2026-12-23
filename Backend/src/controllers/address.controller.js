const addressService = require('../services/address.service');

// Obtener todas las direcciones del usuario autenticado
const getAddressesByUser = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const direcciones = await addressService.getAddressesByUser(id_usuario);

        return res.status(200).json({
            mensaje: 'Direcciones obtenidas correctamente',
            total: direcciones.length,
            direcciones
        });

    } catch (error) {
        console.error('Error al obtener direcciones:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener las direcciones'
        });
    }
};

// Obtener una dirección específica
const getAddressById = async (req, res) => {
    try {
        const { id } = req.params;
        const id_usuario = req.usuario.id_usuario;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la dirección no es válido'
            });
        }

        const direccion = await addressService.getAddressById(
            id,
            id_usuario
        );

        if (!direccion) {
            return res.status(404).json({
                mensaje: 'No se encontró la dirección'
            });
        }

        return res.status(200).json({
            mensaje: 'Dirección obtenida correctamente',
            direccion
        });

    } catch (error) {
        console.error('Error al obtener dirección:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener la dirección'
        });
    }
};

// Registrar una dirección
const createAddress = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const {
            nombre_direccion,
            departamento,
            provincia,
            distrito,
            calle,
            referencia
        } = req.body;

        // Validar campos obligatorios
        if (
            !nombre_direccion ||
            !departamento ||
            !provincia ||
            !distrito ||
            !calle
        ) {
            return res.status(400).json({
                mensaje: 'Completa todos los campos obligatorios'
            });
        }

        const id_direccion = await addressService.createAddress(
            id_usuario,
            {
                nombre_direccion,
                departamento,
                provincia,
                distrito,
                calle,
                referencia
            }
        );

        return res.status(201).json({
            mensaje: 'Dirección registrada correctamente',
            id_direccion
        });

    } catch (error) {
        console.error('Error al registrar dirección:', error);

        return res.status(500).json({
            mensaje: 'Error interno al registrar la dirección'
        });
    }
};

// Actualizar una dirección
const updateAddress = async (req, res) => {
    try {
        const { id } = req.params;
        const id_usuario = req.usuario.id_usuario;

        const {
            nombre_direccion,
            departamento,
            provincia,
            distrito,
            calle,
            referencia
        } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la dirección no es válido'
            });
        }

        // Validar campos obligatorios
        if (
            !nombre_direccion ||
            !departamento ||
            !provincia ||
            !distrito ||
            !calle
        ) {
            return res.status(400).json({
                mensaje: 'Completa todos los campos obligatorios'
            });
        }

        const actualizado = await addressService.updateAddress(
            id,
            id_usuario,
            {
                nombre_direccion,
                departamento,
                provincia,
                distrito,
                calle,
                referencia
            }
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'No se encontró la dirección'
            });
        }

        return res.status(200).json({
            mensaje: 'Dirección actualizada correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar dirección:', error);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar la dirección'
        });
    }
};

// Eliminar una dirección
const deleteAddress = async (req, res) => {
    try {
        const { id } = req.params;
        const id_usuario = req.usuario.id_usuario;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la dirección no es válido'
            });
        }

        const eliminado = await addressService.deleteAddress(
            id,
            id_usuario
        );

        if (!eliminado) {
            return res.status(404).json({
                mensaje: 'No se encontró la dirección'
            });
        }

        return res.status(200).json({
            mensaje: 'Dirección eliminada correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar dirección:', error);

        return res.status(500).json({
            mensaje: 'Error interno al eliminar la dirección'
        });
    }
};

// Establecer una dirección como predeterminada
const setDefaultAddress = async (req, res) => {
    try {
        const { id } = req.params;
        const id_usuario = req.usuario.id_usuario;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la dirección no es válido'
            });
        }

        const actualizado = await addressService.setDefaultAddress(
            id,
            id_usuario
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'No se encontró la dirección'
            });
        }

        return res.status(200).json({
            mensaje: 'Dirección predeterminada establecida correctamente'
        });

    } catch (error) {
        console.error('Error al establecer dirección predeterminada:', error);

        return res.status(500).json({
            mensaje: 'Error interno al establecer la dirección predeterminada'
        });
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
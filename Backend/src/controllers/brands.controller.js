const brandsService = require('../services/brands.service');

// Listar todas las marcas
const getAllBrands = async (req, res) => {
    try {
        const marcas = await brandsService.getAllBrands();

        return res.status(200).json({
            mensaje: 'Marcas obtenidas correctamente',
            total: marcas.length,
            marcas
        });

    } catch (error) {
        console.error('Error al obtener marcas:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener las marcas'
        });
    }
};

// Registrar una nueva marca
const createBrand = async (req, res) => {
    try {
        const { nombre_marca, descripcion } = req.body;

        // Validar nombre obligatorio
        if (!nombre_marca || !nombre_marca.trim()) {
            return res.status(400).json({
                mensaje: 'El nombre de la marca es obligatorio'
            });
        }

        const id_marca = await brandsService.createBrand(
            nombre_marca.trim(),
            descripcion ? descripcion.trim() : null
        );

        return res.status(201).json({
            mensaje: 'Marca registrada correctamente',
            id_marca,
            nombre_marca: nombre_marca.trim(),
            descripcion: descripcion ? descripcion.trim() : null
        });

    } catch (error) {
        console.error('Error al registrar marca:', error.message);

        // Nombre duplicado
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'Ya existe una marca con ese nombre'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al registrar la marca'
        });
    }
};

// Obtener una marca por su ID
const getBrandById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la marca no es válido'
            });
        }

        const marca = await brandsService.getBrandById(id);

        // Verificar si existe
        if (!marca) {
            return res.status(404).json({
                mensaje: 'Marca no encontrada'
            });
        }

        return res.status(200).json({
            mensaje: 'Marca obtenida correctamente',
            marca
        });

    } catch (error) {
        console.error('Error al obtener marca:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener la marca'
        });
    }
};

// Actualizar una marca
const updateBrand = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre_marca, descripcion } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la marca no es válido'
            });
        }

        // Validar nombre
        if (!nombre_marca || !nombre_marca.trim()) {
            return res.status(400).json({
                mensaje: 'El nombre de la marca es obligatorio'
            });
        }

        // Verificar si existe
        const marca = await brandsService.getBrandById(id);

        if (!marca) {
            return res.status(404).json({
                mensaje: 'Marca no encontrada'
            });
        }

        await brandsService.updateBrand(
            id,
            nombre_marca.trim(),
            descripcion ? descripcion.trim() : null
        );

        return res.status(200).json({
            mensaje: 'Marca actualizada correctamente',
            id_marca: Number(id),
            nombre_marca: nombre_marca.trim(),
            descripcion: descripcion ? descripcion.trim() : null
        });

    } catch (error) {
        console.error('Error al actualizar marca:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'Ya existe otra marca con ese nombre'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al actualizar la marca'
        });
    }
};

// Activar o desactivar una marca
const updateBrandStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la marca no es válido'
            });
        }

        // Validar estado
        if (estado !== 0 && estado !== 1) {
            return res.status(400).json({
                mensaje: 'El estado debe ser 1 (activa) o 0 (inactiva)'
            });
        }

        // Verificar si existe la marca
        const marca = await brandsService.getBrandById(id);

        if (!marca) {
            return res.status(404).json({
                mensaje: 'Marca no encontrada'
            });
        }

        await brandsService.updateBrandStatus(id, estado);

        return res.status(200).json({
            mensaje: estado === 1
                ? 'Marca activada correctamente'
                : 'Marca desactivada correctamente',
            id_marca: Number(id),
            estado
        });

    } catch (error) {
        console.error('Error al actualizar estado de marca:', error.message);

        return res.status(500).json({
            mensaje: 'Error al actualizar el estado de la marca'
        });
    }
};

module.exports = {
    getAllBrands,
    createBrand,
    getBrandById,
    updateBrand,
    updateBrandStatus
};
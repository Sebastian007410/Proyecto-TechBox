const categoriesService = require('../services/categories.service');

// Listar todas las categorías
const getAllCategories = async (req, res) => {
    try {
        const categorias = await categoriesService.getAllCategories();

        return res.status(200).json({
            mensaje: 'Categorías obtenidas correctamente',
            total: categorias.length,
            categorias
        });

    } catch (error) {
        console.error('Error al obtener categorías:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener las categorías'
        });
    }
};

// Registrar una nueva categoría
const createCategory = async (req, res) => {
    try {
        const { nombre_categoria, descripcion } = req.body;

        // Validar campos obligatorios
        if (!nombre_categoria || !nombre_categoria.trim()) {
            return res.status(400).json({
                mensaje: 'El nombre de la categoría es obligatorio'
            });
        }

        const id_categoria = await categoriesService.createCategory(
            nombre_categoria.trim(),
            descripcion ? descripcion.trim() : null
        );

        return res.status(201).json({
            mensaje: 'Categoría registrada correctamente',
            id_categoria,
            nombre_categoria: nombre_categoria.trim(),
            descripcion: descripcion ? descripcion.trim() : null
        });

    } catch (error) {
        console.error('Error al registrar categoría:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'Ya existe una categoría con ese nombre'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al registrar la categoría'
        });
    }
};

// Obtener una categoría por su ID
const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar que el ID sea un número entero positivo
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la categoría no es válido'
            });
        }

        const categoria = await categoriesService.getCategoryById(id);

        // Verificar si existe la categoría
        if (!categoria) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        return res.status(200).json({
            mensaje: 'Categoría obtenida correctamente',
            categoria
        });

    } catch (error) {
        console.error('Error al obtener categoría:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener la categoría'
        });
    }
};

// Actualizar una categoría
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre_categoria, descripcion } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la categoría no es válido'
            });
        }

        // Validar nombre
        if (!nombre_categoria || !nombre_categoria.trim()) {
            return res.status(400).json({
                mensaje: 'El nombre de la categoría es obligatorio'
            });
        }

        // Verificar si la categoría existe
        const categoria = await categoriesService.getCategoryById(id);

        if (!categoria) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        await categoriesService.updateCategory(
            id,
            nombre_categoria.trim(),
            descripcion ? descripcion.trim() : null
        );

        return res.status(200).json({
            mensaje: 'Categoría actualizada correctamente',
            id_categoria: Number(id),
            nombre_categoria: nombre_categoria.trim(),
            descripcion: descripcion ? descripcion.trim() : null
        });

    } catch (error) {
        console.error('Error al actualizar categoría:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'Ya existe otra categoría con ese nombre'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al actualizar la categoría'
        });
    }
};

// Activar o desactivar una categoría
const updateCategoryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID de la categoría no es válido'
            });
        }

        // Validar estado
        if (estado !== 0 && estado !== 1) {
            return res.status(400).json({
                mensaje: 'El estado debe ser 1 (activa) o 0 (inactiva)'
            });
        }

        // Verificar si la categoría existe
        const categoria = await categoriesService.getCategoryById(id);

        if (!categoria) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        await categoriesService.updateCategoryStatus(id, estado);

        return res.status(200).json({
            mensaje: estado === 1
                ? 'Categoría activada correctamente'
                : 'Categoría desactivada correctamente',
            id_categoria: Number(id),
            estado
        });

    } catch (error) {
        console.error('Error al actualizar estado de categoría:', error.message);

        return res.status(500).json({
            mensaje: 'Error al actualizar el estado de la categoría'
        });
    }
};

module.exports = {
    getAllCategories,
    createCategory,
    getCategoryById,
    updateCategory,
    updateCategoryStatus
};
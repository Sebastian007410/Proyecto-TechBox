const inventoryService = require('../services/inventory.service');

// Obtener todo el inventario
const getAllInventory = async (req, res) => {
    try {
        const inventario = await inventoryService.getAllInventory();

        return res.status(200).json({
            mensaje: 'Inventario obtenido correctamente',
            total: inventario.length,
            inventario
        });

    } catch (error) {
        console.error('Error al obtener inventario:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener el inventario'
        });
    }
};

// Obtener inventario de un producto
const getInventoryByProduct = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        const inventario = await inventoryService.getInventoryByProduct(id);

        if (!inventario) {
            return res.status(404).json({
                mensaje: 'No se encontró inventario para este producto'
            });
        }

        return res.status(200).json({
            mensaje: 'Inventario del producto obtenido correctamente',
            inventario
        });

    } catch (error) {
        console.error('Error al obtener inventario del producto:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener el inventario del producto'
        });
    }
};

// Actualizar stock de un producto
const updateStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { stock } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        // Validar stock
        if (!Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({
                mensaje: 'El stock debe ser un número entero mayor o igual a cero'
            });
        }

        const actualizado = await inventoryService.updateStock(id, stock);

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'No se encontró inventario para este producto'
            });
        }

        return res.status(200).json({
            mensaje: 'Stock actualizado correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar stock:', error);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el stock'
        });
    }
};

// Actualizar stock mínimo de un producto
const updateMinimumStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { stock_minimo } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        // Validar stock mínimo
        if (!Number.isInteger(stock_minimo) || stock_minimo < 0) {
            return res.status(400).json({
                mensaje: 'El stock mínimo debe ser un número entero mayor o igual a cero'
            });
        }

        const actualizado = await inventoryService.updateMinimumStock(
            id,
            stock_minimo
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'No se encontró inventario para este producto'
            });
        }

        return res.status(200).json({
            mensaje: 'Stock mínimo actualizado correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar stock mínimo:', error);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el stock mínimo'
        });
    }
};

module.exports = {
    getAllInventory,
    getInventoryByProduct,
    updateStock,
    updateMinimumStock
};
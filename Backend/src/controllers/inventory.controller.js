const inventoryService = require('../services/inventory.service');

// ==========================================
// OBTENER TODO EL INVENTARIO
// ==========================================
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

// ==========================================
// OBTENER INVENTARIO POR PRODUCTO
// ==========================================
const getInventoryByProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        const inventario =
            await inventoryService.getInventoryByProduct(Number(id));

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
        console.error('Error al obtener inventario:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener el inventario'
        });
    }
};

// ==========================================
// ACTUALIZAR STOCK MÍNIMO
// ==========================================
const updateMinimumStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { stock_minimo } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        if (
            stock_minimo === undefined ||
            !Number.isInteger(Number(stock_minimo)) ||
            Number(stock_minimo) < 0
        ) {
            return res.status(400).json({
                mensaje: 'El stock mínimo debe ser un entero mayor o igual a cero'
            });
        }

        const actualizado =
            await inventoryService.updateMinimumStock(
                Number(id),
                Number(stock_minimo)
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

// ==========================================
// REGISTRAR ENTRADA
// ==========================================
const registrarEntrada = async (req, res) => {
    try {
        const { id } = req.params;
        const { cantidad, motivo } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        if (
            cantidad === undefined ||
            !Number.isInteger(Number(cantidad)) ||
            Number(cantidad) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'La cantidad debe ser un entero mayor que cero'
            });
        }

        const resultado = await inventoryService.registrarEntrada(
            Number(id),
            req.usuario.id_usuario,
            Number(cantidad),
            motivo
        );

        return res.status(201).json({
            mensaje: 'Entrada de inventario registrada correctamente',
            movimiento: resultado
        });

    } catch (error) {
        console.error('Error al registrar entrada:', error);

        if (error.message === 'INVENTARIO_NO_ENCONTRADO') {
            return res.status(404).json({
                mensaje: 'No se encontró inventario para este producto'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno al registrar la entrada'
        });
    }
};

// ==========================================
// REGISTRAR SALIDA
// ==========================================
const registrarSalida = async (req, res) => {
    try {
        const { id } = req.params;
        const { cantidad, motivo } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        if (
            cantidad === undefined ||
            !Number.isInteger(Number(cantidad)) ||
            Number(cantidad) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'La cantidad debe ser un entero mayor que cero'
            });
        }

        const resultado = await inventoryService.registrarSalida(
            Number(id),
            req.usuario.id_usuario,
            Number(cantidad),
            motivo
        );

        return res.status(201).json({
            mensaje: 'Salida de inventario registrada correctamente',
            movimiento: resultado
        });

    } catch (error) {
        console.error('Error al registrar salida:', error);

        if (error.message === 'INVENTARIO_NO_ENCONTRADO') {
            return res.status(404).json({
                mensaje: 'No se encontró inventario para este producto'
            });
        }

        if (error.message === 'STOCK_INSUFICIENTE') {
            return res.status(400).json({
                mensaje: 'No hay suficiente stock disponible'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno al registrar la salida'
        });
    }
};

// ==========================================
// REGISTRAR AJUSTE
// ==========================================
const registrarAjuste = async (req, res) => {
    try {
        const { id } = req.params;
        const { stock_nuevo, motivo } = req.body;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        if (
            stock_nuevo === undefined ||
            !Number.isInteger(Number(stock_nuevo)) ||
            Number(stock_nuevo) < 0
        ) {
            return res.status(400).json({
                mensaje: 'El nuevo stock debe ser un entero mayor o igual a cero'
            });
        }

        const resultado = await inventoryService.registrarAjuste(
            Number(id),
            req.usuario.id_usuario,
            Number(stock_nuevo),
            motivo
        );

        return res.status(201).json({
            mensaje: 'Ajuste de inventario registrado correctamente',
            movimiento: resultado
        });

    } catch (error) {
        console.error('Error al registrar ajuste:', error);

        if (error.message === 'INVENTARIO_NO_ENCONTRADO') {
            return res.status(404).json({
                mensaje: 'No se encontró inventario para este producto'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno al registrar el ajuste'
        });
    }
};


// ==========================================
// OBTENER HISTORIAL DE MOVIMIENTOS
// ==========================================
const getAllMovements = async (req, res) => {
    try {
        const movimientos = await inventoryService.getAllMovements();

        return res.status(200).json({
            mensaje: 'Historial de movimientos obtenido correctamente',
            total: movimientos.length,
            movimientos
        });

    } catch (error) {
        console.error('Error al obtener movimientos:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener el historial de movimientos'
        });
    }
};

module.exports = {
    getAllInventory,
    getInventoryByProduct,
    updateMinimumStock,
    registrarEntrada,
    registrarSalida,
    registrarAjuste,
    getAllMovements
};
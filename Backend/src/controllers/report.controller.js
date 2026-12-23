const reportService = require('../services/report.service');

// Obtener resumen general de ventas
const getSalesSummary = async (req, res) => {
    try {
        const resumen = await reportService.getSalesSummary();

        return res.status(200).json(resumen);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al obtener el resumen de ventas',
            error: error.message
        });
    }
};

// Obtener ventas por período
const getSalesByPeriod = async (req, res) => {
    try {
        const ventas = await reportService.getSalesByPeriod();

        return res.status(200).json(ventas);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al obtener las ventas por período',
            error: error.message
        });
    }
};

// Obtener productos más vendidos
const getTopSellingProducts = async (req, res) => {
    try {
        const productos = await reportService.getTopSellingProducts();

        return res.status(200).json(productos);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al obtener los productos más vendidos',
            error: error.message
        });
    }
};

// Obtener pedidos por estado
const getOrdersByStatus = async (req, res) => {
    try {
        const pedidos = await reportService.getOrdersByStatus();

        return res.status(200).json(pedidos);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al obtener los pedidos por estado',
            error: error.message
        });
    }
};

// Obtener resumen del inventario
const getInventorySummary = async (req, res) => {
    try {
        const inventario = await reportService.getInventorySummary();

        return res.status(200).json(inventario);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al obtener el resumen del inventario',
            error: error.message
        });
    }
};

//Obtener dashboard
const getDashboardSummary = async (req, res) => {
    try {
        const resumen = await reportService.getDashboardSummary();

        return res.status(200).json({
            mensaje: 'Resumen del dashboard obtenido correctamente',
            datos: resumen
        });

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al obtener el resumen del dashboard',
            error: error.message
        });
    }
};



module.exports = {
    getDashboardSummary,
    getSalesSummary,
    getSalesByPeriod,
    getTopSellingProducts,
    getOrdersByStatus,
    getInventorySummary
};

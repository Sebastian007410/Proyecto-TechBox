const express = require('express');
const router = express.Router();

const reportController = require('../controllers/report.controller');
const verificarToken = require('../middlewares/auth.middleware');
const verificarRol = require('../middlewares/role.middleware');

// Todas las rutas requieren autenticación y rol de administrador
router.use(verificarToken);
router.use(verificarRol('Administrador'));

// Resumen general de ventas
router.get('/sales-summary', reportController.getSalesSummary);

// Ventas por período
router.get('/sales-by-period', reportController.getSalesByPeriod);

// Productos más vendidos
router.get('/top-selling-products', reportController.getTopSellingProducts);

// Pedidos agrupados por estado
router.get('/orders-by-status', reportController.getOrdersByStatus);

// Resumen del inventario
router.get('/inventory-summary', reportController.getInventorySummary);

// Resumen general del dashboard
router.get('/dashboard-summary', reportController.getDashboardSummary);

module.exports = router;
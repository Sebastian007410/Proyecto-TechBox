const db = require('../config/database');

// Obtener resumen general de ventas
const getSalesSummary = async () => {
    const [resultado] = await db.query(
        `SELECT
            COUNT(*) AS total_pedidos,
            COALESCE(SUM(total), 0) AS ingresos_totales,
            COALESCE(AVG(total), 0) AS ticket_promedio
         FROM OrdenVenta
         WHERE estado_orden IN (
            'CONFIRMED',
            'PROCESSING',
            'SHIPPED',
            'DELIVERED'
         )`
    );

    return {
        total_pedidos: Number(resultado[0].total_pedidos),
        ingresos_totales: Number(resultado[0].ingresos_totales),
        ticket_promedio: Number(resultado[0].ticket_promedio)
    };
};

// Obtener ventas agrupadas por mes
const getSalesByPeriod = async () => {
    const [ventas] = await db.query(
        `SELECT
            YEAR(fecha_pedido) AS anio,
            MONTH(fecha_pedido) AS mes,
            COUNT(*) AS total_pedidos,
            SUM(total) AS ingresos
         FROM OrdenVenta
         WHERE estado_orden IN (
            'CONFIRMED',
            'PROCESSING',
            'SHIPPED',
            'DELIVERED'
         )
         GROUP BY YEAR(fecha_pedido), MONTH(fecha_pedido)
         ORDER BY anio DESC, mes DESC`
    );

    return ventas.map(venta => ({
        anio: Number(venta.anio),
        mes: Number(venta.mes),
        total_pedidos: Number(venta.total_pedidos),
        ingresos: Number(venta.ingresos)
    }));
};

// Obtener los productos más vendidos
const getTopSellingProducts = async () => {
    const [productos] = await db.query(
        `SELECT
            oa.id_producto,
            oa.nombre_producto,
            oa.sku_producto,
            SUM(oa.cantidad) AS unidades_vendidas,
            SUM(oa.subtotal) AS ingresos_generados
         FROM OrdenArticulo oa
         INNER JOIN OrdenVenta ov
            ON oa.id_orden = ov.id_orden
         WHERE ov.estado_orden IN (
            'CONFIRMED',
            'PROCESSING',
            'SHIPPED',
            'DELIVERED'
         )
         GROUP BY
            oa.id_producto,
            oa.nombre_producto,
            oa.sku_producto
         ORDER BY unidades_vendidas DESC
         LIMIT 10`
    );

    return productos.map(producto => ({
        id_producto: producto.id_producto,
        nombre_producto: producto.nombre_producto,
        sku_producto: producto.sku_producto,
        unidades_vendidas: Number(producto.unidades_vendidas),
        ingresos_generados: Number(producto.ingresos_generados)
    }));
};

// Obtener pedidos agrupados por estado
const getOrdersByStatus = async () => {
    const [pedidos] = await db.query(
        `SELECT
            estado_orden,
            COUNT(*) AS total_pedidos
         FROM OrdenVenta
         GROUP BY estado_orden
         ORDER BY total_pedidos DESC`
    );

    return pedidos.map(pedido => ({
        estado_orden: pedido.estado_orden,
        total_pedidos: Number(pedido.total_pedidos)
    }));
};

// Obtener resumen general del inventario
const getInventorySummary = async () => {
    const [resultado] = await db.query(
        `SELECT
            COUNT(*) AS total_productos,
            COALESCE(SUM(stock), 0) AS unidades_disponibles,
            SUM(CASE
                WHEN stock = 0 THEN 1
                ELSE 0
            END) AS productos_agotados,
            SUM(CASE
                WHEN stock > 0 AND stock <= stock_minimo THEN 1
                ELSE 0
            END) AS productos_stock_bajo,
            SUM(CASE
                WHEN stock > stock_minimo THEN 1
                ELSE 0
            END) AS productos_disponibles
         FROM Inventario`
    );

    return {
        total_productos: Number(resultado[0].total_productos),
        unidades_disponibles: Number(resultado[0].unidades_disponibles),
        productos_agotados: Number(resultado[0].productos_agotados),
        productos_stock_bajo: Number(resultado[0].productos_stock_bajo),
        productos_disponibles: Number(resultado[0].productos_disponibles)
    };
};


// Obtener resumen general del dashboard
const getDashboardSummary = async () => {

    const [
        [usuarios],
        [productos],
        ventas,
        inventario
    ] = await Promise.all([

        // Estadísticas de usuarios
        db.query(
            `SELECT
                COUNT(*) AS total_usuarios,
                SUM(CASE
                    WHEN estado = 'ACTIVE' THEN 1
                    ELSE 0
                END) AS usuarios_activos
             FROM Usuarios`
        ),

        // Estadísticas de productos
        db.query(
            `SELECT
                COUNT(*) AS total_productos,
                SUM(CASE
                    WHEN estado = 'ACTIVE' THEN 1
                    ELSE 0
                END) AS productos_activos
             FROM Productos`
        ),

        // Resumen de ventas existente
        getSalesSummary(),

        // Resumen del inventario existente
        getInventorySummary()
    ]);

    return {
        usuarios: {
            total: Number(usuarios[0].total_usuarios),
            activos: Number(usuarios[0].usuarios_activos || 0)
        },

        productos: {
            total: Number(productos[0].total_productos),
            activos: Number(productos[0].productos_activos || 0)
        },

        ventas,

        inventario
    };
};



module.exports = {
    getDashboardSummary,
    getSalesSummary,
    getSalesByPeriod,
    getTopSellingProducts,
    getOrdersByStatus,
    getInventorySummary
};

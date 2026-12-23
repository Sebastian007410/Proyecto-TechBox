export interface DashboardResponse {
  mensaje: string;
  datos: DashboardData;
}

export interface DashboardData {
  usuarios: {
    total: number;
    activos: number;
  };

  productos: {
    total: number;
    activos: number;
  };

  ventas: {
    total_pedidos: number;
    ingresos_totales: number;
    ticket_promedio: number;
  };

  inventario: {
    total_productos: number;
    unidades_disponibles: number;
    productos_agotados: number;
    productos_stock_bajo: number;
    productos_disponibles: number;
  };
}

// Ventas agrupadas por mes
export interface VentaPorPeriodo {
  anio: number;
  mes: number;
  total_pedidos: number;
  ingresos: number;
}


// Productos más vendidos
export interface ProductoMasVendido {
  id_producto: number;
  nombre_producto: string;
  sku_producto: string;
  unidades_vendidas: number;
  ingresos_generados: number;
}


// Pedidos agrupados por estado
export interface PedidoPorEstado {
  estado_orden: string;
  total_pedidos: number;
}


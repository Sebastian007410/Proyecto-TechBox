import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';

import { Report } from '../../../core/services/report.service';

import {
  DashboardData,
  VentaPorPeriodo,
  ProductoMasVendido,
  PedidoPorEstado
} from '../../../models/reports/dashboard.model';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit, AfterViewInit, OnDestroy {

  private reportService = inject(Report);

  // Datos del dashboard
  resumen: DashboardData | null = null;

  ventasPorPeriodo: VentaPorPeriodo[] = [];

  productosMasVendidos: ProductoMasVendido[] = [];

  pedidosPorEstado: PedidoPorEstado[] = [];

  // Estados de carga
  cargando = true;

  error = '';

  // Instancias de Chart.js
  private graficoVentas: Chart | null = null;

  private graficoProductos: Chart | null = null;

  private graficoPedidos: Chart | null = null;

  private vistaInicializada = false;

  // Inicialización
  ngOnInit(): void {
    this.obtenerResumen();
  }

  ngAfterViewInit(): void {
    this.vistaInicializada = true;

    this.crearGraficoVentas();
    this.crearGraficoProductos();
    this.crearGraficoPedidos();
  }

  // Destruir gráficos al salir del componente
  ngOnDestroy(): void {
    this.graficoVentas?.destroy();
    this.graficoProductos?.destroy();
    this.graficoPedidos?.destroy();
  }

  // Obtener resumen general
  obtenerResumen(): void {

    this.cargando = true;
    this.error = '';

    this.reportService.obtenerResumenDashboard().subscribe({

      next: (respuesta) => {

        this.resumen = respuesta.datos;

        this.cargando = false;

        this.obtenerVentasPorPeriodo();

        this.obtenerProductosMasVendidos();

        this.obtenerPedidosPorEstado();

      },

      error: (err) => {

        console.error('Error al obtener el dashboard:', err);

        this.error = err.error?.mensaje ||
          'No se pudo cargar la información del dashboard.';

        this.cargando = false;

      }

    });

  }

  // Obtener ingresos por período
  obtenerVentasPorPeriodo(): void {

    this.reportService.obtenerVentasPorPeriodo().subscribe({

      next: (respuesta) => {

        this.ventasPorPeriodo = respuesta;

        console.log('Ventas por período:', this.ventasPorPeriodo);

        this.crearGraficoVentas();

      },

      error: (err) => {

        console.error('Error al obtener ventas por período:', err);

      }

    });

  }

  // Obtener productos más vendidos
  obtenerProductosMasVendidos(): void {

    this.reportService.obtenerProductosMasVendidos().subscribe({

      next: (respuesta) => {

        this.productosMasVendidos = respuesta;

        console.log('Productos más vendidos:', this.productosMasVendidos);

        this.crearGraficoProductos();

      },

      error: (err) => {

        console.error('Error al obtener productos más vendidos:', err);

      }

    });

  }

  // Obtener pedidos por estado
  obtenerPedidosPorEstado(): void {

    this.reportService.obtenerPedidosPorEstado().subscribe({

      next: (respuesta) => {

        this.pedidosPorEstado = respuesta;

        console.log('Pedidos por estado:', this.pedidosPorEstado);

        this.crearGraficoPedidos();

      },

      error: (err) => {

        console.error('Error al obtener pedidos por estado:', err);

      }

    });

  }

  // Crear gráfico de ingresos mensuales
  private crearGraficoVentas(): void {

    if (!this.vistaInicializada || this.ventasPorPeriodo.length === 0) {
      return;
    }

    const canvas = document.getElementById(
      'graficoVentas'
    ) as HTMLCanvasElement | null;

    if (!canvas) {
      return;
    }

    this.graficoVentas?.destroy();

    const meses = [
      'Enero',
      'Febrero',
      'Marzo',
      'Abril',
      'Mayo',
      'Junio',
      'Julio',
      'Agosto',
      'Septiembre',
      'Octubre',
      'Noviembre',
      'Diciembre'
    ];

    const ventasOrdenadas = [...this.ventasPorPeriodo].sort(
      (a, b) => a.anio - b.anio || a.mes - b.mes
    );

    const etiquetas = ventasOrdenadas.map(
      venta => `${meses[venta.mes - 1]} ${venta.anio}`
    );

    const ingresos = ventasOrdenadas.map(
      venta => venta.ingresos
    );

    this.graficoVentas = new Chart(canvas, {

      type: 'bar',

      data: {
        labels: etiquetas,

        datasets: [{
          label: 'Ingresos (S/)',
          data: ingresos,
          backgroundColor: '#2878d0',
          borderRadius: 7,
          maxBarThickness: 65
        }]
      },

      options: {

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

          legend: {
            display: true,
            position: 'top'
          },

          tooltip: {
            callbacks: {
              label: (context) =>
                `Ingresos: S/ ${Number(context.raw).toFixed(2)}`
            }
          }

        },

        scales: {

          y: {
            beginAtZero: true,

            ticks: {
              callback: (value) => `S/ ${value}`
            }
          }

        }

      }

    });

  }

  // Crear gráfico de productos más vendidos
  private crearGraficoProductos(): void {

    if (!this.vistaInicializada || this.productosMasVendidos.length === 0) {
      return;
    }

    const canvas = document.getElementById(
      'graficoProductos'
    ) as HTMLCanvasElement | null;

    if (!canvas) {
      return;
    }

    this.graficoProductos?.destroy();

    const productosOrdenados = [...this.productosMasVendidos].sort(
      (a, b) => b.unidades_vendidas - a.unidades_vendidas
    );

    const etiquetas = productosOrdenados.map(
      producto => producto.nombre_producto
    );

    const unidades = productosOrdenados.map(
      producto => producto.unidades_vendidas
    );

    this.graficoProductos = new Chart(canvas, {

      type: 'bar',

      data: {
        labels: etiquetas,

        datasets: [{
          label: 'Unidades vendidas',
          data: unidades,
          backgroundColor: '#198754',
          borderRadius: 7,
          maxBarThickness: 65
        }]
      },

      options: {

        indexAxis: 'y',

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

          legend: {
            display: true,
            position: 'top'
          },

          tooltip: {
            callbacks: {
              label: (context) =>
                `Unidades vendidas: ${context.raw}`
            }
          }

        },

        scales: {

          x: {
            beginAtZero: true,

            ticks: {
              precision: 0
            }
          }

        }

      }

    });

  }

  // Crear gráfico circular de pedidos por estado
  private crearGraficoPedidos(): void {

    if (!this.vistaInicializada || this.pedidosPorEstado.length === 0) {
      return;
    }

    const canvas = document.getElementById(
      'graficoPedidos'
    ) as HTMLCanvasElement | null;

    if (!canvas) {
      return;
    }

    this.graficoPedidos?.destroy();

    const etiquetas = this.pedidosPorEstado.map(
      pedido => pedido.estado_orden
    );

    const cantidades = this.pedidosPorEstado.map(
      pedido => pedido.total_pedidos
    );

    this.graficoPedidos = new Chart(canvas, {

      type: 'doughnut',

      data: {

        labels: etiquetas,

        datasets: [{

          label: 'Cantidad de pedidos',

          data: cantidades,

          backgroundColor: [
            '#2878d0',
            '#198754',
            '#ffc107',
            '#dc3545',
            '#6f42c1'
          ],

          borderWidth: 2,

          hoverOffset: 8

        }]

      },

      options: {

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

          legend: {
            display: true,
            position: 'bottom'
          },

          tooltip: {
            callbacks: {
              label: (context) =>
                `${context.label}: ${context.raw} pedidos`
            }
          }
        }
      }
    });
  }
}

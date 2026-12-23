import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from './api.config';

import {
  DashboardResponse,
  VentaPorPeriodo,
  ProductoMasVendido,
  PedidoPorEstado
} from '../../models/reports/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class Report {

  private http = inject(HttpClient);

  private apiUrl = `${API_CONFIG.BASE_URL}/reports`;

  // Obtener resumen general del Dashboard
  obtenerResumenDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(
      `${this.apiUrl}/dashboard-summary`
    );
  }

  // Obtener ingresos agrupados por mes
  obtenerVentasPorPeriodo(): Observable<VentaPorPeriodo[]> {
    return this.http.get<VentaPorPeriodo[]>(
      `${this.apiUrl}/sales-by-period`
    );
  }

  // Obtener los productos más vendidos
  obtenerProductosMasVendidos(): Observable<ProductoMasVendido[]> {
    return this.http.get<ProductoMasVendido[]>(
      `${this.apiUrl}/top-selling-products`
    );
  }

  // Obtener pedidos agrupados por estado
  obtenerPedidosPorEstado(): Observable<PedidoPorEstado[]> {
    return this.http.get<PedidoPorEstado[]>(
      `${this.apiUrl}/orders-by-status`
    );
  }

}

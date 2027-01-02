import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class InventoryService {

  private apiUrl = `${API_CONFIG.BASE_URL}/inventory`;

  constructor(private http: HttpClient) {}

  // Obtener todo el inventario
  obtenerInventario() {
    return this.http.get(this.apiUrl);
  }

  // Obtener inventario de un producto
  obtenerInventarioPorProducto(id: number) {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // Obtener historial de movimientos
  obtenerMovimientos() {
    return this.http.get(`${this.apiUrl}/movements`);
  }

  // Actualizar stock mínimo
  actualizarStockMinimo(id: number, stock_minimo: number) {
    return this.http.patch(
      `${this.apiUrl}/${id}/minimum-stock`,
      { stock_minimo }
    );
  }

  // Registrar entrada
  registrarEntrada(
    id: number,
    cantidad: number,
    motivo: string
  ) {
    return this.http.post(
      `${this.apiUrl}/${id}/entrada`,
      { cantidad, motivo }
    );
  }

  // Registrar salida
  registrarSalida(
    id: number,
    cantidad: number,
    motivo: string
  ) {
    return this.http.post(
      `${this.apiUrl}/${id}/salida`,
      { cantidad, motivo }
    );
  }

  // Registrar ajuste
  registrarAjuste(
    id: number,
    stock_nuevo: number,
    motivo: string
  ) {
    return this.http.post(
      `${this.apiUrl}/${id}/ajuste`,
      { stock_nuevo, motivo }
    );
  }
}
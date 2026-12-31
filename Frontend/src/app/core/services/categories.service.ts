import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})

export class CategoriesService {

  private apiUrl = `${API_CONFIG.BASE_URL}/categories`;

  constructor(private http: HttpClient) {}

  // Obtener todas las categorías
  obtenerCategorias() {
    return this.http.get(this.apiUrl);
  }

  // Obtener una categoría por ID
  obtenerCategoriaPorId(id: number) {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // Registrar categoría
  registrarCategoria(categoria: any) {
    return this.http.post(this.apiUrl, categoria);
  }

  // Actualizar categoría
  actualizarCategoria(id: number, categoria: any) {
    return this.http.put(`${this.apiUrl}/${id}`, categoria);
  }

  // Activar o desactivar categoría
  cambiarEstadoCategoria(id: number, estado: number) {
    return this.http.patch(`${this.apiUrl}/${id}/status`, { estado });
  }
}
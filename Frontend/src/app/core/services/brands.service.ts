import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class BrandsService {

  private apiUrl = `${API_CONFIG.BASE_URL}/brands`;

  constructor(private http: HttpClient) {}

  // Obtener todas las marcas
  obtenerMarcas() {
    return this.http.get<any>(this.apiUrl);
  }

  // Obtener una marca por ID
  obtenerMarcaPorId(id: number) {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // Registrar una marca
  registrarMarca(marca: any) {
    return this.http.post<any>(this.apiUrl, marca);
  }

  // Actualizar una marca
  actualizarMarca(id: number, marca: any) {
    return this.http.put<any>(`${this.apiUrl}/${id}`, marca);
  }

  // Cambiar estado de una marca
  cambiarEstadoMarca(id: number, estado: number) {
    return this.http.patch<any>(`${this.apiUrl}/${id}/status`, { estado });
  }
}
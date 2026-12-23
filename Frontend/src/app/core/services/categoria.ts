import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class Categoria {

  private apiUrl = `${API_CONFIG.BASE_URL}/categories`;

  constructor(private http: HttpClient) {}

  obtenerCategorias() {
    return this.http.get(this.apiUrl);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class Inventario {

  private apiUrl = `${API_CONFIG.BASE_URL}/inventory`;

  constructor(private http: HttpClient) {}

  obtenerInventario() {
    return this.http.get(this.apiUrl);
  }
}


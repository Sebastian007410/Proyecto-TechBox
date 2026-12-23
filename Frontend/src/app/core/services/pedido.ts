import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class Pedido {

  private apiUrl = `${API_CONFIG.BASE_URL}/orders`;

  constructor(private http: HttpClient) {}

  obtenerPedidos() {
    return this.http.get(this.apiUrl);
  }
}


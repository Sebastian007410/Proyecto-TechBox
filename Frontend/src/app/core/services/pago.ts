import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class Pago {

  private apiUrl = `${API_CONFIG.BASE_URL}/payments`;

  constructor(private http: HttpClient) {}

  obtenerPagos() {
    return this.http.get(this.apiUrl);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class Marca {

  private apiUrl = `${API_CONFIG.BASE_URL}/brands`;

  constructor(private http: HttpClient) {}

  obtenerMarcas() {
    return this.http.get(this.apiUrl);
  }
}


import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class Direccion {

  private apiUrl = `${API_CONFIG.BASE_URL}/addresses`;

  constructor(private http: HttpClient) {}

  obtenerDirecciones() {
    return this.http.get(this.apiUrl);
  }
}


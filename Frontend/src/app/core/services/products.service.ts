import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {

  private apiUrl = `${API_CONFIG.BASE_URL}/products`;

  constructor(private http: HttpClient) {}

  obtenerProductos() {
    return this.http.get(this.apiUrl);
  }

}



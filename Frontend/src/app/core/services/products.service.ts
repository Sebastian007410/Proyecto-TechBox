import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {

  private apiUrl = `${API_CONFIG.BASE_URL}/products`;
  private categoriesUrl = `${API_CONFIG.BASE_URL}/categories`;
  private brandsUrl = `${API_CONFIG.BASE_URL}/brands`;

  constructor(private http: HttpClient) {}

  // Obtener productos
  obtenerProductos() {
    return this.http.get(this.apiUrl);
  }

  // Obtener un producto por ID
  obtenerProductoPorId(id: number) {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // Obtener imágenes de un producto
  obtenerImagenesProducto(id: number) {
    return this.http.get(`${this.apiUrl}/${id}/images`);
  }

  // Agregar imagen a un producto
  agregarImagenProducto(id: number, imagen: any) {
    return this.http.post(`${this.apiUrl}/${id}/images`, imagen);
  }

  // Establecer imagen principal
  establecerImagenPrincipal(id: number, idImagen: number) {
    return this.http.put(
      `${this.apiUrl}/${id}/images/${idImagen}/main`,
      {}
    );
  }

  // Eliminar imagen de un producto
  eliminarImagenProducto(id: number, idImagen: number) {
    return this.http.delete(
      `${this.apiUrl}/${id}/images/${idImagen}`
    );
  }

  // Obtener categorías
  obtenerCategorias() {
    return this.http.get(this.categoriesUrl);
  }

  // Obtener marcas
  obtenerMarcas() {
    return this.http.get(this.brandsUrl);
  }

  // Registrar producto
  registrarProducto(producto: any) {
    return this.http.post(this.apiUrl, producto);
  }

  // Actualizar producto
  actualizarProducto(id: number, producto: any) {
    return this.http.put(`${this.apiUrl}/${id}`, producto);
  }

  // Cambiar estado de un producto
  cambiarEstadoProducto(id: number, estado: string) {
    return this.http.patch(`${this.apiUrl}/${id}/status`, { estado });
  }
}




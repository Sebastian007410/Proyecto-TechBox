import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from './api.config';
import { Usuario, UsuariosResponse } from '../../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  private http = inject(HttpClient);

  private apiUrl = `${API_CONFIG.BASE_URL}/users`;

  // Obtener todos los usuarios
  obtenerUsuarios(): Observable<UsuariosResponse> {
    return this.http.get<UsuariosResponse>(this.apiUrl);
  }

  // Obtener un usuario por su ID
  obtenerUsuarioPorId(id: number): Observable<{ mensaje: string; usuario: Usuario }> {
    return this.http.get<{ mensaje: string; usuario: Usuario }>(
      `${this.apiUrl}/${id}`
    );
  }

  // Actualizar estado de un usuario
  actualizarEstado(
    id: number,
    estado: 'ACTIVE' | 'INACTIVE' | 'BLOCKED'
  ): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/status`, { estado });
  }

  // Actualizar rol de un usuario
  actualizarRol(
    id: number,
    id_rol: number
  ): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/role`, { id_rol });
  }
}

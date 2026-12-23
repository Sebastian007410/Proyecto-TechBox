import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { API_CONFIG } from './api.config';

import {
  LoginRequest,
  RegistroRequest,
  AuthResponse,
  RegistroResponse,
  Usuario
} from '../../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class Auth {

  private apiUrl = `${API_CONFIG.BASE_URL}/auth`;

  constructor(private http: HttpClient) {}

  // Iniciar sesión y guardar los datos
  iniciarSesion(datos: LoginRequest) {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      datos
    );
  }

  guardarSesion(respuesta: AuthResponse): void {
    sessionStorage.setItem('token', respuesta.token);
    sessionStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
  }

  // Registrar usuario
  registrarUsuario(datos: RegistroRequest) {
    return this.http.post<RegistroResponse>(
      `${this.apiUrl}/register`,
      datos
    );
  }

  // Obtener token
  obtenerToken(): string | null {
    return sessionStorage.getItem('token');
  }

  // Obtener usuario
  obtenerUsuario(): Usuario | null {
    const usuario = sessionStorage.getItem('usuario');

    return usuario ? JSON.parse(usuario) as Usuario : null;
  }

  // Consultar perfil
  consultarPerfil() {
    return this.http.get<{ mensaje: string; usuario: Usuario }>(
      `${this.apiUrl}/profile`
    );
  }

  // Consultar acceso administrativo
  consultarAdmin() {
    return this.http.get<{ mensaje: string; usuario: Usuario }>(
      `${this.apiUrl}/admin`
    );
  }

  // Cerrar sesión
  cerrarSesion(): void {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
  }

  // Probar rutas de autenticación
  probarRutas() {
    return this.http.get<{ mensaje: string }>(
      `${this.apiUrl}/test`
    );
  }
}

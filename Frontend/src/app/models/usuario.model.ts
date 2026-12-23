export interface Usuario {
  id_usuario: number;
  id_rol: number;
  email: string;
  telefono?: string | null;
  estado: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  nombre_rol?: string;
}

export interface UsuariosResponse {
  mensaje: string;
  total: number;
  usuarios: Usuario[];
}

export interface AuthResponse {
  mensaje: string;
  token: string;
  usuario: Usuario;
}

export interface RegistroResponse {
  mensaje: string;
  usuario: Usuario;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegistroRequest {
  email: string;
  password: string;
  telefono?: string;
}

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { UsersService } from '../../../core/services/users.service';
import { Usuario } from '../../../models/usuario.model';

import * as XLSX from 'xlsx';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {

  private usersService = inject(UsersService);

  usuarios: Usuario[] = [];
  cargando = false;
  error = '';

  // Búsqueda de usuarios
  private _terminoBusqueda = '';

  get terminoBusqueda(): string {
    return this._terminoBusqueda;
  }

  set terminoBusqueda(valor: string) {
    this._terminoBusqueda = valor;
    this.paginaActual = 1;
  }

  // Filtros de usuarios
  private _filtroRol = '';
  private _filtroEstado = '';

  get filtroRol(): string {
    return this._filtroRol;
  }

  set filtroRol(valor: string) {
    this._filtroRol = valor;
    this.paginaActual = 1;
  }

  get filtroEstado(): string {
    return this._filtroEstado;
  }

  set filtroEstado(valor: string) {
    this._filtroEstado = valor;
    this.paginaActual = 1;
  } 

  // Paginación
  paginaActual = 1;
  usuariosPorPagina = 5;

  // Ordenamiento de usuarios
  criterioOrdenamiento: 'email' | 'rol' | 'estado' = 'email';
  ordenAscendente = true;

  // Modal de éxito
  mostrarModalExito = false;
  mensajeExito = '';

  // Modal para cambiar estado
  mostrarModal = false;
  usuarioSeleccionado: Usuario | null = null;

  nuevoEstado: 'ACTIVE' | 'INACTIVE' | 'BLOCKED' = 'ACTIVE';

  actualizandoEstado = false;

  // Modal para visualizar detalles del usuario
  mostrarModalDetalle = false;
  usuarioDetalle: Usuario | null = null;

  // Modal para cambiar rol
  mostrarModalRol = false;
  nuevoRol = 2;
  actualizandoRol = false;

  // Roles disponibles
  roles = [
    { id: 1, nombre: 'Administrador' },
    { id: 2, nombre: 'Cliente' },
    { id: 3, nombre: 'Personal de Almacén' },
    { id: 4, nombre: 'Vendedor' }
  ];

  ngOnInit(): void {
    this.obtenerUsuarios();
  }

  // Obtener usuarios
  obtenerUsuarios(): void {
    this.cargando = true;
    this.error = '';

    this.usersService.obtenerUsuarios().subscribe({
      next: (respuesta) => {
        this.usuarios = respuesta.usuarios;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al obtener usuarios:', error);
        this.error = error.error?.mensaje ||
          'No se pudieron obtener los usuarios.';
        this.cargando = false;
      }
    });
  }

  // Contar usuarios por estado
  contarPorEstado(
    estado: 'ACTIVE' | 'INACTIVE' | 'BLOCKED'
  ): number {
    return this.usuarios.filter(
      usuario => usuario.estado === estado
    ).length;
  }

  // Filtrar usuarios por correo, rol y estado
  obtenerUsuariosFiltrados(): Usuario[] {

    const busqueda = this.terminoBusqueda
      .trim()
      .toLowerCase();

    return this.usuarios.filter(usuario => {

      const coincideCorreo = usuario.email
        .toLowerCase()
        .includes(busqueda);

      const coincideRol = this.filtroRol === '' ||
        usuario.id_rol.toString() === this.filtroRol;

      const coincideEstado = this.filtroEstado === '' ||
        usuario.estado === this.filtroEstado;

      return coincideCorreo && coincideRol && coincideEstado;

    });

  }

  // Ordenar usuarios
  obtenerUsuariosOrdenados(): Usuario[] {
    const usuarios = [...this.obtenerUsuariosFiltrados()];

    usuarios.sort((a, b) => {
      let valorA: string;
      let valorB: string;

      if (this.criterioOrdenamiento === 'email') {
        valorA = a.email.toLowerCase();
        valorB = b.email.toLowerCase();
      } else if (this.criterioOrdenamiento === 'rol') {
        valorA = (a.nombre_rol || '').toLowerCase();
        valorB = (b.nombre_rol || '').toLowerCase();
      } else {
        valorA = a.estado.toLowerCase();
        valorB = b.estado.toLowerCase();
      }

      const comparacion = valorA.localeCompare(valorB);

      return this.ordenAscendente ? comparacion : -comparacion;
    });

    return usuarios;
  }

  // Exportar usuarios a Excel
  exportarExcel(): void {
    const usuarios = this.obtenerUsuariosOrdenados();

    const datos = usuarios.map(usuario => ({
      'ID': usuario.id_usuario,
      'Correo electrónico': usuario.email,
      'Teléfono': usuario.telefono || 'No registrado',
      'Rol': usuario.nombre_rol || 'Sin rol',
      'Estado': usuario.estado === 'ACTIVE' ? 'Activo' :
                usuario.estado === 'INACTIVE' ? 'Inactivo' :
                'Bloqueado'
    }));

    const hoja = XLSX.utils.json_to_sheet(datos);

    const libro = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(libro, hoja, 'Usuarios');

    XLSX.writeFile(libro, 'Usuarios_TechBox.xlsx');
  }

  // Cambiar criterio de ordenamiento
  cambiarOrdenamiento(criterio: 'email' | 'rol' | 'estado'): void {
    if (this.criterioOrdenamiento === criterio) {
      this.ordenAscendente = !this.ordenAscendente;
    } else {
      this.criterioOrdenamiento = criterio;
      this.ordenAscendente = true;
    }

    this.paginaActual = 1;
  }

  // Alternar dirección del ordenamiento
  alternarOrden(): void {
    this.ordenAscendente = !this.ordenAscendente;
  }

  // Obtener usuarios de la página actual
  obtenerUsuariosPaginados(): Usuario[] {
    const usuariosOrdenados = this.obtenerUsuariosOrdenados();

    const inicio = (this.paginaActual - 1) * this.usuariosPorPagina;
    const fin = inicio + this.usuariosPorPagina;

    return usuariosOrdenados.slice(inicio, fin);
  }

  // Calcular el total de páginas
  obtenerTotalPaginas(): number {
    return Math.ceil(
      this.obtenerUsuariosFiltrados().length / this.usuariosPorPagina
    );
  }

  // Cambiar de página
  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.obtenerTotalPaginas()) {
      this.paginaActual = pagina;
    }
  }  

  // Abrir modal de cambio de estado
  abrirModalEstado(usuario: Usuario): void {
    this.usuarioSeleccionado = usuario;
    this.nuevoEstado = usuario.estado;
    this.mostrarModal = true;
  }

  // Cerrar modal de cambio de estado
  cerrarModalEstado(): void {
    if (this.actualizandoEstado) return;

    this.mostrarModal = false;
    this.usuarioSeleccionado = null;
  }

  // Abrir modal de detalle del usuario
  abrirModalDetalle(usuario: Usuario): void {
    this.usuarioDetalle = usuario;
    this.mostrarModalDetalle = true;
  }

  // Cerrar modal de detalle del usuario
  cerrarModalDetalle(): void {
    this.mostrarModalDetalle = false;
    this.usuarioDetalle = null;
  }

  // Guardar nuevo estado
  guardarEstado(): void {

    if (!this.usuarioSeleccionado) return;

    if (this.nuevoEstado === this.usuarioSeleccionado.estado) {
      return;
    }

    this.actualizandoEstado = true;

    this.usersService.actualizarEstado(
      this.usuarioSeleccionado.id_usuario,
      this.nuevoEstado
    ).subscribe({

      next: (respuesta) => {

        const usuario = this.usuarioSeleccionado;

        if (usuario) {
          usuario.estado = this.nuevoEstado;
        }

        this.actualizandoEstado = false;
        this.mostrarModal = false;
        this.usuarioSeleccionado = null;

        this.mensajeExito = respuesta.mensaje ||
          'El estado del usuario se actualizó correctamente.';

        this.mostrarModalExito = true;
      },

      error: (error) => {

        console.error('Error al actualizar estado:', error);

        this.actualizandoEstado = false;

        alert(
          error.error?.mensaje ||
          'No se pudo actualizar el estado.'
        );
      }

    });
  }

  // Abrir modal de cambio de rol
  abrirModalCambioRol(usuario: Usuario): void {
    this.usuarioSeleccionado = usuario;
    this.nuevoRol = usuario.id_rol;
    this.mostrarModalRol = true;
  }

  // Cerrar modal de cambio de rol
  cerrarModalRol(): void {
    if (this.actualizandoRol) return;

    this.mostrarModalRol = false;
    this.usuarioSeleccionado = null;
  }

  // Guardar nuevo rol
  guardarRol(): void {

    if (!this.usuarioSeleccionado) return;

    if (this.nuevoRol === this.usuarioSeleccionado.id_rol) {
      return;
    }

    this.actualizandoRol = true;

    this.usersService.actualizarRol(
      this.usuarioSeleccionado.id_usuario,
      this.nuevoRol
    ).subscribe({

      next: (respuesta) => {

        const usuario = this.usuarioSeleccionado;

        if (usuario) {
          usuario.id_rol = this.nuevoRol;
          usuario.nombre_rol = this.roles.find(
            rol => rol.id === this.nuevoRol
          )?.nombre;
        }

        this.actualizandoRol = false;
        this.mostrarModalRol = false;
        this.usuarioSeleccionado = null;

        this.mensajeExito = respuesta.mensaje ||
          'El rol del usuario se actualizó correctamente.';

        this.mostrarModalExito = true;
      },

      error: (error) => {

        console.error('Error al actualizar rol:', error);

        this.actualizandoRol = false;

        alert(
          error.error?.mensaje ||
          'No se pudo actualizar el rol del usuario.'
        );
      }

    });
  }

  // Cerrar modal de éxito
  cerrarModalExito(): void {
    this.mostrarModalExito = false;
    this.mensajeExito = '';
  }

}
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BrandsService } from '../../../core/services/brands.service';

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './brands.html',
  styleUrl: './brands.css',
})
export class Brands implements OnInit {

  private brandsService = inject(BrandsService);

  cargando = false;
  error = '';
  mensaje = '';

  marcas: any[] = [];

  busqueda = '';
  filtroEstado = '';

  paginaActual = 1;
  elementosPorPagina = 8;

  mostrarFormulario = false;
  guardando = false;
  modoEdicion = false;
  idMarcaEditar: number | null = null;

  nuevaMarca = {
    nombre_marca: '',
    descripcion: ''
  };

  mostrarModalEstado = false;
  marcaSeleccionada: any = null;

  ngOnInit(): void {
    this.obtenerMarcas();
  }

  // Obtener todas las marcas
  obtenerMarcas(): void {
    this.cargando = true;
    this.error = '';

    this.brandsService.obtenerMarcas().subscribe({
      next: (respuesta: any) => {
        this.marcas = respuesta.marcas || [];
        this.paginaActual = 1;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al obtener marcas:', err);
        this.error = 'No se pudieron cargar las marcas.';
        this.cargando = false;
      }
    });
  }

  // Filtrar marcas
  get marcasFiltradas(): any[] {
    return this.marcas.filter(marca => {

      const termino = this.busqueda.toLowerCase().trim();

      const coincideBusqueda =
        marca.nombre_marca.toLowerCase().includes(termino) ||
        (marca.descripcion || '').toLowerCase().includes(termino);

      const coincideEstado =
        this.filtroEstado === '' ||
        String(marca.estado) === this.filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }

  // Calcular páginas
  get totalPaginas(): number {
    return Math.ceil(this.marcasFiltradas.length / this.elementosPorPagina);
  }

  // Obtener marcas de la página actual
  get marcasPaginadas(): any[] {
    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;

    return this.marcasFiltradas.slice(
      inicio,
      inicio + this.elementosPorPagina
    );
  }

  // Cambiar página
  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  // Abrir formulario de registro
  abrirFormulario(): void {
    this.modoEdicion = false;
    this.idMarcaEditar = null;

    this.nuevaMarca = {
      nombre_marca: '',
      descripcion: ''
    };

    this.mensaje = '';
    this.error = '';
    this.mostrarFormulario = true;
  }

  // Editar marca
  editarMarca(marca: any): void {
    this.modoEdicion = true;
    this.idMarcaEditar = marca.id_marca;

    this.nuevaMarca = {
      nombre_marca: marca.nombre_marca,
      descripcion: marca.descripcion || ''
    };

    this.mensaje = '';
    this.error = '';
    this.mostrarFormulario = true;
  }

  // Cerrar formulario
  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.guardando = false;
  }

  // Registrar o actualizar marca
  guardarMarca(): void {
    const nombre = this.nuevaMarca.nombre_marca.trim();

    if (!nombre) {
      this.error = 'El nombre de la marca es obligatorio.';
      return;
    }

    this.guardando = true;
    this.error = '';
    this.mensaje = '';

    const marca = {
      nombre_marca: nombre,
      descripcion: this.nuevaMarca.descripcion.trim()
    };

    const peticion = this.modoEdicion && this.idMarcaEditar !== null
      ? this.brandsService.actualizarMarca(this.idMarcaEditar, marca)
      : this.brandsService.registrarMarca(marca);

    peticion.subscribe({
      next: (respuesta: any) => {
        this.mensaje = respuesta.mensaje || 'Operación realizada correctamente.';
        this.guardando = false;
        this.cerrarFormulario();
        this.obtenerMarcas();
      },
      error: (err) => {
        console.error('Error al guardar marca:', err);
        this.error = err.error?.mensaje || 'No se pudo guardar la marca.';
        this.guardando = false;
      }
    });
  }

  // Abrir confirmación de estado
  abrirModalEstado(marca: any): void {
    this.marcaSeleccionada = marca;
    this.mostrarModalEstado = true;
  }

  // Cerrar confirmación de estado
  cerrarModalEstado(): void {
    this.mostrarModalEstado = false;
    this.marcaSeleccionada = null;
  }

  // Activar o desactivar marca
  cambiarEstadoMarca(): void {
    if (!this.marcaSeleccionada) return;

    const nuevoEstado = Number(this.marcaSeleccionada.estado) === 1 ? 0 : 1;

    this.brandsService.cambiarEstadoMarca(
      this.marcaSeleccionada.id_marca,
      nuevoEstado
    ).subscribe({
      next: (respuesta: any) => {
        this.mensaje = respuesta.mensaje || 'Estado actualizado correctamente.';
        this.cerrarModalEstado();
        this.obtenerMarcas();
      },
      error: (err) => {
        console.error('Error al cambiar estado:', err);
        this.error = err.error?.mensaje || 'No se pudo cambiar el estado.';
        this.cerrarModalEstado();
      }
    });
  }
}
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriesService } from '../../../core/services/categories.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories implements OnInit {

  private categoriesService = inject(CategoriesService);

  // Estados
  cargando = false;
  error = '';
  mensaje = '';

  // Datos
  categorias: any[] = [];

  // Búsqueda y filtros
  busqueda = '';
  filtroEstado = '';

  // Paginación
  paginaActual = 1;
  elementosPorPagina = 8;

  // Formulario
  mostrarFormulario = false;
  guardando = false;
  modoEdicion = false;
  idCategoriaEditar: number | null = null;

  nuevaCategoria = {
    nombre_categoria: '',
    descripcion: ''
  };

  // Modal de estado
  mostrarModalEstado = false;
  categoriaSeleccionada: any = null;

  ngOnInit(): void {
    this.obtenerCategorias();
  }

  // Obtener categorías
  obtenerCategorias(): void {
    this.cargando = true;
    this.error = '';

    this.categoriesService.obtenerCategorias().subscribe({
      next: (respuesta: any) => {
        this.categorias = respuesta.categorias || [];
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al obtener categorías:', err);
        this.error = 'No se pudieron cargar las categorías.';
        this.cargando = false;
      }
    });
  }

  // Categorías filtradas
  get categoriasFiltradas(): any[] {
    return this.categorias.filter(categoria => {

      const coincideBusqueda =
        categoria.nombre_categoria
          .toLowerCase()
          .includes(this.busqueda.toLowerCase()) ||
        (categoria.descripcion || '')
          .toLowerCase()
          .includes(this.busqueda.toLowerCase());

      const coincideEstado =
        this.filtroEstado === '' ||
        String(categoria.estado) === this.filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }

  // Paginación
  get totalPaginas(): number {
    return Math.ceil(
      this.categoriasFiltradas.length / this.elementosPorPagina
    );
  }

  get categoriasPaginadas(): any[] {
    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;

    return this.categoriasFiltradas.slice(
      inicio,
      inicio + this.elementosPorPagina
    );
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  // Abrir formulario
  abrirFormulario(): void {
    this.modoEdicion = false;
    this.idCategoriaEditar = null;

    this.nuevaCategoria = {
      nombre_categoria: '',
      descripcion: ''
    };

    this.mostrarFormulario = true;
    this.mensaje = '';
    this.error = '';
  }

  // Editar categoría
  editarCategoria(categoria: any): void {
    this.modoEdicion = true;
    this.idCategoriaEditar = categoria.id_categoria;

    this.nuevaCategoria = {
      nombre_categoria: categoria.nombre_categoria,
      descripcion: categoria.descripcion || ''
    };

    this.mostrarFormulario = true;
    this.error = '';
    this.mensaje = '';
  }

  // Cerrar formulario
  cerrarFormulario(): void {
    this.mostrarFormulario = false;
  }

  // Registrar o actualizar
  guardarCategoria(): void {
    this.guardando = true;
    this.error = '';
    this.mensaje = '';

    const categoria = {
      nombre_categoria: this.nuevaCategoria.nombre_categoria.trim(),
      descripcion: this.nuevaCategoria.descripcion.trim()
    };

    if (!categoria.nombre_categoria) {
      this.error = 'El nombre de la categoría es obligatorio.';
      this.guardando = false;
      return;
    }

    const esEdicion = this.modoEdicion;

    const solicitud = esEdicion && this.idCategoriaEditar !== null
      ? this.categoriesService.actualizarCategoria(
          this.idCategoriaEditar,
          categoria
        )
      : this.categoriesService.registrarCategoria(categoria);

    solicitud.subscribe({
      next: (respuesta: any) => {
        this.mensaje = respuesta.mensaje ||
          (esEdicion
            ? 'Categoría actualizada correctamente.'
            : 'Categoría registrada correctamente.');

        this.guardando = false;
        this.mostrarFormulario = false;
        this.obtenerCategorias();
      },
      error: (err) => {
        console.error('Error al guardar categoría:', err);

        this.error = err.error?.mensaje ||
          'No se pudo guardar la categoría.';

        this.guardando = false;
      }
    });
  }

  // Abrir modal de estado
  abrirModalEstado(categoria: any): void {
    this.categoriaSeleccionada = categoria;
    this.mostrarModalEstado = true;
  }

  // Cambiar estado
  cambiarEstadoCategoria(): void {
    if (!this.categoriaSeleccionada) {
      return;
    }

    const nuevoEstado =
      Number(this.categoriaSeleccionada.estado) === 1 ? 0 : 1;

    this.categoriesService.cambiarEstadoCategoria(
      this.categoriaSeleccionada.id_categoria,
      nuevoEstado
    ).subscribe({
      next: (respuesta: any) => {
        this.mensaje = respuesta.mensaje;
        this.mostrarModalEstado = false;
        this.categoriaSeleccionada = null;
        this.obtenerCategorias();
      },
      error: (err) => {
        console.error('Error al cambiar estado:', err);
        this.error = err.error?.mensaje ||
          'No se pudo cambiar el estado de la categoría.';
        this.mostrarModalEstado = false;
      }
    });
  }
}

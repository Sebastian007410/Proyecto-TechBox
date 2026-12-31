import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProductsService } from '../../../core/services/products.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {

  private productsService = inject(ProductsService);

  cargando = false;
  error = '';

  productos: any[] = [];
  categorias: any[] = [];
  marcas: any[] = [];

  mostrarFormulario = false;
  // Modo edición de producto
  modoEdicion = false;
  idProductoEditar: number | null = null;
  guardando = false;
  mensaje = '';
  errorFormulario = '';

  // Modal para cambiar estado del producto
  mostrarModalEstado = false;
  productoSeleccionado: any = null;
  nuevoEstadoProducto = '';

  nuevoProducto: any = {
    sku: '',
    nombre_producto: '',
    descripcion: '',
    url_imagen: '',
    id_categoria: '',
    id_marca: '',
    precio: null,
    descuento: 0,
    tipo_producto: 'ELECTRONIC',
    plataforma: '',
    modelo: '',
    mes_garantia: 0,
    stock: 0,
    stock_minimo: 0,
    imagenes: []
  };

  // Gestión de galería de imágenes
  nuevaUrlImagen = '';
  imagenesProducto: any[] = [];

  ngOnInit(): void {
    this.obtenerProductos();
    this.obtenerCategorias();
    this.obtenerMarcas();
  }

  obtenerProductos(): void {
    this.cargando = true;
    this.error = '';

    this.productsService.obtenerProductos().subscribe({
    next: (respuesta: any) => {
      this.productos = respuesta.productos || respuesta;

      console.log('Productos recibidos:', this.productos);

      this.productos.forEach((producto: any) => {
        this.productsService
          .obtenerImagenesProducto(producto.id_producto)
          .subscribe({
            next: (respuestaImagenes: any) => {
              producto.imagenes = respuestaImagenes.imagenes || [];
            },
            error: (err) => {
              console.error(
                'Error al obtener imágenes del producto:',
                producto.id_producto,
                err
              );
              producto.imagenes = [];
            }
          });
      });

      this.cargando = false;
    },
      error: (err) => {
        console.error('Error al obtener productos:', err);
        this.error = 'No se pudieron cargar los productos.';
        this.cargando = false;
      }
    });
  }

  obtenerCategorias(): void {
    this.productsService.obtenerCategorias().subscribe({
      next: (respuesta: any) => {
        this.categorias = respuesta.categorias || [];
        console.log('Categorías cargadas:', this.categorias);
      },
      error: (err) => {
        console.error('Error al obtener categorías:', err);
      }
    });
  }

  obtenerMarcas(): void {
    this.productsService.obtenerMarcas().subscribe({
      next: (respuesta: any) => {
        this.marcas = respuesta.marcas || [];
        console.log('Marcas cargadas:', this.marcas);
      },
      error: (err) => {
        console.error('Error al obtener marcas:', err);
      }
    });
  }

  abrirFormulario(): void {
    this.modoEdicion = false;
    this.idProductoEditar = null;

    this.nuevoProducto = {
      sku: '',
      nombre_producto: '',
      descripcion: '',
      url_imagen: '',
      id_categoria: '',
      id_marca: '',
      precio: null,
      descuento: 0,
      tipo_producto: 'ELECTRONIC',
      plataforma: '',
      modelo: '',
      mes_garantia: 0,
      stock: 0,
      stock_minimo: 0,
      imagenes: []
    };

    this.imagenesProducto = [];
    this.nuevaUrlImagen = '';

    this.mostrarFormulario = true;
    this.mensaje = '';
    this.errorFormulario = '';
  }

  editarProducto(producto: any): void {
    this.modoEdicion = true;
    this.idProductoEditar = producto.id_producto;

    this.mensaje = '';
    this.errorFormulario = '';

    this.productsService.obtenerProductoPorId(producto.id_producto).subscribe({
      next: (respuesta: any) => {
        const datos = respuesta.producto || respuesta;

        this.nuevoProducto = {
          sku: datos.sku || '',
          nombre_producto: datos.nombre_producto || '',
          descripcion: datos.descripcion || '',
          url_imagen: datos.imagenes?.find((imagen: any) => imagen.principal)?.url_imagen
            || datos.imagenes?.[0]?.url_imagen
            || '',
          id_categoria: datos.id_categoria || '',
          id_marca: datos.id_marca || '',
          precio: datos.precio ?? null,
          descuento: datos.descuento ?? 0,
          tipo_producto: datos.tipo_producto || 'ELECTRONIC',
          plataforma: datos.plataforma || '',
          modelo: datos.modelo || '',
          mes_garantia: datos.mes_garantia ?? 0,
          stock: datos.stock ?? 0,
          stock_minimo: datos.stock_minimo ?? 0,
          imagenes: datos.imagenes || []
        };
        this.imagenesProducto = [...(datos.imagenes || [])];
        this.nuevaUrlImagen = '';

        this.mostrarFormulario = true;
      },
      error: (err) => {
        console.error('Error al obtener producto:', err);
        this.error = 'No se pudieron cargar los datos del producto.';
      }
    });
  }

  // Agregar imagen a la galería
  agregarImagen(): void {
    const url = this.nuevaUrlImagen.trim();

    if (!url) {
      return;
    }

    const existe = this.imagenesProducto.some(
      imagen => imagen.url_imagen === url
    );

    if (existe) {
      this.errorFormulario = 'Esta imagen ya existe.';
      return;
    }

    this.imagenesProducto.push({
      url_imagen: url,
      principal: this.imagenesProducto.length === 0
    });

    this.nuevaUrlImagen = '';
    this.errorFormulario = '';
  }

  // Eliminar imagen de la galería
  eliminarImagen(index: number): void {
    this.imagenesProducto.splice(index, 1);

    // Si se eliminó la imagen principal, seleccionar otra
    if (
      this.imagenesProducto.length > 0 &&
      !this.imagenesProducto.some(imagen => imagen.principal)
    ) {
      this.imagenesProducto[0].principal = true;
    }
  }

  // Establecer imagen principal
  establecerImagenPrincipal(index: number): void {
    this.imagenesProducto.forEach((imagen, i) => {
      imagen.principal = i === index;
    });
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
  }

  registrarProducto(): void {

    this.guardando = true;
    this.mensaje = '';
    this.errorFormulario = '';

    const producto = {
      ...this.nuevoProducto,
      imagenes: this.imagenesProducto.map(imagen => ({
        url_imagen: imagen.url_imagen,
        principal: imagen.principal
      })),
      id_categoria: Number(this.nuevoProducto.id_categoria),
      id_marca: this.nuevoProducto.id_marca
        ? Number(this.nuevoProducto.id_marca)
        : null,
      precio: Number(this.nuevoProducto.precio),
      descuento: Number(this.nuevoProducto.descuento),
      stock: Number(this.nuevoProducto.stock),
      stock_minimo: Number(this.nuevoProducto.stock_minimo)
    };

    const esEdicion = this.modoEdicion;

    const solicitud = esEdicion && this.idProductoEditar !== null
      ? this.productsService.actualizarProducto(this.idProductoEditar, producto)
      : this.productsService.registrarProducto(producto);

    solicitud.subscribe({
      next: (respuesta: any) => {

        this.mensaje = respuesta.mensaje ||
          (esEdicion
            ? 'Producto actualizado correctamente.'
            : 'Producto registrado correctamente.');

        this.guardando = false;
        this.mostrarFormulario = false;

        this.modoEdicion = false;
        this.idProductoEditar = null;

        this.nuevoProducto = {
          sku: '',
          nombre_producto: '',
          descripcion: '',
          url_imagen: '',
          id_categoria: '',
          id_marca: '',
          precio: null,
          descuento: 0,
          tipo_producto: 'ELECTRONIC',
          plataforma: '',
          modelo: '',
          mes_garantia: 0,
          stock: 0,
          stock_minimo: 0,
          imagenes: []
        };

        this.obtenerProductos();
      },
      error: (err) => {
        console.error('Error al guardar producto:', err);

        this.errorFormulario = err.error?.mensaje ||
          (esEdicion
            ? 'No se pudo actualizar el producto.'
            : 'No se pudo registrar el producto.');

        this.guardando = false;
      }
    });
  }

  cambiarEstadoProducto(producto: any): void {

  this.productoSeleccionado = producto;

  this.nuevoEstadoProducto =
    producto.estado === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

  this.mostrarModalEstado = true;
  }

  confirmarCambioEstado(): void {

  if (!this.productoSeleccionado) {
    return;
  }

  this.productsService
    .cambiarEstadoProducto(
      this.productoSeleccionado.id_producto,
      this.nuevoEstadoProducto
    )
    .subscribe({
      next: (respuesta: any) => {
        this.productoSeleccionado.estado = this.nuevoEstadoProducto;
        this.mensaje = respuesta.mensaje;

        this.mostrarModalEstado = false;
        this.productoSeleccionado = null;
      },
      error: (err) => {
        console.error('Error al cambiar estado:', err);
        this.error = 'No se pudo actualizar el estado del producto.';
      }
    });
  }

  cancelarCambioEstado(): void {
    this.mostrarModalEstado = false;
    this.productoSeleccionado = null;
    this.nuevoEstadoProducto = '';
  }
}

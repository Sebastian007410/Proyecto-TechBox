import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InventoryService } from '../../../core/services/inventory.service';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css',
})
export class Inventory implements OnInit {

  private inventoryService = inject(InventoryService);

  cargando = false;
  error = '';
  mensaje = '';

  inventario: any[] = [];
  movimientos: any[] = [];

  // Pestañas
  pestanaActiva: 'inventario' | 'movimientos' = 'inventario';
  
  // Modal de operaciones
  mostrarModal = false;
  tipoOperacion: 'ENTRADA' | 'SALIDA' | 'AJUSTE' = 'ENTRADA';

  productoSeleccionado: any = null;

  cantidad = 1;
  motivo = '';
  guardando = false;
  errorFormulario = '';

  // Modal de stock mínimo
  mostrarModalMinimo = false;
  nuevoStockMinimo = 0;

  ngOnInit(): void {
    this.obtenerInventario();
    this.obtenerMovimientos();
  }

  // Obtener inventario
  obtenerInventario(): void {
    this.cargando = true;
    this.error = '';

    this.inventoryService.obtenerInventario().subscribe({
      next: (respuesta: any) => {
        this.inventario = respuesta.inventario || respuesta;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al obtener inventario:', err);
        this.error = 'No se pudo cargar el inventario.';
        this.cargando = false;
      }
    });
  }

  // Obtener historial
  obtenerMovimientos(): void {
    this.inventoryService.obtenerMovimientos().subscribe({
      next: (respuesta: any) => {
        this.movimientos = respuesta.movimientos || [];
      },
      error: (err) => {
        console.error('Error al obtener movimientos:', err);
      }
    });
  }

  // Actualizar información
  actualizarDatos(): void {
    this.obtenerInventario();
    this.obtenerMovimientos();
  }

  // Abrir modal de entrada, salida o ajuste
  abrirModal(producto: any, tipo: 'ENTRADA' | 'SALIDA' | 'AJUSTE'): void {
    this.productoSeleccionado = producto;
    this.tipoOperacion = tipo;

    this.cantidad = tipo === 'AJUSTE'
      ? Number(producto.stock)
      : 1;

    this.motivo = '';
    this.errorFormulario = '';
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.productoSeleccionado = null;
    this.cantidad = 1;
    this.motivo = '';
    this.errorFormulario = '';
  }

  // Registrar movimiento
  registrarMovimiento(): void {
    if (!this.productoSeleccionado) {
      return;
    }

    if (!Number.isInteger(this.cantidad) || this.cantidad < 0) {
      this.errorFormulario = 'Ingresa una cantidad válida.';
      return;
    }

    if (this.tipoOperacion !== 'AJUSTE' && this.cantidad <= 0) {
      this.errorFormulario = 'La cantidad debe ser mayor que cero.';
      return;
    }

    if (!this.motivo.trim()) {
      this.errorFormulario = 'Debes ingresar un motivo.';
      return;
    }

    const id = Number(this.productoSeleccionado.id_producto);

    this.guardando = true;
    this.errorFormulario = '';

    let solicitud;

    if (this.tipoOperacion === 'ENTRADA') {
      solicitud = this.inventoryService.registrarEntrada(
        id, this.cantidad, this.motivo
      );
    } else if (this.tipoOperacion === 'SALIDA') {
      solicitud = this.inventoryService.registrarSalida(
        id, this.cantidad, this.motivo
      );
    } else {
      solicitud = this.inventoryService.registrarAjuste(
        id, this.cantidad, this.motivo
      );
    }

    solicitud.subscribe({
      next: (respuesta: any) => {
        this.mensaje = respuesta.mensaje || 'Movimiento registrado correctamente.';

        this.guardando = false;
        this.cerrarModal();
        this.actualizarDatos();
      },
      error: (err) => {
        console.error('Error al registrar movimiento:', err);

        this.errorFormulario = err.error?.mensaje ||
          'No se pudo registrar el movimiento.';

        this.guardando = false;
      }
    });
  }

  // Abrir modal de stock mínimo
  abrirModalMinimo(producto: any): void {
    this.productoSeleccionado = producto;
    this.nuevoStockMinimo = Number(producto.stock_minimo);
    this.mostrarModalMinimo = true;
    this.errorFormulario = '';
  }

  // Actualizar stock mínimo
  actualizarStockMinimo(): void {
    if (!this.productoSeleccionado) {
      return;
    }

    if (
      !Number.isInteger(this.nuevoStockMinimo) ||
      this.nuevoStockMinimo < 0
    ) {
      this.errorFormulario = 'Ingresa un stock mínimo válido.';
      return;
    }

    this.guardando = true;

    this.inventoryService.actualizarStockMinimo(
      Number(this.productoSeleccionado.id_producto),
      this.nuevoStockMinimo
    ).subscribe({
      next: (respuesta: any) => {
        this.mensaje = respuesta.mensaje || 'Stock mínimo actualizado correctamente.';
        this.guardando = false;
        this.mostrarModalMinimo = false;
        this.actualizarDatos();
      },
      error: (err) => {
        console.error('Error al actualizar stock mínimo:', err);
        this.errorFormulario = err.error?.mensaje ||
          'No se pudo actualizar el stock mínimo.';
        this.guardando = false;
      }
    });
  }

  // Estado del stock
  obtenerEstadoStock(producto: any): string {
    if (producto.stock === 0) {
      return 'SIN STOCK';
    }

    if (producto.stock <= producto.stock_minimo) {
      return 'STOCK BAJO';
    }

    return 'DISPONIBLE';
  }

  // Clase visual del estado
  obtenerClaseStock(producto: any): string {
    const estado = this.obtenerEstadoStock(producto);

    if (estado === 'SIN STOCK') {
      return 'bg-danger';
    }

    if (estado === 'STOCK BAJO') {
      return 'bg-warning text-dark';
    }

    return 'bg-success';
  }

}

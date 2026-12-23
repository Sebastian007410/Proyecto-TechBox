export enum RolNombre {
  ADMINISTRADOR = 'Administrador',
  CLIENTE = 'Cliente',
  PERSONAL_ALMACEN = 'Personal de Almacén',
  VENDEDOR = 'Vendedor'
}

export interface Rol {
  id_rol: number;
  nombre_rol: RolNombre;
  descripcion: string;
}

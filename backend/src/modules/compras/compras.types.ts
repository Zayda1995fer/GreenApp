// ================================================================
// ENUMS — valores exactos de los USER-DEFINED types en PostgreSQL
// ================================================================

export enum EstadoOrden {
  CARRITO        = 'carrito',
  PENDIENTE_PAGO = 'pendiente_pago',
  PAGADA         = 'pagada',
  EN_PREPARACION = 'en_preparacion',
  ENVIADA        = 'enviada',
  ENTREGADA      = 'entregada',
  CANCELADA      = 'cancelada',
  REEMBOLSADA    = 'reembolsada',
}

export enum TipoMovimiento {
  ENTRADA = 'entrada',
  SALIDA  = 'salida',
  AJUSTE  = 'ajuste',
}

export enum TipoPago {
  ANTICIPO   = 'anticipo',
  SALDO      = 'saldo',
  PAGO_TOTAL = 'pago_total',
  REEMBOLSO  = 'reembolso',
}

export enum MetodoPago {
  EFECTIVO      = 'efectivo',
  TARJETA       = 'tarjeta',
  TRANSFERENCIA = 'transferencia',
  OTRO          = 'otro',
}

export enum EstadoPago {
  PENDIENTE   = 'pendiente',
  COMPLETADO  = 'completado',
  FALLIDO     = 'fallido',
  REEMBOLSADO = 'reembolsado',
}

export enum RolNombre {
  ADMIN    = 'admin',
  VENDEDOR = 'vendedor',
  CLIENTE  = 'cliente',
}

// ================================================================
// INTERFACES — reflejan exactamente las columnas de la BD
// ================================================================

export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
  icono_url?: string;
  activa: boolean;
  orden: number;
  created_at: Date;
  updated_at: Date;
}

export interface Subcategoria {
  id: number;
  categoria_id: number;
  nombre: string;
  descripcion?: string;
  icono_url?: string;
  activa: boolean;
  orden: number;
  created_at: Date;
  updated_at: Date;
  // Relación
  categoria?: Categoria;
}

export interface TipoServicio {
  id: number;
  nombre: string;
  descripcion?: string;
  icono_url?: string;
  duracion_min: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProductoImagen {
  id: number;
  producto_id: number;
  url: string;
  es_principal: boolean;
  orden: number;
  created_at: Date;
}

export interface Producto {
  id: number;
  subcategoria_id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  precio_mayoreo?: number;
  tamano?: string;
  unidad_medida?: string;
  admite_servicio: boolean;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  // Relaciones enriquecidas por JOINs
  subcategoria_nombre?: string;
  categoria_id?: number;
  categoria_nombre?: string;
  stock_disponible?: number;
  stock_minimo?: number;
  unidad?: string;
  imagenes?: ProductoImagen[];
}

export interface ServicioImagen {
  id: number;
  servicio_id: number;
  url: string;
  es_principal: boolean;
  orden: number;
  created_at: Date;
}

export interface Servicio {
  id: number;
  tipo_servicio_id: number;
  nombre: string;
  descripcion?: string;
  precio_base: number;
  precio_por_unidad?: number;
  calificacion_prom: number;
  total_resenas: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  // Relaciones enriquecidas por JOINs
  tipo_nombre?: string;
  duracion_min?: number;
  tipo_icono_url?: string;
  imagenes?: ServicioImagen[];
}

export interface Inventario {
  id: number;
  producto_id: number;
  stock_disponible: number;
  stock_minimo: number;
  unidad: string;
  ultima_actualizacion: Date;
}

export interface InventarioMovimiento {
  id: number;
  producto_id: number;
  tipo: TipoMovimiento;
  cantidad: number;
  motivo?: string;
  referencia_id?: number;
  usuario_id?: number;
  created_at: Date;
}

export interface OrdenProducto {
  id: number;
  orden_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  // Enriquecido por JOIN
  producto_nombre?: string;
  tamano?: string;
  unidad_medida?: string;
  imagen_url?: string;
}

export interface OrdenServicio {
  id: number;
  orden_id: number;
  servicio_id: number;
  cita_id?: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  // Enriquecido por JOIN
  servicio_nombre?: string;
  duracion_min?: number;
  imagen_url?: string;
}

export interface Orden {
  id: number;
  cliente_id: number;
  estado: EstadoOrden;
  subtotal: number;
  descuento: number;
  impuestos: number;
  total: number;
  notas?: string;
  created_at: Date;
  updated_at: Date;
  // Relaciones
  productos?: OrdenProducto[];
  servicios?: OrdenServicio[];
}

export interface Pago {
  id: number;
  orden_id: number;
  tipo: TipoPago;
  monto: number;
  metodo: MetodoPago;
  referencia?: string;
  estado: EstadoPago;
  created_at: Date;
}

// ================================================================
// RESPUESTAS GENÉRICAS DE LA API
// ================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
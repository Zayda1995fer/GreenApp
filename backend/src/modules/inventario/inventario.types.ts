export interface FiltrosInventario {
  page?: number;
  limit?: number;
  search?: string;
  stock_bajo?: boolean;
}

export interface InventarioItem {
  producto_id: number;
  nombre: string;
  stock_disponible: number;
  stock_minimo: number;
  unidad: string;
  ultima_actualizacion: Date;
  categoria_nombre?: string;
}

export interface MovimientoInventario {
  id: number;
  producto_id: number;
  tipo: 'entrada' | 'salida';
  cantidad: number;
  motivo: string;
  referencia_id: number | null;
  usuario_id: number | null;
  created_at: Date;
  usuario_nombre?: string;
  usuario_apellido?: string;
}

export interface AjustarStockBody {
  tipo: 'entrada' | 'salida';
  cantidad: number;
  motivo: string;
}

export interface CrearProductoInventarioBody {
  subcategoria_id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  precio_mayoreo?: number;
  tamano?: string;
  unidad_medida?: string;
  admite_servicio?: boolean;
  activo?: boolean;
  
  // Datos iniciales de inventario
  stock_inicial: number;
  stock_minimo: number;
  unidad_inventario: string;
}

import { MetodoPago } from './compras.types';

// ================================================================
// FILTROS DE CATÁLOGO
// ================================================================

export interface ProductosFiltrosDto {
  categoria_id?:    number;
  subcategoria_id?: number;
  min_precio?:      number;
  max_precio?:      number;
  admite_servicio?: boolean;
  en_stock?:        boolean;
  search?:          string;
  page?:            number;
  limit?:           number;
}

export interface ServiciosFiltrosDto {
  tipo_servicio_id?: number;
  min_precio?:       number;
  max_precio?:       number;
  search?:           string;
  page?:             number;
  limit?:            number;
}

// ================================================================
// CARRITO
// ================================================================

export interface AgregarProductoCarritoDto {
  producto_id: number;
  cantidad:    number;
  cita_id?: number | null; 
}

export interface AgregarServicioCarritoDto {
  servicio_id: number;
  cantidad:    number;
  cita_id?:   number;

  fecha_cita?: string;
  hora_inicio?: string;
  hora_fin?: string;

}


export interface ActualizarCantidadDto {
  cantidad: number;  // debe ser >= 1
}

// ================================================================
// CHECKOUT
// ================================================================

export interface ConfirmarOrdenDto {
  metodo_pago: MetodoPago;  // efectivo | tarjeta | transferencia | otro
  notas?:      string;
}

// ================================================================
// ADMIN — cambio de estado de una orden
// ================================================================

export interface ActualizarEstadoOrdenDto {
  estado: 'pendiente_pago' | 'pagada' | 'en_preparacion' | 'enviada' | 'entregada' | 'cancelada' | 'reembolsada';
}
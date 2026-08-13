// ================================================================
// TIPOS — Módulo Agenda
// ================================================================

export type EstadoCita =
  | 'pendiente'
  | 'confirmada'
  | 'reagendada'
  | 'en_camino'
  | 'completada'
  | 'cancelada';

// ── Cita completa enriquecida para la vista del vendedor ─────────
export interface CitaDetalle {
  id: number;
  fecha_propuesta: string;          // 'YYYY-MM-DD'
  hora_inicio: string;              // 'HH:MM'
  hora_fin: string;
  estado: EstadoCita;
  alerta_empalme: boolean;
  anticipo_pagado: number;
  notas_cliente: string | null;
  notas_vendedor: string | null;

  // Cliente
  cliente_id: number;
  cliente_nombre: string;
  cliente_apellido: string;
  cliente_telefono: string | null;

  // Servicio
  servicio_id: number;
  servicio_nombre: string;
  tipo_servicio: string;
  duracion_min: number;
  precio_base: number;

  // Dirección (puede ser null si es en tienda)
  direccion: {
    calle: string;
    numero_ext: string | null;
    colonia: string | null;
    ciudad: string;
    referencia: string | null;
    latitud: number | null;
    longitud: number | null;
  } | null;
}

// ── Parámetros de query para listar citas ───────────────────────
export interface AgendaQueryParams {
  fecha_inicio?: string;  // 'YYYY-MM-DD'
  fecha_fin?: string;
  estado?: EstadoCita;
  servicio_id?: number;
}

// ── Body para actualizar estado de una cita ─────────────────────
export interface ActualizarEstadoBody {
  estado: EstadoCita;
  notas_vendedor?: string;
}

// ── Respuesta paginada genérica ──────────────────────────────────
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  pagina: number;
  por_pagina: number;
}
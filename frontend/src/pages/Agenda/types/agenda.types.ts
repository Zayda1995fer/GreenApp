// ================================================================
// TIPOS FRONTEND — Módulo Agenda
// ================================================================

export type EstadoCita =
  | 'pendiente'
  | 'confirmada'
  | 'reagendada'
  | 'en_camino'
  | 'completada'
  | 'cancelada';

export interface CitaDetalle {
  id: number;
  fecha_propuesta: string;
  hora_inicio: string;
  hora_fin: string;
  estado: EstadoCita;
  alerta_empalme: boolean;
  anticipo_pagado: number;
  notas_cliente: string | null;
  notas_vendedor: string | null;

  cliente_id: number;
  cliente_nombre: string;
  cliente_apellido: string;
  cliente_telefono: string | null;

  servicio_id: number;
  servicio_nombre: string;
  tipo_servicio: string;
  duracion_min: number;
  precio_base: number;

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

export interface AgendaFiltros {
  fecha_inicio?: string;
  fecha_fin?: string;
  estado?: EstadoCita | '';
  servicio_id?: number;
}

export const ESTADO_LABELS: Record<EstadoCita, string> = {
  pendiente:   'Pendiente',
  confirmada:  'Confirmada',
  reagendada:  'Reagendada',
  en_camino:   'En camino',
  completada:  'Completada',
  cancelada:   'Cancelada',
};

export const ESTADO_COLORES: Record<EstadoCita, string> = {
  pendiente:   '#f59e0b',
  confirmada:  '#22c55e',
  reagendada:  '#3b82f6',
  en_camino:   '#8b5cf6',
  completada:  '#10b981',
  cancelada:   '#ef4444',
};
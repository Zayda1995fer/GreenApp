// services/agenda.service.ts
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

api.interceptors.request.use((cfg: any) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// ── Tipos ──────────────────────────────────────
export type EstadoCita =
  | "pendiente" | "confirmada" | "reagendada"
  | "en_camino" | "completada" | "cancelada";

export interface CitaResumen {
  id: string;
  fecha_propuesta: string;
  hora_inicio: string;
  hora_fin: string;
  estado: EstadoCita;
  alerta_empalme: boolean;
  cliente_nombre: string;
  cliente_apellido: string;
  cliente_telefono: string;
  servicio_nombre: string;
  tipo_servicio: string;
  duracion_min: number;
  dir_ciudad: string;
  dir_colonia: string;
}

export interface CitaDetalle extends CitaResumen {
  notas_cliente: string;
  notas_vendedor: string;
  anticipo_pagado: number;
  cliente_email: string;
  cliente_avatar: string;
  servicio_descripcion: string;
  servicio_precio_base: number;
  precio_por_unidad: number;
  tipo_icono: string;
  calle: string;
  numero_ext: string;
  numero_int: string;
  colonia: string;
  ciudad: string;
  estado_region: string;
  referencia: string;
  latitud: number;
  longitud: number;
}

export interface HistorialItem {
  estado_anterior: string;
  estado_nuevo: string;
  comentario: string;
  created_at: string;
  usuario_nombre: string;
}

export interface ResumenDia {
  fecha: string;
  pendientes: number;
  confirmadas: number;
  en_camino: number;
  completadas: number;
  canceladas: number;
  empalmes: number;
  total: number;
}

// ── API calls ──────────────────────────────────
export const agendaService = {
  getCitas: (params?: {
    fecha?: string;
    estado?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => api.get("/agenda/citas", { params }).then((r: any) => r.data),

  getCitasPorSemana: (fecha_inicio?: string) =>
    api.get("/agenda/citas/semana", { params: { fecha_inicio } })
       .then((r: any) => r.data),

  getResumenDia: (fecha?: string) =>
    api.get("/agenda/citas/resumen", { params: { fecha } })
       .then((r: any) => r.data as ResumenDia),

  getCitaById: (id: number) =>
    api.get(`/agenda/citas/${id}`).then((r: any) => r.data),

  updateEstado: (id: number, estado: EstadoCita, comentario?: string) =>
    api.patch(`/agenda/citas/${id}/estado`, { estado, comentario })
       .then((r: any) => r.data),

  addNota: (id: number, notas_vendedor: string) =>
    api.patch(`/agenda/citas/${id}/notas`, { notas_vendedor })
       .then((r: any) => r.data),

  getHorarios: () =>
    api.get("/agenda/horarios").then((r: any) => r.data),

  getOcupacion: (fecha: string) =>
    api.get("/agenda/ocupacion", { params: { fecha } }).then((r: any) => r.data),
};
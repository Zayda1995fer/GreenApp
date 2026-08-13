import { useState, useEffect, useCallback } from 'react';
import type { CitaDetalle, AgendaFiltros, EstadoCita } from '../types/agenda.types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

function getToken(): string {
  return localStorage.getItem('token') ?? '';
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? `Error ${res.status}`);
  }
  return res.json();
}

// ================================================================
// HOOK — useAgenda
// ================================================================
export function useAgenda() {
  const [citas, setCitas]     = useState<CitaDetalle[]>([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [filtros, setFiltros] = useState<AgendaFiltros>({});

  const cargarCitas = useCallback(async (params: AgendaFiltros = filtros) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (params.fecha_inicio) qs.set('fecha_inicio', params.fecha_inicio);
      if (params.fecha_fin)    qs.set('fecha_fin',    params.fecha_fin);
      if (params.estado)       qs.set('estado',       params.estado);
      if (params.servicio_id)  qs.set('servicio_id',  String(params.servicio_id));

      const res = await apiFetch<{ success: boolean; data: CitaDetalle[]; total: number }>(
        `/agenda/citas${qs.toString() ? '?' + qs.toString() : ''}`
      );
      setCitas(res.data);
      setTotal(res.total);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  // Carga inicial
  useEffect(() => {
    cargarCitas(filtros);
  }, []);

  const aplicarFiltros = (nuevosFiltros: AgendaFiltros) => {
    setFiltros(nuevosFiltros);
    cargarCitas(nuevosFiltros);
  };

  const actualizarEstadoCita = async (
    citaId: number,
    estado: EstadoCita,
    notasVendedor?: string
  ): Promise<void> => {
    setLoading(true);
    try {
      await apiFetch(`/agenda/citas/${citaId}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado, notas_vendedor: notasVendedor }),
      });
      // Actualizar estado localmente sin refetch
      setCitas((prev) =>
        prev.map((c) => (c.id === citaId ? { ...c, estado, notas_vendedor: notasVendedor ?? c.notas_vendedor } : c))
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al actualizar');
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const refrescar = () => cargarCitas(filtros);

  return {
    citas,
    total,
    loading,
    error,
    filtros,
    aplicarFiltros,
    actualizarEstadoCita,
    refrescar,
  };
} 
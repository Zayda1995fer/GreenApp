import { useState } from 'react';
import type { CitaDetalle, EstadoCita } from '../types/agenda.types';
import { ESTADO_LABELS, ESTADO_COLORES } from '../types/agenda.types';

interface DetalleCitaProps {
  cita: CitaDetalle;
  onCambiarEstado: (estado: EstadoCita, notas?: string) => Promise<void>;
  onCerrar: () => void;
}

// Transiciones de estado permitidas por rol vendedor
const TRANSICIONES: Record<EstadoCita, EstadoCita[]> = {
  pendiente: ['confirmada', 'cancelada'],
  confirmada: ['en_camino', 'reagendada', 'cancelada'],
  reagendada: ['confirmada', 'cancelada'],
  en_camino: ['completada', 'cancelada'],
  completada: [],
  cancelada: [],
};

export function DetalleCita({ cita, onCambiarEstado, onCerrar }: DetalleCitaProps) {
  const [notasVendedor, setNotasVendedor] = useState(cita.notas_vendedor ?? '');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const duracion = calcularDuracion(cita.hora_inicio, cita.hora_fin);

  const transiciones = TRANSICIONES[cita.estado];

  const handleCambiarEstado = async (nuevoEstado: EstadoCita) => {
    setCargando(true);
    setError(null);
    try {
      await onCambiarEstado(nuevoEstado, notasVendedor || undefined);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al cambiar estado');
    } finally {
      setCargando(false);
    }
  };

  function calcularDuracion(inicio: string, fin: string): number {
    const [h1, m1] = inicio.split(':').map(Number);
    const [h2, m2] = fin.split(':').map(Number);

    const minutosInicio = h1 * 60 + m1;
    const minutosFin = h2 * 60 + m2;

    return minutosFin - minutosInicio;
  }

  function formatearDuracion(min: number): string {
    const h = Math.floor(min / 60);
    const m = min % 60;

    if (h > 0 && m > 0) return `${h} h ${m} min`;
    if (h > 0) return `${h} h`;
    return `${m} min`;
  }

  const color = ESTADO_COLORES[cita.estado];

  return (
    <aside className="detalle-cita">
      {/* Cabecera */}
      <div className="detalle-cita__header" style={{ borderBottom: `3px solid ${color}` }}>
        <div>
          <h2 className="detalle-cita__titulo">{cita.servicio_nombre}</h2>
          <span
            className="detalle-cita__estado"
            style={{ backgroundColor: `${color}20`, color }}
          >
            {ESTADO_LABELS[cita.estado]}
          </span>
        </div>
        <button onClick={onCerrar} className="detalle-cita__cerrar">✕</button>
      </div>

      <div className="detalle-cita__body">
        {/* Fecha y hora */}
        <section className="detalle-cita__seccion">
          <h3>📅 Fecha y Hora</h3>
          <p>
            {new Date(cita.fecha_propuesta).toLocaleDateString('es-MX', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
          <p>
            {cita.hora_inicio} – {cita.hora_fin} ({formatearDuracion(duracion)})
          </p>
          {cita.alerta_empalme && (
            <p className="detalle-cita__alerta">⚠️ Alerta: posible empalme de horario</p>
          )}
        </section>

        {/* Tipo de servicio */}
        <section className="detalle-cita__seccion">
          <h3>🌿 Servicio</h3>
          <p><strong>Tipo:</strong> {cita.tipo_servicio}</p>
          <p><strong>Nombre:</strong> {cita.servicio_nombre}</p>
          <p><strong>Precio base:</strong> ${cita.precio_base.toLocaleString('es-MX')} MXN</p>
          {cita.anticipo_pagado > 0 && (
            <p><strong>Anticipo pagado:</strong> ${cita.anticipo_pagado.toLocaleString('es-MX')} MXN</p>
          )}
        </section>

        {/* Cliente */}
        <section className="detalle-cita__seccion">
          <h3>👤 Cliente</h3>
          <p>{cita.cliente_nombre} {cita.cliente_apellido}</p>
          {cita.cliente_telefono && <p>📞 {cita.cliente_telefono}</p>}
        </section>

        {/* Dirección */}
        {cita.direccion && (
          <section className="detalle-cita__seccion">
            <h3>📍 Dirección</h3>
            <p>
              {cita.direccion.calle}
              {cita.direccion.numero_ext ? ` #${cita.direccion.numero_ext}` : ''}
              {cita.direccion.colonia ? `, Col. ${cita.direccion.colonia}` : ''}
            </p>
            <p>{cita.direccion.ciudad}</p>
            {cita.direccion.referencia && (
              <p className="detalle-cita__referencia">Referencia: {cita.direccion.referencia}</p>
            )}
            {cita.direccion.latitud && cita.direccion.longitud && (
              <a
                href={`https://maps.google.com/?q=${cita.direccion.latitud},${cita.direccion.longitud}`}
                target="_blank"
                rel="noopener noreferrer"
                className="detalle-cita__maps-link"
              >
                Ver en Google Maps →
              </a>
            )}
          </section>
        )}

        {/* Notas del cliente */}
        {cita.notas_cliente && (
          <section className="detalle-cita__seccion">
            <h3>📝 Notas del cliente</h3>
            <p className="detalle-cita__notas">{cita.notas_cliente}</p>
          </section>
        )}

        {/* Notas del vendedor (editable) */}
        <section className="detalle-cita__seccion">
          <h3>🖊️ Mis notas</h3>
          <textarea
            className="detalle-cita__textarea"
            value={notasVendedor}
            onChange={(e) => setNotasVendedor(e.target.value)}
            placeholder="Agrega notas internas sobre esta cita..."
            rows={3}
          />
        </section>

        {/* Acciones de estado */}
        {transiciones.length > 0 && (
          <section className="detalle-cita__seccion">
            <h3>🔄 Cambiar estado</h3>
            <div className="detalle-cita__acciones">
              {transiciones.map((est) => (
                <button
                  key={est}
                  onClick={() => handleCambiarEstado(est)}
                  disabled={cargando}
                  className="detalle-cita__btn-estado"
                  style={{
                    borderColor: ESTADO_COLORES[est],
                    color: ESTADO_COLORES[est],
                  }}
                >
                  {ESTADO_LABELS[est]}
                </button>
              ))}
            </div>
          </section>
        )}

        {error && <p className="detalle-cita__error">{error}</p>}
        {cargando && <p className="detalle-cita__cargando">Actualizando...</p>}
      </div>
    </aside>
  );
}
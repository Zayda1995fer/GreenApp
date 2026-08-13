import type { CitaDetalle } from '../types/agenda.types';
import { ESTADO_LABELS, ESTADO_COLORES } from '../types/agenda.types';

interface CitaCardProps {
  cita: CitaDetalle;
  onClick: (cita: CitaDetalle) => void;
}

export function CitaCard({ cita, onClick }: CitaCardProps) {
  const color = ESTADO_COLORES[cita.estado];
  const label = ESTADO_LABELS[cita.estado];

  return (
    <button
      onClick={() => onClick(cita)}
      className="cita-card"
      style={{ borderLeft: `4px solid ${color}` }}
    >
      {/* Encabezado: hora + badge estado */}
      <div className="cita-card__header">
        <span className="cita-card__hora">
          {cita.hora_inicio} – {cita.hora_fin}
        </span>
        <span
          className="cita-card__badge"
          style={{ backgroundColor: `${color}20`, color }}
        >
          {label}
        </span>
        {cita.alerta_empalme && (
          <span className="cita-card__alerta" title="Posible empalme de horario">
            ⚠️
          </span>
        )}
      </div>

      {/* Tipo + nombre del servicio */}
      <p className="cita-card__servicio">
        <span className="cita-card__tipo">{cita.tipo_servicio}</span>
        {' · '}
        {cita.servicio_nombre}
      </p>

      {/* Cliente */}
      <p className="cita-card__cliente">
        👤 {cita.cliente_nombre} {cita.cliente_apellido}
        {cita.cliente_telefono && (
          <span className="cita-card__tel"> · 📞 {cita.cliente_telefono}</span>
        )}
      </p>

      {/* Dirección breve */}
      {cita.direccion && (
        <p className="cita-card__dir">
          📍 {cita.direccion.calle}
          {cita.direccion.numero_ext ? ` #${cita.direccion.numero_ext}` : ''}
          {cita.direccion.colonia ? `, ${cita.direccion.colonia}` : ''}
        </p>
      )}

      {/* Anticipo */}
      {cita.anticipo_pagado > 0 && (
        <p className="cita-card__anticipo">
          💰 Anticipo: ${cita.anticipo_pagado.toLocaleString('es-MX')} MXN
        </p>
      )}
    </button>
  );
}
import type { CitaDetalle } from '../types/agenda.types';
import { ESTADO_COLORES } from '../types/agenda.types';

interface CalendarioSemanaProps {
  citas: CitaDetalle[];
  semanaInicio: Date;          // Lunes de la semana a mostrar
  onCitaClick: (cita: CitaDetalle) => void;
}

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const HORAS = Array.from({ length: 10 }, (_, i) => `${i + 8}:00`); // 08:00 – 17:00

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function citasDelDia(citas: CitaDetalle[], fecha: Date): CitaDetalle[] {
  const iso = fecha.toISOString().split('T')[0];

  return citas.filter((c) => {
    const fechaCita = new Date(c.fecha_propuesta)
      .toISOString()
      .split('T')[0];

    return fechaCita === iso;
  });
}

function horaAMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

const HORA_INICIO_GRILLA = 8 * 60;  // 08:00 en minutos
const ALTO_HORA = 60;               // px por hora

export function CalendarioSemana({ citas, semanaInicio, onCitaClick }: CalendarioSemanaProps) {
  const dias = Array.from({ length: 7 }, (_, i) => addDays(semanaInicio, i));
  const hoy = new Date().toISOString().split('T')[0];

  return (
    <div className="calendario-semana">
      {/* Cabecera de días */}
      <div className="calendario-semana__header">
        <div className="calendario-semana__col-hora" />
        {dias.map((dia, i) => {
          const iso = dia.toISOString().split('T')[0];
          const esHoy = iso === hoy;
          return (
            <div
              key={i}
              className={`calendario-semana__dia-header${esHoy ? ' --hoy' : ''}`}
            >
              <span className="calendario-semana__dia-nombre">{DIAS[i]}</span>
              <span className="calendario-semana__dia-num">
                {dia.getDate()}
              </span>
            </div>
          );
        })}
      </div>

      {/* Cuerpo de la grilla */}
      <div className="calendario-semana__body">
        {/* Columna de horas */}
        <div className="calendario-semana__col-hora">
          {HORAS.map((h) => (
            <div key={h} className="calendario-semana__hora-label">
              {h}
            </div>
          ))}
        </div>

        {/* Columnas de días */}
        {dias.map((dia, i) => {
          const citasDia = citasDelDia(citas, dia);
          return (
            <div key={i} className="calendario-semana__col-dia">
              {/* Líneas de hora */}
              {HORAS.map((h) => (
                <div key={h} className="calendario-semana__celda" style={{ height: ALTO_HORA }} />
              ))}

              {/* Citas superpuestas */}
              {citasDia.map((cita) => {
                const top    = (horaAMinutos(cita.hora_inicio) - HORA_INICIO_GRILLA) * (ALTO_HORA / 60);
                const height = (horaAMinutos(cita.hora_fin) - horaAMinutos(cita.hora_inicio)) * (ALTO_HORA / 60);
                const color  = ESTADO_COLORES[cita.estado];

                return (
                  <button
                    key={cita.id}
                    onClick={() => onCitaClick(cita)}
                    className="calendario-semana__cita"
                    style={{
                      top,
                      height: Math.max(height, 30),
                      backgroundColor: `${color}25`,
                      borderLeft: `3px solid ${color}`,
                      color,
                    }}
                    title={`${cita.hora_inicio} ${cita.servicio_nombre} — ${cita.cliente_nombre}`}
                  >
                    <span className="calendario-semana__cita-hora">{cita.hora_inicio}</span>
                    <span className="calendario-semana__cita-nombre">{cita.servicio_nombre}</span>
                    {cita.alerta_empalme && <span>⚠️</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
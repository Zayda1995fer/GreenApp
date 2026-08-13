import { useState } from 'react';
import { useAgenda } from '../hooks/useAgenda';
import { CalendarioSemana } from '../components/CalendarioSemana';
import { CitaCard } from '../components/CitaCard';
import { DetalleCita } from '../components/DetalleCita';
import type { CitaDetalle, EstadoCita } from '../types/agenda.types';
import './AgendaPage.css';
import { Link } from 'react-router-dom';
import { Navbar } from '../../../components/navbar/Navbar';

type Vista = 'semana' | 'lista';

// Retorna el lunes de la semana de una fecha
function lunesDeSemana(fecha: Date): Date {
  const d = new Date(fecha);
  const dia = d.getDay();
  const diff = dia === 0 ? -6 : 1 - dia;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export default function AgendaPage() {


  const { citas, loading, error, aplicarFiltros, actualizarEstadoCita, refrescar } = useAgenda();

  const [vista, setVista] = useState<Vista>('semana');
  const [semanaActual, setSemanaActual] = useState<Date>(lunesDeSemana(new Date()));
  const [citaSeleccionada, setCitaSeleccionada] = useState<CitaDetalle | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<EstadoCita | ''>('');

  // Sincroniza filtros de semana con la API
  const irASemana = (lunes: Date) => {
    setSemanaActual(lunes);
    const domingo = addDays(lunes, 6);
    aplicarFiltros({
      fecha_inicio: lunes.toISOString().split('T')[0],
      fecha_fin: domingo.toISOString().split('T')[0],
      estado: filtroEstado || undefined,
    });
  };

  const semanaAnterior = () => irASemana(addDays(semanaActual, -7));
  const semanaSiguiente = () => irASemana(addDays(semanaActual, 7));
  const irAHoy = () => irASemana(lunesDeSemana(new Date()));

  const manejarCambioEstado = async (estado: EstadoCita, notas?: string) => {
    if (!citaSeleccionada) return;
    await actualizarEstadoCita(citaSeleccionada.id, estado, notas);
    setCitaSeleccionada((prev) =>
      prev ? { ...prev, estado, notas_vendedor: notas ?? prev.notas_vendedor } : null
    );
  };

  const semanaLabel = (() => {
    const domingo = addDays(semanaActual, 6);
    return `${semanaActual.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })} – 
            ${domingo.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  })();

  return (

    <div className="agenda-page">
      <Navbar />

      <div style={{ maxWidth: '1200px', margin: '20px auto 0', padding: '0 20px' }}>
        <Link to="/" style={{ display: "inline-block", color: "#2F855A", textDecoration: "none", fontWeight: "bold", padding: "8px 16px", backgroundColor: "#F0FFF4", borderRadius: "8px" }}>
          ← Volver al Menú Principal
        </Link>
      </div>

      {/* ── Barra superior ─────────────────────────────── */}
      <header className="agenda-page__header">
        <div className="agenda-page__titulo">
          <span className="agenda-page__icono">🌿</span>
          <h1>Agenda</h1>
          <span className="agenda-page__total">{citas.length} citas</span>
        </div>

        <div className="agenda-page__controles">
          {/* Navegación de semana */}
          <div className="agenda-page__nav-semana">
            <button onClick={semanaAnterior} className="agenda-page__btn-nav">‹</button>
            <button onClick={irAHoy} className="agenda-page__btn-hoy">Hoy</button>
            <span className="agenda-page__semana-label">{semanaLabel}</span>
            <button onClick={semanaSiguiente} className="agenda-page__btn-nav">›</button>
          </div>

          {/* Filtro por estado */}
          <select
            value={filtroEstado}
            onChange={(e) => {
              const v = e.target.value as EstadoCita | '';
              setFiltroEstado(v);
              aplicarFiltros({ estado: v || undefined });
            }}
            className="agenda-page__select"
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="confirmada">Confirmada</option>
            <option value="reagendada">Reagendada</option>
            <option value="en_camino">En camino</option>
            <option value="completada">Completada</option>
            <option value="cancelada">Cancelada</option>
          </select>

          {/* Toggle vista */}
          <div className="agenda-page__toggle-vista">
            <button
              onClick={() => setVista('semana')}
              className={`agenda-page__btn-vista${vista === 'semana' ? ' --activo' : ''}`}
            >
              Semana
            </button>
            <button
              onClick={() => setVista('lista')}
              className={`agenda-page__btn-vista${vista === 'lista' ? ' --activo' : ''}`}
            >
              Lista
            </button>
          </div>

          <button onClick={refrescar} className="agenda-page__btn-refresh" title="Refrescar">
            ↺
          </button>
        </div>
      </header>

      {/* ── Mensajes ───────────────────────────────────── */}
      {error && <div className="agenda-page__error">⚠️ {error}</div>}
      {loading && <div className="agenda-page__loading">Cargando citas...</div>}

      {/* ── Contenido principal ────────────────────────── */}
      <div className={`agenda-page__main${citaSeleccionada ? ' --con-detalle' : ''}`}>

        {/* Vista semana / lista */}
        <div className="agenda-page__contenido">
          {vista === 'semana' ? (
            <CalendarioSemana
              citas={citas}
              semanaInicio={semanaActual}
              onCitaClick={setCitaSeleccionada}
            />
          ) : (
            <div className="agenda-page__lista">
              {citas.length === 0 && !loading ? (
                <p className="agenda-page__vacio">No hay citas para este período.</p>
              ) : (
                citas.map((cita) => (
                  <CitaCard
                    key={cita.id}
                    cita={cita}
                    onClick={setCitaSeleccionada}
                  />
                ))
              )}
            </div>
          )}
        </div>

        {/* Panel de detalle lateral */}
        {citaSeleccionada && (
          <DetalleCita
            cita={citaSeleccionada}
            onCambiarEstado={manejarCambioEstado}
            onCerrar={() => setCitaSeleccionada(null)}
          />
        )}
      </div>
    </div>
  );
}
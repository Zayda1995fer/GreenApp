import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Navbar } from "../../../components/navbar/Navbar";
import "./SeleccionarHorario.css";
import { crearCitaFlow } from "../../../api/citasService";
import { agendaService } from "../../../api/agendaService";
import { useCarrito } from "../../../context/CarritoContext";

interface Ocupado {
  hora_inicio: string;
  hora_fin: string;
}

interface Horario {
  id: number;
  dia_semana: number; // asumiendo 0=Dom o 1=Lun
  hora_inicio: string;
  hora_fin: string;
  activo: boolean;
}

export const SeleccionarHorarioPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { producto_id, servicio, direccion_id } = state || {};
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [fecha, setFecha] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmado, setConfirmado] = useState(false);

  // Estados de disponibilidad
  const { recargar, openDrawer } = useCarrito();
  const [horariosTienda, setHorariosTienda] = useState<Horario[]>([]);
  const [ocupacion, setOcupacion] = useState<Ocupado[]>([]);
  const [slotsDisponibles, setSlotsDisponibles] = useState<string[]>([]);
  const [cargandoSlots, setCargandoSlots] = useState(false);

  const hoy = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!state?.servicio) {
      navigate(-1);
    }
  }, [state, navigate]);

  // Cargar horarios al entrar
  useEffect(() => {
    agendaService.getHorarios().then(res => {
      if (res.success && res.data) {
        setHorariosTienda(res.data);
      }
    }).catch(console.error);
  }, []);

  // Cuando cambia la fecha
  useEffect(() => {
    if (!fecha) {
      setSlotsDisponibles([]);
      setHoraInicio("");
      return;
    }

    setCargandoSlots(true);
    setHoraInicio("");

    agendaService.getOcupacion(fecha)
      .then(res => {
        if (res.success) {
          setOcupacion(res.data);
        }
      })
      .catch(console.error)
      .finally(() => setCargandoSlots(false));

  }, [fecha]);

  // Calcular slots cuando cambie la ocupación, fecha o horarios de la tienda
  useEffect(() => {
    if (!fecha || horariosTienda.length === 0) return;

    // Buscar el horario de la tienda para este día.
    // getDay() devuelve 0(Dom) a 6(Sab). En BD suele usarse 1(Lun)-7(Dom) o 0-6. Vamos a intentar mapear.
    const dateObj = new Date(fecha + "T00:00:00");
    let jsDay = dateObj.getDay(); 
    // Ajuste si la BD usa 1=Lunes y 7=Domingo (ISODOW)
    let dbDay = jsDay === 0 ? 7 : jsDay; 

    const horarioDia = horariosTienda.find(h => h.dia_semana === dbDay || h.dia_semana === jsDay);

    if (!horarioDia || !horarioDia.activo) {
      setSlotsDisponibles([]); // Tienda cerrada
      return;
    }

    const { hora_inicio: inicioTienda, hora_fin: finTienda } = horarioDia;
    let duracion = servicio?.duracion_min ?? 60;

    const slotsGenerados: string[] = [];
    
    let tiempoActual = timeToMinutes(inicioTienda);
    const tiempoFinal = timeToMinutes(finTienda) - duracion; // Último slot posible para empezar y terminar antes del cierre

    // Generar slots cada 30 min (o la duración del servicio si es menor)
    const intervalo = 30; // puede ser dinámico
    
    while (tiempoActual <= tiempoFinal) {
      const horaPropuesta = minutesToTime(tiempoActual);
      const finPropuesto = minutesToTime(tiempoActual + duracion);

      // Revisar si choca con ocupados
      const empalme = ocupacion.some(ocup => {
        const oIni = timeToMinutes(ocup.hora_inicio);
        const oFin = timeToMinutes(ocup.hora_fin);
        // Hay empalme si: el inicio propuesto es menor al fin ocupado 
        // y el fin propuesto es mayor al inicio ocupado
        return tiempoActual < oFin && (tiempoActual + duracion) > oIni;
      });

      // Si es hoy, evitar slots anteriores a la hora actual
      let validaHoraPasada = true;
      if (fecha === hoy) {
         const ahora = new Date();
         const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
         if (tiempoActual <= minutosAhora) {
             validaHoraPasada = false;
         }
      }

      if (!empalme && validaHoraPasada) {
        slotsGenerados.push(horaPropuesta);
      }

      tiempoActual += intervalo;
    }

    setSlotsDisponibles(slotsGenerados);

  }, [fecha, ocupacion, horariosTienda, servicio]);

  const timeToMinutes = (timeStr: string) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  const minutesToTime = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  const calcularHoraFin = (inicio: string, duracionMin: number): string => {
    if (!inicio) return inicio;
    const total = timeToMinutes(inicio) + duracionMin;
    return minutesToTime(total);
  };

  const handleConfirmar = async () => {
    if (!fecha || !horaInicio) return;

    setLoading(true);

    try {
      const horaFin = calcularHoraFin(horaInicio, servicio.duracion_min ?? 60);

      const payload = {
        cliente_id: user.id,
        producto_id: producto_id ?? null,
        servicio_id: servicio.id,
        fecha_propuesta: fecha,
        hora_inicio: horaInicio + ":00",
        hora_fin: horaFin + ":00",
        direccion_id: direccion_id ?? null
      };

      const res = await crearCitaFlow(payload);
      console.log("✅ Cita + carrito:", res);
      await recargar();
      setConfirmado(true);

    } catch (e) {
      console.error(e);
      alert("Error al crear cita. Puede que el horario ya no esté disponible.");
    } finally {
      setLoading(false);
    }
  };

  const estrellas = (prom: number) => {
    const n = Math.round(Number(prom ?? 0));
    return "★".repeat(n) + "☆".repeat(5 - n);
  };

  if (!servicio) return null;

  if (confirmado) {
    return (
      <div>
        <Navbar />
        <div className="sh-success-wrap">
          <div className="sh-success-card">
            <div className="sh-success-icon">✅</div>
            <h2 className="sh-success-title">¡Cita confirmada!</h2>
            <p className="sh-success-sub">
              Tu servicio <strong>{servicio.nombre}</strong> fue agregado al carrito exitosamente para el{" "}
              <strong>{fecha}</strong> a las <strong>{horaInicio}</strong>.
            </p>
            <div className="sh-success-actions">
              <button className="btn-sh-primario" onClick={() => {
                navigate("/compras");
                setTimeout(openDrawer, 100);
              }}>
                Ver Carrito
              </button>
              <button className="btn-sh-secundario" onClick={() => navigate("/compras")}>
                Explorar más
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />

      {/* Hero */}
      <header className="sh-hero">
        <div className="sh-hero-content">
          <button className="sh-back" onClick={() => navigate(-1)}>
            ← Volver
          </button>
          <span className="sh-hero-badge">Agendar servicio</span>
          <h1 className="sh-hero-title">
            Elige tu <em>fecha y hora</em>
          </h1>
          <p className="sh-hero-sub">
            Selecciona el horario que mejor se adapte a ti
          </p>
        </div>
        <div className="sh-hero-deco" aria-hidden="true">📅🌿</div>
      </header>

      <div className="sh-layout">
        {/* Card: resumen del servicio */}
        <div className="sh-servicio-card">
          <div className="sh-svc-img">
            {servicio.imagenes?.[0]?.url
              ? <img src={servicio.imagenes[0].url} alt={servicio.nombre} />
              : <span>🛠</span>}
          </div>
          <div className="sh-svc-info">
            {servicio.tipo_nombre && (
              <span className="sh-svc-tipo">{servicio.tipo_nombre}</span>
            )}
            <h2 className="sh-svc-nombre">{servicio.nombre}</h2>
            {servicio.descripcion && (
              <p className="sh-svc-desc">{servicio.descripcion}</p>
            )}
            <div className="sh-svc-meta">
              {servicio.calificacion_prom && (
                <span className="sh-svc-rating">
                  <span className="sh-estrellas">{estrellas(servicio.calificacion_prom)}</span>
                  {Number(servicio.calificacion_prom).toFixed(1)}
                </span>
              )}
              {servicio.duracion_min && (
                <span className="sh-svc-duracion">⏱ {servicio.duracion_min} min</span>
              )}
              <span className="sh-svc-precio">
                ${Number(servicio.precio_base).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div className="sh-form-card">
          <h3 className="sh-form-title">Selecciona fecha y hora</h3>

          <div className="sh-fields">
            <div className="sh-field">
              <label className="sh-label">📆 Fecha</label>
              <input
                type="date"
                className="sh-input"
                value={fecha}
                min={hoy}
                onChange={(e) => setFecha(e.target.value)}
              />
            </div>

            {fecha && (
              <div className="sh-field">
                <label className="sh-label">🕐 Horarios Disponibles</label>
                
                {cargandoSlots ? (
                  <p className="sh-cargando"><span className="sh-spinner sh-spinner-sm"/> Cargando tiempos...</p>
                ) : slotsDisponibles.length > 0 ? (
                  <div className="sh-slots-grid">
                    {slotsDisponibles.map(slot => (
                      <button
                        key={slot}
                        className={`sh-slot-btn ${horaInicio === slot ? 'active' : ''}`}
                        onClick={() => setHoraInicio(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="sh-no-slots">No hay horarios disponibles para esta fecha.</p>
                )}
              </div>
            )}
          </div>

          {/* Preview del horario */}
          {fecha && horaInicio && servicio.duracion_min && (
            <div className="sh-preview">
              <div className="sh-preview-row">
                <span>Inicio</span>
                <strong>{horaInicio}</strong>
              </div>
              <div className="sh-preview-divider" />
              <div className="sh-preview-row">
                <span>Fin estimado</span>
                <strong>{calcularHoraFin(horaInicio, servicio.duracion_min)}</strong>
              </div>
              <div className="sh-preview-divider" />
              <div className="sh-preview-row">
                <span>Duración</span>
                <strong>{servicio.duracion_min} min</strong>
              </div>
            </div>
          )}

          <button
            className="btn-sh-confirmar"
            onClick={handleConfirmar}
            disabled={loading || !fecha || !horaInicio}
          >
            {loading
              ? <><span className="sh-spinner" /> Agregando…</>
              : "✅ Agregar Cita Al Carrito"}
          </button>

          <p className="sh-disclaimer">
            El servicio se agregará a tu carrito de compras junto a tu cita.
          </p>
        </div>
      </div>
    </div>
  );
};
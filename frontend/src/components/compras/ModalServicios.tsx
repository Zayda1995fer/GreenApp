import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import "./ModalServicios.css";

interface Props {
  open: boolean;
  onClose: () => void;
  servicios: any[];
  loading: boolean;
  productoNombre: string;
  productoId: string | number;
}

export const ModalServicios = ({
  open,
  onClose,
  servicios,
  loading,
  productoNombre,
  productoId,
}: Props) => {
  const [agregandoId, setAgregandoId] = useState<number | null>(null);
  const [agregadosIds, setAgregadosIds] = useState<Set<number>>(new Set());
  const [busqueda, setBusqueda] = useState("");
  const { addServicio, openDrawer } = useCarrito();
  const navigate = useNavigate();

  if (!open) return null;

  const handleAgregar = async (servicio: any) => {
    if (!localStorage.getItem("token")) {
      onClose();
      navigate("/login");
      return;
    }
    setAgregandoId(servicio.id);
    try {
      await addServicio(servicio.id, 1);
      setAgregadosIds((prev) => new Set(prev).add(servicio.id));
    } catch (e: any) {
      alert(e.message);
    } finally {
      setAgregandoId(null);
    }
  };
  const handleSeleccionar = (servicio: any) => {
    navigate("/agendar-servicio", {
      state: { producto_id: productoId, servicio },
    });
  };
  const handleVerCarrito = () => {
    onClose();
    openDrawer();
  };

  const serviciosFiltrados = servicios.filter(
    (s) =>
      s.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (s.descripcion ?? "").toLowerCase().includes(busqueda.toLowerCase()) ||
      (s.tipo_nombre ?? "").toLowerCase().includes(busqueda.toLowerCase()),
  );

  const totalAgregados = agregadosIds.size;

  const estrellas = (prom: number) => {
    const n = Math.round(Number(prom ?? 0));
    return "★".repeat(n) + "☆".repeat(5 - n);
  };

  return (
    <>
      {/* Overlay */}
      <div className="modal-overlay" onClick={onClose} />

      {/* Modal */}
      <div className="modal-servicios" role="dialog" aria-modal="true">
        {/* ── Header ── */}
        <div className="modal-header">
          <div className="modal-header-info">
            <span className="modal-icono">🛠</span>
            <div>
              <h2 className="modal-titulo">Servicios disponibles</h2>
              <p className="modal-subtitulo">
                Compatibles con <strong>{productoNombre}</strong>
              </p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* ── Buscador ── */}
        <div className="modal-search-wrap">
          <span className="modal-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar servicio..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="modal-search"
          />
          {busqueda && (
            <button
              className="modal-search-clear"
              onClick={() => setBusqueda("")}
            >
              ✕
            </button>
          )}
        </div>

        {/* ── Lista de servicios ── */}
        <div className="modal-body">
          {loading && (
            <div className="modal-loading">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="modal-skeleton" />
              ))}
            </div>
          )}

          {!loading && serviciosFiltrados.length === 0 && (
            <div className="modal-empty">
              <span>🔍</span>
              <p>
                {busqueda
                  ? "No hay servicios que coincidan"
                  : "No hay servicios disponibles"}
              </p>
            </div>
          )}

          {!loading &&
            serviciosFiltrados.map((servicio) => {
              const yaAgregado = agregadosIds.has(servicio.id);
              const estaAgregando = agregandoId === servicio.id;

              return (
                <div
                  key={servicio.id}
                  className={`servicio-card-modal ${yaAgregado ? "ya-agregado" : ""}`}
                >
                  {/* Imagen o ícono */}
                  <div className="svc-modal-img">
                    {servicio.imagenes?.[0]?.url ? (
                      <img
                        src={servicio.imagenes[0].url}
                        alt={servicio.nombre}
                      />
                    ) : (
                      <span>🛠</span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="svc-modal-info">
                    <div className="svc-modal-top">
                      <div>
                        {servicio.tipo_nombre && (
                          <span className="svc-modal-tipo">
                            {servicio.tipo_nombre}
                          </span>
                        )}
                        <h3 className="svc-modal-nombre">{servicio.nombre}</h3>
                      </div>
                      <span className="svc-modal-precio">
                        ${Number(servicio.precio_base).toFixed(2)}
                      </span>
                    </div>

                    {servicio.descripcion && (
                      <p className="svc-modal-desc">{servicio.descripcion}</p>
                    )}

                    <div className="svc-modal-footer">
                      <div className="svc-modal-meta">
                        {servicio.calificacion_prom && (
                          <span className="svc-modal-rating">
                            <span className="svc-estrellas">
                              {estrellas(servicio.calificacion_prom)}
                            </span>
                            <span>
                              {Number(servicio.calificacion_prom).toFixed(1)}
                            </span>
                          </span>
                        )}
                        {servicio.duracion_min && (
                          <span className="svc-modal-duracion">
                            ⏱ {servicio.duracion_min} min
                          </span>
                        )}
                      </div>

                      <button
                        className={`btn-svc-carrito ${yaAgregado ? "agregado" : ""}`}
                        onClick={() => handleAgregar(servicio)}
                        disabled={estaAgregando || yaAgregado}
                      >
                        {estaAgregando ? (
                          <>
                            <span className="btn-spinner-sm" /> Agregando…
                          </>
                        ) : yaAgregado ? (
                          "✓ Agregado"
                        ) : (
                          "🛒 Agregar"
                        )}
                      </button>

                      <button
                        className="btn-svc-agendar"
                        onClick={() => handleSeleccionar(servicio)}
                      >
                        📅 Agendar servicio
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>

        {/* ── Footer ── */}
        <div className="modal-footer">
          {totalAgregados > 0 ? (
            <>
              <span className="modal-footer-count">
                {totalAgregados} servicio{totalAgregados > 1 ? "s" : ""}{" "}
                agregado{totalAgregados > 1 ? "s" : ""}
              </span>
              <div className="modal-footer-btns">
                <button className="btn-modal-secundario" onClick={onClose}>
                  Seguir explorando
                </button>
                <button
                  className="btn-modal-primario"
                  onClick={handleVerCarrito}
                >
                  Ver carrito →
                </button>
              </div>
            </>
          ) : (
            <button className="btn-modal-cancelar" onClick={onClose}>
              Cerrar
            </button>
          )}
        </div>
      </div>
    </>
  );
};

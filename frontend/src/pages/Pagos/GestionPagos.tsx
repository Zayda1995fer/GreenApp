import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "../../components/navbar/Navbar";
import { getPagos, actualizarPago } from "./pagosService";
import "./Pagos.css";

const ESTADOS = ["todos", "pendiente", "completado", "fallido", "reembolsado"];
const METODOS = ["todos", "efectivo", "tarjeta", "transferencia", "otro"];

const estadoColor = (estado: string) => {
  switch (estado) {
    case "completado":  return "estado-completado";
    case "fallido":   return "estado-fallido";
    case "reembolsado": return "estado-reembolsado";
    default:            return "estado-pendiente";
  }
};

const estadoIcon = (estado: string) => {
  switch (estado) {
    case "completado":  return "✅";
    case "fallido":   return "❌";
    case "reembolsado": return "↩️";
    default:            return "⏳";
  }
};

const metodoIcon = (metodo: string) => {
  switch (metodo) {
    case "efectivo":      return "💵";
    case "tarjeta":       return "💳";
    case "transferencia": return "🏦";
    default:              return "📋";
  }
};

export const GestionPagos = () => {
  const [pagos, setPagos]             = useState<any[]>([]);
  const [loading, setLoading]         = useState(true);
  const [filtroEstado, setFiltroEstado] = useState("pendiente");
  const [filtroMetodo, setFiltroMetodo] = useState("todos");
  const [pagination, setPagination]   = useState({ page: 1, totalPages: 1, total: 0 });
  const [pagoSeleccionado, setPagoSel] = useState<any | null>(null);
  const [modalOpen, setModalOpen]     = useState(false);
  const [nuevoEstado, setNuevoEstado] = useState("");
  const [referencia, setReferencia]   = useState("");
  const [actualizando, setActualizando] = useState(false);
  const [busqueda, setBusqueda]       = useState("");

  const cargarPagos = async (page = 1) => {
    setLoading(true);
    try {
      const r = await getPagos({
        estado: filtroEstado !== "todos" ? filtroEstado : undefined,
        metodo: filtroMetodo !== "todos" ? filtroMetodo : undefined,
        page, limit: 15,
      });
      if (r.success) {
        setPagos(r.data);
        setPagination(r.pagination);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargarPagos(1); }, [filtroEstado, filtroMetodo]);

  const abrirModal = (pago: any) => {
    setPagoSel(pago);
    setNuevoEstado(pago.estado);
    setReferencia(pago.referencia ?? "");
    setModalOpen(true);
  };

  const handleActualizar = async () => {
    if (!pagoSeleccionado) return;
    setActualizando(true);
    try {
      const r = await actualizarPago(pagoSeleccionado.id, nuevoEstado, referencia || undefined);
      if (r.success) {
        setModalOpen(false);
        cargarPagos(pagination.page);
      } else {
        alert(r.error ?? "Error al actualizar");
      }
    } finally {
      setActualizando(false);
    }
  };

  const pagosFiltrados = pagos.filter(p => {
    if (!busqueda) return true;
    const b = busqueda.toLowerCase();
    return (
      String(p.id).includes(b) ||
      String(p.orden_id).includes(b) ||
      p.cliente_email?.toLowerCase().includes(b) ||
      p.cliente_nombre?.toLowerCase().includes(b)
    );
  });

  // Resumen de totales
  const totalPendiente  = pagos.filter(p => p.estado === "pendiente").reduce((a, p) => a + Number(p.monto), 0);
  const totalCompletado = pagos.filter(p => p.estado === "completado").reduce((a, p) => a + Number(p.monto), 0);

  return (
    <div className="pagos-page">
      <Navbar />

      <div style={{ maxWidth: '1200px', margin: '20px auto 0', padding: '0 20px' }}>
        <Link to="/" style={{ display: "inline-block", color: "#2F855A", textDecoration: "none", fontWeight: "bold", padding: "8px 16px", backgroundColor: "#F0FFF4", borderRadius: "8px" }}>
          ← Volver al Menú Principal
        </Link>
      </div>

      {/* ── Header ── */}
      <div className="pagos-header">
        <div className="pagos-header-content">
          <div>
            <span className="pagos-eyebrow">Administración</span>
            <h1 className="pagos-titulo">Gestión de Pagos</h1>
            <p className="pagos-sub">{pagination.total} pagos encontrados</p>
          </div>
        </div>

        {/* Tarjetas resumen */}
        <div className="pagos-resumen-cards">
          <div className="resumen-card pendiente">
            <span className="resumen-card-icon">⏳</span>
            <div>
              <p className="resumen-card-label">Pendientes</p>
              <p className="resumen-card-monto">${totalPendiente.toFixed(2)}</p>
            </div>
          </div>
          <div className="resumen-card completado">
            <span className="resumen-card-icon">✅</span>
            <div>
              <p className="resumen-card-label">Completados</p>
              <p className="resumen-card-monto">${totalCompletado.toFixed(2)}</p>
            </div>
          </div>
          <div className="resumen-card total">
            <span className="resumen-card-icon">💰</span>
            <div>
              <p className="resumen-card-label">Total página</p>
              <p className="resumen-card-monto">
                ${pagos.reduce((a, p) => a + Number(p.monto), 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Filtros ── */}
      <div className="pagos-filtros">
        <div className="filtros-wrap">

          {/* Buscar */}
          <div className="filtro-busqueda">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Buscar por ID, orden, cliente..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>

          {/* Estado */}
          <div className="filtro-group">
            <label>Estado</label>
            <div className="filtro-chips">
              {ESTADOS.map(e => (
                <button
                  key={e}
                  className={`chip ${filtroEstado === e ? "active" : ""}`}
                  onClick={() => setFiltroEstado(e)}
                >
                  {e === "todos" ? "Todos" : `${estadoIcon(e)} ${e}`}
                </button>
              ))}
            </div>
          </div>

          {/* Método */}
          <div className="filtro-group">
            <label>Método</label>
            <div className="filtro-chips">
              {METODOS.map(m => (
                <button
                  key={m}
                  className={`chip ${filtroMetodo === m ? "active" : ""}`}
                  onClick={() => setFiltroMetodo(m)}
                >
                  {m === "todos" ? "Todos" : `${metodoIcon(m)} ${m}`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabla ── */}
      <div className="pagos-tabla-wrap">
        {loading ? (
          <div className="pagos-loading">
            {[...Array(5)].map((_, i) => <div key={i} className="sk-row" />)}
          </div>
        ) : pagosFiltrados.length === 0 ? (
          <div className="pagos-empty">
            <span>💳</span>
            <p>No se encontraron pagos</p>
          </div>
        ) : (
          <table className="pagos-tabla">
            <thead>
              <tr>
                <th>#Pago</th>
                <th>#Orden</th>
                <th>Cliente</th>
                <th>Método</th>
                <th>Monto</th>
                <th>Estado</th>
                <th>Referencia</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagosFiltrados.map(pago => (
                <tr key={pago.id} className={pago.estado === "pendiente" ? "row-pendiente" : ""}>
                  <td className="td-id">
                    <span className="badge-id">#{pago.id}</span>
                  </td>
                  <td>
                    <span className="badge-orden">#{pago.orden_id}</span>
                  </td>
                  <td className="td-cliente">
                    <div className="cliente-info">
                      <span className="cliente-avatar">
                        {pago.cliente_nombre?.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="cliente-nombre">
                          {pago.cliente_nombre} {pago.cliente_apellido}
                        </p>
                        <p className="cliente-email">{pago.cliente_email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="metodo-badge">
                      {metodoIcon(pago.metodo)} {pago.metodo}
                    </span>
                  </td>
                  <td className="td-monto">
                    <span className="monto-valor">${Number(pago.monto).toFixed(2)}</span>
                  </td>
                  <td>
                    <span className={`estado-badge ${estadoColor(pago.estado)}`}>
                      {estadoIcon(pago.estado)} {pago.estado}
                    </span>
                  </td>
                  <td className="td-ref">
                    {pago.referencia
                      ? <span className="ref-valor">{pago.referencia}</span>
                      : <span className="ref-vacia">—</span>}
                  </td>
                  <td className="td-fecha">
                    {new Date(pago.created_at).toLocaleDateString("es-MX", {
                      day: "2-digit", month: "short", year: "numeric",
                    })}
                  </td>
                  <td>
                    <button
                      className="btn-gestionar"
                      onClick={() => abrirModal(pago)}
                    >
                      ✏️ Gestionar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Paginación */}
        {pagination.totalPages > 1 && (
          <div className="pagos-pagination">
            <button
              disabled={pagination.page === 1}
              onClick={() => cargarPagos(pagination.page - 1)}
            >← Anterior</button>
            <span>Página {pagination.page} de {pagination.totalPages}</span>
            <button
              disabled={pagination.page === pagination.totalPages}
              onClick={() => cargarPagos(pagination.page + 1)}
            >Siguiente →</button>
          </div>
        )}
      </div>

      {/* ── Modal gestionar pago ── */}
      {modalOpen && pagoSeleccionado && (
        <>
          <div className="modal-overlay" onClick={() => setModalOpen(false)} />
          <div className="modal-pago">
            <div className="modal-header">
              <h3>Gestionar Pago #{pagoSeleccionado.id}</h3>
              <button className="modal-close" onClick={() => setModalOpen(false)}>✕</button>
            </div>

            <div className="modal-body">

              {/* Info del pago */}
              <div className="modal-info-grid">
                <div className="modal-info-item">
                  <span className="info-label">Orden</span>
                  <span className="info-valor">#{pagoSeleccionado.orden_id}</span>
                </div>
                <div className="modal-info-item">
                  <span className="info-label">Cliente</span>
                  <span className="info-valor">
                    {pagoSeleccionado.cliente_nombre} {pagoSeleccionado.cliente_apellido}
                  </span>
                </div>
                <div className="modal-info-item">
                  <span className="info-label">Email</span>
                  <span className="info-valor">{pagoSeleccionado.cliente_email}</span>
                </div>
                <div className="modal-info-item">
                  <span className="info-label">Monto</span>
                  <span className="info-valor monto-grande">
                    ${Number(pagoSeleccionado.monto).toFixed(2)}
                  </span>
                </div>
                <div className="modal-info-item">
                  <span className="info-label">Método</span>
                  <span className="info-valor">
                    {metodoIcon(pagoSeleccionado.metodo)} {pagoSeleccionado.metodo}
                  </span>
                </div>
                <div className="modal-info-item">
                  <span className="info-label">Fecha</span>
                  <span className="info-valor">
                    {new Date(pagoSeleccionado.created_at).toLocaleString("es-MX")}
                  </span>
                </div>
              </div>

              {/* Cambiar estado */}
              <div className="modal-field">
                <label>Nuevo estado</label>
                <div className="estado-opciones">
                  {["pendiente", "completado", "fallido", "reembolsado"].map(e => (
                    <button
                      key={e}
                      className={`estado-opcion ${nuevoEstado === e ? "selected" : ""} ${estadoColor(e)}`}
                      onClick={() => setNuevoEstado(e)}
                    >
                      {estadoIcon(e)} {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Referencia */}
              <div className="modal-field">
                <label>Referencia de pago</label>
                <input
                  type="text"
                  placeholder="Ej: folio de transferencia, número de autorización..."
                  value={referencia}
                  onChange={e => setReferencia(e.target.value)}
                  className="modal-input"
                />
              </div>

              {/* Advertencia si cambia a completado */}
              {nuevoEstado === "completado" && pagoSeleccionado.estado !== "completado" && (
                <div className="modal-aviso completado">
                  <span>✅</span>
                  <p>Al marcar como completado, la orden #{pagoSeleccionado.orden_id} también se marcará como <strong>pagada</strong>.</p>
                </div>
              )}

              {nuevoEstado === "fallido" && pagoSeleccionado.estado !== "fallido" && (
                <div className="modal-aviso fallido">
                  <span>⚠️</span>
                  <p>Al cancelar, la orden #{pagoSeleccionado.orden_id} también se marcará como <strong>cancelada</strong>.</p>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-cancelar-modal" onClick={() => setModalOpen(false)}>
                Cancelar
              </button>
              <button
                className="btn-guardar-modal"
                onClick={handleActualizar}
                disabled={actualizando || nuevoEstado === pagoSeleccionado.estado}
              >
                {actualizando ? "Guardando..." : "💾 Guardar cambios"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
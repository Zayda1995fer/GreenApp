import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMisOrdenes } from "../../api/comprasService";
import "./MisOrdenes.css";

const ESTADO_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  carrito: { label: "En carrito", color: "#5a6b5a", icon: "🛒" },
  pendiente_pago: { label: "Pend. de pago", color: "#d97706", icon: "⏳" },
  pagada: { label: "Pagada", color: "#2d7a47", icon: "✅" },
  en_preparacion: { label: "En preparación", color: "#1d4ed8", icon: "🔧" },
  enviada: { label: "Enviada", color: "#7c3aed", icon: "🚚" },
  entregada: { label: "Entregada", color: "#166534", icon: "🎉" },
  cancelada: { label: "Cancelada", color: "#dc2626", icon: "❌" },
  reembolsada: { label: "Reembolsada", color: "#9f1239", icon: "↩️" },
};

export const MisOrdenes = () => {
  const [ordenes, setOrdenes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    getMisOrdenes()
      .then(r => { if (r.success) setOrdenes(r.data); })
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <div className="mis-ordenes-page">

      <nav className="checkout-nav">
        <button className="nav-back" onClick={() => navigate("/compras")}>← Catálogo</button>
        <span className="nav-logo">🌿 GreenApp</span>
      </nav>

      <div className="mis-ordenes-wrap">
        <div className="mis-ordenes-header">
          <h1>Mis órdenes</h1>
          <p>Historial de todos tus pedidos</p>
        </div>

        {loading && (
          <div className="ordenes-loading">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton-orden" />)}
          </div>
        )}

        {!loading && ordenes.length === 0 && (
          <div className="ordenes-empty">
            <span>📋</span>
            <p>Aún no tienes órdenes</p>
            <button className="btn-primary" onClick={() => navigate("/compras")}>Ir al catálogo</button>
          </div>
        )}

        {!loading && ordenes.map((orden: any) => {
          const cfg = ESTADO_CONFIG[orden.estado] ?? { label: orden.estado, color: "#5a6b5a", icon: "📦" };
          const totalItems = (orden.productos?.length ?? 0) + (orden.servicios?.length ?? 0);

          return (
            <article key={orden.id} className="orden-card">
              <div className="orden-card-header">
                <div className="orden-id-wrap">
                  <span className="orden-id">Orden #{orden.id}</span>
                  <span className="orden-fecha">
                    {new Date(orden.created_at).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </div>
                <span className="orden-estado" style={{ color: cfg.color, borderColor: cfg.color }}>
                  {cfg.icon} {cfg.label}
                </span>
              </div>

              <div className="orden-items-preview">
                {orden.productos?.slice(0, 3).map((p: any) => (
                  <div key={p.producto_id} className="orden-item-chip">
                    {p.imagen_url ? <img src={p.imagen_url} alt={p.producto_nombre} /> : <span>🌱</span>}
                    <span>{p.producto_nombre}</span>
                    <span className="chip-qty">x{p.cantidad}</span>
                  </div>
                ))}
                {orden.servicios?.slice(0, 2).map((s: any) => (
                  <div key={s.servicio_id} className="orden-item-chip svc-chip">
                    {s.imagen_url ? <img src={s.imagen_url} alt={s.servicio_nombre} /> : <span>🛠</span>}
                    <span>{s.servicio_nombre}</span>
                    <span className="chip-qty">x{s.cantidad}</span>
                  </div>
                ))}
                {totalItems > 5 && <span className="mas-items">+{totalItems - 5} más</span>}
              </div>

              <div className="orden-card-footer">
                <div className="orden-totales">
                  <span>{totalItems} {totalItems === 1 ? "artículo" : "artículos"}</span>
                  <span className="orden-total">${Number(orden.total).toFixed(2)}</span>
                </div>
                {orden.notas && <p className="orden-notas">📝 {orden.notas}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
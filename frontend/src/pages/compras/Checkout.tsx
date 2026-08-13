import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import { confirmarOrden } from "../../api/comprasService";
import "./Checkout.css";

// ReCAPTCHA solo se importa si la key existe
const RECAPTCHA_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || "";

const METODOS = [
  { value: "efectivo", label: "Efectivo", icon: "💵" },
  { value: "tarjeta", label: "Tarjeta", icon: "💳" },
  { value: "transferencia", label: "Transferencia", icon: "🏦" },
  { value: "otro", label: "Otro", icon: "📋" },
];

const descargarPDF = (base64: string, nombre: string) => {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const blob = new Blob([new Uint8Array(byteNumbers)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
};

export const Checkout = () => {
  const { carrito, recargar } = useCarrito();
  const [metodo, setMetodo] = useState("efectivo");
  const [notas, setNotas] = useState("");
  const [loading, setLoading] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [exito, setExito] = useState<{ id: number; pdf?: string; nombre?: string } | null>(null);
  const navigate = useNavigate();

  // Si no hay key de recaptcha, no se requiere el token
  const recaptchaRequerido = RECAPTCHA_KEY !== "";
  const puedeConfirmar = !loading && (!recaptchaRequerido || !!recaptchaToken);

  if (!carrito || (carrito.productos.length === 0 && carrito.servicios.length === 0)) {
    return (
      <div className="checkout-empty">
        <span>🛒</span>
        <p>Tu carrito está vacío</p>
        <button className="btn-primary" onClick={() => navigate("/compras")}>Ver catálogo</button>
      </div>
    );
  }

  const handleConfirmar = async () => {
    setLoading(true);
    try {
      const res = await confirmarOrden(metodo, notas, recaptchaToken as string);
      if (res.success) {
        await recargar();
        setExito({
          id: res.data.id,
          pdf: res.data.recibo_pdf,
          nombre: res.data.recibo_nombre,
        });
        if (res.data.recibo_pdf) {
          descargarPDF(res.data.recibo_pdf, res.data.recibo_nombre);
        }
      } else {
        alert(res.message);
      }
    } catch {
      alert("Error al confirmar la orden");
    } finally {
      setLoading(false);
    }
  };

  if (exito) {
    return (
      <div className="checkout-exito">
        <div className="exito-card">
          <div className="exito-icon">✅</div>
          <h2>¡Orden confirmada!</h2>
          <p>Tu orden <strong>#{exito.id}</strong> ha sido registrada exitosamente.</p>
          <p className="exito-sub">Tu recibo se descargó automáticamente.</p>
          {exito.pdf && (
            <button className="btn-pdf" onClick={() => descargarPDF(exito.pdf!, exito.nombre!)}>
              📄 Volver a descargar recibo
            </button>
          )}
          <div className="exito-actions">
            <button className="btn-primary" onClick={() => navigate("/compras/mis-ordenes")}>
              Ver mis órdenes
            </button>
            <button className="btn-outline-dark" onClick={() => navigate("/compras")}>
              Seguir comprando
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <nav className="checkout-nav">
        <button className="nav-back" onClick={() => navigate("/compras")}>← Volver al catálogo</button>
        <span className="nav-logo">🌿 GreenApp</span>
      </nav>

      <div className="checkout-layout">

        {/* ── Resumen ── */}
        <div className="checkout-resumen">
          <h2 className="checkout-section-title">Resumen del pedido</h2>

          {carrito.productos.length > 0 && (
            <div className="resumen-group">
              <p className="resumen-group-label">🌿 Plantas</p>
              {carrito.productos.map(p => (
                <div key={p.producto_id} className="resumen-item">
                  <div className="resumen-item-img">
                    {p.imagen_url ? <img src={p.imagen_url} alt={p.producto_nombre} /> : <span>🌱</span>}
                  </div>
                  <div className="resumen-item-info">
                    <p>{p.producto_nombre}</p>
                    <p className="resumen-qty">x{p.cantidad}</p>
                  </div>
                  <p className="resumen-subtotal">${Number(p.subtotal).toFixed(2)}</p>
                </div>
              ))}
            </div>
          )}

          {carrito.servicios.length > 0 && (
            <div className="resumen-group">
              <p className="resumen-group-label">🛠 Servicios</p>
              {carrito.servicios.map(s => (
                <div key={s.servicio_id} className="resumen-item">
                  <div className="resumen-item-img">
                    {s.imagen_url ? <img src={s.imagen_url} alt={s.servicio_nombre} /> : <span>🔧</span>}
                  </div>
                  <div className="resumen-item-info">
                    <p>{s.servicio_nombre}</p>
                    <p className="resumen-qty">x{s.cantidad}</p>
                  </div>
                  <p className="resumen-subtotal">${Number(s.subtotal).toFixed(2)}</p>
                </div>
              ))}
            </div>
          )}

          <div className="resumen-totales">
            <div className="total-row"><span>Subtotal</span><span>${Number(carrito.subtotal).toFixed(2)}</span></div>
            <div className="total-row"><span>IVA (16%)</span><span>${Number(carrito.impuestos).toFixed(2)}</span></div>
            <div className="total-row total-final"><span>Total</span><span>${Number(carrito.total).toFixed(2)}</span></div>
          </div>
        </div>

        {/* ── Formulario ── */}
        <div className="checkout-form-wrap">
          <h2 className="checkout-section-title">Datos del pedido</h2>

          <div className="form-section">
            <p className="form-label">Método de pago</p>
            <div className="metodos-grid">
              {METODOS.map(m => (
                <button
                  key={m.value}
                  className={`metodo-btn ${metodo === m.value ? "active" : ""}`}
                  onClick={() => setMetodo(m.value)}
                >
                  <span className="metodo-icon">{m.icon}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-section">
            <label className="form-label" htmlFor="notas">Notas adicionales</label>
            <textarea
              id="notas"
              placeholder="Instrucciones especiales, horario de entrega, etc."
              value={notas}
              onChange={e => setNotas(e.target.value)}
              rows={4}
              className="checkout-textarea"
            />
          </div>

          <div className="recibo-aviso">
            <span>📄</span>
            <p>Al confirmar se generará y descargará automáticamente tu recibo en PDF.</p>
          </div>

          {/* ReCAPTCHA solo si tiene key configurada */}
          {recaptchaRequerido && (
            <div style={{ margin: "15px 0", display: "flex", justifyContent: "center" }}>
              {/* Importación dinámica para evitar crash si no hay key */}
              <iframe
                src={`https://www.google.com/recaptcha/api2/anchor?ar=1&k=${RECAPTCHA_KEY}&co=aHR0cDovL2xvY2FsaG9zdDo1MTcz&hl=es&v=EGbODne6buzpCezRLXquesV5&size=normal&cb=gmmofa12345`}
                style={{ display: "none" }}
              />
              {/* Usar el componente real solo cuando la key existe */}
              <RecaptchaWrapper onChange={setRecaptchaToken} sitekey={RECAPTCHA_KEY} />
            </div>
          )}

          <button
            className="btn-confirmar"
            onClick={handleConfirmar}
            disabled={!puedeConfirmar}
          >
            {loading
              ? <><span className="btn-spinner" /> Generando recibo...</>
              : `Confirmar pedido · $${Number(carrito.total).toFixed(2)}`}
          </button>
          <p className="checkout-legal">Al confirmar aceptas nuestros términos de servicio.</p>
        </div>
      </div>
    </div>
  );
};

// Componente wrapper para ReCAPTCHA con lazy import
import ReCAPTCHA from "react-google-recaptcha";

const RecaptchaWrapper = ({ sitekey, onChange }: { sitekey: string; onChange: (token: string | null) => void }) => {
  return <ReCAPTCHA sitekey={sitekey} onChange={onChange} />;
};
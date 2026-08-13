import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ErrorPages.css";

export const ServerError500 = () => {
  const navigate = useNavigate();
  const [reintentando, setReintentando] = useState(false);
  const [intentos, setIntentos] = useState(0);

  const handleReintentar = () => {
    setReintentando(true);
    setIntentos(i => i + 1);
    setTimeout(() => {
      setReintentando(false);
      window.location.reload();
    }, 2000);
  };

  return (
    <div className="error-page error-500">

      {/* Fondo decorativo */}
      <div className="error-bg" aria-hidden="true">
        <div className="error-bg-circle c1" />
        <div className="error-bg-circle c2" />
        <div className="error-bg-circle c3" />
      </div>

      {/* Navbar */}
      <nav className="error-nav" aria-label="Navegación de error">
        <span className="error-nav-logo" onClick={() => navigate("/")} role="link" tabIndex={0}>
          <svg width="22" height="26" viewBox="0 0 26 30" fill="none" aria-hidden="true">
            <path d="M13 1C13 1 3 7.5 3 17a10 10 0 0020 0C23 7.5 13 1 13 1z" fill="#3db85e" />
            <path d="M13 9C13 9 7 13.5 7 19a6 6 0 0012 0C19 13.5 13 9 13 9z" fill="#1a4a28" />
            <line x1="13" y1="29" x2="13" y2="16" stroke="#1a4a28" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          GreenApp
        </span>
      </nav>

      {/* Contenido */}
      <main className="error-content">

        {/* Ilustración */}
        <div className="error-ilustracion" aria-hidden="true">
          <span className="error-planta anim-shake">🌵</span>
          <div className="error-numero num-500">500</div>
        </div>

        {/* Texto */}
        <div className="error-texto">
          <span className="error-eyebrow eyebrow-500">Error del servidor</span>
          <h1 className="error-titulo">
            Algo salió mal<br />
            <em>en nuestro vivero</em>
          </h1>
          <p className="error-descripcion">
            Nos disculpamos por los inconvenientes. Ocurrió un error inesperado en
            nuestros servidores. Nuestro equipo ya fue notificado y está trabajando
            para solucionarlo.
          </p>
        </div>

        {/* Estado del servidor */}
        <div className="estado-servidor" role="status" aria-live="polite">
          <p className="estado-titulo">Estado del sistema</p>
          <div className="estado-item">
            <span className={`estado-dot ${reintentando ? "dot-checking" : "dot-error"}`} />
            <span>Servidor principal</span>
            <span className={`estado-label ${reintentando ? "label-checking" : "label-error"}`}>
              {reintentando ? "Verificando..." : "Con problemas"}
            </span>
          </div>
          <div className="estado-item">
            <span className="estado-dot dot-ok" />
            <span>Base de datos</span>
            <span className="estado-label label-ok">Operativa</span>
          </div>
          <div className="estado-item">
            <span className="estado-dot dot-ok" />
            <span>CDN y archivos</span>
            <span className="estado-label label-ok">Operativo</span>
          </div>
        </div>

        {/* Acciones */}
        <div className="error-acciones">
          <button
            className="btn-error-primary"
            onClick={handleReintentar}
            disabled={reintentando}
            aria-label="Reintentar conexión con el servidor"
          >
            {reintentando
              ? <><span className="btn-spinner-err" aria-hidden="true" /> Verificando...</>
              : "🔄 Reintentar"}
          </button>
          <button className="btn-error-outline" onClick={() => navigate("/")}>
            ← Volver al inicio
          </button>
        </div>

        {/* Datos de contacto — aparece si persiste el error */}
        {intentos > 1 && (
          <div className="error-contacto" role="alert">
            <div className="contacto-header">
              <span>⚠️</span>
              <p className="contacto-titulo">El problema persiste</p>
            </div>
            <p className="contacto-desc">
              Lamentamos los inconvenientes. Puedes contactarnos directamente:
            </p>
            <div className="contacto-datos">
              <a href="mailto:soporte@greenvivero.com" className="contacto-item">
                <span>✉️</span>
                <span>soporte@greenvivero.com</span>
              </a>
              <a href="tel:+524611234567" className="contacto-item">
                <span>📞</span>
                <span>+52 461 123 4567</span>
              </a>
              <div className="contacto-item">
                <span>🕐</span>
                <span>Lunes a Viernes, 9:00 – 18:00</span>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};
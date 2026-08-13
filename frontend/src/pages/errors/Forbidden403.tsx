import { useNavigate } from "react-router-dom";
import "./ErrorPages.css";

export const Forbidden403 = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  return (
    <div className="error-page error-403">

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
          <span className="error-planta anim-lock">🔒</span>
          <div className="error-numero num-403">403</div>
        </div>

        {/* Texto */}
        <div className="error-texto">
          <span className="error-eyebrow eyebrow-403">Acceso prohibido</span>
          <h1 className="error-titulo">
            Esta área está<br />
            <em>restringida</em>
          </h1>
          <p className="error-descripcion">
            {token
              ? "No tienes los permisos necesarios para acceder a esta sección. Esta área es exclusiva para administradores y vendedores."
              : "Necesitas iniciar sesión para acceder a esta sección. Si ya tienes cuenta, ingresa con tus credenciales."}
          </p>
        </div>

        {/* Acciones según si tiene sesión */}
        <div className="error-acciones">
          {token ? (
            <>
              <button className="btn-error-primary" onClick={() => navigate("/")}>
                ← Ir al inicio
              </button>
              <button className="btn-error-outline" onClick={() => navigate("/compras")}>
                Ver catálogo
              </button>
            </>
          ) : (
            <>
              <button className="btn-error-primary" onClick={() => navigate("/login")}>
                🔑 Iniciar sesión
              </button>
              <button className="btn-error-outline" onClick={() => navigate("/")}>
                ← Ir al inicio
              </button>
            </>
          )}
        </div>

        {/* Info adicional */}
        <div className="error-info-403">
          <span>ℹ️</span>
          <p>
            Si crees que deberías tener acceso a esta sección, contacta al
            administrador del sistema en{" "}
            <a href="mailto:admin@greenvivero.com">admin@greenvivero.com</a>
          </p>
        </div>

        {/* Sugerencias */}
        <div className="error-sugerencias">
          <p className="sugerencias-label">Páginas disponibles para ti:</p>
          <div className="sugerencias-chips">
            <button onClick={() => navigate("/compras")}>🌱 Plantas</button>
            <button onClick={() => navigate("/compras?tab=servicios")}>🛠 Servicios</button>
            {!token && <button onClick={() => navigate("/login")}>👤 Iniciar sesión</button>}
            {token && <button onClick={() => navigate("/compras/mis-ordenes")}>📋 Mis órdenes</button>}
          </div>
        </div>

      </main>
    </div>
  );
};
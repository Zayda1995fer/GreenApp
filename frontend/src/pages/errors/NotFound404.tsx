import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ErrorPages.css";

export const NotFound404 = () => {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState("");

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    if (busqueda.trim()) {
      navigate(`/compras?search=${encodeURIComponent(busqueda.trim())}`);
    }
  };

  return (
    <div className="error-page">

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
          <span className="error-planta">🪴</span>
          <div className="error-numero">404</div>
        </div>

        {/* Texto */}
        <div className="error-texto">
          <span className="error-eyebrow">Página no encontrada</span>
          <h1 className="error-titulo">
            Parece que esta planta<br />
            <em>no existe en nuestro vivero</em>
          </h1>
          <p className="error-descripcion">
            La página que buscas no existe, fue movida o el enlace está incorrecto.
            No te preocupes, tenemos muchas otras plantas esperándote.
          </p>
        </div>

        {/* Buscador interno */}
        <div className="error-buscador">
          <p className="buscador-label">¿Buscabas alguna planta o servicio?</p>
          <form className="buscador-form" onSubmit={handleBuscar}>
            <div className="buscador-input-wrap">
              <span className="buscador-icon" aria-hidden="true">🔍</span>
              <input
                type="text"
                placeholder="Ej: cactus, poda, suculentas..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                className="buscador-input"
                aria-label="Buscar en el catálogo"
              />
            </div>
            <button
              type="submit"
              className="btn-error-primary"
              disabled={!busqueda.trim()}
            >
              Buscar
            </button>
          </form>
        </div>

        {/* Acciones */}
        <div className="error-acciones">
          <button className="btn-error-primary" onClick={() => navigate("/")}>
            ← Ir al inicio
          </button>
          <button className="btn-error-outline" onClick={() => navigate("/compras")}>
            Ver catálogo
          </button>
        </div>

        {/* Sugerencias */}
        <div className="error-sugerencias">
          <p className="sugerencias-label">También puedes ir a:</p>
          <div className="sugerencias-chips">
            <button onClick={() => navigate("/compras")}>🌱 Plantas</button>
            <button onClick={() => navigate("/compras?tab=servicios")}>🛠 Servicios</button>
            <button onClick={() => navigate("/login")}>👤 Mi cuenta</button>
            <button onClick={() => navigate("/compras/mis-ordenes")}>📋 Mis órdenes</button>
            <button onClick={() => navigate("/mapa-del-sitio")}>🗺 Mapa del sitio</button>
          </div>
        </div>

      </main>
    </div>
  );
};
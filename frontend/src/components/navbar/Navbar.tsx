import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./navbar.css";
import { useAuth } from "../rutasProtegidas/AuthContext";
import { CarritoBtn } from "../compras/CarritoBtn";

const decodeToken = (token: string) => {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
};

export const Navbar = () => {
  const location = useLocation();
  const { logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const token = localStorage.getItem("token");
  const user = token ? decodeToken(token) : null;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  const links = [
    { to: "/", label: "Inicio" },
    ...(user?.rol !== "admin" ? [
      { to: "/compras", label: "Productos" },
      { to: "/compras?tab=servicios", label: "Servicios" },
    ] : [])
  ];

  const isActive = (to: string) => {
    const path = to.split("?")[0];
    return path === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(path);
  };

  return (
    <>
      <div
        className={`navbar-overlay ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <nav className="navbar" aria-label="Navegación principal" role="navigation">

        {/* ── Logo ── */}
        <Link to="/" className="navbar-logo" aria-label="GreenApp — Ir al inicio">
          <span className="navbar-logo-icon" aria-hidden="true">
            <svg width="26" height="30" viewBox="0 0 26 30" fill="none">
              <path d="M13 1C13 1 3 7.5 3 17a10 10 0 0020 0C23 7.5 13 1 13 1z" fill="#3db85e" />
              <path d="M13 9C13 9 7 13.5 7 19a6 6 0 0012 0C19 13.5 13 9 13 9z" fill="#1a4a28" />
              <line x1="13" y1="29" x2="13" y2="16" stroke="#1a4a28" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <span className="navbar-logo-text">Green<em>App</em></span>
        </Link>

        {/* ── Nav Links desktop ── */}
        <ul className="navbar-links" role="list">
          {links.map(({ to, label }) => (
            <li key={to}>
              <Link
                to={to}
                className={`nav-link ${isActive(to) ? "active" : ""}`}
                aria-current={isActive(to) ? "page" : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
          {user?.rol === "cliente" && (
            <li>
              <Link
                to="/compras/mis-ordenes"
                className={`nav-link ${location.pathname.startsWith("/compras/mis-ordenes") ? "active" : ""}`}
                aria-current={location.pathname.startsWith("/compras/mis-ordenes") ? "page" : undefined}
              >
                Mis Órdenes
              </Link>
            </li>
          )}
        </ul>

        {/* ── Right actions ── */}
        <div className="navbar-right">

          {user?.rol !== "admin" && (
            <>
              <CarritoBtn />

              <button className="icon-btn" aria-label="Buscar productos">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <line x1="15.5" y1="15.5" x2="21" y2="21" />
                </svg>
              </button>
            </>
          )}

          {user ? (
            <div className="user-menu" ref={dropdownRef}>
              <button
                className="user-btn"
                onClick={() => setDropdownOpen(prev => !prev)}
                aria-label="Menú de usuario"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"
                  strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5" />
                </svg>
                <span className="user-name">{user.email}</span>
                <svg className={`chevron ${dropdownOpen ? "open" : ""}`}
                  width="12" height="12" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="user-dropdown" role="menu" aria-label="Opciones de cuenta">
                  <div className="dropdown-header">
                    <span className="dropdown-role">{user.rol}</span>
                  </div>

                  {(user.rol === "admin" || user.rol === "vendedor") && (
                    <>
                      <Link to="/agenda" className="dropdown-item" role="menuitem"
                        onClick={() => setDropdownOpen(false)}>
                        📅 Agenda
                      </Link>
                      <Link to="/inventario" className="dropdown-item" role="menuitem"
                        onClick={() => setDropdownOpen(false)}>
                        📦 Inventario
                      </Link>
                      <Link to="/solicitudes" className="dropdown-item" role="menuitem"
                        onClick={() => setDropdownOpen(false)}>
                        📋 Solicitudes
                      </Link>
                      <Link to="/pagos" className="dropdown-item" role="menuitem"
                        onClick={() => setDropdownOpen(false)}>
                        💳 Pagos
                      </Link>
                    </>
                  )}
                  {user.rol === "admin" && (
                    <Link to="/usuarios" className="dropdown-item" role="menuitem"
                      onClick={() => setDropdownOpen(false)}>
                      👥 Usuarios
                    </Link>
                  )}

                  {user.rol === "cliente" && (
                    <Link to="/compras/mis-ordenes" className="dropdown-item" role="menuitem"
                      onClick={() => setDropdownOpen(false)}>
                      🛒 Mis órdenes
                    </Link>
                  )}

                  <button className="dropdown-item logout" role="menuitem" onClick={handleLogout}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"
                      strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="icon-btn" aria-label="Iniciar sesión">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"
                strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5" />
              </svg>
            </Link>
          )}

          <button
            className={`hamburger ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen(prev => !prev)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="ham-line" aria-hidden="true" />
            <span className="ham-line" aria-hidden="true" />
            <span className="ham-line" aria-hidden="true" />
          </button>
        </div>

        {/* ── Menú móvil ── */}
        <div
          id="mobile-menu"
          className={`mobile-menu ${menuOpen ? "open" : ""}`}
          ref={menuRef}
          role="dialog"
          aria-label="Menú de navegación móvil"
          aria-modal="false"
        >
          <div className="mobile-menu-header">
            <span className="mobile-menu-logo">🌿 GreenApp</span>
            <button className="mobile-menu-close" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú">✕</button>
          </div>

          {user && (
            <div className="mobile-user-info">
              <div className="mobile-user-avatar" aria-hidden="true">
                {user.email.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="mobile-user-email">{user.email}</p>
                <span className="mobile-user-rol">{user.rol}</span>
              </div>
            </div>
          )}

          <nav aria-label="Menú móvil">
            <ul className="mobile-links" role="list">
              {links.map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className={`mobile-link ${isActive(to) ? "active" : ""}`}
                    aria-current={isActive(to) ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {label}
                  </Link>
                </li>
              ))}
              {user?.rol === "cliente" && (
                <li>
                  <Link
                    to="/compras/mis-ordenes"
                    className={`mobile-link ${location.pathname.startsWith("/compras/mis-ordenes") ? "active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    📋 Mis órdenes
                  </Link>
                </li>
              )}
            </ul>
          </nav>

          {user && (user.rol === "admin" || user.rol === "vendedor") && (
            <div className="mobile-admin-section">
              <p className="mobile-section-label">Administración</p>
              <ul className="mobile-links" role="list">
                <li><Link to="/agenda" className="mobile-link" onClick={() => setMenuOpen(false)}>📅 Agenda</Link></li>
                <li><Link to="/inventario" className="mobile-link" onClick={() => setMenuOpen(false)}>📦 Inventario</Link></li>
                <li><Link to="/solicitudes" className="mobile-link" onClick={() => setMenuOpen(false)}>📋 Solicitudes</Link></li>
                <li><Link to="/pagos" className="mobile-link" onClick={() => setMenuOpen(false)}>💳 Pagos</Link></li>
                {user.rol === "admin" && (
                  <li><Link to="/usuarios" className="mobile-link" onClick={() => setMenuOpen(false)}>👥 Usuarios</Link></li>
                )}
              </ul>
            </div>
          )}

          <div className="mobile-menu-footer">
            {user ? (
              <button className="btn-mobile-logout" onClick={handleLogout}>
                Cerrar sesión
              </button>
            ) : (
              <Link to="/login" className="btn-mobile-login" onClick={() => setMenuOpen(false)}>
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/navbar/Navbar";
import "./MapaSitio.css";

interface NodoSitio {
  label:    string;
  path:     string;
  icon:     string;
  desc:     string;
  children?: NodoSitio[];
}

const ESTRUCTURA: NodoSitio[] = [
  {
    label: "Inicio",
    path:  "/",
    icon:  "🏠",
    desc:  "Página principal de GreenVivero",
  },
  {
    label: "Catálogo",
    path:  "/compras",
    icon:  "🌿",
    desc:  "Explora nuestra selección de plantas y servicios",
    children: [
      {
        label: "Plantas",
        path:  "/compras",
        icon:  "🌱",
        desc:  "Catálogo completo de plantas disponibles",
      },
      {
        label: "Servicios",
        path:  "/compras?tab=servicios",
        icon:  "🛠",
        desc:  "Servicios profesionales de cuidado y mantenimiento",
      },
      {
        label: "Detalle de producto",
        path:  "/compras/producto/:id",
        icon:  "🪴",
        desc:  "Información detallada de cada planta (URL dinámica)",
      },
      {
        label: "Detalle de servicio",
        path:  "/compras/servicio/:id",
        icon:  "🔧",
        desc:  "Información detallada de cada servicio (URL dinámica)",
      },
    ],
  },
  {
    label: "Mi cuenta",
    path:  "/login",
    icon:  "👤",
    desc:  "Acceso e inicio de sesión",
    children: [
      {
        label: "Iniciar sesión",
        path:  "/login",
        icon:  "🔑",
        desc:  "Autenticación con verificación 2FA",
      },
      {
        label: "Mis órdenes",
        path:  "/compras/mis-ordenes",
        icon:  "📋",
        desc:  "Historial de pedidos realizados",
      },
      {
        label: "Checkout",
        path:  "/compras/checkout",
        icon:  "💳",
        desc:  "Proceso de pago y confirmación de orden",
      },
    ],
  },
  {
    label: "Administración",
    path:  "/agenda",
    icon:  "⚙️",
    desc:  "Secciones para admin y vendedor",
    children: [
      {
        label: "Agenda",
        path:  "/agenda",
        icon:  "📅",
        desc:  "Gestión de citas y servicios programados",
      },
      {
        label: "Inventario",
        path:  "/inventario",
        icon:  "📦",
        desc:  "Control de stock y movimientos",
      },
      {
        label: "Solicitudes",
        path:  "/solicitudes",
        icon:  "📨",
        desc:  "Gestión de solicitudes de clientes",
      },
    ],
  },
  {
    label: "Páginas de error",
    path:  "/502",
    icon:  "⚠️",
    desc:  "Páginas de manejo de errores",
    children: [
      {
        label: "Error 404",
        path:  "/pagina-no-encontrada",
        icon:  "🔍",
        desc:  "Página no encontrada — se muestra en rutas inexistentes",
      },
      {
        label: "Error 502",
        path:  "/502",
        icon:  "🌵",
        desc:  "Error del servidor — problema de conexión",
      },
    ],
  },
];

// ── Componente de nodo ────────────────────────────────────────
const NodoSitioComp = ({ nodo, nivel = 0 }: { nodo: NodoSitio; nivel?: number }) => {
  const navigate  = useNavigate();
  const isDynamic = nodo.path.includes(":id");
  const isAdmin   = ["/agenda", "/inventario", "/solicitudes"].some(p => nodo.path.startsWith(p));

  const handleClick = () => {
    if (!isDynamic) navigate(nodo.path);
  };

  return (
    <div className={`nodo nivel-${nivel}`}>
      <div
        className={`nodo-item ${isDynamic ? "dinamico" : ""} ${isAdmin ? "admin" : ""}`}
        onClick={handleClick}
        role={!isDynamic ? "link" : undefined}
        tabIndex={!isDynamic ? 0 : undefined}
        onKeyDown={e => e.key === "Enter" && handleClick()}
      >
        <span className="nodo-icon">{nodo.icon}</span>
        <div className="nodo-info">
          <span className="nodo-label">{nodo.label}</span>
          <span className="nodo-path">{nodo.path}</span>
          <span className="nodo-desc">{nodo.desc}</span>
        </div>
        <div className="nodo-badges">
          {isDynamic && <span className="badge-dinamico">Dinámico</span>}
          {isAdmin    && <span className="badge-admin">Admin</span>}
          {!isDynamic && !isAdmin && <span className="badge-200">200 OK</span>}
        </div>
      </div>

      {nodo.children && nodo.children.length > 0 && (
        <div className="nodo-hijos">
          {nodo.children.map((hijo, i) => (
            <NodoSitioComp key={i} nodo={hijo} nivel={nivel + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

// ── Página principal ──────────────────────────────────────────
export const MapaSitio = () => {
  const navigate = useNavigate();

  return (
    <div className="mapa-page">
      <Navbar />

      <div className="mapa-hero">
        <div className="mapa-hero-content">
          <span className="mapa-eyebrow">Navegación</span>
          <h1 className="mapa-titulo">Mapa del sitio</h1>
          <p className="mapa-sub">
            Estructura completa de todas las páginas de GreenVivero
          </p>
        </div>
      </div>

      <div className="mapa-wrap">

        {/* Leyenda */}
        <div className="mapa-leyenda">
          <div className="leyenda-item">
            <span className="badge-200">200 OK</span>
            <span>Página pública accesible</span>
          </div>
          <div className="leyenda-item">
            <span className="badge-dinamico">Dinámico</span>
            <span>URL generada por ID (producto/servicio)</span>
          </div>
          <div className="leyenda-item">
            <span className="badge-admin">Admin</span>
            <span>Requiere rol admin o vendedor</span>
          </div>
        </div>

        {/* Árbol del sitio */}
        <div className="mapa-arbol">
          {ESTRUCTURA.map((nodo, i) => (
            <NodoSitioComp key={i} nodo={nodo} nivel={0} />
          ))}
        </div>

        {/* Nota sobre sitemap.xml */}
        <div className="mapa-nota">
          <span>🗺️</span>
          <div>
            <p className="nota-titulo">Sitemap XML para motores de búsqueda</p>
            <p className="nota-desc">
              El archivo <code>sitemap.xml</code> está disponible en{" "}
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">
                /sitemap.xml
              </a>{" "}
              e incluye todas las URLs estáticas más las páginas dinámicas de
              productos y servicios. Se regenera ejecutando{" "}
              <code>npm run generate:sitemap</code> en el backend.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
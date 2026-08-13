import { Link } from "react-router-dom";
import "./Breadcrumb.css";

export interface BreadcrumbItem {
  label: string;
  path?: string; // si no tiene path, es la página actual (último item)
}

interface Props {
  items: BreadcrumbItem[];
}

export const Breadcrumb = ({ items }: Props) => {
  // No mostrar en inicio
  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="breadcrumb"
      className="breadcrumb-nav"
    >
      {/* Schema.org BreadcrumbList para SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": items.map((item, index) => ({
              "@type":    "ListItem",
              "position": index + 1,
              "name":     item.label,
              ...(item.path && { "item": `https://greenvivero.com${item.path}` }),
            })),
          }),
        }}
      />

      <ol className="breadcrumb-list" role="list">

        {/* Inicio siempre primero */}
        <li className="breadcrumb-item">
          <Link to="/" className="breadcrumb-link" aria-label="Inicio">
            <span className="breadcrumb-home-icon" aria-hidden="true">🏠</span>
            <span className="breadcrumb-home-text">Inicio</span>
          </Link>
        </li>

        {/* Items dinámicos */}
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="breadcrumb-item">
              {/* Separador */}
              <span className="breadcrumb-sep" aria-hidden="true">›</span>

              {/* Último item = página actual, no es enlace */}
              {isLast ? (
                <span
                  className="breadcrumb-current"
                  aria-current="page"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.path!}
                  className="breadcrumb-link"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
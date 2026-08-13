import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getServicioById } from "../../api/comprasService";
import { CarritoBtn } from "../../components/compras/CarritoBtn";
import { Breadcrumb } from "../../components/common/Breadcrumb";
import "./DetalleServicio.css";

const FAQ_DEFAULT = [
  { pregunta: "¿Cuánto tiempo dura el servicio?", respuesta: "La duración depende del tamaño y cantidad de plantas. Te avisaremos el tiempo estimado al confirmar la cita." },
  { pregunta: "¿Necesito preparar algo antes de la visita?", respuesta: "Solo asegúrate de que tengamos acceso al área donde están las plantas. No necesitas comprar materiales adicionales." },
  { pregunta: "¿El servicio incluye los materiales?", respuesta: "Sí, todos los materiales necesarios están incluidos en el precio base del servicio." },
  { pregunta: "¿Puedo cancelar o reagendar?", respuesta: "Puedes cancelar o reagendar con al menos 24 horas de anticipación sin costo adicional." },
  { pregunta: "¿Tienen garantía en el servicio?", respuesta: "Sí, ofrecemos garantía de 15 días. Si no estás satisfecho, regresamos sin costo." },
];

const RECOMENDACIONES = [
  { planta: "Plantas de interior", icono: "🪴", tip: "Ideal para plantas con poca luz. Recomendamos realizarlo cada 3 meses." },
  { planta: "Árboles y arbustos", icono: "🌳", tip: "Para árboles grandes considera agendar con 48 horas de anticipación." },
  { planta: "Cactus y suculentas", icono: "🌵", tip: "Requieren atención especial al riego. Nuestro equipo está capacitado." },
  { planta: "Plantas florales", icono: "🌸", tip: "Recomendamos este servicio antes y después de la temporada de floración." },
];

export const DetalleServicio = () => {
  const { id } = useParams<{ id: string }>();
  const [servicio, setServicio] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [faqAbierta, setFaqAbierta] = useState<number | null>(null);
  const [imgActiva, setImgActiva] = useState(0);
  const [agregando, setAgregando] = useState(false);
  const [agregado, setAgregado] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getServicioById(Number(id))
      .then(r => { if (r.success) setServicio(r.data); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAgregar = () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    navigate("/agendar-servicio", {
      state: {
        producto_id: null,
        servicio,
      },
    });
  };

  const estrellas = (prom: number) => {
    const n = Math.round(Number(prom));
    return "★".repeat(n) + "☆".repeat(5 - n);
  };

  // ── Skeleton ──
  if (loading) {
    return (
      <div className="detalle-page">
        <nav className="detalle-nav">
          <button className="nav-back" onClick={() => navigate("/compras")}>← Catálogo</button>
          <span className="nav-logo">🌿 GreenApp</span>
          <CarritoBtn />
        </nav>
        <div className="breadcrumb-nav" aria-hidden="true">
          <div className="bc-skeleton" />
        </div>
        <div className="detalle-skeleton-wrap">
          <div className="skeleton-hero" />
        </div>
      </div>
    );
  }

  // ── Not found ──
  if (!servicio) {
    return (
      <div className="detalle-page">
        <nav className="detalle-nav">
          <button className="nav-back" onClick={() => navigate("/compras")}>← Catálogo</button>
          <span className="nav-logo">🌿 GreenApp</span>
          <CarritoBtn />
        </nav>
        <Breadcrumb items={[
          { label: "Catálogo", path: "/compras" },
          { label: "Servicios", path: "/compras?tab=servicios" },
          { label: "Servicio no encontrado" },
        ]} />
        <div className="detalle-not-found">
          <span>🔍</span>
          <p>Servicio no encontrado</p>
          <button className="btn-primary" onClick={() => navigate("/compras")}>Ver catálogo</button>
        </div>
      </div>
    );
  }

  const imagenes = servicio.imagenes ?? [];

  // ── Breadcrumb dinámico con tipo de servicio real ──
  const breadcrumbItems = [
    { label: "Catálogo", path: "/compras" },
    { label: "Servicios", path: "/compras?tab=servicios" },
    servicio.tipo_nombre
      ? { label: servicio.tipo_nombre, path: `/compras?tab=servicios&tipo=${servicio.tipo_servicio_id ?? ""}` }
      : null,
    { label: servicio.nombre }, // último = actual, sin path
  ].filter(Boolean) as { label: string; path?: string }[];

  return (
    <div className="detalle-page">

      {/* ── Navbar ── */}
      <nav className="detalle-nav">
        <button className="nav-back" onClick={() => navigate("/compras")}>← Catálogo</button>
        <span className="nav-logo">🌿 GreenApp</span>
        <CarritoBtn />
      </nav>

      {/* ── Breadcrumb semántico ── */}
      <Breadcrumb items={breadcrumbItems} />

      {/* ── Hero imagen ── */}
      <div className="svc-hero">
        <div className="svc-hero-img">
          {imagenes.length > 0
            ? <img src={imagenes[imgActiva]?.url} alt={servicio.nombre} />
            : <span className="svc-hero-placeholder">🛠</span>}
          <div className="svc-hero-overlay" />
        </div>
        <div className="svc-hero-content">
          <span className="svc-badge">{servicio.tipo_nombre ?? "Servicio"}</span>
          <h1 className="svc-titulo">{servicio.nombre}</h1>
          <div className="svc-meta-row">
            <span className="svc-rating">
              <span className="estrellas">{estrellas(servicio.calificacion_prom ?? 0)}</span>
              <span className="rating-num">{Number(servicio.calificacion_prom ?? 0).toFixed(1)}</span>
              <span className="rating-total">({servicio.total_resenas ?? 0} reseñas)</span>
            </span>
            {servicio.duracion_min && (
              <span className="svc-duracion">⏱ {servicio.duracion_min} min</span>
            )}
          </div>
        </div>
        {imagenes.length > 1 && (
          <div className="svc-hero-miniaturas">
            {imagenes.map((img: any, i: number) => (
              <button key={i} className={`svc-miniatura ${imgActiva === i ? "active" : ""}`} onClick={() => setImgActiva(i)}>
                <img src={img.url} alt={`Vista ${i + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Layout principal ── */}
      <div className="detalle-layout">

        <div className="detalle-col-main">

          <div className="detalle-seccion">
            <h2 className="seccion-titulo">Descripción del servicio</h2>
            <p className="svc-descripcion">
              {servicio.descripcion ?? "Servicio profesional diseñado para cuidar y mejorar la salud de tus plantas con técnicas especializadas."}
            </p>
          </div>

          <div className="detalle-seccion">
            <h2 className="seccion-titulo">¿Qué incluye?</h2>
            <div className="incluye-grid">
              {[
                { icon: "✅", texto: "Diagnóstico inicial de las plantas" },
                { icon: "🧰", texto: "Materiales y herramientas incluidos" },
                { icon: "👨‍🌾", texto: "Personal certificado y capacitado" },
                { icon: "📋", texto: "Informe del estado de tus plantas" },
                { icon: "🔄", texto: "Seguimiento post-servicio de 15 días" },
                { icon: "📞", texto: "Asesoría telefónica incluida" },
              ].map((item, i) => (
                <div key={i} className="incluye-item">
                  <span className="incluye-icon">{item.icon}</span>
                  <span className="incluye-texto">{item.texto}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="detalle-seccion">
            <h2 className="seccion-titulo">🌿 Recomendaciones según tu planta</h2>
            <div className="recomendaciones-list">
              {RECOMENDACIONES.map((rec, i) => (
                <div key={i} className="recomendacion-card">
                  <span className="rec-icono">{rec.icono}</span>
                  <div>
                    <p className="rec-planta">{rec.planta}</p>
                    <p className="rec-tip">{rec.tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="detalle-seccion">
            <h2 className="seccion-titulo">Preguntas frecuentes</h2>
            <div className="faq-list">
              {FAQ_DEFAULT.map((faq, i) => (
                <div key={i} className={`faq-item ${faqAbierta === i ? "open" : ""}`}>
                  <button className="faq-pregunta" onClick={() => setFaqAbierta(faqAbierta === i ? null : i)}>
                    <span>{faq.pregunta}</span>
                    <span className="faq-chevron">{faqAbierta === i ? "−" : "+"}</span>
                  </button>
                  {faqAbierta === i && (
                    <div className="faq-respuesta"><p>{faq.respuesta}</p></div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        <div className="detalle-col-side">
          <div className="buy-card">
            <span className="buy-card-eyebrow">Precio del servicio</span>
            <div className="buy-card-precio">${Number(servicio.precio_base).toFixed(2)}</div>
            {servicio.precio_por_unidad && (
              <p className="buy-card-extra">+ ${Number(servicio.precio_por_unidad).toFixed(2)} por unidad adicional</p>
            )}
            <div className="buy-divider" />
            <div className="buy-info">
              <div className="buy-info-row"><span>⏱ Duración</span><span>{servicio.duracion_min ? `${servicio.duracion_min} min` : "Variable"}</span></div>
              <div className="buy-info-row"><span>⭐ Calificación</span><span>{Number(servicio.calificacion_prom ?? 0).toFixed(1)} / 5.0</span></div>
              <div className="buy-info-row"><span>💬 Reseñas</span><span>{servicio.total_resenas ?? 0} clientes</span></div>
              <div className="buy-info-row"><span>✅ Estado</span><span className="estado-disponible">Disponible</span></div>
            </div>
            <div className="buy-divider" />
            <button
              className={`btn-agregar-svc ${agregado ? "agregado" : ""}`}
              onClick={handleAgregar}
              disabled={agregando}
            >
              {agregando
                ? <> <span className="btn-spinner" /> Agregando...</>
                : agregado
                  ? "✅ Agregado al carrito"
                  : "🛠 Agendar servicio"}
            </button>
            <p className="buy-garantia">🛡 Garantía de satisfacción 15 días</p>
          </div>

          <div className="contacto-card">
            <span>💬</span>
            <p>¿Tienes dudas sobre este servicio?</p>
            <button className="btn-contacto" onClick={() => navigate("/")}>Contáctanos</button>
          </div>
        </div>
      </div>
    </div>
  );
};
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProductoById, getServicios } from "../../api/comprasService";
import { useCarrito } from "../../context/CarritoContext";
import { CarritoBtn } from "../../components/compras/CarritoBtn";
import { ModalServicios } from "../../components/compras/ModalServicios";
import { Breadcrumb } from "../../components/common/Breadcrumb";
import "./DetalleProducto.css";

export const DetalleProducto = () => {
  const { id } = useParams<{ id: string }>();
  const [producto, setProducto] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [imgActiva, setImgActiva] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const [agregando, setAgregando] = useState(false);
  const [agregado, setAgregado] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [servicios, setServicios] = useState<any[]>([]);
  const [loadingServicios, setLoadingServicios] = useState(false);

  const { addProducto, openDrawer } = useCarrito();
  const navigate = useNavigate();

  // ── LOG 1: componente montado ──

  //console.log("RENDER — loading:", loading, "producto:", producto, "id:", id);

  useEffect(() => {
    //console.log("EFFECT ejecutado con id:", id);
    if (!id) return;
    setLoading(true);
    getProductoById(Number(id))
      .then(r => {
        //console.log("RESPUESTA API:", r);
        if (r.success) setProducto(r.data);
      })
      .catch(e => console.error("ERROR API:", e))
      .finally(() => setLoading(false));
  }, [id]);


  const handleAbrirModal = async () => {
    setModalOpen(true);
    if (servicios.length > 0) return;
    setLoadingServicios(true);
    try {
      const r = await getServicios({ limit: 20 });
      if (r.success) setServicios(r.data);
    } finally {
      setLoadingServicios(false);
    }
  };

  const handleAgregar = async () => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    setAgregando(true);
    try {
      await addProducto(Number(id), cantidad);
      setAgregado(true);
      setTimeout(() => setAgregado(false), 3000);
      openDrawer();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setAgregando(false);
    }
  };

  const stockPct = producto
    ? Math.min(100, (Number(producto.stock_disponible) / 20) * 100)
    : 0;

  const stockColor =
    stockPct > 60 ? "#4a9960" :
      stockPct > 25 ? "#d97706" : "#dc2626";

  if (loading) {
    //console.log("MOSTRANDO SKELETON");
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
          <div className="sk-layout">
            <div className="sk-img" />
            <div className="sk-info">
              <div className="sk-line lg" />
              <div className="sk-line md" />
              <div className="sk-line sm" />
              <div className="sk-line xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!producto) {
    //console.log("PRODUCTO ES NULL — mostrando not found");
    return (
      <div className="detalle-page">
        <nav className="detalle-nav">
          <button className="nav-back" onClick={() => navigate("/compras")}>← Catálogo</button>
          <span className="nav-logo">🌿 GreenApp</span>
          <CarritoBtn />
        </nav>
        <Breadcrumb items={[
          { label: "Catálogo", path: "/compras" },
          { label: "Plantas", path: "/compras" },
          { label: "Producto no encontrado" },
        ]} />
        <div className="detalle-not-found">
          <span>🔍</span>
          <p>Producto no encontrado</p>
          <button className="btn-primary" onClick={() => navigate("/compras")}>Ver catálogo</button>
        </div>
      </div>
    );
  }

  const imagenes = producto.imagenes ?? [];
  const agotado = Number(producto.stock_disponible) === 0;

  const breadcrumbItems = [
    { label: "Catálogo", path: "/compras" },
    producto.categoria_nombre
      ? { label: producto.categoria_nombre, path: "/compras" }
      : { label: "Plantas", path: "/compras" },
    producto.subcategoria_nombre
      ? { label: producto.subcategoria_nombre, path: `/compras?categoria_id=${producto.subcategoria_id ?? ""}` }
      : null,
    { label: producto.nombre },
  ].filter(Boolean) as { label: string; path?: string }[];
  /*
    console.log("BREADCRUMB ITEMS:", breadcrumbItems);
    console.log("categoria_nombre:", producto.categoria_nombre);
    console.log("subcategoria_nombre:", producto.subcategoria_nombre);
    console.log("Total items:", breadcrumbItems.length);
  */
  return (
    <div className="detalle-page">

      <ModalServicios
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        servicios={servicios}
        loading={loadingServicios}
        productoNombre={producto.nombre}
        productoId={producto.id}
      />

      <nav className="detalle-nav">
        <button className="nav-back" onClick={() => navigate("/compras")}>← Catálogo</button>
        <span className="nav-logo">🌿 GreenApp</span>
        <CarritoBtn />
      </nav>

      <Breadcrumb items={breadcrumbItems} />

      <div className="detalle-layout">

        <div className="detalle-galeria">
          <div className="galeria-principal">
            {imagenes.length > 0
              ? <img src={imagenes[imgActiva]?.url} alt={producto.nombre} />
              : <span className="galeria-placeholder">🌱</span>}
            {agotado && <div className="galeria-agotado-badge">Agotado</div>}
            {producto.admite_servicio && (
              <div className="galeria-servicio-badge">+ Servicio disponible</div>
            )}
          </div>
          {imagenes.length > 1 && (
            <div className="galeria-miniaturas">
              {imagenes.map((img: any, i: number) => (
                <button
                  key={i}
                  className={`miniatura ${imgActiva === i ? "active" : ""}`}
                  onClick={() => setImgActiva(i)}
                >
                  <img src={img.url} alt={`Vista ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detalle-info">

          <div className="info-categoria">
            {producto.categoria_nombre && (
              <span className="categoria-badge">{producto.categoria_nombre}</span>
            )}
            {producto.subcategoria_nombre && (
              <span className="subcategoria-badge">{producto.subcategoria_nombre}</span>
            )}
          </div>

          <h1 className="info-nombre">{producto.nombre}</h1>

          {producto.tamano && (
            <p className="info-tamano">
              📏 {producto.tamano}
              {producto.unidad_medida && ` · ${producto.unidad_medida}`}
            </p>
          )}

          <div className="info-precios">
            <span className="precio-principal">${Number(producto.precio).toFixed(2)}</span>
            {producto.precio_mayoreo && (
              <div className="precio-mayoreo-wrap">
                <span className="precio-mayoreo-label">Precio mayoreo</span>
                <span className="precio-mayoreo">${Number(producto.precio_mayoreo).toFixed(2)}</span>
              </div>
            )}
          </div>

          <div className="info-stock">
            <div className="stock-header">
              <span className="stock-label">Disponibilidad</span>
              <span className="stock-num" style={{ color: stockColor }}>
                {agotado ? "Sin stock" : `${producto.stock_disponible} disponibles`}
              </span>
            </div>
            <div className="stock-bar">
              <div className="stock-fill" style={{ width: `${stockPct}%`, background: stockColor }} />
            </div>
          </div>

          {!agotado && (
            <div className="info-cantidad">
              <span className="cantidad-label">Cantidad</span>
              <div className="cantidad-ctrl">
                <button onClick={() => setCantidad(c => Math.max(1, c - 1))} disabled={cantidad <= 1}>−</button>
                <input
                  type="number" min={1} max={Number(producto.stock_disponible)} value={cantidad}
                  onChange={e => {
                    const val = Number(e.target.value);
                    if (!isNaN(val) && val >= 1 && val <= Number(producto.stock_disponible)) setCantidad(val);
                  }}
                  onBlur={e => {
                    const val = Number(e.target.value);
                    if (!val || val < 1) setCantidad(1);
                    if (val > Number(producto.stock_disponible)) setCantidad(Number(producto.stock_disponible));
                  }}
                />
                <button onClick={() => setCantidad(c => Math.min(Number(producto.stock_disponible), c + 1))} disabled={cantidad >= Number(producto.stock_disponible)}>+</button>
              </div>
              <span className="cantidad-max">Máx. {producto.stock_disponible}</span>
            </div>
          )}

          <button
            className={`btn-agregar-prod ${agregado ? "agregado" : ""} ${agotado ? "btn-agotado" : ""}`}
            onClick={agotado ? () => {} : handleAgregar}
            disabled={agregando || agotado}
          >
            {agregando
              ? <><span className="btn-spinner" /> Agregando...</>
              : agregado ? "✅ Agregado al carrito"
                : agotado ? "Agotado"
                  : `🛒 Agregar al carrito · $${(Number(producto.precio) * cantidad).toFixed(2)}`}
          </button>

          {producto.admite_servicio && (
            <div className="admite-servicio-banner">
              <span>🛠</span>
              <div>
                <p className="banner-titulo">¿Necesitas ayuda con esta planta?</p>
                <p className="banner-sub">Esta planta admite servicios profesionales de cuidado.</p>
              </div>
              <button className="btn-ver-servicios" onClick={handleAbrirModal}>
                Agregar servicio →
              </button>
            </div>
          )}

          {producto.descripcion && (
            <div className="info-descripcion">
              <h3>Descripción</h3>
              <p>{producto.descripcion}</p>
            </div>
          )}

          <div className="cuidados-grid">
            <h3 className="cuidados-titulo">Cuidados básicos</h3>
            <div className="cuidados-items">
              {[
                { icon: "💧", label: "Riego", valor: "Moderado" },
                { icon: "☀️", label: "Luz", valor: "Indirecta" },
                { icon: "🌡️", label: "Temp.", valor: "18–26°C" },
                { icon: "🌿", label: "Abono", valor: "Mensual" },
              ].map((c, i) => (
                <div key={i} className="cuidado-item">
                  <span className="cuidado-icon">{c.icon}</span>
                  <span className="cuidado-label">{c.label}</span>
                  <span className="cuidado-valor">{c.valor}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="garantia-row">
            <span>🛡 Garantía de planta viva por 7 días</span>
            <span>🚚 Envío disponible</span>
            <span>🌿 100% natural</span>
          </div>

        </div>
      </div>
    </div>
  );
};
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProductoById } from "../../../api/comprasService";
import { useAuth } from "../../rutasProtegidas/AuthContext";
import { crearSolicitud } from "../../../api/solicitudesApi";
import "./ProductoDetalle.css";
import { Navbar } from "../../navbar/Navbar";

type Producto = {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  precio_mayoreo?: number;
  tamano?: string;
  unidad_medida?: string;
  stock_disponible: number;
  imagenes?: { id: number; url: string; es_principal: boolean }[];
};

export const ProductoDetalle = () => {
  const { id } = useParams<{ id: string }>();
  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const { user } = useAuth();
  const [solicitudEnviada, setSolicitudEnviada] = useState(false);
  const [telefono, setTelefono] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProductoById(Number(id))
      .then((r) => {
        if (!r?.data) return setProducto(null);
        const p = r.data;
        setProducto({
          ...p,
          precio: Number(p.precio),
          precio_mayoreo: p.precio_mayoreo
            ? Number(p.precio_mayoreo)
            : undefined,
          stock_disponible: Number(p.stock_disponible),
        });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSolicitud = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      alert("Debes iniciar sesión");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      await crearSolicitud(
        {
          nombre_producto: producto!.nombre,
          cantidad,
          fecha_deseada: new Date().toISOString().split("T")[0],
          telefono_contacto: telefono, 
          datos_adicionales: "",
        },
        token!
      );

      setSolicitudEnviada(true);
    } catch (err: any) {
      alert(err.message || "Error al enviar solicitud");
    }
  };

  const imagenPrincipal =
    producto?.imagenes?.find((img) => img.es_principal)?.url ??
    producto?.imagenes?.[0]?.url;

  const inStock = (producto?.stock_disponible ?? 0) > 0;

  return (
    <div> 
      <Navbar />
      <div className="pd-page">
        <div className="pd-wrapper">
          {loading ? (
            <div className="pd-center">
              <div className="pd-spinner" />
              <span className="pd-loading-text">Cargando producto…</span>
            </div>
          ) : !producto ? (
            <div className="pd-center">
              <span style={{ fontSize: 42 }}>📦</span>
              <span className="pd-loading-text">Producto no encontrado</span>
            </div>
          ) : (
            <div className="pd-grid">
              {/* ── Imagen ── */}
              <div className="pd-img-wrap">
                {imagenPrincipal ? (
                  <img src={imagenPrincipal} alt={producto.nombre} />
                ) : (
                  <div className="pd-img-placeholder">
                    <svg
                      width="64"
                      height="64"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                    <span>Sin imagen</span>
                  </div>
                )}
              </div>

              {/* ── Info ── */}
              <div className="pd-info">
                {/* Badge */}
                <div className="pd-tag">
                  <span className="pd-tag-dot" />
                  {inStock ? "Disponible" : "Agotado"}
                </div>

                <h1 className="pd-title">{producto.nombre}</h1>
                <p className="pd-desc">{producto.descripcion}</p>

                {/* Meta chips */}
                {(producto.tamano || producto.unidad_medida) && (
                  <div className="pd-meta">
                    {producto.tamano && (
                      <span className="pd-meta-chip">📐 {producto.tamano}</span>
                    )}
                    {producto.unidad_medida && (
                      <span className="pd-meta-chip">
                        📦 {producto.unidad_medida}
                      </span>
                    )}
                  </div>
                )}

                {/* Precios */}
                <div className="pd-pricing">
                  <div className="pd-price-block">
                    <span className="pd-price-label">Precio unitario</span>
                    <span className="pd-price-value">
                      ${producto.precio.toFixed(2)}
                    </span>
                  </div>
                  {producto.precio_mayoreo && (
                    <>
                      <div className="pd-divider" />
                      <div className="pd-price-block">
                        <span className="pd-price-label">Precio mayoreo</span>
                        <span className="pd-price-value mayoreo">
                          ${producto.precio_mayoreo.toFixed(2)}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* Stock */}
                <div className="pd-stock">
                  <span
                    className={`pd-stock-dot ${inStock ? "instock" : "outstock"}`}
                  />
                  <span
                    className={`pd-stock-text ${inStock ? "instock" : "outstock"}`}
                  >
                    {inStock
                      ? `${producto.stock_disponible} unidades disponibles`
                      : "Sin stock actualmente"}
                  </span>
                </div>

                {/* CTA */}
                {inStock ? (
                  <button className="pd-btn-cart">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                    Añadir al carrito
                  </button>
                ) : (
                  <div className="pd-request-card">
                    {!solicitudEnviada ? (
                      <form onSubmit={handleSolicitud}>
                        <h3 className="pd-request-title">
                          ¿Te interesa este producto?
                        </h3>
                        <p className="pd-request-sub">
                          Avísanos cuántas unidades necesitas y te notificaremos
                          en cuanto esté disponible.
                        </p>
                        <div className="pd-input-group">
                          <label>Teléfono de contacto</label>
                          <input
                            type="text"
                            placeholder="Ej. 4181234567 obligatorio"
                            value={telefono}
                            onChange={(e) => setTelefono(e.target.value)}
                            required
                          />
                        </div>
                        <div className="pd-qty-row">
                          <span className="pd-qty-label">Cantidad:</span>
                          <div className="pd-qty-control">
                            <button
                              type="button"
                              className="pd-qty-btn"
                              onClick={() =>
                                setCantidad((c) => Math.max(1, c - 1))
                              }
                            >
                              −
                            </button>
                            <input
                              className="pd-qty-input"
                              type="number"
                              value={cantidad}
                              min={1}
                              onChange={(e) =>
                                setCantidad(Math.max(1, Number(e.target.value)))
                              }
                            />
                            <button
                              type="button"
                              className="pd-qty-btn"
                              onClick={() => setCantidad((c) => c + 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <button type="submit" className="pd-btn-request">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <line x1="22" y1="2" x2="11" y2="13" />
                            <polygon points="22 2 15 22 11 13 2 9 22 2" />
                          </svg>
                          Enviar solicitud
                        </button>
                      </form>
                    ) : (
                      <div className="pd-success">
                        <div className="pd-success-icon">
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#2e7d4f"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                        <h3 className="pd-success-title">
                          ¡Solicitud enviada!
                        </h3>
                        <p className="pd-success-sub">
                          Hemos recibido tu solicitud de{" "}
                          <strong>{cantidad}</strong> unidad
                          {cantidad !== 1 ? "es" : ""} de{" "}
                          <em>{producto.nombre}</em>.<br />
                          Te contactaremos pronto.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

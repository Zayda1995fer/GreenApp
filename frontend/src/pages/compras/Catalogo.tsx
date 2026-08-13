import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCategorias, getProductos, getServicios, getTiposServicio } from "../../api/comprasService";
import { useCarrito } from "../../context/CarritoContext";
import { CarritoBtn } from "../../components/compras/CarritoBtn";
import { ModalServicios } from "../../components/compras/ModalServicios";
import "./Catalogo.css";
import { Navbar } from "../../components/navbar/Navbar";

type Tab = "plantas" | "servicios";

export const Catalogo = () => {
  const location = useLocation();
  const [tab, setTab] = useState<Tab>(
    new URLSearchParams(location.search).get("tab") === "servicios"
      ? "servicios"
      : "plantas"
  );
  const [categorias, setCategorias] = useState<any[]>([]);
  const [tiposServicio, setTipos] = useState<any[]>([]);
  const [servicios, setServicios] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [filtros, setFiltros] = useState({
    categoria_id: "",
    subcategoria_id: "",
    search: "",
    en_stock: false,
  });
  const [filtrosSvc, setFiltrosSvc] = useState({ tipo_servicio_id: "", search: "" });
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState<number | null>(null);

  // ── Estado del árbol de categorías ───────────────────────────
  const [categoriasAbiertas, setCategoriasAbiertas] = useState<Set<number>>(new Set());

  // ── Modal de servicios ────────────────────────────────────────
  const [modalOpen, setModalOpen] = useState(false);
  const [modalServicios, setModalServicios] = useState<any[]>([]);
  const [loadingModal, setLoadingModal] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState<any>(null);
  const { addProducto, openDrawer } = useCarrito();
  const [productos, setProductos] = useState<any[]>([]);

  const navigate = useNavigate();

  // Cargar categorías y tipos
  useEffect(() => {
    getCategorias().then((r) => {
      if (r.success) {
        setCategorias(r.data);
        // Abrir todas las categorías por defecto
        const ids = new Set<number>(r.data.map((c: any) => c.id));
        setCategoriasAbiertas(ids);
      }
    });
    getTiposServicio().then((r) => { if (r.success) setTipos(r.data); });
  }, []);

  // Sincronizar tab con query param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("tab") === "servicios") setTab("servicios");
  }, [location.search]);

  // Resetear página al cambiar filtros
  useEffect(() => {
    setPagination((p) => ({ ...p, page: 1 }));
  }, [filtros]);

  // Cargar productos
  useEffect(() => {
    if (tab !== "plantas") return;
    setLoading(true);
    getProductos({
      categoria_id: filtros.categoria_id || undefined,
      subcategoria_id: filtros.subcategoria_id || undefined,
      search: filtros.search || undefined,
      en_stock: filtros.en_stock || undefined,
      page: pagination.page,
      limit: 12,
    })
      .then((r) => {
        if (r.success) {
          setProductos(r.data);
          setPagination((p) => ({ ...p, totalPages: r.pagination?.totalPages ?? 1 }));
        }
      })
      .finally(() => setLoading(false));
  }, [tab, filtros, pagination.page]);

  // Cargar servicios
  useEffect(() => {
    if (tab !== "servicios") return;
    setLoading(true);
    getServicios({
      tipo_servicio_id: filtrosSvc.tipo_servicio_id || undefined,
      search: filtrosSvc.search || undefined,
      page: 1, limit: 12,
    })
      .then((r) => { if (r.success) setServicios(r.data); })
      .finally(() => setLoading(false));
  }, [tab, filtrosSvc]);

  // ── Handlers árbol de categorías ─────────────────────────────
  const toggleCategoria = (id: number) => {
    setCategoriasAbiertas(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const seleccionarCategoria = (categoriaId: string, subcategoriaId = "") => {
    setFiltros(f => ({
      ...f,
      categoria_id: categoriaId,
      subcategoria_id: subcategoriaId,
    }));
  };

  const limpiarFiltros = () => {
    setFiltros({ categoria_id: "", subcategoria_id: "", search: "", en_stock: false });
  };

  // Íconos por categoría (fallback si no hay icono en BD)
  const iconoCategoria = (nombre: string) => {
    const n = nombre.toLowerCase();
    if (n.includes("planta") || n.includes("ornament")) return "🌿";
    if (n.includes("semilla")) return "🌱";
    if (n.includes("sustrato") || n.includes("abono") || n.includes("tierra")) return "🪣";
    if (n.includes("interior")) return "🏠";
    if (n.includes("exterior")) return "🌳";
    if (n.includes("cactus") || n.includes("suculent")) return "🌵";
    if (n.includes("flor")) return "🌸";
    if (n.includes("frutal")) return "🍊";
    return "🌿";
  };

  // ── Modal ─────────────────────────────────────────────────────
  const handleAbrirModal = async (productoNombre: string) => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    setProductoSeleccionado(productoNombre);
    setModalOpen(true);
    if (modalServicios.length > 0) return;
    setLoadingModal(true);
    try {
      const r = await getServicios({ limit: 20 });
      if (r.success) setModalServicios(r.data);
    } finally {
      setLoadingModal(false);
    }
  };

  const handleAddProducto = async (id: number) => {
    if (!localStorage.getItem("token")) { navigate("/login"); return; }
    setAddingId(id);
    try { await addProducto(id, 1); openDrawer(); }
    catch (e: any) { alert(e.message); }
    finally { setAddingId(null); }
  };

  const handleTabChange = (nuevaTab: Tab) => {
    setTab(nuevaTab);
    setLoading(true);
  };
  const categoriaActiva =
    categorias.find((c: any) => String(c.id) === filtros.categoria_id);

  const subcategoriaActiva =
    categoriaActiva?.subcategorias?.find(
      (s: any) => String(s.id) === filtros.subcategoria_id
    );
  // Encontrar categoría y subcategoría activas

  const handleAgendarServicio = (servicio: any) => {
    navigate("/agendar-servicio", {
      state: { producto_id: null, servicio },
    });
  };
  return (
    <div className="catalogo-page">

      <ModalServicios
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        servicios={modalServicios}
        loading={loadingModal}
        productoNombre={productoSeleccionado}
        productoId={productoSeleccionado?.id}
      />

      <Navbar />

      {/* ── Hero ── */}
      <header className="catalogo-hero">
        <div className="catalogo-hero-content">
          <span className="hero-badge">Catálogo</span>
          <h1 className="catalogo-hero-title">
            Encuentra tu planta<br /><em>perfecta</em>
          </h1>
          <p className="catalogo-hero-sub">
            Más de 100 variedades y servicios profesionales para tu jardín
          </p>
        </div>
        <div className="catalogo-hero-deco" aria-hidden="true">🌿🌱🪴</div>
        <CarritoBtn />
      </header>

      {/* ── Tabs ── */}
      <div className="catalogo-tabs-wrap">
        <div className="catalogo-tabs">
          <button
            className={`tab-btn ${tab === "plantas" ? "active" : ""}`}
            onClick={() => handleTabChange("plantas")}
          >🌱 Plantas</button>
          <button
            className={`tab-btn ${tab === "servicios" ? "active" : ""}`}
            onClick={() => handleTabChange("servicios")}
          >🛠 Servicios</button>
        </div>
      </div>

      <div className="catalogo-layout">

        {/* ── Sidebar ── */}
        <aside className="catalogo-sidebar">

          {/* ══ ÁRBOL DE CATEGORÍAS (solo en tab plantas) ══ */}
          {tab === "plantas" && (
            <div className="cat-tree">
              <div className="cat-tree-header">
                <h3 className="sidebar-title">Categorías</h3>
                {(filtros.categoria_id || filtros.subcategoria_id) && (
                  <button className="btn-limpiar-cat" onClick={limpiarFiltros}>
                    ✕ Limpiar
                  </button>
                )}
              </div>

              {/* Opción "Todas" */}
              <button
                className={`cat-item cat-raiz ${!filtros.categoria_id ? "activo" : ""}`}
                onClick={() => seleccionarCategoria("")}
              >
                <span className="cat-icono">🛒</span>
                <span className="cat-label">Todas las plantas</span>
                {!filtros.categoria_id && <span className="cat-check">✓</span>}
              </button>

              {/* Categorías con subcategorías */}
              {categorias.map((cat: any) => {
                const abierta = categoriasAbiertas.has(cat.id);
                const seleccionada = String(cat.id) === filtros.categoria_id;
                const tieneHijos = cat.subcategorias?.length > 0;

                return (
                  <div key={cat.id} className="cat-grupo">

                    {/* ── Fila de categoría principal ── */}
                    <div className={`cat-item cat-principal ${seleccionada && !filtros.subcategoria_id ? "activo" : ""}`}>
                      {/* Botón expandir/colapsar */}
                      {tieneHijos ? (
                        <button
                          className="cat-toggle"
                          onClick={() => toggleCategoria(cat.id)}
                          aria-label={abierta ? "Colapsar" : "Expandir"}
                          aria-expanded={abierta}
                        >
                          <span className={`cat-chevron ${abierta ? "abierto" : ""}`}>▶</span>
                        </button>
                      ) : (
                        <span className="cat-toggle-placeholder" />
                      )}

                      {/* Nombre clickeable para filtrar */}
                      <button
                        className="cat-nombre-btn"
                        onClick={() => seleccionarCategoria(String(cat.id))}
                      >
                        <span className="cat-icono">
                          {cat.icono_url
                            ? <img src={cat.icono_url} alt="" className="cat-icono-img" />
                            : iconoCategoria(cat.nombre)}
                        </span>
                        <span className="cat-label">{cat.nombre}</span>
                      </button>

                      {seleccionada && !filtros.subcategoria_id && (
                        <span className="cat-check">✓</span>
                      )}
                    </div>

                    {/* ── Subcategorías (colapsables) ── */}
                    {tieneHijos && abierta && (
                      <div className="cat-hijos">
                        {cat.subcategorias.map((sub: any) => {
                          const subSeleccionada = String(sub.id) === filtros.subcategoria_id;
                          return (
                            <button
                              key={sub.id}
                              className={`cat-item cat-hijo ${subSeleccionada ? "activo" : ""}`}
                              onClick={() => seleccionarCategoria(String(cat.id), String(sub.id))}
                            >
                              <span className="cat-icono sub">
                                {sub.icono_url
                                  ? <img src={sub.icono_url} alt="" className="cat-icono-img" />
                                  : iconoCategoria(sub.nombre)}
                              </span>
                              <span className="cat-label">{sub.nombre}</span>
                              {subSeleccionada && <span className="cat-check">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Separador */}
              <div className="cat-separator" />

              {/* Filtros adicionales */}
              <h3 className="sidebar-title" style={{ marginTop: 0 }}>Filtros</h3>

              <div className="filter-group">
                <label>Buscar</label>
                <input
                  type="text"
                  placeholder="Nombre o descripción..."
                  value={filtros.search}
                  onChange={(e) => setFiltros((f) => ({ ...f, search: e.target.value }))}
                />
              </div>
              <div className="filter-check">
                <input
                  id="en_stock"
                  type="checkbox"
                  checked={filtros.en_stock}
                  onChange={(e) => setFiltros((f) => ({ ...f, en_stock: e.target.checked }))}
                />
                <label htmlFor="en_stock">Solo con stock</label>
              </div>
            </div>
          )}

          {/* ══ FILTROS SERVICIOS ══ */}
          {tab === "servicios" && (
            <>
              <h3 className="sidebar-title">Filtros</h3>
              <div className="filter-group">
                <label>Tipo de servicio</label>
                <select
                  value={filtrosSvc.tipo_servicio_id}
                  onChange={(e) => setFiltrosSvc((f) => ({ ...f, tipo_servicio_id: e.target.value }))}
                >
                  <option value="">Todos</option>
                  {tiposServicio.map((t: any) => (
                    <option key={t.id} value={t.id}>{t.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <label>Buscar</label>
                <input
                  type="text"
                  placeholder="Nombre o descripción..."
                  value={filtrosSvc.search}
                  onChange={(e) => setFiltrosSvc((f) => ({ ...f, search: e.target.value }))}
                />
              </div>
            </>
          )}
        </aside>

        {/* ── Grid principal ── */}
        <main className="catalogo-main">

          {/* Breadcrumb de categoría activa */}
          {tab === "plantas" && (categoriaActiva || subcategoriaActiva) && (
            <div className="cat-breadcrumb">
              <button onClick={limpiarFiltros} className="cat-bc-item">Todas</button>
              {categoriaActiva && (
                <>
                  <span className="cat-bc-sep">›</span>
                  <button
                    className={`cat-bc-item ${!subcategoriaActiva ? "cat-bc-actual" : ""}`}
                    onClick={() => seleccionarCategoria(String(categoriaActiva.id))}
                  >
                    {categoriaActiva.nombre}
                  </button>
                </>
              )}
              {subcategoriaActiva && (
                <>
                  <span className="cat-bc-sep">›</span>
                  <span className="cat-bc-actual">{subcategoriaActiva.nombre}</span>
                </>
              )}
            </div>
          )}

          {loading && (
            <div className="catalogo-loading">
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          )}

          {/* ── Tab Plantas ── */}
          {!loading && tab === "plantas" && (
            <>
              {!productos || productos.length === 0
                ? <div className="catalogo-empty">🪴 No se encontraron productos</div>
                : (
                  <div className="catalogo-grid">
                    {productos.map((p: any) => (
                      <article key={p.id} className="prod-card">
                        <div
                          className="prod-card-img"
                          onClick={() => {
                            if (Number(p.stock_disponible) === 0) {
                              navigate("/solicitud-producto", { state: { producto: p } });
                            } else {
                              navigate(`/compras/producto/${p.id}`);
                            }
                          }}
                        >
                          {p.imagenes?.[0]?.url
                            ? <img src={p.imagenes[0].url} alt={p.nombre} />
                            : <span className="prod-placeholder">🌱</span>}
                          {Number(p.stock_disponible) === 0 && (
                            <span className="badge-agotado">Agotado</span>
                          )}
                          {p.admite_servicio && (
                            <span className="badge-servicio">+ Servicio</span>
                          )}
                        </div>
                        <div className="prod-card-body">
                          <p className="prod-categoria">
                            {p.subcategoria_nombre ?? p.categoria_nombre}
                          </p>
                          <h3
                            className="prod-nombre"
                            onClick={() => {
                              if (Number(p.stock_disponible) === 0) {
                                navigate("/solicitud-producto", { state: { producto: p } });
                              } else {
                                navigate(`/compras/producto/${p.id}`);
                              }
                            }}
                          >
                            {p.nombre}
                          </h3>
                          {p.tamano && (
                            <p className="prod-meta">{p.tamano} · {p.unidad_medida}</p>
                          )}
                          <div className="prod-footer">
                            <div>
                              <p className="prod-precio">${Number(p.precio).toFixed(2)}</p>
                              {p.precio_mayoreo && (
                                <p className="prod-mayoreo">
                                  Mayoreo: ${Number(p.precio_mayoreo).toFixed(2)}
                                </p>
                              )}
                            </div>
                            <button
                              className="btn-agregar"
                              disabled={addingId === p.id || Number(p.stock_disponible) === 0}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddProducto(p.id);
                              }}
                            >
                              +
                            </button>
                          </div>
                          {p.admite_servicio && (
                            <button
                              className="btn-agregar-svc-catalogo"
                              onClick={() => handleAbrirModal(p.nombre)}
                            >
                              🛠 Agregar servicio
                            </button>
                          )}
                          <div className="prod-stock-bar">
                            <div
                              className="prod-stock-fill"
                              style={{
                                width: `${Math.min(100, (Number(p.stock_disponible) / 20) * 100)}%`,
                              }}
                            />
                          </div>
                          <p className="prod-stock-label">
                            {p.stock_disponible} disponibles
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

              {pagination.totalPages > 1 && (
                <div className="catalogo-pagination">
                  <button
                    disabled={pagination.page === 1}
                    onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
                  >← Anterior</button>
                  <span>Página {pagination.page} de {pagination.totalPages}</span>
                  <button
                    disabled={pagination.page === pagination.totalPages}
                    onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
                  >Siguiente →</button>
                </div>
              )}
            </>
          )}

          {/* ── SERVICIOS ── */}
          {!loading && tab === "servicios" && (
            <>
              {servicios.length === 0 ? (
                <div className="catalogo-empty">🔧 No se encontraron servicios</div>
              ) : (
                <div className="catalogo-grid">
                  {servicios.map((s: any) => (
                    <article key={s.id} className="prod-card svc-card">

                      <div
                        className="prod-card-img"
                        onClick={() => navigate(`/compras/servicio/${s.id}`)}
                      >
                        {s.imagenes?.[0]?.url
                          ? <img src={s.imagenes[0].url} alt={s.nombre} />
                          : <span className="prod-placeholder">🛠</span>}
                        <span className="badge-servicio">Servicio</span>
                      </div>

                      <div className="prod-card-body">
                        <p className="prod-categoria">{s.tipo_nombre}</p>

                        <h3
                          className="prod-nombre"
                          onClick={() => navigate(`/compras/servicio/${s.id}`)}
                        >
                          {s.nombre}
                        </h3>

                        {s.duracion_min && (
                          <p className="prod-meta">⏱ {s.duracion_min} min</p>
                        )}

                        <div className="svc-rating">
                          {"★".repeat(Math.round(Number(s.calificacion_prom)))}
                          {"☆".repeat(5 - Math.round(Number(s.calificacion_prom)))}
                          <span>
                            {Number(s.calificacion_prom).toFixed(1)} ({s.total_resenas})
                          </span>
                        </div>

                        <div className="prod-precio-wrap">
                          <p className="prod-precio">${Number(s.precio_base).toFixed(2)}</p>
                        </div>

                        <div className="prod-actions">
                          <button
                            className="btn-agendar-svc"
                            onClick={() => handleAgendarServicio(s)}
                          >
                            📅 Agendar
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>

  );
};
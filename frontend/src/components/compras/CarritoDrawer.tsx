import { useCarrito } from "../../context/CarritoContext";
import { useNavigate } from "react-router-dom";
import "./CarritoDrawer.css";

export const CarritoDrawer = () => {
  const {
    carrito, drawerOpen, closeDrawer, loading,
    updateProducto, updateServicio,
    removeProducto, removeServicio,
  } = useCarrito();
  const navigate = useNavigate();

  const handleCheckout = () => { closeDrawer(); navigate("/compras/checkout"); };

  // Subtotales por sección
  const subtotalProductos = carrito?.productos?.reduce(
    (acc, p) => acc + Number(p.subtotal), 0
  ) ?? 0;
  const subtotalServicios = carrito?.servicios?.reduce(
    (acc, s) => acc + Number(s.subtotal), 0
  ) ?? 0;

  const hayProductos = (carrito?.productos?.length ?? 0) > 0;
  const hayServicios = (carrito?.servicios?.length ?? 0) > 0;
  const hayItems     = hayProductos || hayServicios;

  return (
    <>
      <div
        className={`drawer-overlay ${drawerOpen ? "open" : ""}`}
        onClick={closeDrawer}
      />

      <aside className={`carrito-drawer ${drawerOpen ? "open" : ""}`}>

        {/* ── Header ── */}
        <div className="drawer-header">
          <div className="drawer-title-wrap">
            <span className="drawer-icon">🛒</span>
            <div>
              <h2 className="drawer-title">Tu carrito</h2>
              {hayItems && (
                <p className="drawer-subtitle">
                  {(carrito?.productos?.length ?? 0) + (carrito?.servicios?.length ?? 0)} artículos
                </p>
              )}
            </div>
          </div>
          <button className="drawer-close" onClick={closeDrawer}>✕</button>
        </div>

        {/* ── Body ── */}
        <div className="drawer-body">

          {loading && (
            <div className="drawer-loading">
              <span className="spinner" />
            </div>
          )}

          {!loading && !hayItems && (
            <div className="drawer-empty">
              <span className="empty-icon">🪴</span>
              <p>Tu carrito está vacío</p>
              <button className="btn-primary" onClick={() => { closeDrawer(); navigate("/compras"); }}>
                Explorar catálogo
              </button>
            </div>
          )}

          {/* ══ SECCIÓN PLANTAS ══ */}
          {!loading && hayProductos && (
            <div className="drawer-seccion">
              <div className="seccion-header">
                <div className="seccion-titulo-wrap">
                  <span className="seccion-icono plantas">🌱</span>
                  <span className="seccion-titulo">Plantas</span>
                  <span className="seccion-count">{carrito!.productos.length}</span>
                </div>
                <span className="seccion-subtotal">${subtotalProductos.toFixed(2)}</span>
              </div>

              <div className="seccion-items">
                {carrito!.productos.map(item => (
                  <div key={item.producto_id} className="drawer-item">
                    <div className="drawer-item-img plantas-bg">
                      {item.imagen_url
                        ? <img src={item.imagen_url} alt={item.producto_nombre} />
                        : <span>🌱</span>}
                    </div>
                    <div className="drawer-item-info">
                      <p className="drawer-item-name">{item.producto_nombre}</p>
                      {item.tamano && <p className="drawer-item-meta">{item.tamano}</p>}
                      <p className="drawer-item-price">${Number(item.precio_unitario).toFixed(2)} c/u</p>
                    </div>
                    <div className="drawer-item-actions">
                      <div className="qty-ctrl">
                        <button onClick={() =>
                          item.cantidad > 1
                            ? updateProducto(item.producto_id, item.cantidad - 1)
                            : removeProducto(item.producto_id)
                        }>−</button>
                        <span>{item.cantidad}</span>
                        <button onClick={() => updateProducto(item.producto_id, item.cantidad + 1)}>+</button>
                      </div>
                      <span className="drawer-item-subtotal">${Number(item.subtotal).toFixed(2)}</span>
                      <button className="btn-remove" title="Eliminar" onClick={() => removeProducto(item.producto_id)}>🗑</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="seccion-footer">
                <span>Subtotal plantas</span>
                <span>${subtotalProductos.toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Separador si hay ambas secciones */}
          {!loading && hayProductos && hayServicios && (
            <div className="drawer-separador" />
          )}

          {/* ══ SECCIÓN SERVICIOS ══ */}
          {!loading && hayServicios && (
            <div className="drawer-seccion">
              <div className="seccion-header">
                <div className="seccion-titulo-wrap">
                  <span className="seccion-icono servicios">🛠</span>
                  <span className="seccion-titulo">Servicios</span>
                  <span className="seccion-count">{carrito!.servicios.length}</span>
                </div>
                <span className="seccion-subtotal">${subtotalServicios.toFixed(2)}</span>
              </div>

              <div className="seccion-items">
                {carrito!.servicios.map(item => (
                  <div key={item.servicio_id} className="drawer-item">
                    <div className="drawer-item-img servicios-bg">
                      {item.imagen_url
                        ? <img src={item.imagen_url} alt={item.servicio_nombre} />
                        : <span>🛠</span>}
                    </div>
                    <div className="drawer-item-info">
                      <p className="drawer-item-name">{item.servicio_nombre}</p>
                      <p className="drawer-item-meta">Servicio profesional</p>
                      <p className="drawer-item-price">${Number(item.precio_unitario).toFixed(2)} c/u</p>
                    </div>
                    <div className="drawer-item-actions">
                      <div className="qty-ctrl">
                        <button onClick={() =>
                          item.cantidad > 1
                            ? updateServicio(item.servicio_id, item.cantidad - 1)
                            : removeServicio(item.servicio_id)
                        }>−</button>
                        <span>{item.cantidad}</span>
                        <button onClick={() => updateServicio(item.servicio_id, item.cantidad + 1)}>+</button>
                      </div>
                      <span className="drawer-item-subtotal">${Number(item.subtotal).toFixed(2)}</span>
                      <button className="btn-remove" title="Eliminar" onClick={() => removeServicio(item.servicio_id)}>🗑</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="seccion-footer">
                <span>Subtotal servicios</span>
                <span>${subtotalServicios.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer con totales combinados ── */}
        {hayItems && carrito && (
          <div className="drawer-footer">

            {/* Desglose combinado */}
            <div className="totales">
              {hayProductos && (
                <div className="total-row">
                  <span>🌱 Plantas ({carrito.productos.length})</span>
                  <span>${subtotalProductos.toFixed(2)}</span>
                </div>
              )}
              {hayServicios && (
                <div className="total-row">
                  <span>🛠 Servicios ({carrito.servicios.length})</span>
                  <span>${subtotalServicios.toFixed(2)}</span>
                </div>
              )}
              <div className="total-row subtotal-row">
                <span>Subtotal</span>
                <span>${Number(carrito.subtotal).toFixed(2)}</span>
              </div>
              <div className="total-row">
                <span>IVA (16%)</span>
                <span>${Number(carrito.impuestos).toFixed(2)}</span>
              </div>
              <div className="total-row total-final">
                <span>Total</span>
                <span>${Number(carrito.total).toFixed(2)}</span>
              </div>
            </div>

            <button className="btn-checkout" onClick={handleCheckout}>
              Proceder al pago →
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
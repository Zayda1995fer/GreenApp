import React, { useState, useEffect } from 'react';
import {
  listarInventario,
  listarMovimientos,
  ajustarStock,
  crearProductoInventario,
  getCategorias,
  getSubcategorias,
  type InventarioItem,
  type MovimientoInventario
} from '../../api/inventario.api';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/navbar/Navbar';

/* ─── Inline styles ────────────────────────────────────────────────────────── */
const S: Record<string, React.CSSProperties> = {
  /* Layout */
  page: { minHeight: '100vh', background: '#F7FAF8', fontFamily: "'DM Sans', sans-serif" },
  wrapper: { maxWidth: '1280px', margin: '0 auto', padding: '0 28px 48px' },

  /* Back link */
  backLink: {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    color: '#276749', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem',
    padding: '7px 14px', background: '#E6F4EE', borderRadius: '8px',
    marginTop: '20px', transition: 'background .18s',
  },

  /* Page header */
  pageHeader: {
    display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
    flexWrap: 'wrap', gap: '16px', margin: '28px 0 24px',
    paddingBottom: '20px', borderBottom: '1px solid #D1E8DB',
  },
  pageTitle: { margin: 0, fontSize: '1.75rem', fontWeight: 700, color: '#1A3829', letterSpacing: '-0.5px' },
  pageSubtitle: { margin: '4px 0 0', fontSize: '0.9rem', color: '#52796F' },

  /* KPI strip */
  kpiStrip: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '14px', marginBottom: '24px' },
  kpiCard: {
    background: '#fff', borderRadius: '12px', padding: '18px 20px',
    border: '1px solid #D8EDE3', boxShadow: '0 1px 3px rgba(0,0,0,.05)',
  },
  kpiLabel: { fontSize: '0.75rem', fontWeight: 600, color: '#6B8F79', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: '6px' },
  kpiValue: { fontSize: '1.8rem', fontWeight: 700, color: '#1A3829', lineHeight: 1 },
  kpiSub: { fontSize: '0.75rem', color: '#94A89F', marginTop: '4px' },

  /* Toolbar */
  toolbar: {
    display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px',
    background: '#fff', borderRadius: '12px', padding: '14px 18px',
    border: '1px solid #D8EDE3', marginBottom: '20px',
  },
  searchWrap: { display: 'flex', flex: 1, minWidth: '220px', gap: '8px' },
  searchInput: {
    flex: 1, padding: '9px 14px', borderRadius: '8px',
    border: '1.5px solid #C8DDD2', fontSize: '0.9rem', outline: 'none',
    transition: 'border-color .18s', color: '#1A3829', background: '#FAFCFB',
  },
  checkLabel: {
    display: 'flex', alignItems: 'center', gap: '8px',
    fontSize: '0.875rem', color: '#3D6B52', fontWeight: 500, cursor: 'pointer',
    padding: '8px 14px', borderRadius: '8px', border: '1.5px solid #C8DDD2',
    background: '#FAFCFB', userSelect: 'none',
  },

  /* Buttons */
  btnPrimary: {
    padding: '9px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer',
    background: '#276749', color: '#fff', fontWeight: 600, fontSize: '0.875rem',
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    transition: 'background .18s, transform .1s',
  },
  btnOutline: {
    padding: '6px 13px', borderRadius: '7px', cursor: 'pointer',
    background: 'transparent', color: '#276749', fontWeight: 600, fontSize: '0.8rem',
    border: '1.5px solid #276749', transition: 'all .18s',
  },
  btnCancel: {
    padding: '9px 20px', borderRadius: '8px', border: '1.5px solid #C8DDD2',
    cursor: 'pointer', background: '#fff', color: '#52796F', fontWeight: 600, fontSize: '0.875rem',
  },

  /* Table container */
  tableCard: {
    background: '#fff', borderRadius: '14px',
    border: '1px solid #D8EDE3', boxShadow: '0 2px 8px rgba(0,0,0,.04)', overflow: 'hidden',
  },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  th: {
    padding: '13px 16px', textAlign: 'left', fontWeight: 600,
    fontSize: '0.75rem', color: '#6B8F79', textTransform: 'uppercase',
    letterSpacing: '.5px', background: '#F3F9F5', borderBottom: '1px solid #D8EDE3',
  },
  td: { padding: '13px 16px', borderBottom: '1px solid #EEF5F0', color: '#2D4A3A', verticalAlign: 'middle' },
  tdActions: { padding: '10px 16px', borderBottom: '1px solid #EEF5F0', verticalAlign: 'middle', display: 'flex', gap: '6px' },

  /* Badges */
  badgeOk: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    padding: '3px 10px', borderRadius: '20px', fontWeight: 700, fontSize: '0.82rem',
    background: '#E6F4EE', color: '#1E6640',
  },
  badgeLow: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    padding: '3px 10px', borderRadius: '20px', fontWeight: 700, fontSize: '0.82rem',
    background: '#FEF3C7', color: '#92400E',
  },
  badgeEntrada: {
    padding: '2px 9px', borderRadius: '12px', fontSize: '0.75rem',
    fontWeight: 700, background: '#DCFCE7', color: '#166534',
  },
  badgeSalida: {
    padding: '2px 9px', borderRadius: '12px', fontSize: '0.75rem',
    fontWeight: 700, background: '#FEE2E2', color: '#991B1B',
  },

  /* Empty */
  emptyCell: { textAlign: 'center', padding: '48px 24px', color: '#7BA090', fontSize: '0.9rem' },
  loadingMsg: { textAlign: 'center', padding: '48px', color: '#7BA090' },

  /* Modal */
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(15,30,22,.45)',
    backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', zIndex: 1000, padding: '16px',
  },
  modalBox: {
    background: '#fff', borderRadius: '18px', width: '100%', maxWidth: '500px',
    padding: '32px', position: 'relative', boxShadow: '0 20px 60px rgba(0,0,0,.18)',
    border: '1px solid #D8EDE3',
  },
  modalBoxLg: {
    background: '#fff', borderRadius: '18px', width: '100%', maxWidth: '720px',
    padding: '32px', position: 'relative', boxShadow: '0 20px 60px rgba(0,0,0,.18)',
    border: '1px solid #D8EDE3',
  },
  modalBoxXl: {
    background: '#fff', borderRadius: '18px', width: '100%', maxWidth: '860px',
    padding: '32px', position: 'relative', boxShadow: '0 20px 60px rgba(0,0,0,.18)',
    border: '1px solid #D8EDE3', maxHeight: '90vh', overflowY: 'auto',
  },
  modalClose: {
    position: 'absolute', top: '18px', right: '18px',
    background: '#F0F5F2', border: 'none', borderRadius: '50%', width: '32px', height: '32px',
    fontSize: '1.1rem', cursor: 'pointer', color: '#52796F', display: 'flex',
    alignItems: 'center', justifyContent: 'center', lineHeight: 1,
  },
  modalTitle: { margin: '0 0 6px', fontSize: '1.3rem', fontWeight: 700, color: '#1A3829' },
  modalSub: { margin: '0 0 24px', fontSize: '0.9rem', color: '#6B8F79' },

  /* Form */
  formGroup: { marginBottom: '16px' },
  formLabel: { display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#3D6B52', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '.4px' },
  formInput: {
    width: '100%', padding: '10px 13px', borderRadius: '8px',
    border: '1.5px solid #C8DDD2', fontSize: '0.9rem', color: '#1A3829',
    outline: 'none', background: '#FAFCFB', boxSizing: 'border-box',
    transition: 'border-color .18s',
  },
  formSelect: {
    width: '100%', padding: '10px 13px', borderRadius: '8px',
    border: '1.5px solid #C8DDD2', fontSize: '0.9rem', color: '#1A3829',
    outline: 'none', background: '#FAFCFB', boxSizing: 'border-box',
  },
  formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
  formRow3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' },
  formActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' },
  divider: { border: 'none', borderTop: '1px solid #E6F0EB', margin: '20px 0' },
};

/* ─── Component ─────────────────────────────────────────────────────────────── */
export const InventarioDashboard: React.FC = () => {
  const [items, setItems] = useState<InventarioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stockBajo, setStockBajo] = useState(false);

  const [showAjuste, setShowAjuste] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<InventarioItem | null>(null);
  const [ajusteForm, setAjusteForm] = useState({ tipo: 'entrada', cantidad: 1, motivo: '' });

  const [showHistorial, setShowHistorial] = useState(false);
  const [movimientos, setMovimientos] = useState<MovimientoInventario[]>([]);
  const [loadingHistorial, setLoadingHistorial] = useState(false);

  const [showCrear, setShowCrear] = useState(false);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [subcategorias, setSubcategorias] = useState<any[]>([]);
  const [crearForm, setCrearForm] = useState({
    categoria_id: 0, subcategoria_id: 0, nombre: '', descripcion: '',
    precio: '', precio_mayoreo: '', tamano: '', unidad_medida: '',
    admite_servicio: false, activo: true, stock_inicial: 0, stock_minimo: 5, unidad_inventario: 'pieza',
  });
  const [imagen, setImagen] = useState<File | null>(null);

  /* ── Data fetching ── */
  const fetchCategorias = async () => {
    try { const r = await getCategorias(); if (r.success) setCategorias(r.data); } catch { }
  };

  const handleCategoriaChange = async (catId: number) => {
    setCrearForm(f => ({ ...f, categoria_id: catId, subcategoria_id: 0 }));
    try {
      if (catId > 0) { const r = await getSubcategorias(catId); if (r.success) setSubcategorias(r.data); }
      else setSubcategorias([]);
    } catch { }
  };

  const fetchInventario = async () => {
    setLoading(true);
    try {
      const r = await listarInventario({ search, stock_bajo: stockBajo });
      if (r.success) setItems(r.data);
    } catch { alert('Hubo un error al cargar el inventario.'); }
    setLoading(false);
  };

  useEffect(() => { fetchInventario(); fetchCategorias(); }, [stockBajo]);

  /* ── Handlers ── */
  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchInventario(); };

  const handleOpenCrear = () => {
    setCrearForm({
      categoria_id: 0, subcategoria_id: 0, nombre: '', descripcion: '', precio: '',
      precio_mayoreo: '', tamano: '', unidad_medida: '', admite_servicio: false, activo: true,
      stock_inicial: 0, stock_minimo: 5, unidad_inventario: 'pieza'
    });
    setSubcategorias([]); setImagen(null); setShowCrear(true);
  };

  const submitCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (crearForm.subcategoria_id === 0) { alert('Debes seleccionar una subcategoría'); return; }
    try {
      const fd = new FormData();
      fd.append('subcategoria_id', String(crearForm.subcategoria_id));
      fd.append('nombre', crearForm.nombre);
      if (crearForm.descripcion) fd.append('descripcion', crearForm.descripcion);
      fd.append('precio', String(crearForm.precio));
      if (crearForm.precio_mayoreo) fd.append('precio_mayoreo', String(crearForm.precio_mayoreo));
      if (crearForm.tamano) fd.append('tamano', crearForm.tamano);
      if (crearForm.unidad_medida) fd.append('unidad_medida', crearForm.unidad_medida);
      fd.append('admite_servicio', String(crearForm.admite_servicio));
      fd.append('activo', String(crearForm.activo));
      fd.append('stock_inicial', String(crearForm.stock_inicial));
      fd.append('stock_minimo', String(crearForm.stock_minimo));
      fd.append('unidad_inventario', crearForm.unidad_inventario);
      if (imagen) fd.append('imagen', imagen);
      const r = await crearProductoInventario(fd);
      if (r.success) { alert('Producto creado exitosamente'); setShowCrear(false); fetchInventario(); }
    } catch (err: any) { alert(err.response?.data?.message || 'Error al crear el producto'); }
  };

  const handleOpenAjuste = (item: InventarioItem) => {
    setSelectedProduct(item); setAjusteForm({ tipo: 'entrada', cantidad: 1, motivo: '' }); setShowAjuste(true);
  };

  const submitAjuste = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    try {
      const r = await ajustarStock({
        producto_id: selectedProduct.producto_id,
        tipo: ajusteForm.tipo as 'entrada' | 'salida', cantidad: ajusteForm.cantidad, motivo: ajusteForm.motivo
      });
      if (r.success) { alert('Stock actualizado'); setShowAjuste(false); fetchInventario(); }
    } catch (err: any) { alert(err.response?.data?.message || 'Error al ajustar el stock'); }
  };

  const handleOpenHistorial = async (item: InventarioItem) => {
    setSelectedProduct(item); setShowHistorial(true); setLoadingHistorial(true);
    try { const r = await listarMovimientos(item.producto_id); if (r.success) setMovimientos(r.data); }
    catch { alert('Error al cargar historial'); }
    setLoadingHistorial(false);
  };

  /* ── KPIs ── */
  const totalItems = items.length;
  const itemsBajos = items.filter(i => i.stock_disponible <= i.stock_minimo).length;
  const totalUnits = items.reduce((a, i) => a + i.stock_disponible, 0);

  /* ─── Render ─────────────────────────────────────────────────────────────── */
  return (
    <div style={S.page}>
      {/* Google Font */}
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      <Navbar />

      <div style={S.wrapper}>
        {/* Back */}
        <Link to="/" style={S.backLink}>← Menú Principal</Link>

        {/* Header */}
        <div style={S.pageHeader}>
          <div>
            <h1 style={S.pageTitle}>Gestión de Inventario</h1>
            <p style={S.pageSubtitle}>Administra el stock de tus productos físicos</p>
          </div>
          <button style={S.btnPrimary} onClick={handleOpenCrear}>+ Nuevo Producto</button>
        </div>

        {/* KPI strip */}
        <div style={S.kpiStrip}>
          <div style={S.kpiCard}>
            <div style={S.kpiLabel}>Total Productos</div>
            <div style={S.kpiValue}>{totalItems}</div>
            <div style={S.kpiSub}>en catálogo</div>
          </div>
          <div style={S.kpiCard}>
            <div style={S.kpiLabel}>Unidades en Stock</div>
            <div style={S.kpiValue}>{totalUnits.toLocaleString()}</div>
            <div style={S.kpiSub}>disponibles</div>
          </div>
          <div style={{ ...S.kpiCard, border: itemsBajos > 0 ? '1px solid #FCD34D' : S.kpiCard.border as string }}>
            <div style={{ ...S.kpiLabel, color: itemsBajos > 0 ? '#92400E' : S.kpiLabel.color as string }}>Stock Bajo</div>
            <div style={{ ...S.kpiValue, color: itemsBajos > 0 ? '#D97706' : S.kpiValue.color as string }}>{itemsBajos}</div>
            <div style={S.kpiSub}>{itemsBajos > 0 ? 'requieren atención' : 'todo en orden'}</div>
          </div>
        </div>

        {/* Toolbar */}
        <div style={S.toolbar}>
          <form style={S.searchWrap} onSubmit={handleSearch}>
            <input
              style={S.searchInput}
              type="text"
              placeholder="🔍  Buscar por nombre o descripción…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" style={S.btnPrimary}>Buscar</button>
          </form>
          <label style={S.checkLabel}>
            <input
              type="checkbox"
              checked={stockBajo}
              onChange={e => setStockBajo(e.target.checked)}
              style={{ accentColor: '#276749', width: '15px', height: '15px' }}
            />
            Solo stock bajo
          </label>
        </div>

        {/* Table */}
        <div style={S.tableCard}>
          {loading ? (
            <p style={S.loadingMsg}>Cargando inventario…</p>
          ) : (
            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    {['ID', 'Producto', 'Categoría', 'Stock Actual', 'Mínimo', 'Unidad', 'Última Actualización', 'Acciones'].map(h => (
                      <th key={h} style={S.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr><td colSpan={8} style={S.emptyCell}>No se encontraron productos.</td></tr>
                  ) : items.map(item => (
                    <tr key={item.producto_id}>
                      <td style={{ ...S.td, color: '#94A89F', fontSize: '0.8rem' }}>#{item.producto_id}</td>
                      <td style={{ ...S.td, fontWeight: 600 }}>{item.nombre}</td>
                      <td style={S.td}>{item.categoria_nombre || '—'}</td>
                      <td style={S.td}>
                        <span style={item.stock_disponible <= item.stock_minimo ? S.badgeLow : S.badgeOk}>
                          {item.stock_disponible}
                        </span>
                      </td>
                      <td style={{ ...S.td, color: '#94A89F' }}>{item.stock_minimo}</td>
                      <td style={{ ...S.td, textTransform: 'capitalize' }}>{item.unidad}</td>
                      <td style={{ ...S.td, fontSize: '0.82rem', color: '#7BA090' }}>
                        {new Date(item.ultima_actualizacion).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td style={S.tdActions}>
                        <button style={S.btnOutline} onClick={() => handleOpenAjuste(item)}>Ajustar</button>
                        <button style={{ ...S.btnOutline, borderColor: '#94A89F', color: '#52796F' }} onClick={() => handleOpenHistorial(item)}>Historial</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Modal: Ajuste ────────────────────────────────────── */}
      {showAjuste && selectedProduct && (
        <div style={S.overlay}>
          <div style={S.modalBox}>
            <button style={S.modalClose} onClick={() => setShowAjuste(false)}>✕</button>
            <h2 style={S.modalTitle}>Ajustar Stock</h2>
            <p style={S.modalSub}>{selectedProduct.nombre}</p>
            <hr style={S.divider} />
            <form onSubmit={submitAjuste}>
              <div style={S.formGroup}>
                <label style={S.formLabel}>Tipo de Movimiento</label>
                <select style={S.formSelect} value={ajusteForm.tipo}
                  onChange={e => setAjusteForm(f => ({ ...f, tipo: e.target.value }))}>
                  <option value="entrada">Entrada  (+)</option>
                  <option value="salida">Salida  (−)</option>
                </select>
              </div>
              <div style={S.formGroup}>
                <label style={S.formLabel}>Cantidad</label>
                <input style={S.formInput} type="number" min="1" required
                  value={ajusteForm.cantidad}
                  onChange={e => setAjusteForm(f => ({ ...f, cantidad: parseInt(e.target.value) }))} />
              </div>
              <div style={S.formGroup}>
                <label style={S.formLabel}>Motivo</label>
                <input style={S.formInput} type="text" required placeholder="Ej: Ingreso por proveedor…"
                  value={ajusteForm.motivo}
                  onChange={e => setAjusteForm(f => ({ ...f, motivo: e.target.value }))} />
              </div>
              <div style={S.formActions}>
                <button type="button" style={S.btnCancel} onClick={() => setShowAjuste(false)}>Cancelar</button>
                <button type="submit" style={S.btnPrimary}>Confirmar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Historial ─────────────────────────────────── */}
      {showHistorial && selectedProduct && (
        <div style={S.overlay}>
          <div style={S.modalBoxLg}>
            <button style={S.modalClose} onClick={() => { setShowHistorial(false); setMovimientos([]); }}>✕</button>
            <h2 style={S.modalTitle}>Historial de Movimientos</h2>
            <p style={S.modalSub}>{selectedProduct.nombre}</p>
            <hr style={S.divider} />
            {loadingHistorial ? (
              <p style={S.loadingMsg}>Cargando historial…</p>
            ) : (
              <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
                <table style={S.table}>
                  <thead>
                    <tr>
                      {['Fecha', 'Tipo', 'Cantidad', 'Motivo', 'Usuario'].map(h => (
                        <th key={h} style={S.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {movimientos.length === 0 ? (
                      <tr><td colSpan={5} style={S.emptyCell}>No hay movimientos registrados.</td></tr>
                    ) : movimientos.map(mov => (
                      <tr key={mov.id}>
                        <td style={{ ...S.td, fontSize: '0.82rem', color: '#7BA090' }}>
                          {new Date(mov.created_at).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td style={S.td}>
                          <span style={mov.tipo === 'entrada' ? S.badgeEntrada : S.badgeSalida}>
                            {mov.tipo === 'entrada' ? '↑ Entrada' : '↓ Salida'}
                          </span>
                        </td>
                        <td style={{ ...S.td, fontWeight: 600 }}>{mov.cantidad}</td>
                        <td style={S.td}>{mov.motivo}</td>
                        <td style={{ ...S.td, fontSize: '0.85rem' }}>
                          {mov.usuario_nombre ? `${mov.usuario_nombre} ${mov.usuario_apellido || ''}` : 'Sistema'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Modal: Crear Producto ─────────────────────────────── */}
      {showCrear && (
        <div style={S.overlay}>
          <div style={S.modalBoxXl}>
            <button style={S.modalClose} onClick={() => setShowCrear(false)}>✕</button>
            <h2 style={S.modalTitle}>Crear Nuevo Producto</h2>
            <p style={S.modalSub}>Completa los datos del producto a agregar al inventario</p>
            <hr style={S.divider} />

            <form onSubmit={submitCrear}>
              {/* Sección: Clasificación */}
              <div style={{ marginBottom: '6px', fontSize: '0.75rem', fontWeight: 700, color: '#94A89F', textTransform: 'uppercase', letterSpacing: '.6px' }}>Clasificación</div>
              <div style={S.formRow}>
                <div style={S.formGroup}>
                  <label style={S.formLabel}>Categoría</label>
                  <select style={S.formSelect} required value={crearForm.categoria_id}
                    onChange={e => handleCategoriaChange(Number(e.target.value))}>
                    <option value="0">— Selecciona —</option>
                    {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
                <div style={S.formGroup}>
                  <label style={S.formLabel}>Subcategoría</label>
                  <select style={{ ...S.formSelect, opacity: subcategorias.length === 0 ? .5 : 1 }}
                    required value={crearForm.subcategoria_id}
                    disabled={subcategorias.length === 0}
                    onChange={e => setCrearForm(f => ({ ...f, subcategoria_id: Number(e.target.value) }))}>
                    <option value="0">— Selecciona —</option>
                    {subcategorias.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                  </select>
                </div>
              </div>

              <hr style={S.divider} />

              {/* Sección: Información */}
              <div style={{ marginBottom: '6px', fontSize: '0.75rem', fontWeight: 700, color: '#94A89F', textTransform: 'uppercase', letterSpacing: '.6px' }}>Información del Producto</div>
              <div style={S.formGroup}>
                <label style={S.formLabel}>Nombre</label>
                <input style={S.formInput} type="text" required value={crearForm.nombre}
                  onChange={e => setCrearForm(f => ({ ...f, nombre: e.target.value }))} />
              </div>
              <div style={S.formGroup}>
                <label style={S.formLabel}>Imagen</label>
                <input style={{ ...S.formInput, padding: '7px 13px' }} type="file" accept="image/*"
                  onChange={e => setImagen(e.target.files ? e.target.files[0] : null)} />
              </div>
              <div style={S.formRow}>
                <div style={S.formGroup}>
                  <label style={S.formLabel}>Precio $</label>
                  <input style={S.formInput} type="number" step="0.01" min="0" required
                    value={crearForm.precio}
                    onChange={e => setCrearForm(f => ({ ...f, precio: e.target.value }))} />
                </div>
                <div style={S.formGroup}>
                  <label style={S.formLabel}>Precio Mayoreo $ <span style={{ color: '#94A89F', textTransform: 'none', letterSpacing: 0 }}>(opcional)</span></label>
                  <input style={S.formInput} type="number" step="0.01" min="0"
                    value={crearForm.precio_mayoreo}
                    onChange={e => setCrearForm(f => ({ ...f, precio_mayoreo: e.target.value }))} />
                </div>
              </div>

              <hr style={S.divider} />

              {/* Sección: Inventario */}
              <div style={{ marginBottom: '6px', fontSize: '0.75rem', fontWeight: 700, color: '#94A89F', textTransform: 'uppercase', letterSpacing: '.6px' }}>Control de Inventario</div>
              <div style={S.formRow3}>
                <div style={S.formGroup}>
                  <label style={S.formLabel}>Stock Inicial</label>
                  <input style={S.formInput} type="number" min="0" required
                    value={crearForm.stock_inicial}
                    onChange={e => setCrearForm(f => ({ ...f, stock_inicial: Number(e.target.value) }))} />
                </div>
                <div style={S.formGroup}>
                  <label style={S.formLabel}>Stock Mínimo</label>
                  <input style={S.formInput} type="number" min="0" required
                    value={crearForm.stock_minimo}
                    onChange={e => setCrearForm(f => ({ ...f, stock_minimo: Number(e.target.value) }))} />
                </div>
                <div style={S.formGroup}>
                  <label style={S.formLabel}>Unidad Inventario</label>
                  <input style={S.formInput} type="text" required
                    value={crearForm.unidad_inventario}
                    onChange={e => setCrearForm(f => ({ ...f, unidad_inventario: e.target.value }))} />
                </div>
              </div>

              <label style={{ ...S.checkLabel, display: 'inline-flex', marginTop: '4px' }}>
                <input type="checkbox" style={{ accentColor: '#276749' }}
                  checked={crearForm.admite_servicio}
                  onChange={e => setCrearForm(f => ({ ...f, admite_servicio: e.target.checked }))} />
                ¿Admite contratar servicio al comprarlo? (Ej. Plantado)
              </label>

              <div style={S.formActions}>
                <button type="button" style={S.btnCancel} onClick={() => setShowCrear(false)}>Cancelar</button>
                <button type="submit" style={S.btnPrimary}>Crear Producto</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const BASE = `${BASE_URL}/compras`;

const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token') ?? ''}`,
});

const get = (url: string) => fetch(url, { headers: headers() }).then(r => r.json());
const post = (url: string, body: any) =>
  fetch(url, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(r => r.json());
const put = (url: string, body: any) =>
  fetch(url, { method: 'PUT', headers: headers(), body: JSON.stringify(body) }).then(r => r.json());
const del = (url: string) =>
  fetch(url, { method: 'DELETE', headers: headers() }).then(r => r.json());

// ── Catálogo ──────────────────────────────────────────────────
export const getCategorias = () => get(`${BASE}/categorias`);

export const getProductos = (params: Record<string, any> = {}) => {
  const q = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])
  ).toString();
  return get(`${BASE}/productos${q ? `?${q}` : ''}`);
};

export const getProductoById = (id: number) => get(`${BASE}/productos/${id}`);

export const getServicios = (params: Record<string, any> = {}) => {
  const q = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])
  ).toString();
  return get(`${BASE}/servicios${q ? `?${q}` : ''}`);
};

export const getServicioById = (id: number) => get(`${BASE}/servicios/${id}`);
export const getTiposServicio = () => get(`${BASE}/servicios/tipos`);

// ── Carrito ───────────────────────────────────────────────────
export const getCarrito = () => get(`${BASE}/carrito`);
export const agregarProducto = (producto_id: number, cantidad: number) => post(`${BASE}/carrito/productos`, { producto_id, cantidad });
export const agregarServicio = (servicio_id: number, cantidad: number, cita_id?: number) => post(`${BASE}/carrito/servicios`, { servicio_id, cantidad, cita_id });
export const actualizarProducto = (productoId: number, cantidad: number) => put(`${BASE}/carrito/productos/${productoId}`, { cantidad });
export const actualizarServicio = (servicioId: number, cantidad: number) => put(`${BASE}/carrito/servicios/${servicioId}`, { cantidad });
export const eliminarProducto = (productoId: number) => del(`${BASE}/carrito/productos/${productoId}`);
export const eliminarServicio = (servicioId: number) => del(`${BASE}/carrito/servicios/${servicioId}`);
export const vaciarCarrito = () => del(`${BASE}/carrito`);

// ── Órdenes ───────────────────────────────────────────────────
export const confirmarOrden = (metodo_pago: string, notas?: string, recaptchaToken?: string) => post(`${BASE}/ordenes/confirmar`, { metodo_pago, notas, recaptchaToken });
export const getMisOrdenes = () => get(`${BASE}/ordenes/mis-ordenes`);
export const getOrdenById = (id: number) => get(`${BASE}/ordenes/${id}`);
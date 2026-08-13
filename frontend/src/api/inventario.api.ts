import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

api.interceptors.request.use((cfg: any) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export interface InventarioItem {
  producto_id: number;
  nombre: string;
  stock_disponible: number;
  stock_minimo: number;
  unidad: string;
  ultima_actualizacion: string;
  categoria_nombre?: string;
}

export interface MovimientoInventario {
  id: number;
  producto_id: number;
  tipo: 'entrada' | 'salida';
  cantidad: number;
  motivo: string;
  referencia_id: number | null;
  usuario_id: number | null;
  created_at: string;
  usuario_nombre?: string;
  usuario_apellido?: string;
}

export interface AjustarStockBody {
  producto_id: number;
  tipo: 'entrada' | 'salida';
  cantidad: number;
  motivo: string;
}

export const listarInventario = async (filtros: {
  page?: number;
  limit?: number;
  search?: string;
  stock_bajo?: boolean;
}) => {
  const { data } = await api.get('/inventario', { params: filtros });
  return data as { success: boolean; data: InventarioItem[]; total: number };
};

export const listarMovimientos = async (productoId: number) => {
  const { data } = await api.get(`/inventario/${productoId}/movimientos`);
  return data as { success: boolean; data: MovimientoInventario[] };
};

export const ajustarStock = async (body: AjustarStockBody) => {
  const { data } = await api.post(`/inventario/ajuste`, body);
  return data as { success: boolean; data: InventarioItem; message: string };
};

export const crearProductoInventario = async (body: any) => {
  const { data } = await api.post(`/inventario/producto`, body, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data as { success: boolean; data: any; message: string };
};

export const getCategorias = async () => {
  const { data } = await api.get('/compras/categorias');
  return data as { success: boolean; data: any[] };
};

export const getSubcategorias = async (categoriaId: number) => {
  const { data } = await api.get(`/compras/categorias/${categoriaId}/subcategorias`);
  return data as { success: boolean; data: any[] };
};

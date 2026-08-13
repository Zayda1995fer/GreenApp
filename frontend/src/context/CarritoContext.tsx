import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as api from "../api/comprasService";

export interface OrdenProducto {
  id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  producto_nombre: string;
  tamano?: string;
  imagen_url?: string;
}

export interface OrdenServicio {
  id: number;
  servicio_id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  servicio_nombre: string;
  imagen_url?: string;
}

export interface Carrito {
  id: number;
  estado: string;
  subtotal: number;
  impuestos: number;
  total: number;
  productos: OrdenProducto[];
  servicios: OrdenServicio[];
}

interface CarritoCtx {
  carrito: Carrito | null;
  loading: boolean;
  drawerOpen: boolean;
  totalItems: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  recargar: () => Promise<void>;
  addProducto: (productoId: number, cantidad?: number) => Promise<void>;
  addServicio: (servicioId: number, cantidad?: number) => Promise<void>;
  updateProducto: (productoId: number, cantidad: number) => Promise<void>;
  updateServicio: (servicioId: number, cantidad: number) => Promise<void>;
  removeProducto: (productoId: number) => Promise<void>;
  removeServicio: (servicioId: number) => Promise<void>;
  vaciar: () => Promise<void>;
}

const Ctx = createContext<CarritoCtx | null>(null);

export const CarritoProvider = ({ children }: { children: any }) => {
  const [carrito, setCarrito]       = useState<Carrito | null>(null);
  const [loading, setLoading]       = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isLogged = () => !!localStorage.getItem("token");

  const recargar = useCallback(async () => {
    if (!isLogged()) return;
    setLoading(true);
    try {
      const res = await api.getCarrito();
      if (res.success) setCarrito(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { recargar(); }, [recargar]);

  const totalItems = (carrito?.productos?.length ?? 0) + (carrito?.servicios?.length ?? 0);

  const wrap = async (fn: () => Promise<any>) => {
    setLoading(true);
    try {
      const res = await fn();
      if (res?.success) setCarrito(res.data);
      else throw new Error(res?.message ?? "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Ctx.Provider value={{
      carrito, loading, drawerOpen, totalItems,
      openDrawer:     () => setDrawerOpen(true),
      closeDrawer:    () => setDrawerOpen(false),
      recargar,
      addProducto:    (id, qty = 1) => wrap(() => api.agregarProducto(id, qty)),
      addServicio:    (id, qty = 1) => wrap(() => api.agregarServicio(id, qty)),
      updateProducto: (id, qty)     => wrap(() => api.actualizarProducto(id, qty)),
      updateServicio: (id, qty)     => wrap(() => api.actualizarServicio(id, qty)),
      removeProducto: (id)          => wrap(() => api.eliminarProducto(id)),
      removeServicio: (id)          => wrap(() => api.eliminarServicio(id)),
      vaciar:         ()            => api.vaciarCarrito().then(() => recargar()),
    }}>
      {children}
    </Ctx.Provider>
  );
};

export const useCarrito = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCarrito must be inside CarritoProvider");
  return ctx;
};
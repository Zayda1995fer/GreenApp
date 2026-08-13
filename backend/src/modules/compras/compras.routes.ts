import { Router } from 'express';
import {
  getCategorias,
  getSubcategorias,
  getTiposServicio,
  getProductos,
  getProductoById,
  getServicios,
  getServicioById,
  getCarrito,
  agregarProducto,
  agregarServicio,
  actualizarProductoCarrito,
  actualizarServicioCarrito,
  eliminarProductoCarrito,
  eliminarServicioCarrito,
  vaciarCarrito,
  confirmarOrden,
  getMisOrdenes,
  getOrdenById,
  getTodasLasOrdenes,
  actualizarEstadoOrden,
} from './compras.controller';

import { authMiddleware, staffMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

// ── Catálogo público ──────────────────────────────────────────
router.get('/categorias',                            getCategorias);
router.get('/categorias/:categoriaId/subcategorias', getSubcategorias);
router.get('/servicios/tipos',                       getTiposServicio);
router.get('/productos',                             getProductos);
router.get('/productos/:id',                         getProductoById);
router.get('/servicios',                             getServicios);
router.get('/servicios/:id',                         getServicioById);

// ── Carrito ───────────────────────────────────────────────────
router.get   ('/carrito',                authMiddleware,  getCarrito);
router.post  ('/carrito/productos',      authMiddleware,  agregarProducto);
router.post  ('/carrito/servicios',      authMiddleware,  agregarServicio);
router.put   ('/carrito/productos/:productoId', authMiddleware, actualizarProductoCarrito);
router.put   ('/carrito/servicios/:servicioId', authMiddleware, actualizarServicioCarrito);
router.delete('/carrito/productos/:productoId', authMiddleware, eliminarProductoCarrito);
router.delete('/carrito/servicios/:servicioId', authMiddleware, eliminarServicioCarrito);
router.delete('/carrito',                       authMiddleware, vaciarCarrito);

// ── Órdenes cliente ───────────────────────────────────────────
router.post('/ordenes/confirmar',   authMiddleware, confirmarOrden);
router.get ('/ordenes/mis-ordenes', authMiddleware, getMisOrdenes);
router.get ('/ordenes/:id',         authMiddleware, getOrdenById);

// ── Órdenes admin/vendedor ────────────────────────────────────
router.get  ('/admin/ordenes',     authMiddleware, staffMiddleware, getTodasLasOrdenes);
router.patch('/admin/ordenes/:id', authMiddleware, staffMiddleware, actualizarEstadoOrden);





router.post("/crear-con-stock-cero", authMiddleware, )

export default router;
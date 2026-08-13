import { Request, Response } from "express";
import { CategoriaService } from "./categoria.service";
import { ProductoService } from "./producto.service";
import { ServicioService } from "./servicio.service";
import { pool } from "../../config/database";
import { CarritoService, OrdenService } from "./carrito-orden.service";
import {
  ProductosFiltrosDto,
  ServiciosFiltrosDto,
  AgregarProductoCarritoDto,
  AgregarServicioCarritoDto,
  ActualizarCantidadDto,
  ConfirmarOrdenDto,
  ActualizarEstadoOrdenDto,
} from "./compras.dto";
import { generarReciboPDF } from "./recibo.service";
import path from "path";
import fs from "fs";
import axios from "axios";

const categoriaService = new CategoriaService();
const productoService  = new ProductoService();
const servicioService  = new ServicioService();
const carritoService   = new CarritoService();
const ordenService     = new OrdenService();

const RECIBOS_DIR = path.join(__dirname, "../../../recibos");
if (!fs.existsSync(RECIBOS_DIR)) fs.mkdirSync(RECIBOS_DIR, { recursive: true });

const ok = (res: Response, data: any, message = "OK", status = 200) =>
  res.status(status).json({ success: true, message, data });

const fail = (res: Response, message: string, status = 400) =>
  res.status(status).json({ success: false, message });

const clienteId = (req: Request): number | null => {
  const user = (req as any).user;
  if (!user || !user.id) return null;
  return Number(user.id);
};

// ================================================================
// CATEGORÍAS
// ================================================================

export const getCategorias = async (_req: Request, res: Response) => {
  try {
    const data = await categoriaService.getCategoriasConSubcategorias();
    ok(res, data, "Categorías obtenidas");
  } catch (e: any) { fail(res, e.message, 500); }
};

export const getSubcategorias = async (req: Request, res: Response) => {
  try {
    const data = await categoriaService.getSubcategoriasByCategoria(Number(req.params.categoriaId));
    ok(res, data, "Subcategorías obtenidas");
  } catch (e: any) { fail(res, e.message, 500); }
};

export const getTiposServicio = async (_req: Request, res: Response) => {
  try {
    const data = await categoriaService.getTiposServicio();
    ok(res, data, "Tipos de servicio obtenidos");
  } catch (e: any) { fail(res, e.message, 500); }
};

// ================================================================
// PRODUCTOS
// ================================================================

export const getProductos = async (req: Request, res: Response) => {
  try {
    const filtros: ProductosFiltrosDto = {
      categoria_id:    req.query.categoria_id    ? Number(req.query.categoria_id)    : undefined,
      subcategoria_id: req.query.subcategoria_id ? Number(req.query.subcategoria_id) : undefined,
      min_precio:      req.query.min_precio      ? Number(req.query.min_precio)      : undefined,
      max_precio:      req.query.max_precio      ? Number(req.query.max_precio)      : undefined,
      admite_servicio: req.query.admite_servicio === "true" ? true : undefined,
      en_stock:        req.query.en_stock === "true",
      search:          req.query.search as string | undefined,
      page:            req.query.page  ? Number(req.query.page)  : 1,
      limit:           req.query.limit ? Number(req.query.limit) : 12,
    };
    const { productos, total } = await productoService.getProductos(filtros);
    const page  = filtros.page  ?? 1;
    const limit = filtros.limit ?? 12;
    res.json({
      success: true, message: "Productos obtenidos", data: productos,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e: any) { fail(res, e.message, 500); }
};

export const getProductoById = async (req: Request, res: Response) => {
  try {
    const producto = await productoService.getProductoById(Number(req.params.id));
    if (!producto) return fail(res, "Producto no encontrado", 404);
    ok(res, producto, "Producto obtenido");
  } catch (e: any) { fail(res, e.message, 500); }
};

// ================================================================
// SERVICIOS
// ================================================================

export const getServicios = async (req: Request, res: Response) => {
  try {
    const filtros: ServiciosFiltrosDto = {
      tipo_servicio_id: req.query.tipo_servicio_id ? Number(req.query.tipo_servicio_id) : undefined,
      min_precio:       req.query.min_precio       ? Number(req.query.min_precio)       : undefined,
      max_precio:       req.query.max_precio       ? Number(req.query.max_precio)       : undefined,
      search:           req.query.search as string | undefined,
      page:             req.query.page  ? Number(req.query.page)  : 1,
      limit:            req.query.limit ? Number(req.query.limit) : 12,
    };
    const { servicios, total } = await servicioService.getServicios(filtros);
    const page  = filtros.page  ?? 1;
    const limit = filtros.limit ?? 12;
    res.json({
      success: true, message: "Servicios obtenidos", data: servicios,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e: any) { fail(res, e.message, 500); }
};

export const getServicioById = async (req: Request, res: Response) => {
  try {
    const servicio = await servicioService.getServicioById(Number(req.params.id));
    if (!servicio) return fail(res, "Servicio no encontrado", 404);
    ok(res, servicio, "Servicio obtenido");
  } catch (e: any) { fail(res, e.message, 500); }
};

// ================================================================
// CARRITO
// ================================================================

export const getCarrito = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const carrito = await carritoService.getCarrito(id);
    ok(res, carrito, "Carrito obtenido");
  } catch (e: any) { fail(res, e.message, 500); }
};

export const agregarProducto = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const dto: AgregarProductoCarritoDto = req.body;
    if (!dto.producto_id || !dto.cantidad || dto.cantidad < 1)
      return fail(res, "producto_id y cantidad (≥1) son requeridos");
    const carrito = await carritoService.agregarProducto(id, dto);
    ok(res, carrito, "Producto agregado al carrito", 201);
  } catch (e: any) {
    const status = e.message.toLowerCase().includes("stock") ? 409 : 500;
    fail(res, e.message, status);
  }
};

export const agregarServicio = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const dto: AgregarServicioCarritoDto = req.body;
    if (!dto.servicio_id || !dto.cantidad || dto.cantidad < 1)
      return fail(res, "servicio_id y cantidad (≥1) son requeridos");
    const carrito = await carritoService.agregarServicio(id, dto);
    ok(res, carrito, "Servicio agregado al carrito", 201);
  } catch (e: any) { fail(res, e.message, 500); }
};

export const actualizarProductoCarrito = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const dto: ActualizarCantidadDto = req.body;
    if (!dto.cantidad || dto.cantidad < 1)
      return fail(res, "cantidad debe ser mayor a 0");
    const carrito = await carritoService.actualizarProducto(id, Number(req.params.productoId), dto);
    ok(res, carrito, "Carrito actualizado");
  } catch (e: any) {
    const status = e.message.toLowerCase().includes("stock") ? 409 : 500;
    fail(res, e.message, status);
  }
};

export const actualizarServicioCarrito = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const dto: ActualizarCantidadDto = req.body;
    if (!dto.cantidad || dto.cantidad < 1)
      return fail(res, "cantidad debe ser mayor a 0");
    const carrito = await carritoService.actualizarServicio(id, Number(req.params.servicioId), dto);
    ok(res, carrito, "Carrito actualizado");
  } catch (e: any) { fail(res, e.message, 500); }
};

export const eliminarProductoCarrito = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const carrito = await carritoService.eliminarProducto(id, Number(req.params.productoId));
    ok(res, carrito, "Producto eliminado del carrito");
  } catch (e: any) { fail(res, e.message, 500); }
};

export const eliminarServicioCarrito = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const carrito = await carritoService.eliminarServicio(id, Number(req.params.servicioId));
    ok(res, carrito, "Servicio eliminado del carrito");
  } catch (e: any) { fail(res, e.message, 500); }
};

export const vaciarCarrito = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    await carritoService.vaciarCarrito(id);
    ok(res, null, "Carrito vaciado");
  } catch (e: any) { fail(res, e.message, 500); }
};

// ================================================================
// ÓRDENES
// ================================================================

export const confirmarOrden = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);

    const dto: ConfirmarOrdenDto = req.body;
    if (!dto.metodo_pago) return fail(res, "metodo_pago es requerido");

    // ── ReCAPTCHA opcional — solo valida si hay secret key configurada ──
    const recaptchaToken = req.body.recaptchaToken;
    const secretKey      = process.env.RECAPTCHA_SECRET_KEY;

    if (secretKey && secretKey.trim() !== "") {
      if (!recaptchaToken) {
        return fail(res, "El token de ReCAPTCHA es obligatorio");
      }
      const recaptchaRes = await axios.post(
        `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${recaptchaToken}`
      );
      if (!recaptchaRes.data.success) {
        return fail(res, "Verificación de ReCAPTCHA fallida. Inténtalo de nuevo.");
      }
    }

    // 1. Confirmar la orden
    const orden = await ordenService.confirmarOrden(id, dto);
    if (!orden) throw new Error("No se pudo crear la orden");

    // 2. Obtener datos para el recibo
    const clienteRes = await pool.query(
      `SELECT nombre, apellido, email FROM usuarios WHERE id = $1`, [id]
    );
    const productosRes = await pool.query(
      `SELECT op.cantidad, op.precio_unitario, op.subtotal, p.nombre
       FROM orden_productos op
       JOIN productos p ON p.id = op.producto_id
       WHERE op.orden_id = $1`, [orden.id]
    );
    const serviciosRes = await pool.query(
      `SELECT os.cantidad, os.precio_unitario, os.subtotal, s.nombre
       FROM orden_servicios os
       JOIN servicios s ON s.id = os.servicio_id
       WHERE os.orden_id = $1`, [orden.id]
    );

    const cliente = clienteRes.rows[0];
    if (!cliente) throw new Error("Cliente no encontrado");

    const fecha = new Date().toLocaleString("es-MX");

    const items: Array<{
      nombre: string; cantidad: number;
      precio_unitario: number; subtotal: number;
      tipo: "producto" | "servicio";
    }> = [
      ...productosRes.rows.map((p: any) => ({
        nombre: p.nombre, cantidad: Number(p.cantidad),
        precio_unitario: Number(p.precio_unitario),
        subtotal: Number(p.subtotal), tipo: "producto" as const,
      })),
      ...serviciosRes.rows.map((s: any) => ({
        nombre: s.nombre, cantidad: Number(s.cantidad),
        precio_unitario: Number(s.precio_unitario),
        subtotal: Number(s.subtotal), tipo: "servicio" as const,
      })),
    ];

    const datosBase = {
      orden_id:    orden.id,
      fecha,
      cliente:     { nombre: cliente.nombre, apellido: cliente.apellido, email: cliente.email },
      items,
      subtotal:    Number(orden.subtotal),
      impuestos:   Number(orden.impuestos),
      total:       Number(orden.total),
      metodo_pago: dto.metodo_pago,
      notas:       dto.notas,
    };

    // 3. Generar ambos PDFs en paralelo
    const [pdfCliente, pdfVendedor] = await Promise.all([
      generarReciboPDF({ ...datosBase, tipo: "cliente" }),
      generarReciboPDF({ ...datosBase, tipo: "vendedor" }),
    ]);

    // 4. Guardar recibo del vendedor en el servidor
    const nombreVendedor = `recibo_vendedor_orden_${orden.id}_${Date.now()}.pdf`;
    fs.writeFileSync(path.join(RECIBOS_DIR, nombreVendedor), pdfVendedor);

    // 5. Responder con el PDF del cliente en base64
    return res.status(201).json({
      success: true,
      message: "Orden confirmada",
      data: {
        ...orden,
        recibo_pdf:    pdfCliente.toString("base64"),
        recibo_nombre: `recibo_orden_${orden.id}.pdf`,
      },
    });

  } catch (e: any) {
    console.error("❌ ERROR CONFIRMAR ORDEN:", e);
    return res.status(500).json({
      success: false,
      message: e.message || "Error interno del servidor",
    });
  }
};

export const getMisOrdenes = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const ordenes = await ordenService.getMisOrdenes(id);
    ok(res, ordenes, "Órdenes obtenidas");
  } catch (e: any) { fail(res, e.message, 500); }
};

export const getOrdenById = async (req: Request, res: Response) => {
  try {
    const id = clienteId(req);
    if (!id) return fail(res, "No autenticado", 401);
    const orden = await ordenService.getOrdenById(Number(req.params.id), id);
    if (!orden) return fail(res, "Orden no encontrada", 404);
    ok(res, orden, "Orden obtenida");
  } catch (e: any) { fail(res, e.message, 500); }
};

export const getTodasLasOrdenes = async (req: Request, res: Response) => {
  try {
    const page   = req.query.page   ? Number(req.query.page)   : 1;
    const limit  = req.query.limit  ? Number(req.query.limit)  : 20;
    const estado = req.query.estado as string | undefined;
    const { ordenes, total } = await ordenService.getTodasLasOrdenes(page, limit, estado);
    res.json({
      success: true, message: "Órdenes obtenidas", data: ordenes,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e: any) { fail(res, e.message, 500); }
};

export const actualizarEstadoOrden = async (req: Request, res: Response) => {
  try {
    const dto: ActualizarEstadoOrdenDto = req.body;
    if (!dto.estado) return fail(res, "estado es requerido");
    const orden = await ordenService.actualizarEstado(Number(req.params.id), dto);
    if (!orden) return fail(res, "Orden no encontrada", 404);
    ok(res, orden, "Estado actualizado");
  } catch (e: any) { fail(res, e.message, 500); }
};
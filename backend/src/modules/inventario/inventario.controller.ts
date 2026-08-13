import { Request, Response } from 'express';
import { inventarioService } from './inventario.service';
import type { FiltrosInventario, AjustarStockBody } from './inventario.types';
import type { JwtPayload } from '../../middlewares/auth.middleware';

export class InventarioController {
  
  // GET /api/inventario
  async listarInventario(req: Request, res: Response): Promise<void> {
    try {
      const filtros: FiltrosInventario = {
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 15,
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        stock_bajo: req.query.stock_bajo === 'true'
      };

      const { items, total } = await inventarioService.listarInventario(filtros);

      res.json({ success: true, data: items, total });
    } catch (err) {
      console.error('[InventarioController.listarInventario]', err);
      res.status(500).json({ success: false, message: 'Error al listar el inventario' });
    }
  }

  // GET /api/inventario/:producto_id/movimientos
  async listarMovimientos(req: Request, res: Response): Promise<void> {
    try {
      const producto_id = parseInt(req.params.producto_id as string);
      if (isNaN(producto_id)) {
        res.status(400).json({ success: false, message: 'ID de producto inválido' });
        return;
      }

      const movimientos = await inventarioService.obtenerMovimientos(producto_id);

      res.json({ success: true, data: movimientos });
    } catch (err) {
      console.error('[InventarioController.listarMovimientos]', err);
      res.status(500).json({ success: false, message: 'Error al listar movimientos' });
    }
  }

  // POST /api/inventario/ajuste
  async ajustarStock(req: Request, res: Response): Promise<void> {
    try {
      const { producto_id, tipo, cantidad, motivo } = req.body;

      if (!producto_id || !tipo || !cantidad || !motivo) {
        res.status(400).json({ success: false, message: 'Faltan datos obligatorios para el ajuste' });
        return;
      }

      if (tipo !== 'entrada' && tipo !== 'salida') {
        res.status(400).json({ success: false, message: 'El tipo debe ser entrada o salida' });
        return;
      }

      if (cantidad <= 0) {
        res.status(400).json({ success: false, message: 'La cantidad debe ser mayor a 0' });
        return;
      }

      const user = (req as any).user as JwtPayload;
      const result = await inventarioService.ajustarStock(
        producto_id,
        tipo,
        cantidad,
        motivo,
        user.id
      );

      res.json({ success: true, data: result, message: 'Stock actualizado correctamente' });
    } catch (err: any) {
      console.error('[InventarioController.ajustarStock]', err);
      res.status(500).json({ success: false, message: err.message || 'Error al ajustar stock' });
    }
  }

  // POST /api/inventario/producto
  async crearProducto(req: Request, res: Response): Promise<void> {
    try {
      const { subcategoria_id, nombre, precio, stock_inicial } = req.body;
      const imagenUrl = req.file ? req.file.path : null;

      if (!subcategoria_id || !nombre || precio === undefined || stock_inicial === undefined) {
        res.status(400).json({ success: false, message: 'Faltan datos obligatorios para crear el producto (subcategoria_id, nombre, precio, stock_inicial)' });
        return;
      }

      if (precio < 0 || stock_inicial < 0) {
        res.status(400).json({ success: false, message: 'El precio y stock inicial no pueden ser negativos' });
        return;
      }

      const payload = { 
        ...req.body, 
        precio: Number(precio),
        precio_mayoreo: req.body.precio_mayoreo ? Number(req.body.precio_mayoreo) : null,
        stock_inicial: Number(stock_inicial),
        stock_minimo: req.body.stock_minimo ? Number(req.body.stock_minimo) : 5,
        admite_servicio: req.body.admite_servicio === 'true' || req.body.admite_servicio === true,
        activo: req.body.activo === 'true' || req.body.activo === true,
        imagen_url: imagenUrl 
      };
      const user = (req as any).user as JwtPayload;
      const result = await inventarioService.crearProductoConInventario(payload, user.id);

      res.status(201).json({ success: true, data: result, message: 'Producto creado exitosamente' });
    } catch (err: any) {
      console.error('[InventarioController.crearProducto]', err);
      res.status(500).json({ success: false, message: err.message || 'Error al crear el producto' });
    }
  }
}

export const inventarioController = new InventarioController();

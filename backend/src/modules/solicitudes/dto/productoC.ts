// src/controllers/productoController.ts
import { Request, Response } from "express";
import { productoService, ProductoInput } from "./productosS";

export class ProductoController {
  // Crear producto con stock 0
  async crearProductoConStockCero(req: Request, res: Response) {
    try {
      const data: ProductoInput = req.body;
      const productoId = await productoService.crearProductoConStockCero(data);
      res.status(201).json({
        success: true,
        message: "Producto creado con stock 0",
        productoId,
      });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // Obtener producto por ID
  async getProductoById(req: Request, res: Response) {
    try {
      const producto = await productoService.getProductoById(Number(req.params.id));
      if (!producto) return res.status(404).json({ success: false, message: "Producto no encontrado" });
      res.json({ success: true, producto });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

export const productoController = new ProductoController();
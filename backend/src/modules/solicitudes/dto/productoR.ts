// src/routes/productos.ts
import { Router } from "express";
import { productoController } from "./productoC";
import { authMiddleware } from "../../../middlewares/auth.middleware";


const router = Router();

// POST crear producto con stock 0
router.post("/crear-con-stock-cero", authMiddleware, productoController.crearProductoConStockCero.bind(productoController));

// GET producto por ID
router.get("/:id", productoController.getProductoById.bind(productoController));

export default router;
import { Router } from "express";
import {
  getPagos,
  getPagoById,
  actualizarEstadoPago,
} from "./pagos.controller";
import { authMiddleware, staffMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

// Solo admin y vendedor
router.get("/",          authMiddleware, staffMiddleware, getPagos);
router.get("/:id",       authMiddleware, staffMiddleware, getPagoById);
router.patch("/:id",     authMiddleware, staffMiddleware, actualizarEstadoPago);

export default router;
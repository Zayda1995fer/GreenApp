import { Router } from "express";
import * as controller from "./solicitudes.controller";
import { authMiddleware, staffMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/solicitudes", authMiddleware, controller.crearSolicitud);

// Admin Routes
router.get("/admin/solicitudes", authMiddleware, staffMiddleware, controller.getTodasLasSolicitudes);
router.put("/admin/solicitudes/:id/estado", authMiddleware, staffMiddleware, controller.actualizarEstado);

export default router;
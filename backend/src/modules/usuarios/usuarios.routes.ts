import { Router } from "express";
import { getUsuarios, getRoles, updateUsuarioRole } from "./usuarios.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";

const router = Router();

// Rutas protegidas solo para administradores
router.get("/", authMiddleware, roleMiddleware(["admin"]), getUsuarios);
router.get("/roles", authMiddleware, roleMiddleware(["admin"]), getRoles);
router.put("/:id/role", authMiddleware, roleMiddleware(["admin"]), updateUsuarioRole);

export default router;

import { Router } from "express";
import { crearCitaFlow, crearDireccion } from "./citasFlow.controller";

const router = Router();

router.post("/crear", crearCitaFlow);
router.post("/direcciones", crearDireccion);

export default router;
import { Router } from 'express';
import { inventarioController } from './inventario.controller';
import { authMiddleware, staffMiddleware } from '../../middlewares/auth.middleware';
//import { upload } from '../../middlewares/upload.middleware';

// ================================================================
// RUTAS — Inventario
// Base: /api/inventario
// Protegido: authMiddleware + staffMiddleware (solo personal interno)
// ================================================================

const router = Router();

// Todas las rutas de inventario requieren estar autenticado y ser staff
router.use(authMiddleware, staffMiddleware);

// ── CRUD Inventario y Movimientos ─────────────────────────────────
// GET  /api/inventario           → Listar inventario (con filtros: search, stock_bajo, page, limit)
// GET  /api/inventario/:producto_id/movimientos → Ver historial de movimientos de un producto
// POST /api/inventario/ajuste    → Realizar ajuste manual de stock (entrada o salida)
// POST /api/inventario/producto  → Crear nuevo producto con su stock inicial

router.get('/', (req, res) => inventarioController.listarInventario(req, res));
router.get('/:producto_id/movimientos', (req, res) => inventarioController.listarMovimientos(req, res));
router.post('/ajuste', (req, res) => inventarioController.ajustarStock(req, res));
//router.post('/producto', upload.single('imagen'), (req, res) => inventarioController.crearProducto(req, res));

export default router;

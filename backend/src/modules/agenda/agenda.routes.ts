import { Router } from 'express'; 
import { agendaController } from './agenda.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { roleMiddleware } from '../../middlewares/role.middleware';

const router = Router();

// ================================================================
// 📌 RUTAS PÚBLICAS (solo autenticado)
// ================================================================

// Cliente puede crear cita
router.post(
  '/citas',
  authMiddleware,
  roleMiddleware(['cliente']),
  (req, res) => agendaController.crearCita(req, res)
);

router.post(
  '/citas/lote',
  authMiddleware,
  roleMiddleware(['cliente']),
  (req, res) => agendaController.crearCitasLote(req, res)
);

// ================================================================
// 📌 RUTAS STAFF (admin + vendedor)
// ================================================================

router.get(
  '/citas',
  authMiddleware,
  roleMiddleware(['admin', 'vendedor']),
  (req, res) => agendaController.listarCitas(req, res)
);

router.get(
  '/citas/hoy',
  authMiddleware,
  roleMiddleware(['admin', 'vendedor']),
  (req, res) => agendaController.citasHoy(req, res)
);

router.get(
  '/citas/:id',
  authMiddleware,
  roleMiddleware(['admin', 'vendedor']),
  (req, res) => agendaController.obtenerCita(req, res)
);

// ================================================================
// 📌 SOLO ADMIN (o staff según necesites)
// ================================================================

router.patch(
  '/citas/:id/estado',
  authMiddleware,
  roleMiddleware(['admin', 'vendedor']),
  (req, res) => agendaController.actualizarEstado(req, res)
);

// ================================================================
// 📌 CONFIGURACIÓN (puedes decidir quién entra)
// ================================================================

router.get(
  '/horarios',
  authMiddleware,
  (req, res) => agendaController.obtenerHorarios(req, res) // abierto a todos los usuarios autenticados
);

router.get(
  '/ocupacion',
  authMiddleware,
  (req, res) => agendaController.obtenerOcupacion(req, res)
);

router.get(
  '/excepciones',
  authMiddleware,
  roleMiddleware(['admin', 'vendedor']),
  (req, res) => agendaController.obtenerExcepciones(req, res)
);

export default router;
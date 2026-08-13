import { Request, Response } from 'express';
import { agendaService } from './agenda.service';
import type { AgendaQueryParams, ActualizarEstadoBody } from './agenda.types';
import type { JwtPayload } from '../../middlewares/auth.middleware';

// ================================================================
// AGENDA CONTROLLER
// ================================================================

export class AgendaController {

  // GET /agenda/citas
  // Query: fecha_inicio, fecha_fin, estado, servicio_id
  async listarCitas(req: Request, res: Response): Promise<void> {
    try {
      const params: AgendaQueryParams = {
        fecha_inicio: req.query.fecha_inicio as string | undefined,
        fecha_fin:    req.query.fecha_fin    as string | undefined,
        estado:       req.query.estado       as AgendaQueryParams['estado'],
        servicio_id:  req.query.servicio_id  ? Number(req.query.servicio_id) : undefined,
      };

      const { citas, total } = await agendaService.listarCitas(params);

      res.json({ success: true, data: citas, total });
    } catch (err) {
      console.error('[AgendaController.listarCitas]', err);
      res.status(500).json({ success: false, message: 'Error al obtener citas' });
    }
  }

  // GET /agenda/citas/hoy
  async citasHoy(_req: Request, res: Response): Promise<void> {
    try {
      const citas = await agendaService.citasHoy();
      res.json({ success: true, data: citas, total: citas.length });
    } catch (err) {
      console.error('[AgendaController.citasHoy]', err);
      res.status(500).json({ success: false, message: 'Error al obtener citas de hoy' });
    }
  }

  // GET /agenda/citas/:id
  async obtenerCita(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ success: false, message: 'ID inválido' });
        return;
      }

      const cita = await agendaService.obtenerCitaPorId(id);
      if (!cita) {
        res.status(404).json({ success: false, message: 'Cita no encontrada' });
        return;
      }

      res.json({ success: true, data: cita });
    } catch (err) {
      console.error('[AgendaController.obtenerCita]', err);
      res.status(500).json({ success: false, message: 'Error al obtener la cita' });
    }
  }

  // PATCH /agenda/citas/:id/estado
  async actualizarEstado(req: Request, res: Response): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ success: false, message: 'ID inválido' });
        return;
      }

      const body = req.body as ActualizarEstadoBody;
      const estadosValidos = ['pendiente','confirmada','reagendada','en_camino','completada','cancelada'];
      if (!body.estado || !estadosValidos.includes(body.estado)) {
        res.status(400).json({ success: false, message: 'Estado inválido' });
        return;
      }

      const vendedor = (req as any).user as JwtPayload;
      const citaActualizada = await agendaService.actualizarEstado(id, body, vendedor.id);

      if (!citaActualizada) {
        res.status(404).json({ success: false, message: 'Cita no encontrada' });
        return;
      }

      res.json({ success: true, data: citaActualizada });
    } catch (err) {
      console.error('[AgendaController.actualizarEstado]', err);
      res.status(500).json({ success: false, message: 'Error al actualizar estado' });
    }
  }

  // GET /agenda/horarios
  async obtenerHorarios(_req: Request, res: Response): Promise<void> {
    try {
      const horarios = await agendaService.obtenerHorariosDisponibles();
      res.json({ success: true, data: horarios });
    } catch (err) {
      console.error('[AgendaController.obtenerHorarios]', err);
      res.status(500).json({ success: false, message: 'Error al obtener horarios' });
    }
  }

  // GET /agenda/ocupacion?fecha=YYYY-MM-DD
  async obtenerOcupacion(req: Request, res: Response): Promise<void> {
    try {
      const fecha = req.query.fecha as string;
      if (!fecha) {
         res.status(400).json({ success: false, message: 'Falta la fecha' });
         return;
      }
      const ocupacion = await agendaService.obtenerOcupacionPorFecha(fecha);
      res.json({ success: true, data: ocupacion });
    } catch (err) {
      console.error('[AgendaController.obtenerOcupacion]', err);
      res.status(500).json({ success: false, message: 'Error al obtener ocupación' });
    }
  }

  // GET /agenda/excepciones?fecha_inicio=&fecha_fin=
  async obtenerExcepciones(req: Request, res: Response): Promise<void> {
    try {
      const excepciones = await agendaService.obtenerExcepciones(
        req.query.fecha_inicio as string | undefined,
        req.query.fecha_fin    as string | undefined
      );
      res.json({ success: true, data: excepciones });
    } catch (err) {
      console.error('[AgendaController.obtenerExcepciones]', err);
      res.status(500).json({ success: false, message: 'Error al obtener excepciones' });
    }
  }

// POST /agenda/citas
// http://localhost:5000/api/agenda/citas

/*{
  "servicio_id": 1,
  "fecha_propuesta": "2026-04-01",
  "hora_inicio": "10:00",
  "hora_fin": "11:30",
  "notas_cliente": "Servicio general"
}*/


 async crearCita(req: Request, res: Response) {
    try {
      const user = (req as any).user as JwtPayload;

      const {
        servicio_id,
        direccion_id,
        fecha_propuesta,
        hora_inicio,
        hora_fin,
        notas_cliente
      } = req.body;

      // Validación básica
      if (!servicio_id || !fecha_propuesta || !hora_inicio || !hora_fin) {
        return res.status(400).json({
          success: false,
          message: 'Datos incompletos'
        });
      }

      const cita = await agendaService.crearCita({
        cliente_id: user.id, // 👈 importante
        servicio_id,
        direccion_id,
        fecha_propuesta,
        hora_inicio,
        hora_fin,
        notas_cliente
      });

      res.status(201).json({
        success: true,
        data: cita
      });

    } catch (error) {
      console.error('[crearCita]', error);
      res.status(500).json({
        success: false,
        message: 'Error al crear cita'
      });
    }
  }



  async crearCitasLote(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user as JwtPayload;

    const { servicio_id, direccion_id } = req.body;

const citas = await agendaService.crearCitasLote({
  cliente_id: user.id, // 👈 desde token
  servicio_id,
  direccion_id
});

    res.status(201).json({
      success: true,
      total: citas.length,
      data: citas
    });

  } catch (err: any) {
  console.error('ERROR REAL:', err.message);
  console.error(err);

  res.status(500).json({
    success: false,
    message: err.message
  });
}
}
}


export const agendaController = new AgendaController();
  import { pool } from '../../config/database';
  import type {
    CitaDetalle,
    AgendaQueryParams,
    ActualizarEstadoBody,
    EstadoCita,
  } from './agenda.types';

  // ================================================================
  // AGENDA SERVICE
  // Toda la lógica de negocio y acceso a DB para citas
  // ================================================================

  export class AgendaService {
    

    // ── Listar citas para la agenda del vendedor ─────────────────
    async listarCitas(params: AgendaQueryParams): Promise<{ citas: CitaDetalle[]; total: number }> {
      const conditions: string[] = [];
      const values: unknown[] = [];
      let idx = 1;

      if (params.fecha_inicio) {
        conditions.push(`c.fecha_propuesta >= $${idx++}`);
        values.push(params.fecha_inicio);
      }
      if (params.fecha_fin) {
        conditions.push(`c.fecha_propuesta <= $${idx++}`);
        values.push(params.fecha_fin);
      }
      if (params.estado) {
        conditions.push(`c.estado = $${idx++}`);
        values.push(params.estado);
      }
      if (params.servicio_id) {
        conditions.push(`c.servicio_id = $${idx++}`);
        values.push(params.servicio_id);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const query = `
        SELECT
          c.id,
          c.fecha_propuesta,
          c.hora_inicio,
          c.hora_fin,
          c.estado,
          c.alerta_empalme,
          c.anticipo_pagado,
          c.notas_cliente,
          c.notas_vendedor,

          -- Cliente
          u.id            AS cliente_id,
          u.nombre        AS cliente_nombre,
          u.apellido      AS cliente_apellido,
          u.telefono      AS cliente_telefono,

          -- Servicio
          s.id            AS servicio_id,
          s.nombre        AS servicio_nombre,
          ts.nombre       AS tipo_servicio,
          ts.duracion_min,
          s.precio_base,

          -- Dirección (puede ser NULL)
          d.calle,
          d.numero_ext,
          d.colonia,
          d.ciudad,
          d.referencia,
          d.latitud,
          d.longitud

        FROM citas c
        JOIN usuarios    u  ON u.id  = c.cliente_id
        JOIN servicios   s  ON s.id  = c.servicio_id
        JOIN tipos_servicio ts ON ts.id = s.tipo_servicio_id
        LEFT JOIN direcciones d ON d.id = c.direccion_id
        ${whereClause}
        ORDER BY c.fecha_propuesta ASC, c.hora_inicio ASC
      `;

      const countQuery = `
        SELECT COUNT(*) AS total
        FROM citas c
        ${whereClause}
      `;

      const [result, countResult] = await Promise.all([
        pool.query(query, values),
        pool.query(countQuery, values),
      ]);

      const citas: CitaDetalle[] = result.rows.map((row) => ({
        id: row.id,
        fecha_propuesta: row.fecha_propuesta,
        hora_inicio: row.hora_inicio,
        hora_fin: row.hora_fin,
        estado: row.estado as EstadoCita,
        alerta_empalme: row.alerta_empalme,
        anticipo_pagado: parseFloat(row.anticipo_pagado),
        notas_cliente: row.notas_cliente,
        notas_vendedor: row.notas_vendedor,

        cliente_id: row.cliente_id,
        cliente_nombre: row.cliente_nombre,
        cliente_apellido: row.cliente_apellido,
        cliente_telefono: row.cliente_telefono,

        servicio_id: row.servicio_id,
        servicio_nombre: row.servicio_nombre,
        tipo_servicio: row.tipo_servicio,
        duracion_min: row.duracion_min,
        precio_base: parseFloat(row.precio_base),

        direccion: row.calle
          ? {
              calle: row.calle,
              numero_ext: row.numero_ext,
              colonia: row.colonia,
              ciudad: row.ciudad,
              referencia: row.referencia,
              latitud: row.latitud ? parseFloat(row.latitud) : null,
              longitud: row.longitud ? parseFloat(row.longitud) : null,
            }
          : null,
      }));

      return { citas, total: parseInt(countResult.rows[0].total, 10) };
    }

    // ── Obtener una cita por ID ───────────────────────────────────
    async obtenerCitaPorId(id: number): Promise<CitaDetalle | null> {
  const query = `
    SELECT
      c.*,
      u.id AS cliente_id, u.nombre AS cliente_nombre, u.apellido AS cliente_apellido, u.telefono AS cliente_telefono,
      s.id AS servicio_id, s.nombre AS servicio_nombre, ts.nombre AS tipo_servicio, ts.duracion_min, s.precio_base,
      d.calle, d.numero_ext, d.colonia, d.ciudad, d.referencia, d.latitud, d.longitud
    FROM citas c
    JOIN usuarios u ON u.id = c.cliente_id
    JOIN servicios s ON s.id = c.servicio_id
    JOIN tipos_servicio ts ON ts.id = s.tipo_servicio_id
    LEFT JOIN direcciones d ON d.id = c.direccion_id
    WHERE c.id = $1
  `;
  const { rows } = await pool.query(query, [id]);
  if (rows.length === 0) return null;

  const row = rows[0];

  return {
    id: row.id,
    fecha_propuesta: row.fecha_propuesta,
    hora_inicio: row.hora_inicio,
    hora_fin: row.hora_fin,
    estado: row.estado as EstadoCita,
    alerta_empalme: row.alerta_empalme,
    anticipo_pagado: parseFloat(row.anticipo_pagado),
    notas_cliente: row.notas_cliente,
    notas_vendedor: row.notas_vendedor,

    cliente_id: row.cliente_id,
    cliente_nombre: row.cliente_nombre,
    cliente_apellido: row.cliente_apellido,
    cliente_telefono: row.cliente_telefono,

    servicio_id: row.servicio_id,
    servicio_nombre: row.servicio_nombre,
    tipo_servicio: row.tipo_servicio,
    duracion_min: row.duracion_min,
    precio_base: parseFloat(row.precio_base),

    direccion: row.calle
      ? {
          calle: row.calle,
          numero_ext: row.numero_ext,
          colonia: row.colonia,
          ciudad: row.ciudad,
          referencia: row.referencia,
          latitud: row.latitud ? parseFloat(row.latitud) : null,
          longitud: row.longitud ? parseFloat(row.longitud) : null,
        }
      : null,
  };
}

    // ── Actualizar estado de una cita ────────────────────────────
    async actualizarEstado(
      citaId: number,
      body: ActualizarEstadoBody,
      vendedorId: number
    ): Promise<CitaDetalle | null> {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // Obtener estado anterior
        const { rows } = await client.query(
          'SELECT estado FROM citas WHERE id = $1',
          [citaId]
        );
        if (rows.length === 0) {
          await client.query('ROLLBACK');
          return null;
        }
        const estadoAnterior: string = rows[0].estado;

        // Actualizar cita
        const updateFields: string[] = ['estado = $1', 'updated_at = NOW()'];
        const updateValues: unknown[] = [body.estado];
        let pIdx = 2;

        if (body.notas_vendedor !== undefined) {
          updateFields.push(`notas_vendedor = $${pIdx++}`);
          updateValues.push(body.notas_vendedor);
        }

        updateValues.push(citaId);
        await client.query(
          `UPDATE citas SET ${updateFields.join(', ')} WHERE id = $${pIdx}`,
          updateValues
        );

        // Registrar historial
        await client.query(
          `INSERT INTO citas_historial (cita_id, estado_anterior, estado_nuevo, usuario_id)
          VALUES ($1, $2, $3, $4)`,
          [citaId, estadoAnterior, body.estado, vendedorId]
        );

        await client.query('COMMIT');

        return this.obtenerCitaPorId(citaId);
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    // ── Citas del día (resumen rápido) ───────────────────────────
    async citasHoy(): Promise<CitaDetalle[]> {
      const hoy = new Date().toISOString().split('T')[0];
      const { citas } = await this.listarCitas({
        fecha_inicio: hoy,
        fecha_fin: hoy,
      });
      return citas;
    }

    // ── Verificar empalmes en un rango horario ───────────────────
    async verificarEmpalme(
      fecha: string,
      horaInicio: string,
      horaFin: string,
      excludeCitaId?: number
    ): Promise<boolean> {
      const query = `
        SELECT COUNT(*) AS total
        FROM citas
        WHERE fecha_propuesta = $1
          AND estado NOT IN ('cancelada', 'completada')
          AND hora_inicio < $3
          AND hora_fin   > $2
          ${excludeCitaId ? 'AND id != $4' : ''}
      `;
      const values: unknown[] = [fecha, horaInicio, horaFin];
      if (excludeCitaId) values.push(excludeCitaId);

      const { rows } = await pool.query(query, values);
      return parseInt(rows[0].total, 10) > 0;
    }

    // ── Horarios disponibles ─────────────────────────────────────
    async obtenerHorariosDisponibles() {
      const { rows } = await pool.query(
        `SELECT id, dia_semana, hora_inicio, hora_fin, activo
        FROM horarios_disponibles
        WHERE activo = TRUE
        ORDER BY dia_semana, hora_inicio`
      );
      return rows;
    }

    // ── Excepciones (días bloqueados) ────────────────────────────
    async obtenerExcepciones(fechaInicio?: string, fechaFin?: string) {
      const conditions: string[] = [];
      const values: unknown[] = [];
      let idx = 1;

      if (fechaInicio) { conditions.push(`fecha >= $${idx++}`); values.push(fechaInicio); }
      if (fechaFin)    { conditions.push(`fecha <= $${idx++}`); values.push(fechaFin); }

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const { rows } = await pool.query(
        `SELECT * FROM horarios_excepciones ${where} ORDER BY fecha`,
        values
      );
      return rows;
    }


    /// Crear nueva cita (reserva) ─────────────────────────────────
    async crearCita(data: {
    cliente_id: number;
    servicio_id: number;
    direccion_id?: number;
    fecha_propuesta: string;
    hora_inicio: string;
    hora_fin: string;
    notas_cliente?: string;
  }) {
    // Verificar empalme
    const hayEmpalme = await this.verificarEmpalme(
      data.fecha_propuesta,
      data.hora_inicio,
      data.hora_fin
    );

    const { rows } = await pool.query(
      `INSERT INTO citas (
        cliente_id,
        servicio_id,
        direccion_id,
        fecha_propuesta,
        hora_inicio,
        hora_fin,
        notas_cliente,
        alerta_empalme
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *`,
      [
        data.cliente_id,
        data.servicio_id,
        data.direccion_id || null,
        data.fecha_propuesta,
        data.hora_inicio,
        data.hora_fin,
        data.notas_cliente || null,
        hayEmpalme
      ]
    );

    return rows[0];
  }
    


  async crearCitasLote(data: {
    cliente_id: number;
    servicio_id: number;
    direccion_id?: number;
  }) {

    const citasCreadas = [];

    const hoy = new Date();

    for (let semana = 0; semana < 5; semana++) {
      for (let i = 0; i < 10; i++) {

        const fecha = new Date(hoy);
        fecha.setDate(hoy.getDate() + (semana * 7) + (i * 2)); // separa días

        const fechaStr = fecha.toISOString().split('T')[0];

        const hora_inicio = i === 0 ? '10:00' : '12:00';
        const hora_fin    = i === 0 ? '11:00' : '13:00';

        const hayEmpalme = await this.verificarEmpalme(
          fechaStr,
          hora_inicio,
          hora_fin
        );

        const { rows } = await pool.query(
          `INSERT INTO citas (
            cliente_id,
            servicio_id,
            direccion_id,
            fecha_propuesta,
            hora_inicio,
            hora_fin,
            notas_cliente,
            alerta_empalme
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          RETURNING *`,
          [
            data.cliente_id,
            data.servicio_id,
            data.direccion_id || null,
            fechaStr,
            hora_inicio,
            hora_fin,
            'Cita generada automáticamente',
            hayEmpalme
          ]
        );

        citasCreadas.push(rows[0]);
      }
    }

    return citasCreadas;
  } 

  // ── Ocupación para una fecha (para el cliente) ──────────────────
  async obtenerOcupacionPorFecha(fecha: string): Promise<{ hora_inicio: string; hora_fin: string }[]> {
    const query = `
      SELECT hora_inicio, hora_fin
      FROM citas
      WHERE fecha_propuesta = $1
        AND estado NOT IN ('cancelada', 'completada')
    `;
    const { rows } = await pool.query(query, [fecha]);
    return rows;
  }
}

export const agendaService = new AgendaService();
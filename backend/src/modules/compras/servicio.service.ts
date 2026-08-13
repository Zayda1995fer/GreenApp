import { pool } from '../../config/database';
import { Servicio, TipoServicio } from './compras.types';
import { ServiciosFiltrosDto } from './compras.dto';

export class ServicioService {

  // ── Listar servicios con filtros y paginación ────────────────
  async getServicios(
    filtros: ServiciosFiltrosDto
  ): Promise<{ servicios: Servicio[]; total: number }> {
    const {
      tipo_servicio_id, min_precio, max_precio,
      search, page = 1, limit = 12,
    } = filtros;

    const conditions: string[] = [
      's.activo = true',
      's.deleted_at IS NULL',
    ];
    const params: any[] = [];
    let idx = 1;

    if (tipo_servicio_id !== undefined) {
      conditions.push(`s.tipo_servicio_id = $${idx++}`);
      params.push(tipo_servicio_id);
    }
    if (min_precio !== undefined) {
      conditions.push(`s.precio_base >= $${idx++}`);
      params.push(min_precio);
    }
    if (max_precio !== undefined) {
      conditions.push(`s.precio_base <= $${idx++}`);
      params.push(max_precio);
    }
    if (search) {
      conditions.push(`(s.nombre ILIKE $${idx} OR s.descripcion ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    const where  = `WHERE ${conditions.join(' AND ')}`;
    const offset = (page - 1) * limit;

    const countQuery = `SELECT COUNT(*) FROM servicios s ${where}`;

    const dataQuery = `
      SELECT
        s.*,
        ts.nombre      AS tipo_nombre,
        ts.duracion_min,
        ts.icono_url   AS tipo_icono_url,
        (
          SELECT json_agg(
            json_build_object(
              'id',           si.id,
              'url',          si.url,
              'es_principal', si.es_principal,
              'orden',        si.orden
            ) ORDER BY si.es_principal DESC, si.orden ASC
          )
          FROM servicio_imagenes si
          WHERE si.servicio_id = s.id
        ) AS imagenes
      FROM servicios s
      JOIN tipos_servicio ts ON ts.id = s.tipo_servicio_id
      ${where}
      ORDER BY s.calificacion_prom DESC, s.created_at DESC
      LIMIT $${idx} OFFSET $${idx + 1}
    `;

    const [countRes, dataRes] = await Promise.all([
      pool.query(countQuery, params),
      pool.query(dataQuery, [...params, limit, offset]),
    ]);

    return {
      servicios: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
    };
  }

  // ── Servicio por ID ──────────────────────────────────────────
  async getServicioById(id: number): Promise<Servicio | null> {
    const result = await pool.query(`
      SELECT
        s.*,
        ts.nombre      AS tipo_nombre,
        ts.duracion_min,
        ts.icono_url   AS tipo_icono_url,
        (
          SELECT json_agg(
            json_build_object(
              'id',           si.id,
              'url',          si.url,
              'es_principal', si.es_principal,
              'orden',        si.orden
            ) ORDER BY si.es_principal DESC, si.orden ASC
          )
          FROM servicio_imagenes si
          WHERE si.servicio_id = s.id
        ) AS imagenes
      FROM servicios s
      JOIN tipos_servicio ts ON ts.id = s.tipo_servicio_id
      WHERE s.id = $1 AND s.activo = true AND s.deleted_at IS NULL
    `, [id]);

    return result.rows[0] ?? null;
  }

  // ── Tipos de servicio para filtros del frontend ──────────────
  async getTiposServicio(): Promise<TipoServicio[]> {
    const result = await pool.query(
      'SELECT * FROM tipos_servicio WHERE activo = true ORDER BY nombre ASC'
    );
    return result.rows;
  }
}
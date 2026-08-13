import { Request, Response } from "express";
import { pool } from "../../config/database";

// ── GET /api/pagos ────────────────────────────────────────────
// Lista todos los pagos con datos de la orden y cliente
export const getPagos = async (req: Request, res: Response) => {
  try {
    const { estado, metodo, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const condiciones: string[] = [];
    const valores:     any[]    = [];
    let idx = 1;

    if (estado) {
      condiciones.push(`p.estado = $${idx++}`);
      valores.push(estado);
    }
    if (metodo) {
      condiciones.push(`p.metodo = $${idx++}`);
      valores.push(metodo);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";

    const result = await pool.query(
      `SELECT
        p.id,
        p.orden_id,
        p.tipo,
        p.monto,
        p.metodo,
        p.referencia,
        p.estado,
        p.created_at,
        o.cliente_id,
        o.total        AS orden_total,
        o.estado       AS orden_estado,
        u.nombre       AS cliente_nombre,
        u.apellido     AS cliente_apellido,
        u.email        AS cliente_email
       FROM pagos p
       JOIN ordenes o ON o.id = p.orden_id
       JOIN usuarios u ON u.id = o.cliente_id
       ${where}
       ORDER BY p.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...valores, Number(limit), offset]
    );

    // Total para paginación
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM pagos p ${where}`,
      valores
    );

    const total      = Number(countResult.rows[0].count);
    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      success: true,
      data:    result.rows,
      pagination: { page: Number(page), totalPages, total },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ── GET /api/pagos/:id ────────────────────────────────────────
export const getPagoById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
        p.*,
        o.cliente_id,
        o.subtotal     AS orden_subtotal,
        o.impuestos    AS orden_impuestos,
        o.total        AS orden_total,
        o.estado       AS orden_estado,
        o.notas        AS orden_notas,
        o.created_at   AS orden_fecha,
        u.nombre       AS cliente_nombre,
        u.apellido     AS cliente_apellido,
        u.email        AS cliente_email,
        u.telefono     AS cliente_telefono
       FROM pagos p
       JOIN ordenes o ON o.id = p.orden_id
       JOIN usuarios u ON u.id = o.cliente_id
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: "Pago no encontrado" });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ── PATCH /api/pagos/:id ──────────────────────────────────────
// Actualiza estado del pago y opcionalmente la referencia
export const actualizarEstadoPago = async (req: Request, res: Response) => {
  try {
    const { id }                    = req.params;
    const { estado, referencia }    = req.body;

    const estadosValidos = ["pendiente", "completado", "fallido", "reembolsado"];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        error: `Estado inválido. Debe ser: ${estadosValidos.join(", ")}`,
      });
    }

    const result = await pool.query(
      `UPDATE pagos
       SET estado     = $1,
           referencia = COALESCE($2, referencia)
       WHERE id = $3
       RETURNING *`,
      [estado, referencia ?? null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: "Pago no encontrado" });
    }

    // Si el pago se completó, actualizar también el estado de la orden
    if (estado === "completado") {
      await pool.query(
        `UPDATE ordenes SET estado = 'pagada' WHERE id = $1`,
        [result.rows[0].orden_id]
      );
    }

    if (estado === "fallido") {
      await pool.query(
        `UPDATE ordenes SET estado = 'cancelada' WHERE id = $1`,
        [result.rows[0].orden_id]
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
// solicitudes.repository.ts
import { pool } from "../../config/database";
import { CreateSolicitudDto } from "./dto/create-solicitud.dto";

export const createSolicitud = async (
  clienteId: number,
  data: CreateSolicitudDto
) => {
  const query = `
    INSERT INTO solicitudes_producto
    (cliente_id, nombre_producto, cantidad, fecha_deseada, telefono_contacto, datos_adicionales)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `;

  const values = [
    clienteId,
    data.nombre_producto,
    data.cantidad || 1,
    data.fecha_deseada || null,
    data.telefono_contacto,
    data.datos_adicionales || null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

export const getTodasLasSolicitudes = async () => {
  const query = `
    SELECT s.*, u.nombre, u.apellido, u.email
    FROM solicitudes_producto s
    LEFT JOIN usuarios u ON s.cliente_id = u.id
    ORDER BY s.created_at DESC;
  `;
  const result = await pool.query(query);
  return result.rows;
};

export const actualizarEstadoSolicitud = async (id: number, estado: string) => {
  const query = `
    UPDATE solicitudes_producto
    SET estado = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING *;
  `;
  const result = await pool.query(query, [estado, id]);
  return result.rows[0];
};
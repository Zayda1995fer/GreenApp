import { Request, Response } from "express";
import { pool } from "../../config/database";

export const getUsuarios = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.nombre, u.apellido, u.email, r.nombre as rol, r.id as rol_id
       FROM usuarios u
       JOIN roles r ON u.rol_id = r.id
       ORDER BY u.id ASC`
    );
    res.json(result.rows);
  } catch (error: any) {
    console.error("Error al obtener usuarios:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

export const getRoles = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`SELECT id, nombre FROM roles ORDER BY id ASC`);
    res.json(result.rows);
  } catch (error: any) {
    console.error("Error al obtener roles:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

export const updateUsuarioRole = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { rol_id } = req.body;

    if (!rol_id) {
      return res.status(400).json({ error: "Se requiere rol_id" });
    }

    const result = await pool.query(
      `UPDATE usuarios SET rol_id = $1 WHERE id = $2 RETURNING id`,
      [rol_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json({ message: "Rol actualizado exitosamente" });
  } catch (error: any) {
    console.error("Error al actualizar rol de usuario:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

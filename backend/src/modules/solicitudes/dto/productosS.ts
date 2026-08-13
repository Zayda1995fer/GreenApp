// src/services/productoService.ts
  import { pool } from '../../../config/database';

export interface ProductoInput {
  subcategoria_id: number;
  nombre: string;
  descripcion?: string;
  precio: number;
  precio_mayoreo?: number;
  tamano?: string;
  unidad_medida?: string;
  admite_servicio?: boolean;
}

export class ProductoService {
  // Crear producto con stock 0
  async crearProductoConStockCero(data: ProductoInput): Promise<number> {
    const {
      subcategoria_id,
      nombre,
      descripcion,
      precio,
      precio_mayoreo,
      tamano,
      unidad_medida,
      admite_servicio,
    } = data;

    // Insertar producto
    const productoResult = await pool.query(
      `INSERT INTO productos
        (subcategoria_id, nombre, descripcion, precio, precio_mayoreo, tamano, unidad_medida, admite_servicio)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING id`,
      [
        subcategoria_id,
        nombre,
        descripcion || "",
        precio,
        precio_mayoreo || null,
        tamano || null,
        unidad_medida || null,
        admite_servicio || false,
      ]
    );

    const productoId = productoResult.rows[0].id;

    // Crear inventario con stock 0
    await pool.query(
      `INSERT INTO inventario (producto_id, stock_disponible, stock_minimo, unidad)
       VALUES ($1, 0, 5, 'pieza')`,
      [productoId]
    );

    return productoId;
  }

  // Obtener producto por ID (ya lo tenías)
  async getProductoById(id: number) {
    const result = await pool.query(
      `
      SELECT
        p.*,
        sc.nombre AS subcategoria_nombre,
        sc.categoria_id,
        c.nombre AS categoria_nombre,
        inv.stock_disponible,
        inv.stock_minimo,
        inv.unidad,
        (
          SELECT json_agg(
            json_build_object(
              'id', pi2.id,
              'url', pi2.url,
              'es_principal', pi2.es_principal,
              'orden', pi2.orden
            ) ORDER BY pi2.es_principal DESC, pi2.orden ASC
          )
          FROM producto_imagenes pi2
          WHERE pi2.producto_id = p.id
        ) AS imagenes
      FROM productos p
      JOIN subcategorias sc ON sc.id = p.subcategoria_id
      JOIN categorias c ON c.id = sc.categoria_id
      LEFT JOIN inventario inv ON inv.producto_id = p.id
      WHERE p.id = $1 AND p.activo = true AND p.deleted_at IS NULL
      `,
      [id]
    );

    return result.rows[0] ?? null;
  }
}

export const productoService = new ProductoService();
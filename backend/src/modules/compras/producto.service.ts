import { pool } from '../../config/database';
import { Producto, Inventario } from './compras.types';
import { ProductosFiltrosDto } from './compras.dto';

export class ProductoService {


  

  // ── Listar productos con filtros y paginación ────────────────
  async getProductos(
    filtros: ProductosFiltrosDto
  ): Promise<{ productos: Producto[]; total: number }> {
    const {
      categoria_id, subcategoria_id,
      min_precio, max_precio,
      admite_servicio, en_stock,
      search, page = 1, limit = 12,
    } = filtros;

    const conditions: string[] = [
      'p.activo = true',
      'p.deleted_at IS NULL',
    ];
    const params: any[] = [];
    let idx = 1;

    if (subcategoria_id !== undefined) {
      conditions.push(`p.subcategoria_id = $${idx++}`);
      params.push(subcategoria_id);
    }
    if (categoria_id !== undefined) {
      conditions.push(`sc.categoria_id = $${idx++}`);
      params.push(categoria_id);
    }
    if (min_precio !== undefined) {
      conditions.push(`p.precio >= $${idx++}`);
      params.push(min_precio);
    }
    if (max_precio !== undefined) {
      conditions.push(`p.precio <= $${idx++}`);
      params.push(max_precio);
    }
    if (admite_servicio !== undefined) {
      conditions.push(`p.admite_servicio = $${idx++}`);
      params.push(admite_servicio);
    }
    if (en_stock) {
      conditions.push(`COALESCE(inv.stock_disponible, 0) > 0`);
    }
    if (search) {
      conditions.push(`(p.nombre ILIKE $${idx} OR p.descripcion ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    const where  = `WHERE ${conditions.join(' AND ')}`;
    const offset = (page - 1) * limit;

    const countQuery = `
      SELECT COUNT(DISTINCT p.id)
      FROM productos p
      JOIN subcategorias sc ON sc.id = p.subcategoria_id
      LEFT JOIN inventario inv ON inv.producto_id = p.id
      ${where}
    `;

    const dataQuery = `
      SELECT
        p.*,
        sc.nombre      AS subcategoria_nombre,
        sc.categoria_id,
        c.nombre       AS categoria_nombre,
        inv.stock_disponible,
        inv.stock_minimo,
        inv.unidad,
        (
          SELECT json_agg(
            json_build_object(
              'id',           pi2.id,
              'url',          pi2.url,
              'es_principal', pi2.es_principal,
              'orden',        pi2.orden
            ) ORDER BY pi2.es_principal DESC, pi2.orden ASC
          )
          FROM producto_imagenes pi2
          WHERE pi2.producto_id = p.id
        ) AS imagenes
      FROM productos p
      JOIN subcategorias sc ON sc.id = p.subcategoria_id
      JOIN categorias    c  ON c.id  = sc.categoria_id
      LEFT JOIN inventario inv ON inv.producto_id = p.id
      ${where}
      ORDER BY p.created_at DESC
      LIMIT $${idx} OFFSET $${idx + 1}
    `;

    const [countRes, dataRes] = await Promise.all([
      pool.query(countQuery, params),
      pool.query(dataQuery, [...params, limit, offset]),
    ]);

    return {
      productos: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
    };
  }

  // ── Producto por ID ──────────────────────────────────────────
  async getProductoById(id: number): Promise<Producto | null> {
    const result = await pool.query(`
      SELECT
        p.*,
        sc.nombre      AS subcategoria_nombre,
        sc.categoria_id,
        c.nombre       AS categoria_nombre,
        inv.stock_disponible,
        inv.stock_minimo,
        inv.unidad,
        (
          SELECT json_agg(
            json_build_object(
              'id',           pi2.id,
              'url',          pi2.url,
              'es_principal', pi2.es_principal,
              'orden',        pi2.orden
            ) ORDER BY pi2.es_principal DESC, pi2.orden ASC
          )
          FROM producto_imagenes pi2
          WHERE pi2.producto_id = p.id
        ) AS imagenes
      FROM productos p
      JOIN subcategorias sc ON sc.id = p.subcategoria_id
      JOIN categorias    c  ON c.id  = sc.categoria_id
      LEFT JOIN inventario inv ON inv.producto_id = p.id
      WHERE p.id = $1 AND p.activo = true AND p.deleted_at IS NULL
    `, [id]);

    return result.rows[0] ?? null;
  }

  // ── Stock actual de un producto ──────────────────────────────
  async getStock(productoId: number): Promise<Inventario | null> {
    const result = await pool.query(
      'SELECT * FROM inventario WHERE producto_id = $1',
      [productoId]
    );
    return result.rows[0] ?? null;
  }

  // ── Decrementar stock + registrar movimiento (requiere client de transacción) ──
  async decrementarStock(
    productoId: number,
    cantidad: number,
    ordenId: number,
    usuarioId: number,
    client: any,
  ): Promise<void> {
    const invResult = await client.query(`
      UPDATE inventario
      SET stock_disponible  = stock_disponible - $1,
          ultima_actualizacion = NOW()
      WHERE producto_id = $2
        AND stock_disponible >= $1
      RETURNING stock_disponible
    `, [cantidad, productoId]);

    if (!invResult.rows.length) {
      const check = await client.query(
        'SELECT stock_disponible FROM inventario WHERE producto_id = $1',
        [productoId]
      );
      const disponible = check.rows[0]?.stock_disponible ?? 0;
      throw new Error(
        `Stock insuficiente para el producto ID ${productoId}. Disponible: ${disponible}, solicitado: ${cantidad}`
      );
    }

    await client.query(`
      INSERT INTO inventario_movimientos
        (producto_id, tipo, cantidad, motivo, referencia_id, usuario_id)
      VALUES ($1, 'salida', $2, 'Agregado al carrito', $3, $4)
    `, [productoId, cantidad, ordenId, usuarioId]);
  }

  // ── Incrementar stock + registrar movimiento (requiere client de transacción) ──
  async incrementarStock(
    productoId: number,
    cantidad: number,
    ordenId: number,
    usuarioId: number,
    client: any,
    motivo = 'Devuelto al inventario',
  ): Promise<void> {
    await client.query(`
      UPDATE inventario
      SET stock_disponible  = stock_disponible + $1,
          ultima_actualizacion = NOW()
      WHERE producto_id = $2
    `, [cantidad, productoId]);

    await client.query(`
      INSERT INTO inventario_movimientos
        (producto_id, tipo, cantidad, motivo, referencia_id, usuario_id)
      VALUES ($1, 'entrada', $2, $3, $4, $5)
    `, [productoId, cantidad, motivo, ordenId, usuarioId]);
  }


}
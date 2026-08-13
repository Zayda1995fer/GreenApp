import { pool } from '../../config/database';
import { FiltrosInventario, InventarioItem, MovimientoInventario } from './inventario.types';

export class InventarioService {
  // ── Listar inventario principal ────────────────────────────────
  async listarInventario(
    filtros: FiltrosInventario
  ): Promise<{ items: InventarioItem[]; total: number }> {
    const { page = 1, limit = 15, search, stock_bajo } = filtros;
    
    const conditions: string[] = ['p.activo = true', 'p.deleted_at IS NULL'];
    const params: any[] = [];
    let idx = 1;

    // Solo productos que aplican para inventario o simplemente todos los productos
    // Si queremos excluir servicios puros, podemos agregar condición `p.admite_servicio = false`
    // pero algunos servicios pueden tener stock. Dejaremos todos los que tengan registro en inventario.
    
    if (search) {
      conditions.push(`(p.nombre ILIKE $${idx} OR p.descripcion ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    if (stock_bajo) {
      conditions.push(`inv.stock_disponible <= inv.stock_minimo`);
    }

    const where = `WHERE ${conditions.join(' AND ')} AND inv.producto_id IS NOT NULL`;
    const offset = (page - 1) * limit;

    const countQuery = `
      SELECT COUNT(DISTINCT p.id)
      FROM productos p
      JOIN inventario inv ON inv.producto_id = p.id
      ${where}
    `;

    const dataQuery = `
      SELECT
        p.id AS producto_id,
        p.nombre,
        inv.stock_disponible,
        inv.stock_minimo,
        inv.unidad,
        inv.ultima_actualizacion,
        c.nombre AS categoria_nombre
      FROM productos p
      JOIN inventario inv ON inv.producto_id = p.id
      LEFT JOIN subcategorias sc ON p.subcategoria_id = sc.id
      LEFT JOIN categorias c ON sc.categoria_id = c.id
      ${where}
      ORDER BY p.nombre ASC
      LIMIT $${idx} OFFSET $${idx + 1}
    `;

    const [countRes, dataRes] = await Promise.all([
      pool.query(countQuery, params),
      pool.query(dataQuery, [...params, limit, offset]),
    ]);

    return {
      items: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
    };
  }

  // ── Listar movimientos de un producto ─────────────────────────
  async obtenerMovimientos(producto_id: number): Promise<MovimientoInventario[]> {
    const result = await pool.query(`
      SELECT 
        im.*,
        u.nombre AS usuario_nombre,
        u.apellido AS usuario_apellido
      FROM inventario_movimientos im
      LEFT JOIN usuarios u ON im.usuario_id = u.id
      WHERE im.producto_id = $1
      ORDER BY im.created_at DESC
    `, [producto_id]);

    return result.rows;
  }

  // ── Ajustar stock manual (Entrada o Salida) ────────────────────
  async ajustarStock(
    producto_id: number,
    tipo: 'entrada' | 'salida',
    cantidad: number,
    motivo: string,
    usuario_id: number
  ): Promise<InventarioItem | null> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Verificar que el producto exista en inventario
      const checkInventario = await client.query(
        'SELECT stock_disponible FROM inventario WHERE producto_id = $1',
        [producto_id]
      );

      if (checkInventario.rowCount === 0) {
        throw new Error('El producto no tiene un registro de inventario.');
      }

      const stockActual = checkInventario.rows[0].stock_disponible;

      if (tipo === 'salida' && stockActual < cantidad) {
        throw new Error(`Stock insuficiente. Disponible: ${stockActual}, solicitado: ${cantidad}`);
      }

      const operacion = tipo === 'entrada' ? '+' : '-';

      // Actualizar stock
      await client.query(`
        UPDATE inventario
        SET stock_disponible = stock_disponible ${operacion} $1,
            ultima_actualizacion = NOW()
        WHERE producto_id = $2
      `, [cantidad, producto_id]);

      // Registrar movimiento
      await client.query(`
        INSERT INTO inventario_movimientos
          (producto_id, tipo, cantidad, motivo, usuario_id)
        VALUES ($1, $2, $3, $4, $5)
      `, [producto_id, tipo, cantidad, motivo, usuario_id]);

      await client.query('COMMIT');

      // Devolver el ítem actualizado
      const result = await client.query(`
        SELECT
          p.id AS producto_id,
          p.nombre,
          inv.stock_disponible,
          inv.stock_minimo,
          inv.unidad,
          inv.ultima_actualizacion
        FROM productos p
        JOIN inventario inv ON inv.producto_id = p.id
        WHERE p.id = $1
      `, [producto_id]);

      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // ── Crear nuevo producto y su inventario inicial ──────────────
  async crearProductoConInventario(
    body: any,
    usuario_id: number
  ): Promise<any> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // 1. Insertar el producto
      const productoResult = await client.query(`
        INSERT INTO productos (
          subcategoria_id, nombre, descripcion, precio, 
          precio_mayoreo, tamano, unidad_medida, admite_servicio, activo
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, TRUE))
        RETURNING id
      `, [
        body.subcategoria_id,
        body.nombre,
        body.descripcion || null,
        body.precio,
        body.precio_mayoreo || null,
        body.tamano || null,
        body.unidad_medida || null,
        body.admite_servicio || false,
        body.activo
      ]);

      const productoId = productoResult.rows[0].id;

      // 2. Insertar su inventario inicial
      const stockInicial = parseInt(body.stock_inicial) || 0;
      const stockMinimo = parseInt(body.stock_minimo) || 5;
      const unidad = body.unidad_inventario || 'pieza';

      await client.query(`
        INSERT INTO inventario (
          producto_id, stock_disponible, stock_minimo, unidad
        ) VALUES ($1, $2, $3, $4)
      `, [productoId, stockInicial, stockMinimo, unidad]);

      // 3. Registrar el movimiento inicial
      await client.query(`
        INSERT INTO inventario_movimientos
          (producto_id, tipo, cantidad, motivo, usuario_id)
        VALUES ($1, 'entrada', $2, 'Inventario inicial del nuevo producto', $3)
      `, [productoId, stockInicial, usuario_id]);

      // 4. Insertar imagen principal si se proporcionó una URL
      if (body.imagen_url) {
        await client.query(`
          INSERT INTO producto_imagenes (producto_id, url, es_principal, orden)
          VALUES ($1, $2, true, 0)
        `, [productoId, body.imagen_url]);
      }

      await client.query('COMMIT');
      
      return { producto_id: productoId, nombre: body.nombre, stock: stockInicial, imagen_url: body.imagen_url || null };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export const inventarioService = new InventarioService();

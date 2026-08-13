import { pool } from '../../config/database';
import { Orden, EstadoOrden } from './compras.types';
import {
  AgregarProductoCarritoDto,
  AgregarServicioCarritoDto,
  ActualizarCantidadDto,
  ConfirmarOrdenDto,
  ActualizarEstadoOrdenDto,
} from './compras.dto';
import { ProductoService } from './producto.service';
import { ServicioService } from './servicio.service';

const productoService = new ProductoService();
const servicioService = new ServicioService();

// ================================================================
// FUNCIONES PRIVADAS DE APOYO
// ================================================================

/**
 * Recalcula subtotal, impuestos (16% IVA) y total de una orden
 * y persiste los valores en la BD. Debe ejecutarse dentro de una transacción.
 */
async function recalcularTotales(ordenId: number, client: any): Promise<void> {
  const result = await client.query(`
    SELECT
      COALESCE((SELECT SUM(subtotal) FROM orden_productos WHERE orden_id = $1), 0) AS total_productos,
      COALESCE((SELECT SUM(subtotal) FROM orden_servicios  WHERE orden_id = $1), 0) AS total_servicios
  `, [ordenId]);

  const subtotal  = parseFloat(result.rows[0].total_productos) + parseFloat(result.rows[0].total_servicios);
  const impuestos = parseFloat((subtotal * 0.16).toFixed(2));
  const total     = parseFloat((subtotal + impuestos).toFixed(2));

  await client.query(`
    UPDATE ordenes
    SET subtotal = $1, impuestos = $2, total = $3, updated_at = NOW()
    WHERE id = $4
  `, [subtotal, impuestos, total, ordenId]);
}

/**
 * Obtiene una orden completa con todos sus ítems (productos + servicios).
 * Puede recibir un client de transacción o usar el pool directamente.
 */
async function fetchOrdenCompleta(ordenId: number, db: any = pool): Promise<Orden | null> {
  const ordenRes = await db.query('SELECT * FROM ordenes WHERE id = $1', [ordenId]);
  if (!ordenRes.rows.length) return null;

  const [productosRes, serviciosRes] = await Promise.all([
    db.query(`
      SELECT
        op.*,
        p.nombre        AS producto_nombre,
        p.tamano,
        p.unidad_medida,
        (
          SELECT url FROM producto_imagenes
          WHERE producto_id = p.id AND es_principal = true
          LIMIT 1
        ) AS imagen_url
      FROM orden_productos op
      JOIN productos p ON p.id = op.producto_id
      WHERE op.orden_id = $1
    `, [ordenId]),
    db.query(`
      SELECT
        os.*,
        s.nombre        AS servicio_nombre,
        ts.duracion_min,
        (
          SELECT url FROM servicio_imagenes
          WHERE servicio_id = s.id AND es_principal = true
          LIMIT 1
        ) AS imagen_url
      FROM orden_servicios os
      JOIN servicios      s  ON s.id  = os.servicio_id
      JOIN tipos_servicio ts ON ts.id = s.tipo_servicio_id
      WHERE os.orden_id = $1
    `, [ordenId]),
  ]);

  return {
    ...ordenRes.rows[0],
    productos: productosRes.rows,
    servicios: serviciosRes.rows,
  };
}

// ================================================================
// CARRITO SERVICE
// ================================================================
export class CarritoService {

  /** Devuelve el carrito activo del cliente o crea uno nuevo */
  async getCarrito(clienteId: number): Promise<Orden> {
    let result = await pool.query(`
      SELECT * FROM ordenes
      WHERE cliente_id = $1 AND estado = 'carrito'
      ORDER BY created_at DESC
      LIMIT 1
    `, [clienteId]);

    if (!result.rows.length) {
      result = await pool.query(
        `INSERT INTO ordenes (cliente_id, estado) VALUES ($1, 'carrito') RETURNING *`,
        [clienteId]
      );
    }

    return (await fetchOrdenCompleta(result.rows[0].id)) as Orden;
  }

  // ── Agregar producto ─────────────────────────────────────────
  async agregarProducto(clienteId: number, dto: AgregarProductoCarritoDto): Promise<Orden> {
    const { producto_id, cantidad } = dto;

    const producto = await productoService.getProductoById(producto_id);
    if (!producto) throw new Error('Producto no encontrado');

    const stock = await productoService.getStock(producto_id);
    if (!stock || stock.stock_disponible < cantidad) {
      throw new Error(
        `Stock insuficiente. Disponible: ${stock?.stock_disponible ?? 0}, solicitado: ${cantidad}`
      );
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const carrito = await this.getCarrito(clienteId);

      const existente = await client.query(
        'SELECT * FROM orden_productos WHERE orden_id = $1 AND producto_id = $2',
        [carrito.id, producto_id]
      );

      if (existente.rows.length) {
        // Ya está en el carrito — sumar cantidad
        const nuevaCantidad = existente.rows[0].cantidad + cantidad;

        // Verificar stock para la cantidad adicional solamente
        if (stock.stock_disponible < cantidad) {
          throw new Error(`Solo hay ${stock.stock_disponible} unidades adicionales disponibles`);
        }

        const nuevoSubtotal = (nuevaCantidad * parseFloat(producto.precio.toString())).toFixed(2);
        await client.query(`
          UPDATE orden_productos
          SET cantidad = $1, subtotal = $2
          WHERE orden_id = $3 AND producto_id = $4
        `, [nuevaCantidad, nuevoSubtotal, carrito.id, producto_id]);
      } else {
        // Ítem nuevo
        const subtotal = (cantidad * parseFloat(producto.precio.toString())).toFixed(2);
        await client.query(`
          INSERT INTO orden_productos (orden_id, producto_id, cantidad, precio_unitario, subtotal)
          VALUES ($1, $2, $3, $4, $5)
        `, [carrito.id, producto_id, cantidad, producto.precio, subtotal]);
      }

      // Descontar del inventario y registrar movimiento
      await productoService.decrementarStock(producto_id, cantidad, carrito.id, clienteId, client);
      await recalcularTotales(carrito.id, client);

      await client.query('COMMIT');
      return (await fetchOrdenCompleta(carrito.id)) as Orden;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ── Agregar servicio ─────────────────────────────────────────
  async agregarServicio(clienteId: number, dto: AgregarServicioCarritoDto): Promise<Orden> {
    const { servicio_id, cantidad, cita_id } = dto;

    const servicio = await servicioService.getServicioById(servicio_id);
    if (!servicio) throw new Error('Servicio no encontrado');

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const carrito = await this.getCarrito(clienteId);

      const existente = await client.query(
        'SELECT * FROM orden_servicios WHERE orden_id = $1 AND servicio_id = $2',
        [carrito.id, servicio_id]
      );

      if (existente.rows.length) {
        const nuevaCantidad = existente.rows[0].cantidad + cantidad;
        const nuevoSubtotal = (nuevaCantidad * parseFloat(servicio.precio_base.toString())).toFixed(2);
        await client.query(`
          UPDATE orden_servicios
          SET cantidad = $1, subtotal = $2, cita_id = COALESCE($3, cita_id)
          WHERE orden_id = $4 AND servicio_id = $5
        `, [nuevaCantidad, nuevoSubtotal, cita_id ?? null, carrito.id, servicio_id]);
      } else {
        const subtotal = (cantidad * parseFloat(servicio.precio_base.toString())).toFixed(2);
        await client.query(`
          INSERT INTO orden_servicios (orden_id, servicio_id, cita_id, cantidad, precio_unitario, subtotal)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [carrito.id, servicio_id, cita_id ?? null, cantidad, servicio.precio_base, subtotal]);
      }

      await recalcularTotales(carrito.id, client);
      await client.query('COMMIT');
      return (await fetchOrdenCompleta(carrito.id)) as Orden;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ── Actualizar cantidad de un producto en el carrito ─────────
  async actualizarProducto(
    clienteId: number,
    productoId: number,
    dto: ActualizarCantidadDto,
  ): Promise<Orden> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const carrito = await this.getCarrito(clienteId);

      const itemRes = await client.query(
        'SELECT * FROM orden_productos WHERE orden_id = $1 AND producto_id = $2',
        [carrito.id, productoId]
      );
      if (!itemRes.rows.length) throw new Error('Producto no encontrado en el carrito');

      const diff = dto.cantidad - itemRes.rows[0].cantidad;

      if (diff > 0) {
        // Necesita más stock
        await productoService.decrementarStock(productoId, diff, carrito.id, clienteId, client);
      } else if (diff < 0) {
        // Devolver stock sobrante
        await productoService.incrementarStock(
          productoId, Math.abs(diff), carrito.id, clienteId, client, 'Reducción de cantidad en carrito'
        );
      }

      const producto    = await productoService.getProductoById(productoId);
      const nuevoSubtotal = (dto.cantidad * parseFloat(producto!.precio.toString())).toFixed(2);

      await client.query(`
        UPDATE orden_productos
        SET cantidad = $1, subtotal = $2
        WHERE orden_id = $3 AND producto_id = $4
      `, [dto.cantidad, nuevoSubtotal, carrito.id, productoId]);

      await recalcularTotales(carrito.id, client);
      await client.query('COMMIT');
      return (await fetchOrdenCompleta(carrito.id)) as Orden;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ── Actualizar cantidad de un servicio en el carrito ─────────
  async actualizarServicio(
    clienteId: number,
    servicioId: number,
    dto: ActualizarCantidadDto,
  ): Promise<Orden> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const carrito = await this.getCarrito(clienteId);

      const itemRes = await client.query(
        'SELECT * FROM orden_servicios WHERE orden_id = $1 AND servicio_id = $2',
        [carrito.id, servicioId]
      );
      if (!itemRes.rows.length) throw new Error('Servicio no encontrado en el carrito');

      const servicio     = await servicioService.getServicioById(servicioId);
      const nuevoSubtotal = (dto.cantidad * parseFloat(servicio!.precio_base.toString())).toFixed(2);

      await client.query(`
        UPDATE orden_servicios
        SET cantidad = $1, subtotal = $2
        WHERE orden_id = $3 AND servicio_id = $4
      `, [dto.cantidad, nuevoSubtotal, carrito.id, servicioId]);

      await recalcularTotales(carrito.id, client);
      await client.query('COMMIT');
      return (await fetchOrdenCompleta(carrito.id)) as Orden;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ── Eliminar producto del carrito ────────────────────────────
  async eliminarProducto(clienteId: number, productoId: number): Promise<Orden> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const carrito = await this.getCarrito(clienteId);

      const itemRes = await client.query(
        'SELECT * FROM orden_productos WHERE orden_id = $1 AND producto_id = $2',
        [carrito.id, productoId]
      );

      if (itemRes.rows.length) {
        await productoService.incrementarStock(
          productoId, itemRes.rows[0].cantidad, carrito.id, clienteId, client, 'Removido del carrito'
        );
        await client.query(
          'DELETE FROM orden_productos WHERE orden_id = $1 AND producto_id = $2',
          [carrito.id, productoId]
        );
        await recalcularTotales(carrito.id, client);
      }

      await client.query('COMMIT');
      return (await fetchOrdenCompleta(carrito.id)) as Orden;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ── Eliminar servicio del carrito ────────────────────────────
  async eliminarServicio(clienteId: number, servicioId: number): Promise<Orden> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const carrito = await this.getCarrito(clienteId);

      await client.query(
        'DELETE FROM orden_servicios WHERE orden_id = $1 AND servicio_id = $2',
        [carrito.id, servicioId]
      );
      await recalcularTotales(carrito.id, client);

      await client.query('COMMIT');
      return (await fetchOrdenCompleta(carrito.id)) as Orden;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ── Vaciar carrito completo ──────────────────────────────────
  async vaciarCarrito(clienteId: number): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const carrito = await this.getCarrito(clienteId);

      // Devolver stock de todos los productos
      const productosRes = await client.query(
        'SELECT producto_id, cantidad FROM orden_productos WHERE orden_id = $1',
        [carrito.id]
      );
      for (const item of productosRes.rows) {
        await productoService.incrementarStock(
          item.producto_id, item.cantidad, carrito.id, clienteId, client, 'Carrito vaciado'
        );
      }

      await client.query('DELETE FROM orden_productos WHERE orden_id = $1', [carrito.id]);
      await client.query('DELETE FROM orden_servicios  WHERE orden_id = $1', [carrito.id]);
      await recalcularTotales(carrito.id, client);

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

// ================================================================
// ORDEN SERVICE
// ================================================================
export class OrdenService {

  /** Convierte el carrito activo en una orden con estado pendiente_pago */
  async confirmarOrden(clienteId: number, dto: ConfirmarOrdenDto): Promise<Orden> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const carritoRes = await client.query(`
        SELECT * FROM ordenes
        WHERE cliente_id = $1 AND estado = 'carrito'
        ORDER BY created_at DESC
        LIMIT 1
      `, [clienteId]);

      if (!carritoRes.rows.length) throw new Error('No tienes un carrito activo');

      const carrito = carritoRes.rows[0];

      // Verificar que tenga al menos un ítem
      const itemsCheck = await client.query(`
        SELECT
          (SELECT COUNT(*) FROM orden_productos WHERE orden_id = $1) +
          (SELECT COUNT(*) FROM orden_servicios  WHERE orden_id = $1) AS total_items
      `, [carrito.id]);

      if (parseInt(itemsCheck.rows[0].total_items) === 0) {
        throw new Error('El carrito está vacío');
      }

      // Cambiar estado y agregar notas
      await client.query(`
        UPDATE ordenes
        SET estado = 'pendiente_pago', notas = $1, updated_at = NOW()
        WHERE id = $2
      `, [dto.notas ?? null, carrito.id]);

      // Crear registro de pago
      await client.query(`
        INSERT INTO pagos (orden_id, tipo, monto, metodo, estado)
        VALUES ($1, 'pago_total', $2, $3, 'pendiente')
      `, [carrito.id, carrito.total, dto.metodo_pago]);

      await client.query('COMMIT');
      return (await fetchOrdenCompleta(carrito.id)) as Orden;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  /** Historial de órdenes del cliente (excluye el carrito activo) */
  async getMisOrdenes(clienteId: number): Promise<Orden[]> {
    const result = await pool.query(`
      SELECT id FROM ordenes
      WHERE cliente_id = $1 AND estado != 'carrito'
      ORDER BY created_at DESC
    `, [clienteId]);

    const ordenes = await Promise.all(result.rows.map(row => fetchOrdenCompleta(row.id)));
    return ordenes.filter(Boolean) as Orden[];
  }

  /** Detalle de una orden específica del cliente */
  async getOrdenById(ordenId: number, clienteId?: number): Promise<Orden | null> {
    const conditions = clienteId ? 'WHERE id = $1 AND cliente_id = $2' : 'WHERE id = $1';
    const params     = clienteId ? [ordenId, clienteId] : [ordenId];

    const check = await pool.query(`SELECT id FROM ordenes ${conditions}`, params);
    if (!check.rows.length) return null;

    return fetchOrdenCompleta(ordenId);
  }

  /** Actualizar el estado de una orden (admin/vendedor). Si se cancela o reembolsa, devuelve el stock */
  async actualizarEstado(ordenId: number, dto: ActualizarEstadoOrdenDto): Promise<Orden | null> {
    const debeRevertirStock = dto.estado === 'cancelada' || dto.estado === 'reembolsada';

    if (debeRevertirStock) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const orden = await fetchOrdenCompleta(ordenId, client);
        if (orden && orden.estado !== EstadoOrden.CANCELADA && orden.estado !== EstadoOrden.REEMBOLSADA) {
          for (const item of orden.productos ?? []) {
            await new ProductoService().incrementarStock(
              item.producto_id, item.cantidad, ordenId, 0, client,
              `Orden ${dto.estado}`
            );
          }
        }

        await client.query(
          `UPDATE ordenes SET estado = $1, updated_at = NOW() WHERE id = $2`,
          [dto.estado, ordenId]
        );

        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    } else {
      await pool.query(
        `UPDATE ordenes SET estado = $1, updated_at = NOW() WHERE id = $2`,
        [dto.estado, ordenId]
      );
    }

    return fetchOrdenCompleta(ordenId);
  }

  /** Lista paginada de todas las órdenes (admin/vendedor) */
  async getTodasLasOrdenes(
    page = 1,
    limit = 20,
    estado?: string,
  ): Promise<{ ordenes: Orden[]; total: number }> {
    const conditions = estado ? `WHERE estado = $1` : `WHERE estado != 'carrito'`;
    const params     = estado ? [estado] : [];
    const offset     = (page - 1) * limit;

    const [countRes, dataRes] = await Promise.all([
      pool.query(`SELECT COUNT(*) FROM ordenes ${conditions}`, params),
      pool.query(
        `SELECT id FROM ordenes ${conditions}
         ORDER BY created_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset]
      ),
    ]);

    const ordenes = await Promise.all(dataRes.rows.map(row => fetchOrdenCompleta(row.id)));

    return {
      ordenes: ordenes.filter(Boolean) as Orden[],
      total:   parseInt(countRes.rows[0].count),
    };
  }
}
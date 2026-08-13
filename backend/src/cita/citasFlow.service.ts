import { pool } from "../db";
import { agendaService } from "../modules/agenda/agenda.service";
import { CarritoService } from "../modules/compras/carrito-orden.service";


const carritoService = new CarritoService();

export class CitasFlowService {

  // =========================
  // CREAR DIRECCIÓN
  // =========================
  async crearDireccion(data: any) {
    const {
      usuario_id,
      alias,
      calle,
      numero_ext,
      numero_int,
      colonia,
      ciudad,
      estado_region,
      codigo_postal,
      referencia,
      latitud,
      longitud,
      es_principal
    } = data;

    const query = `
      INSERT INTO direcciones (
        usuario_id,
        alias,
        calle,
        numero_ext,
        numero_int,
        colonia,
        ciudad,
        estado_region,
        codigo_postal,
        referencia,
        latitud,
        longitud,
        es_principal
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      RETURNING *;
    `;

    const values = [
      usuario_id,
      alias || null,
      calle,
      numero_ext || null,
      numero_int || null,
      colonia || null,
      ciudad,
      estado_region,
      codigo_postal || null,
      referencia || null,
      latitud || null,
      longitud || null,
      es_principal ?? false
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // =========================
  // FLUJO COMPLETO DE CITA
  // =========================
async crearCitaFlow(data: any) {

  // 1. Crear cita
  const cita = await agendaService.crearCita({
    cliente_id: data.cliente_id,
    servicio_id: data.servicio_id,
    direccion_id: data.direccion_id,
    fecha_propuesta: data.fecha_propuesta,
    hora_inicio: data.hora_inicio,
    hora_fin: data.hora_fin,
    notas_cliente: data.notas_cliente
  });

  // 2. Agregar servicio al carrito (YA CON cita_id real)
  await carritoService.agregarServicio(data.cliente_id, {
    servicio_id: data.servicio_id,
    cantidad: 1,
    cita_id: cita.id
  });

  // 3. Agregar producto al carrito (SI EXISTE)
  if (data.producto_id) {
    await carritoService.agregarProducto(data.cliente_id, {
      producto_id: data.producto_id,
      cantidad: 1,
      cita_id: cita.id // 🔥 IMPORTANTE
    });
  }

  // 4. (opcional) traer carrito actualizado
  const carrito = await carritoService.getCarrito(data.cliente_id);

  return {
    cita,
    carrito
  };
}
}

export const citasFlowService = new CitasFlowService();
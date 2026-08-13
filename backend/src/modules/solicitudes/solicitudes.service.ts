// solicitudes.service.ts
import * as repo from "./solicitudes.repository";
import { CreateSolicitudDto } from "./dto/create-solicitud.dto";

export const crearSolicitud = async (
  clienteId: number,
  data: CreateSolicitudDto
) => {
  if (!data.nombre_producto || !data.telefono_contacto) {
    throw new Error("Datos incompletos");
  }

  return await repo.createSolicitud(clienteId, data);
};

export const getTodasLasSolicitudes = async () => {
  return await repo.getTodasLasSolicitudes();
};

export const actualizarEstadoSolicitud = async (id: number, estado: string) => {
  const allowedStatus = ["pendiente", "revisando", "conseguido", "no_disponible"];
  if (!allowedStatus.includes(estado)) {
    throw new Error("Estado de solicitud inválido");
  }
  return await repo.actualizarEstadoSolicitud(id, estado);
};
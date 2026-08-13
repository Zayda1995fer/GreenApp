// solicitudes.controller.ts
import { Request, Response } from "express";
import * as service from "./solicitudes.service";

export const crearSolicitud = async (req: Request, res: Response) => {
  try {
    console.log("BODY:", req.body);
    console.log("USER:", (req as any).user);

    const clienteId = (req as any).user.id;

    const solicitud = await service.crearSolicitud(clienteId, req.body);

    res.status(201).json(solicitud);
  } catch (error) {
    console.log("ERROR:", error);

    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(400).json({ message: "Error desconocido" });
    }
  }
};

export const getTodasLasSolicitudes = async (req: Request, res: Response) => {
  try {
    const solicitudes = await service.getTodasLasSolicitudes();
    res.json(solicitudes);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const actualizarEstado = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const actualizada = await service.actualizarEstadoSolicitud(Number(id), estado);
    res.json(actualizada);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
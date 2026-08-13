import { Request, Response } from "express";
import { citasFlowService } from "./citasFlow.service";

export const crearCitaFlow = async (req: Request, res: Response) => {
  try {
    const data = req.body;

    const result = await citasFlowService.crearCitaFlow(data);

    res.status(201).json({
      success: true,
      message: "Cita creada y agregada al carrito",
      data: result
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


export const crearDireccion = async (req: Request, res: Response) => {
    try {
      const direccion = await citasFlowService.crearDireccion(req.body);

      return res.status(201).json({
        success: true,
        message: "Dirección creada correctamente",
        data: direccion
      });

    } catch (error: any) {
      console.error("Error creando dirección:", error);

      return res.status(500).json({
        success: false,
        message: "Error al crear dirección",
        error: error.message
      });
    }
  }

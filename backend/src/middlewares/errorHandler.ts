import { Request, Response, NextFunction } from 'express';

// ── Clase de error personalizada ──────────────────────────────
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

// ── Middleware 404 — ruta no encontrada ───────────────────────
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error:   'Recurso no encontrado',
    path:    req.originalUrl,
    code:    404,
  });
};

// ── Middleware 403 — acceso prohibido ─────────────────────────
export const forbiddenHandler = (res: Response, mensaje?: string) => {
  res.status(403).json({
    success: false,
    error:   mensaje ?? 'No tienes permisos para acceder a este recurso',
    code:    403,
  });
};

// ── Middleware global de errores ──────────────────────────────
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Log del error
  console.error(`❌ [${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  console.error(err.stack ?? err.message);

  // Si es un AppError controlado
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error:   err.message,
      code:    err.statusCode,
    });
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error:   'Token inválido',
      code:    401,
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error:   'Token expirado, inicia sesión nuevamente',
      code:    401,
    });
  }

  // Error de validación de PostgreSQL
  if ((err as any).code === '23505') {
    return res.status(409).json({
      success: false,
      error:   'Ya existe un registro con esos datos',
      code:    409,
    });
  }

  if ((err as any).code === '23503') {
    return res.status(400).json({
      success: false,
      error:   'Referencia a un registro que no existe',
      code:    400,
    });
  }

  // Error genérico 500
  return res.status(500).json({
    success: false,
    error:   process.env.NODE_ENV === 'production'
      ? 'Error interno del servidor'
      : err.message,
    code: 500,
  });
};
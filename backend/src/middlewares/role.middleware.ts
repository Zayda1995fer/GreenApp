// middlewares/role.middleware.ts
import { Request, Response, NextFunction } from 'express';

export const roleMiddleware = (rolesPermitidos: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user) {
      return res.status(401).json({ success: false, message: 'Usuario no autenticado' });
    }

    if (!rolesPermitidos.includes(user.rol)) {
      return res.status(403).json({
        success: false,
        message: `Acceso denegado: se requiere rol ${rolesPermitidos.join(' o ')}`
      });
    }

    next();
  };
};
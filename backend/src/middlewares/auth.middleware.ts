import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// ================================================================
// PAYLOAD DEL JWT
// Debe coincidir con lo que generas en auth.service.ts al hacer login
// ================================================================
export interface JwtPayload {
  id: number;
  email: string;
  rol: 'admin' | 'vendedor' | 'cliente';  // valor del enum rol_nombre en PostgreSQL
}

// ================================================================
// VERIFICAR TOKEN
// Requerido en todas las rutas protegidas
// ================================================================
export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    res.status(401).json({ success: false, message: 'Token requerido' });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as JwtPayload;
    
    (req as any).user = decoded;
    next();
  } catch (error) {
  console.error('ERROR JWT DETALLADO:', error); // 👈 AQUÍ
  
  res.status(401).json({ success: false, message: 'Token inválido o expirado' });
}
};

// ================================================================
// SOLO ADMIN
// ================================================================
export const adminMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const user = (req as any).user as JwtPayload;

  if (!user || user.rol !== 'admin') {
    res.status(403).json({ success: false, message: 'Acceso denegado: se requiere rol admin' });
    return;
  }

  next();
};

// ================================================================
// ADMIN O VENDEDOR
// Usado en rutas de gestión de órdenes del módulo compras
// ================================================================
export const staffMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const user = (req as any).user as JwtPayload;

  if (!user || (user.rol !== 'admin' && user.rol !== 'vendedor')) {
    res.status(403).json({ success: false, message: 'Acceso denegado: se requiere rol admin o vendedor' });
    return;
  }

  next();
}

  export const clienteMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const user = (req as any).user as JwtPayload;

  if (!user || user.rol !== 'cliente') {
    res.status(403).json({
      success: false,
      message: 'Acceso denegado: solo clientes pueden crear citas'
    });
    return;
  }

  next();
};
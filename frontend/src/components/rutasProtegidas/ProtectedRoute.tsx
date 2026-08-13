// components/ProtectedRoute.tsx
import { Navigate } from "react-router-dom";
import {  type ReactNode } from "react";
import { useAuth } from "./AuthContext";



interface ProtectedRouteProps {
  rolesPermitidos: string[];
  children: ReactNode;
  redirectTo?: string; // si no está logueado
}

export const ProtectedRoute = ({
  rolesPermitidos,
  children,
  redirectTo = "/login",
}: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Cargando...</div>; // espera a que cargue el user

  if (!user) return <Navigate to={redirectTo} replace />;

  if (!rolesPermitidos.includes(user.rol)) return <Navigate to="/" replace />;

  return <>{children}</>;
};
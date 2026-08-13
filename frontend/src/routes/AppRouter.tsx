import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CarritoProvider } from "../context/CarritoContext";
import { Home } from "../pages/Home/Home";
import { Login } from "../pages/Login/Login";
import AgendaPage from "../pages/Agenda/pages/AgendaPage";
import { InventarioDashboard } from "../pages/inventario/InventarioDashboard";
import { Catalogo } from "../pages/compras/Catalogo";
import { Checkout } from "../pages/compras/Checkout";
import { MisOrdenes } from "../pages/compras/MisOrdenes";
import { CarritoDrawer } from "../components/compras/CarritoDrawer";
import { AuthProvider } from "../components/rutasProtegidas/AuthContext";
import { ProtectedRoute } from "../components/rutasProtegidas/ProtectedRoute";
import { DetalleServicio } from "../pages/compras/DetalleServicio";
import { DetalleProducto } from "../pages/compras/DetalleProducto";
import { ServerError500 } from "../pages/errors/ServerError500";
import { NotFound404 } from "../pages/errors/NotFound404";
import { Verify2FA } from "../pages/Login/verify2FA/Verify2FA";
import { Forbidden403 } from "../pages/errors/Forbidden403";
import { MapaSitio } from "../pages/MapaSitio";
import { SeleccionarHorarioPage } from "../pages/compras/citas/SeleccionarHorarioPage";
import { GestionPagos } from "../pages/Pagos/GestionPagos";
import { UsuariosAdmin } from "../pages/Usuarios/UsuariosAdmin";
import { SolicitudesAdmin } from "../pages/Solicitudes/SolicitudesAdmin";
import { SolicitudProductoPage } from "../pages/solicitud/SolicitudProductoPage";

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CarritoProvider>
          <CarritoDrawer />
          <Routes>
            {/* ── Públicas ── */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/verify-2fa" element={<Verify2FA />} />
            <Route path="/compras" element={<Catalogo />} />
            <Route path="/servicios" element={<Catalogo />} />
            <Route path="/compras/checkout" element={<Checkout />} />
            <Route path="/compras/mis-ordenes" element={<MisOrdenes />} />
            <Route path="/compras/servicio/:id" element={<DetalleServicio />} />
            <Route path="/compras/producto/:id" element={<DetalleProducto />} />
            <Route path="/agendar-servicio" element={<SeleccionarHorarioPage />} />
            <Route path="/mapa-del-sitio" element={<MapaSitio />} />
            <Route path="/solicitud-producto" element={<SolicitudProductoPage />} />

            {/* ── Protegidas: admin y vendedor ── */}
            <Route
              path="/agenda"
              element={
                <ProtectedRoute rolesPermitidos={["admin", "vendedor"]}>
                  <AgendaPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/inventario"
              element={
                <ProtectedRoute rolesPermitidos={["admin", "vendedor"]}>
                  <InventarioDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/solicitudes"
              element={
                <ProtectedRoute rolesPermitidos={["admin", "vendedor"]}>
                  <SolicitudesAdmin />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pagos"
              element={
                <ProtectedRoute rolesPermitidos={["admin", "vendedor"]}>
                  <GestionPagos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/usuarios"
              element={
                <ProtectedRoute rolesPermitidos={["admin"]}>
                  <UsuariosAdmin />
                </ProtectedRoute>
              }
            />

            {/* ── Páginas de error ── */}
            <Route path="/500" element={<ServerError500 />} />
            <Route path="/403" element={<Forbidden403 />} />
            <Route path="*" element={<NotFound404 />} />
          </Routes>
        </CarritoProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};
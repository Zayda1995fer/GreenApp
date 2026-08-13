import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes";
import comprasRoutes from "./modules/compras/compras.routes";
import agendaRoutes from "./modules/agenda/agenda.routes";
import inventarioRoutes from "./modules/inventario/inventario.routes";
import solicitudesRoutes from "./modules/solicitudes/solicitudes.routes";
import productosR from "./modules/solicitudes/dto/productoR";
import pagosRoutes from "./modules/pagos/pagos.routes";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";
import citasFlowRoutes from "./cita/citasFlow.routes";
import usuariosRoutes from "./modules/usuarios/usuarios.routes";

export const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/compras", comprasRoutes);
app.use('/api/agenda', agendaRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use("/api/solicitudes", solicitudesRoutes);
app.use("/api/productos", productosR);
app.use('/api/citas-flow', citasFlowRoutes);
app.use("/api/pagos", pagosRoutes);
app.use("/api/usuarios", usuariosRoutes);

app.use("/api", notFoundHandler);
app.use(errorHandler);



app.get("/", (req, res) => {
  res.send("GreenAPP API funcionando 🌱");
});
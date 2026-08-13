import { useLocation, useNavigate } from "react-router-dom";
import SolicitudProductoForm from "../../components/Solicitud/SolicitudProductoForm";
import { Navbar } from "../../components/navbar/Navbar";

export const SolicitudProductoPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const producto = location.state?.producto;

  // Si alguien entra directo sin producto
  if (!producto) {
    navigate("/compras");
    return null;
  }

  return (
    <>
      <Navbar />
      <div style={{ padding: "120px 20px 40px 20px", maxWidth: "800px", margin: "0 auto" }}>
        <h2 style={{ marginBottom: "2rem", color: "#1a4a28" }}>Solicitud de producto</h2>
        <SolicitudProductoForm productoNombre={producto.nombre} />
      </div>
    </>
  );
};
// api/solicitudesApi.ts
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : "http://localhost:5000";

export const crearSolicitud = async (data: any, token: string) => {
  const res = await axios.post(`${API_URL}/api/solicitudes/solicitudes`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data;
};
export const solicitarProducto = async (data: {
  producto_id: number;
  nombre_producto: string;
  cantidad: number;
  fecha_deseada?: string;
  telefono_contacto?: string;
}) => {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/api/solicitudes/solicitudes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Error al enviar la solicitud");

  return res.json();
};
import axios from "axios";


export interface CitaFlowRequest {
  cliente_id: number;
  producto_id?: number;
  servicio_id: number;
  fecha_propuesta: string;
  hora_inicio: string;
  hora_fin: string;
  direccion_id?: number | null;
  notas?: string;
}

export const crearCitaFlow = async (data: CitaFlowRequest) => {
  const res = await axios.post(
    "http://localhost:5000/api/citas-flow/crear",
    data
  );
  console.log("📥 RESPUESTA BACKEND:", res.data);
  return res.data;
};



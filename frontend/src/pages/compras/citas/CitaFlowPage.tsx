import { useState } from "react";
import { crearCitaFlow } from "../../../api/citasService";

export default function CitaFlowPage() {

  const [form, setForm] = useState({
    producto_id: "",
    servicio_id: "",
    fecha: "",
    hora_inicio: "",
    hora_fin: "",
    direccion_id: null,
  });

  const handleSubmit = async () => {
    try {
      const res = await crearCitaFlow({
        cliente_id: Number(localStorage.getItem("cliente_id")),
        producto_id: Number(form.producto_id) || undefined,
        servicio_id: Number(form.servicio_id),
        fecha_propuesta: form.fecha,
        hora_inicio: form.hora_inicio,
        hora_fin: form.hora_fin
      });

      alert("✅ Cita creada correctamente");

    } catch (err) {
      alert("❌ Error al crear cita");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Crear cita con servicio</h2>

      <input placeholder="Producto ID"
        onChange={e => setForm({ ...form, producto_id: e.target.value })} />

      <input placeholder="Servicio ID"
        onChange={e => setForm({ ...form, servicio_id: e.target.value })} />

      <input type="date"
        onChange={e => setForm({ ...form, fecha: e.target.value })} />

      <input type="time"
        onChange={e => setForm({ ...form, hora_inicio: e.target.value })} />

      <input type="time"
        onChange={e => setForm({ ...form, hora_fin: e.target.value })} />

      <button onClick={handleSubmit}>
        Crear cita
      </button>
    </div>
  );
}
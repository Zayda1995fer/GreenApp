
import { useState } from "react";
import axios from "axios";

type Props = {
  productoNombre: string;
};

export default function SolicitudProductoForm({ productoNombre }: Props) {
   const token = localStorage.getItem("token");

  const [form, setForm] = useState({
    nombre_producto: productoNombre,
    cantidad: 1,
    fecha_deseada: "",
    telefono_contacto: "",
    datos_adicionales: "",
  });

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.telefono_contacto) {
      setMensaje("El teléfono es obligatorio");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        "/api/solicitudes",
        form,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMensaje("Solicitud enviada correctamente");
      setForm({ ...form, cantidad: 1, fecha_deseada: "", datos_adicionales: "" });
    } catch (error: any) {
      setMensaje("Error al enviar la solicitud");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
      <h3>Solicitar producto agotado</h3>

      <div>
        <label>Producto</label>
        <input value={form.nombre_producto} disabled />
      </div>

      <div>
        <label>Cantidad</label>
        <input
          type="number"
          value={form.cantidad}
          min={1}
          onChange={(e) => setForm({ ...form, cantidad: Number(e.target.value) })}
        />
      </div>

      <div>
        <label>Fecha deseada (opcional)</label>
        <input
          type="date"
          value={form.fecha_deseada}
          onChange={(e) => setForm({ ...form, fecha_deseada: e.target.value })}
        />
      </div>

      <div>
        <label>Teléfono de contacto</label>
        <input
          type="text"
          value={form.telefono_contacto}
          onChange={(e) => setForm({ ...form, telefono_contacto: e.target.value })}
          required
        />
      </div>

      <div>
        <label>Detalles adicionales</label>
        <textarea
          value={form.datos_adicionales}
          onChange={(e) => setForm({ ...form, datos_adicionales: e.target.value })}
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Enviando..." : "Enviar solicitud"}
      </button>

      {mensaje && <p>{mensaje}</p>}
    </form>
  );
}
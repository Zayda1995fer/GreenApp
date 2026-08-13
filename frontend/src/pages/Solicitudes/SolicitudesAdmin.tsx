import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Navbar } from "../../components/navbar/Navbar";
import "./SolicitudesAdmin.css";

interface Solicitud {
  id: number;
  cliente_id: number;
  nombre: string;     // from JOIN
  apellido: string;   // from JOIN
  email: string;      // from JOIN
  nombre_producto: string;
  cantidad: number;
  fecha_deseada: string;
  telefono_contacto: string;
  datos_adicionales: string;
  estado: string;
  created_at: string;
}

export const SolicitudesAdmin = () => {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const fetchSolicitudes = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/solicitudes/admin/solicitudes", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSolicitudes(res.data);
    } catch (error: any) {
      setMessage({ text: "Ups, no pudimos cargar las solicitudes.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleEstadoChange = async (id: number, nuevoEstado: string) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`http://localhost:5000/api/solicitudes/admin/solicitudes/${id}/estado`, 
        { estado: nuevoEstado },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setMessage({ text: "Estado actualizado exitosamente.", type: "success" });
      setSolicitudes(solicitudes.map(s => s.id === id ? { ...s, estado: nuevoEstado } : s));
      
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    } catch (error) {
      setMessage({ text: "Error al actualizar la solicitud.", type: "error" });
    }
  };

  return (
    <>
      <Navbar />
      <div className="solicitudes-admin-container">
        
        {/* 🔥 Botón de Retroceso para Navegación del Panel 🔥 */}
        <div className="admin-volver-nav">
          <Link to="/" className="btn-volver-link">
            ← Volver al Menú Principal
          </Link>
        </div>

        <div className="solicitudes-admin-header">
          <h2>📦 Solicitudes de Productos Personalizados</h2>
          <p>Gestiona las peticiones de los clientes que no encontraron existencias.</p>
        </div>

        {message.text && (
          <div className={`solicitudes-alert ${message.type}`}>
            {message.type === "success" ? "✅" : "❌"} {message.text}
          </div>
        )}

        {loading ? (
          <div className="solicitudes-loading">Cargando solicitudes...</div>
        ) : (
          <div className="solicitudes-table-wrapper">
            <table className="solicitudes-admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Cliente</th>
                  <th>Contacto</th>
                  <th>Producto Solicitado</th>
                  <th>Cantidad</th>
                  <th>Fecha Deseada</th>
                  <th>Estado</th>
                  <th>Fecha Registro</th>
                </tr>
              </thead>
              <tbody>
                {solicitudes.length > 0 ? (
                  solicitudes.map((s) => (
                    <tr key={s.id}>
                      <td>#{s.id}</td>
                      <td>
                        <div className="cliente-info">
                          <strong>{s.nombre} {s.apellido}</strong>
                          <span>{s.email}</span>
                        </div>
                      </td>
                      <td>{s.telefono_contacto}</td>
                      <td>
                        <span className="producto-tag">{s.nombre_producto}</span>
                        {s.datos_adicionales && (
                          <div className="datos-adicionales" title={s.datos_adicionales}>
                            👁️ Detalles
                          </div>
                        )}
                      </td>
                      <td>{s.cantidad}</td>
                      <td>{s.fecha_deseada ? new Date(s.fecha_deseada).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <select
                          className={`estado-select estado-${s.estado}`}
                          value={s.estado}
                          onChange={(e) => handleEstadoChange(s.id, e.target.value)}
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="revisando">Revisando</option>
                          <option value="conseguido">Conseguido</option>
                          <option value="no_disponible">No Disponible</option>
                        </select>
                      </td>
                      <td>{new Date(s.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="no-solicitudes">
                      No hay solicitudes registradas actualmente.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Navbar } from "../../components/navbar/Navbar";
import "./UsuariosAdmin.css";

interface User {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: string;
  rol_id: number;
}

interface Role {
  id: number;
  nombre: string;
}

export const UsuariosAdmin = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [usersRes, rolesRes] = await Promise.all([
        axios.get("http://localhost:5000/api/usuarios", { headers }),
        axios.get("http://localhost:5000/api/usuarios/roles", { headers })
      ]);

      setUsers(usersRes.data);
      setRoles(rolesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      setStatusMessage({ type: 'error', text: 'Ups, no pudimos cargar los usuarios. Intenta de nuevo.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: number, newRoleId: number) => {
    try {
      const token = localStorage.getItem("token");
      
      await axios.put(
        `http://localhost:5000/api/usuarios/${userId}/role`,
        { rol_id: newRoleId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local state to reflect the change visually
      setUsers(prevUsers => 
        prevUsers.map(user => {
          if (user.id === userId) {
            const newRoleName = roles.find(r => r.id === newRoleId)?.nombre || user.rol;
            return { ...user, rol_id: newRoleId, rol: newRoleName };
          }
          return user;
        })
      );
      
      setStatusMessage({ type: 'success', text: '¡Rol actualizado correctamente!' });
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => setStatusMessage(null), 3000);
      
    } catch (error) {
      console.error("Error updating role:", error);
      setStatusMessage({ type: 'error', text: 'Error al cambiar el rol. Verifica tus permisos.' });
      setTimeout(() => setStatusMessage(null), 3000);
    }
  };

  if (loading) {
    return <div className="usuarios-loading">Cargando usuarios...</div>;
  }

  return (
    <>
      <Navbar />
      <div className="usuarios-admin-container">
        
        {/* 🔥 Botón de Retroceso para Navegación del Panel 🔥 */}
        <div style={{ marginBottom: "20px" }}>
          <Link to="/" style={{ display: "inline-block", color: "#2F855A", textDecoration: "none", fontWeight: "bold", padding: "8px 16px", backgroundColor: "#F0FFF4", borderRadius: "8px" }}>
            ← Volver al Menú Principal
          </Link>
        </div>

        <div className="usuarios-header">
          <h1>👥 Administración de Usuarios</h1>
          <p>Gestiona los accesos y permisos de todos los usuarios registrados.</p>
        </div>

        {statusMessage && (
          <div className={`status-message ${statusMessage.type}`}>
            {statusMessage.type === 'success' ? '✅' : '❌'} {statusMessage.text}
          </div>
        )}

        <div className="usuarios-table-container">
          <table className="usuarios-table">
            <thead>
              <tr>
              <th>ID</th>
              <th>Nombre Completo</th>
              <th>Email</th>
              <th>Rol Actual</th>
              <th>Asignar Rol</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>#{user.id}</td>
                <td className="user-name-col">{user.nombre} {user.apellido}</td>
                <td className="user-email-col">{user.email}</td>
                <td>
                  <span className={`role-badge ${user.rol}`}>
                    {user.rol}
                  </span>
                </td>
                <td>
                  <div className="role-select-wrapper">
                    <select 
                      className="role-select"
                      value={user.rol_id}
                      onChange={(e) => handleRoleChange(user.id, parseInt(e.target.value))}
                    >
                      {roles.map(role => (
                        <option key={role.id} value={role.id}>
                          {role.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: '#6c757d', padding: '2rem' }}>
                  No se encontraron usuarios.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
};

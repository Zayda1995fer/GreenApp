import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { verify2FA } from "../../../api/authService";
import { useAuth } from "../../../components/rutasProtegidas/AuthContext";

export const Verify2FA = () => {
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const userId = localStorage.getItem("2fa_userId");

      if (!userId) {
        throw new Error("Sesión inválida");
      }

      const data = await verify2FA(Number(userId), code);

      // ✅ ahora sí guardar sesión REAL
      localStorage.setItem("token", data.token);
      login(data.user);

      // limpiar temporal
      localStorage.removeItem("2fa_userId");

      navigate("/");
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h2>Verificación de seguridad</h2>
      <p>Ingresa el código que enviamos a tu correo</p>

      <form onSubmit={handleVerify}>
        <input
          type="text"
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={6}
          required
          style={{
            fontSize: "20px",
            textAlign: "center",
            letterSpacing: "10px",
          }}
        />

        <br /><br />

        <button type="submit">Verificar</button>
      </form>
    </div>
  );
};
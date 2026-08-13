export const initSessionTimer = () => {
  const token = localStorage.getItem("token");

  if (!token) return;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const exp = payload.exp * 1000; // ms
    const now = Date.now();

    const tiempoRestante = exp - now;

    if (tiempoRestante <= 0) {
      logout();
      return;
    }

    // ⏰ AVISO 30 SEGUNDOS ANTES
    setTimeout(() => {
      alert("⚠️ Tu sesión está por expirar");
    }, tiempoRestante - 30000);

    // ❌ LOGOUT AUTOMÁTICO
    setTimeout(() => {
      alert("❌ Tu sesión ha expirado");
      logout();
    }, tiempoRestante);

  } catch (error) {
    console.error("Error leyendo token", error);
    logout();
  }
};

export const logout = () => {
  localStorage.removeItem("token");

  // opcional: limpiar más cosas
  localStorage.removeItem("2fa_userId");

  window.location.href = "/login";
};
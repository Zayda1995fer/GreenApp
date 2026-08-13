const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_URL = `${BASE_URL}/auth`;

export const loginUser = async (email: string, password: string) => {

  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al iniciar sesión");
  }

  return data;
};


export const registerUser = async (data: {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  recaptchaToken: string;
}) => {
  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const responseData = await res.json();

  if (!res.ok) {
    throw new Error(responseData.error || "Error al registrar usuario");
  }

  return responseData;
};

export const verify2FA = async (userId: number, code: string) => {
  const response = await fetch(`${API_URL}/verify-2fa`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId,
      code,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al verificar código");
  }

  return data;
};


export const requestPasswordReset = async (email: string) => {
  const res = await fetch(`${API_URL}/request-password-reset`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Error al enviar código");
  }

  return data;
};

export const resetPassword = async (data: {
   email: string;
  code: string;
  newPassword: string;
}) => {
  const res = await fetch(`${API_URL}/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const responseData = await res.json();

  if (!res.ok) {
    throw new Error(responseData.error || "Error al cambiar contraseña");
  }

  return responseData;
};


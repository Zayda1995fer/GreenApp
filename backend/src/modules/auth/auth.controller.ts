import { Request, Response } from "express";
import { loginUser } from "./auth.service";
import { generateToken } from "../../utils/jwt";
import bcrypt from "bcrypt";
import { pool } from "../../config/database";
import { send2FACode, sendPasswordResetCode } from "../../utils/mailer";
import crypto from "crypto";
import axios from "axios";

//Petición de Postman register
//   http://localhost:5000/api/auth/register



// Login 


export const login = async (req: Request, res: Response) => {

  try {

    const { email, password } = req.body;

    const data = await loginUser(email, password);
    res.json(data);

  } catch (error: any) {

    res.status(401).json({
      error: error.message
    });

  }
};


// Verificación del código 2FA 



export const verify2FA = async (req: Request, res: Response) => {
  try {
    const { userId, code } = req.body;

    const result = await pool.query(
      `SELECT * FROM usuarios_2fa
       WHERE usuario_id = $1
       AND token = $2
       AND usado = false
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId, code]
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Código inválido" });
    }
    const record = result.rows[0];

    if (new Date() > record.expiracion) {
      return res.status(400).json({ error: "Código expirado" });
    }
    // marcar como usado
    await pool.query(
      `UPDATE usuarios_2fa SET usado = true WHERE id = $1`,
      [record.id]
    );
    // obtener usuario
    const userRes = await pool.query(
      `SELECT u.id, u.email, r.nombre as rol
       FROM usuarios u
       JOIN roles r ON u.rol_id = r.id
       WHERE u.id = $1`,
      [userId]
    );
    const user = userRes.rows[0];
    // 🔑 ahora sí generas JWT
    const token = generateToken({
      id: user.id,
      email: user.email,
      rol: user.rol,
    });
    res.json({
      message: "Autenticación completa",
      token,
      user
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};


// Constantes para validación de email y contraseña

const allowedDomains = ["gmail.com", "hotmail.com", "outlook.com"];
const validateEmail = (email: string) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) return "Formato de correo inválido";

  const domain = email.split("@")[1];
  if (!allowedDomains.includes(domain)) {
    return "Dominio de correo no permitido";
  }

  return null;
};

const validatePassword = (password: string) => {
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{8,}$/;

  if (!regex.test(password)) {
    return "La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula, número y símbolo.";
  }

  return null;
};





// Registro de usuario con validación de email, contraseña y ReCAPTCHA

export const register = async (req: Request, res: Response) => {
  try {
    const { nombre, apellido, email, password, recaptchaToken } = req.body;

    // VALIDACIONES
    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).json({ error: emailError });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    // RECAPTCHA
    if (!recaptchaToken) {
      return res.status(400).json({ error: "El token de ReCAPTCHA es obligatorio" });
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (!secretKey) {
      return res.status(500).json({ error: "ReCAPTCHA no configurado" });
    }

    const recaptchaRes = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${recaptchaToken}`
    );

    if (!recaptchaRes.data.success) {
      return res.status(400).json({ error: "ReCAPTCHA inválido" });
    }

    // VERIFICAR SI YA EXISTE
    const userExists = await pool.query(
      "SELECT id FROM usuarios WHERE email = $1",
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: "El usuario ya existe" });
    }

    // HASH PASSWORD
    const passwordHash = await bcrypt.hash(password, 10);

    // INSERTAR USUARIO (con email_verificado = false)
    const result = await pool.query(
      `INSERT INTO usuarios 
  (rol_id, nombre, apellido, email, password_hash)
  VALUES ($1,$2,$3,$4,$5)
  RETURNING id, email`,
      [3, nombre, apellido, email, passwordHash]
    );

    const user = result.rows[0];

    // GENERAR 2FA
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiration = new Date(Date.now() + 5 * 60 * 1000);

    await pool.query(
      `INSERT INTO usuarios_2fa (usuario_id, token, expiracion)
       VALUES ($1, $2, $3)`,
      [user.id, code, expiration]
    );

    //await send2FACode(user.email, code);

    res.status(201).json({
      message: "Código enviado al correo para verificar cuenta",
      userId: user.id
    });

  } catch (error: any) {
    console.error("🔥 ERROR REGISTER:", error);
    // 🔥 Manejo de UNIQUE constraint
    if (error.code === "23505") {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }

    res.status(500).json({ error: error.message });
  }
};




// Funciones para recuperación de contraseña



export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    const userRes = await pool.query(
      "SELECT id, email FROM usuarios WHERE email = $1",
      [email]
    );

    // 🔒 NO revelar si existe o no
    if (userRes.rows.length === 0) {
      return res.json({
        message: "Si el correo existe, recibirás un código"
      });
    }

    const user = userRes.rows[0];

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiration = new Date(Date.now() + 10 * 60 * 1000);

    await pool.query(
      `INSERT INTO password_resets (usuario_id, token, expiracion)
       VALUES ($1, $2, $3)`,
      [user.id, code, expiration]
    );

    await sendPasswordResetCode(user.email, code);

    res.json({
      message: "Si el correo existe, recibirás un código"
    });

  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};







export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { userId, code, newPassword } = req.body;

    const result = await pool.query(
      `SELECT * FROM password_resets
       WHERE usuario_id = $1
       AND token = $2
       AND usado = false
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId, code]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Código inválido" });
    }

    const record = result.rows[0];

    if (new Date() > record.expiracion) {
      return res.status(400).json({ error: "Código expirado" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await pool.query(
      `UPDATE usuarios SET password_hash = $1 WHERE id = $2`,
      [hashed, userId]
    );

    await pool.query(
      `UPDATE password_resets SET usado = true WHERE id = $1`,
      [record.id]
    );

    res.json({ message: "Contraseña actualizada correctamente" });

  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
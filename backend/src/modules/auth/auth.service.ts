import { pool } from "../../config/database";
import { comparePassword } from "../../utils/hash";
import { generateToken } from "../../utils/jwt";
import { send2FACode } from "../../utils/mailer";

export const loginUser = async (email: string, password: string) => {
  const query = `
    SELECT u.id, u.email, u.password_hash, r.nombre as rol
    FROM usuarios u
    JOIN roles r ON u.rol_id = r.id
    WHERE u.email = $1
  `;

  const result = await pool.query(query, [email]);

  if (result.rows.length === 0) {
    throw new Error("Usuario no encontrado");
  }

  const user = result.rows[0];

  const validPassword = await comparePassword(password, user.password_hash);

  if (!validPassword) {
    throw new Error("Contraseña incorrecta");
  }

  const code = generateCode();
  const expiration = new Date(Date.now() + 5 * 60 * 1000); // 5 min

  await pool.query(
    `INSERT INTO usuarios_2fa (usuario_id, token, expiracion)
     VALUES ($1, $2, $3)`,
    [user.id, code, expiration]
  );

  await send2FACode(user.email, code);

  return {
    message: "Código enviado al correo",
    userId: user.id
  };
};

const generateCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

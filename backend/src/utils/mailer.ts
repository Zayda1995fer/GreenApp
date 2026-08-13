import axios from "axios";

const brevoClient = axios.create({
  baseURL: "https://api.brevo.com/v3",
  headers: {
    "api-key": process.env.BREVO_API_KEY!,
    "Content-Type": "application/json",
  },
});

export const send2FACode = async (to: string, code: string) => {
  const formattedCode = code.replace(/(\d{3})(\d{3})/, "$1 $2");

  await brevoClient.post("/smtp/email", {
    sender: { name: "Viveros App", email: process.env.EMAIL_USER },
    to: [{ email: to }],
    subject: "Tu código de verificación — Viveros",
    htmlContent: `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Código de verificación</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f2;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f2;padding:40px 16px;">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e0e0d8;">
        <tr>
          <td style="background:#1D9E75;padding:32px 32px 24px;text-align:center;">
            <table cellpadding="0" cellspacing="0" style="margin:0 auto;">
              <tr>
                <td style="background:rgba(255,255,255,0.15);border-radius:8px;padding:8px;vertical-align:middle;">
                  <img src="https://via.placeholder.com/20x20/ffffff/ffffff?text=+" width="20" height="20" alt="" />
                </td>
                <td style="padding-left:10px;vertical-align:middle;">
                  <span style="font-size:20px;font-weight:500;color:#ffffff;letter-spacing:0.5px;">Viveros</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 32px 24px;">
            <p style="margin:0 0 8px;font-size:16px;font-weight:500;color:#1a1a18;">Tu código de verificación</p>
            <p style="margin:0 0 24px;font-size:14px;color:#6b6b67;line-height:1.5;">
              Usa el siguiente código para confirmar tu identidad. No lo compartas con nadie.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#EAF3DE;border:1.5px solid #97C459;border-radius:12px;margin-bottom:24px;">
              <tr>
                <td style="padding:24px;text-align:center;">
                  <p style="margin:0 0 8px;font-size:11px;color:#3B6D11;text-transform:uppercase;letter-spacing:1px;">Código de acceso</p>
                  <p style="margin:0;font-size:36px;font-weight:500;color:#27500A;letter-spacing:6px;">${formattedCode}</p>
                  <p style="margin:12px 0 0;font-size:13px;color:#3B6D11;">&#9679; Válido por 5 minutos</p>
                </td>
              </tr>
            </table>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f2;border-radius:8px;margin-bottom:8px;">
              <tr>
                <td style="padding:12px 16px;font-size:13px;color:#6b6b67;line-height:1.5;">
                  Si no solicitaste este código, puedes ignorar este mensaje. Tu cuenta permanece segura.
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="border-top:1px solid #e0e0d8;padding:20px 32px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:13px;color:#8a8a84;">
                  Enviado por <span style="color:#1D9E75;font-weight:500;">Viveros App</span>
                </td>
                <td align="right" style="font-size:12px;color:#8a8a84;">¿Necesitas ayuda?</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
    `,
  });
};

export const sendPasswordResetCode = async (email: string, code: string) => {
  await brevoClient.post("/smtp/email", {
    sender: { name: "GreenApp 🌿", email: process.env.EMAIL_USER },
    to: [{ email: email }],
    subject: "Recuperación de contraseña",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:20px;">
        <div style="max-width:500px; margin:auto; background:white; padding:30px; border-radius:10px; text-align:center;">
          <h2 style="color:#2e7d32;">🌿 GreenApp</h2>
          <h3 style="margin-top:10px;">Recuperar contraseña</h3>
          <p style="color:#555;">Recibimos una solicitud para restablecer tu contraseña.</p>
          <p style="margin:20px 0;">Usa el siguiente código:</p>
          <div style="font-size:28px;font-weight:bold;letter-spacing:5px;background:#e8f5e9;color:#1b5e20;padding:15px;border-radius:8px;display:inline-block;">
            ${code}
          </div>
          <p style="margin-top:20px; color:#777;">Este código expirará en 10 minutos.</p>
          <hr style="margin:30px 0;" />
          <p style="font-size:12px; color:#999;">Si no solicitaste este cambio, ignora este mensaje.</p>
        </div>
      </div>
    `,
  });
};
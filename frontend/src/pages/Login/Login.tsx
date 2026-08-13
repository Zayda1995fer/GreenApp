import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, verify2FA, registerUser, requestPasswordReset, resetPassword } from "../../api/authService";
import { Navbar } from "../../components/navbar/Navbar";
import { useAuth } from "../../components/rutasProtegidas/AuthContext";
import ReCAPTCHA from "react-google-recaptcha";
import "./Login.css";
import { initSessionTimer } from "../../components/utils_caducidad/sessionManager";

/* ─────────────────────────────────────────────
   UTILITIES
───────────────────────────────────────────── */
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getPasswordStrength = (pw: string): { score: number; label: string } => {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["", "Débil", "Regular", "Buena", "Fuerte"];
  return { score, label: labels[score] };
};

const strengthClass = (score: number, bar: number) => {
  if (bar > score) return "";
  if (score === 1) return "active-weak";
  if (score === 2) return "active-fair";
  if (score === 3) return "active-good";
  return "active-strong";
};

/* ─────────────────────────────────────────────
   COMPONENTE COMPARTIDO: FieldError
───────────────────────────────────────────── */
const FieldError = ({ msg }: { msg: string }) =>
  msg ? <span className="field-error">{msg}</span> : null;

/* ─────────────────────────────────────────────
   COMPONENTE COMPARTIDO: AlertBox
───────────────────────────────────────────── */
const AlertBox = ({
  type,
  msg,
}: {
  type: "success" | "error";
  msg: string;
}) =>
  msg ? (
    <div className={`alert-box ${type}`}>
      <span>{type === "success" ? "✓" : "✗"}</span>
      <span>{msg}</span>
    </div>
  ) : null;

/* ─────────────────────────────────────────────
   COMPONENTE COMPARTIDO: ModalWrapper
───────────────────────────────────────────── */
interface ModalWrapperProps {
  onClose: () => void;
  icon: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

const ModalWrapper = ({
  onClose,
  icon,
  title,
  subtitle,
  children,
}: ModalWrapperProps) => (
  <div
    className="modal-overlay"
    onMouseDown={(e) => e.target === e.currentTarget && onClose()}
  >
    <div className="modal-card" role="dialog" aria-modal="true">
      <div className="modal-header">
        <div className="modal-header-left">
          <div className="modal-icon-wrap">{icon}</div>
          <div>
            <h2 className="modal-title">{title}</h2>
            {subtitle && <p className="modal-subtitle">{subtitle}</p>}
          </div>
        </div>
        <button
          className="btn-modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ✕
        </button>
      </div>
      {children}
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   MODAL: Verify 2FA
───────────────────────────────────────────── */
interface Verify2FAProps {
  onSuccess: (token: string, user: unknown) => void;
  onCancel: () => void;
}

const Verify2FAModal = ({ onSuccess, onCancel }: Verify2FAProps) => {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  const handleDigit = (idx: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits];
    next[idx] = val;
    setDigits(next);
    setHasError(false);
    setErrorMsg("");
    if (val && idx < 5) inputsRef.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(""));
      inputsRef.current[5]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < 6) {
      setHasError(true);
      setErrorMsg("Completa los 6 dígitos del código.");
      return;
    }
    setLoading(true);
    try {
      const userId = localStorage.getItem("2fa_userId");
      if (!userId) throw new Error("Sesión inválida. Vuelve a iniciar sesión.");
      const data = await verify2FA(Number(userId), code);
      localStorage.removeItem("2fa_userId");
      onSuccess(data.token, data.user);
    } catch (err: any) {
      setHasError(true);
      setDigits(Array(6).fill(""));
      setErrorMsg(
        err.message || "El código es incorrecto o ya expiró. Inténtalo de nuevo."
      );
      setTimeout(() => inputsRef.current[0]?.focus(), 50);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrapper
      onClose={onCancel}
      icon="🔒"
      title="Verificación en dos pasos"
      subtitle="Ingresa el código de 6 dígitos de tu app autenticadora"
    >
      <form className="modal-form" onSubmit={handleVerify}>
        <p className="otp-label">Código de verificación</p>
        <div className={`otp-grid${hasError ? " otp-error" : ""}`} onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { inputsRef.current[i] = el; }}
              maxLength={1}
              value={d}
              className={`otp-input${d ? " filled" : ""}`}
              onChange={(e) => handleDigit(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              inputMode="numeric"
              autoComplete="one-time-code"
            />
          ))}
        </div>

        <AlertBox type="error" msg={errorMsg} />

        <button className="btn-modal-cta" disabled={loading}>
          {loading ? "Verificando…" : "Confirmar acceso →"}
        </button>

        <p className="helper-text">
          ¿No recibiste el código?{" "}
          <button type="button" onClick={onCancel}>
            Cancelar e intentar de nuevo
          </button>
        </p>
      </form>
    </ModalWrapper>
  );
};

/* ─────────────────────────────────────────────
   MODAL: Register
───────────────────────────────────────────── */


const strongPasswordRegex =
  /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

const RegisterModal = ({
  onCancel,
  onRequire2FA,
}: {
  onCancel: () => void;
  onRequire2FA: (userId: number) => void;
}) => {
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const strength = getPasswordStrength(form.password);

  const validate = () => {
    const e: Record<string, string> = {};

    if (!form.nombre.trim()) {
      e.nombre = "El nombre es obligatorio.";
    }

    if (!form.apellido.trim()) {
      e.apellido = "El apellido es obligatorio.";
    }

    if (!emailRegex.test(form.email)) {
      e.email = "Ingresa un correo válido (ej. usuario@dominio.com).";
    }

    if (!form.password) {
      e.password = "La contraseña es obligatoria.";
    } else if (!strongPasswordRegex.test(form.password)) {
      e.password =
        "Debe tener mínimo 8 caracteres, una mayúscula y un carácter especial.";
    }

    if (!form.confirmPassword) {
      e.confirmPassword = "Confirma tu contraseña.";
    } else if (form.confirmPassword !== form.password) {
      e.confirmPassword = "Las contraseñas no coinciden.";
    }

    return e;
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    setGlobalError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
     console.log("📤 Enviando al backend:", {
    nombre: form.nombre,
    apellido: form.apellido,
    email: form.email,
    password: form.password,
    recaptchaToken
  });
    setLoading(true);
    try {
      const resp = await registerUser({
        nombre: form.nombre,
        apellido: form.apellido,
        email: form.email,
        password: form.password,
        recaptchaToken: recaptchaToken as string,
      });
          console.log("📥 Respuesta backend:", resp);


      onCancel();
      onRequire2FA(resp.userId);
    } catch (err: any) {
      setGlobalError(
        err.message || "No se pudo crear la cuenta. Inténtalo más tarde."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrapper
      onClose={onCancel}
      icon="🌿"
      title="Crear cuenta"
      subtitle="Completa los datos para registrarte"
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <AlertBox type="error" msg={globalError} />

        <div>
          <input
            name="nombre"
            placeholder="Nombre *"
            value={form.nombre}
            onChange={handleChange}
            className={errors.nombre ? "input-error" : ""}
          />
          <FieldError msg={errors.nombre} />
        </div>

        <div>
          <input
            name="apellido"
            placeholder="Apellido *"
            value={form.apellido}
            onChange={handleChange}
            className={errors.apellido ? "input-error" : ""}
          />
          <FieldError msg={errors.apellido} />
        </div>

        <div>
          <input
            name="email"
            placeholder="Correo electrónico *"
            value={form.email}
            onChange={handleChange}
            inputMode="email"
            autoComplete="email"
            className={errors.email ? "input-error" : ""}
          />
          <FieldError msg={errors.email} />
        </div>
        <div>
          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Contraseña (mín. 8, 1 mayúscula y 1 símbolo) *"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              className={errors.password ? "input-error" : ""}
            />
            <button
              type="button"
              className="btn-toggle-pw"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>
          {form.password && (
            <div className="password-strength">
              {[1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  className={`strength-bar ${strengthClass(strength.score, bar)}`}
                />
              ))}
              <span className="strength-label">{strength.label}</span>
            </div>
          )}
          <FieldError msg={errors.password} />
        </div>

        <div>
          <div className="password-wrapper">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirmar contraseña *"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              className={errors.confirmPassword ? "input-error" : ""}
            />
            <button
              type="button"
              className="btn-toggle-pw"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>

          {/* Mostrar fuerza SOLO si ya empezó a escribir */}
          {form.confirmPassword && (
            <div className="password-strength">
              {[1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  className={`strength-bar ${strengthClass(strength.score, bar)}`}
                />
              ))}
              <span className="strength-label">{strength.label}</span>
            </div>
          )}

          <FieldError msg={errors.confirmPassword} />
        </div>
        <div style={{ margin: "20px 0", display: "flex", justifyContent: "center" }}>
          <ReCAPTCHA
            sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY || ""}
            onChange={(val) => setRecaptchaToken(val)}
          />
        </div>

        <button className="btn-modal-cta" disabled={loading || !recaptchaToken}>
          {loading ? "Creando cuenta…" : "Registrarme →"}
        </button>
      </form>
    </ModalWrapper>
  );
};

/* ─────────────────────────────────────────────
   MODAL: Forgot Password
───────────────────────────────────────────── */
const ForgotPasswordModal = ({
  onCancel,
  onSuccess,
}: {
  onCancel: () => void;
  onSuccess: (msg: string) => void;
}) => {
  const [step, setStep] = useState(1);
  const [emailForReset, setEmailForReset] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const strength = getPasswordStrength(newPassword);


  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailRegex.test(email)) {
      setErrors({ email: "Ingresa un correo electrónico válido." });
      return;
    }
    setLoading(true);
    try {
      const data = await requestPasswordReset(email);
      setEmailForReset(email);
      setStep(2);
      setGlobalError("");
    } catch (err: any) {
      setGlobalError(
        err.message ||
        "Si el correo existe, recibirás un código."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (code.trim().length < 6) {
      errs.code = "El código debe tener 6 dígitos.";
    }

    if (!newPassword) {
      errs.newPassword = "La contraseña es obligatoria.";
    } else if (!strongPasswordRegex.test(newPassword)) {
      errs.newPassword =
        "Debe tener mínimo 8 caracteres, una mayúscula y un carácter especial.";
    }

    if (!confirmPassword) {
      errs.confirmPassword = "Confirma tu contraseña.";
    } else if (confirmPassword !== newPassword) {
      errs.confirmPassword = "Las contraseñas no coinciden.";
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ email: emailForReset, code, newPassword });
      onSuccess("¡Contraseña actualizada! Ahora puedes iniciar sesión.");
      onCancel();
    } catch (err: any) {
      setGlobalError(
        err.message ||
        "El código es incorrecto o ya expiró. Solicita uno nuevo."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalWrapper
      onClose={onCancel}
      icon="🔑"
      title={step === 1 ? "Recuperar contraseña" : "Nueva contraseña"}
      subtitle={
        step === 1
          ? "Te enviaremos un código a tu correo"
          : `Código enviado a ${email}`
      }
    >
      {/* Step indicator */}
      <div className="modal-steps">
        <div className={`step-dot ${step >= 1 ? "done" : ""}`} />
        <div className={`step-dot ${step === 2 ? "active" : ""}`} />
      </div>

      <AlertBox type="error" msg={globalError} />

      {step === 1 ? (
        <form className="modal-form" onSubmit={handleSendCode}>
          <div>
            <input
              placeholder="Correo electrónico *"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors({}); setGlobalError(""); }}
              inputMode="email"
              autoComplete="email"
              className={errors.email ? "input-error" : ""}
            />
            <FieldError msg={errors.email || ""} />
          </div>
          <button className="btn-modal-cta" disabled={loading}>
            {loading ? "Enviando código…" : "Enviar código →"}
          </button>
          <p className="helper-text">
            ¿Ya tienes el código?{" "}
            <button type="button" onClick={() => setStep(2)}>
              Ir al siguiente paso
            </button>
          </p>
        </form>
      ) : (
        <form className="modal-form" onSubmit={handleReset}>
          <div>
            <input
              placeholder="Código de 6 dígitos *"
              value={code}
              onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setErrors((p) => ({ ...p, code: "" })); }}
              maxLength={6}
              inputMode="numeric"
              className={errors.code ? "input-error" : ""}
            />
            <FieldError msg={errors.code || ""} />
          </div>

          <div className="modal-divider" />

          <div>
            <div className="password-wrapper">
              <input
                type={showPw ? "text" : "password"}
                placeholder="Nueva contraseña (mín. 8, 1 mayúscula y 1 símbolo) *"
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setErrors((p) => ({ ...p, newPassword: "" })); }}
                autoComplete="new-password"
                className={errors.newPassword ? "input-error" : ""}
              />
              <button
                type="button"
                className="btn-toggle-pw"
                onClick={() => setShowPw(!showPw)}
              >
                {showPw ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            {newPassword && (
              <div className="password-strength">
                {[1, 2, 3, 4].map((bar) => (
                  <div
                    key={bar}
                    className={`strength-bar ${strengthClass(strength.score, bar)}`}
                  />
                ))}
                <span className="strength-label">{strength.label}</span>
              </div>
            )}
            <FieldError msg={errors.newPassword || ""} />
          </div>

          <div>
            <input
              type="password"
              placeholder="Confirmar nueva contraseña *"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); setErrors((p) => ({ ...p, confirmPassword: "" })); }}
              autoComplete="new-password"
              className={errors.confirmPassword ? "input-error" : ""}
            />
            <FieldError msg={errors.confirmPassword || ""} />
          </div>

          <button className="btn-modal-cta" disabled={loading}>
            {loading ? "Actualizando…" : "Cambiar contraseña →"}
          </button>

          <p className="helper-text">
            ¿No recibiste el código?{" "}
            <button
              type="button"
              onClick={() => { setStep(1); setGlobalError(""); }}
            >
              Reenviar
            </button>
          </p>
        </form>
      )}
    </ModalWrapper>
  );
};

/* ─────────────────────────────────────────────
   LOGIN PAGE
───────────────────────────────────────────── */
export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [globalError, setGlobalError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const validateLogin = () => {
    const e: { email?: string; password?: string } = {};
    if (!emailRegex.test(email)) {
      e.email = "Ingresa un correo electrónico válido.";
    }
    if (!password) {
      e.password = "La contraseña es obligatoria.";
    }
    return e;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const errs = validateLogin();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setGlobalError("");

    try {
      const data = await loginUser(email, password);

      // Guardar ID temporal para 2FA
      localStorage.setItem("2fa_userId", data.userId);

      // Abrir modal de verificación
      setShow2FA(true);

    } catch (err: any) {
      setGlobalError(
        err.message ||
        "Credenciales incorrectas. Verifica tu correo y contraseña."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = (token: string, user: unknown) => {
    // Guardar token
    localStorage.setItem("token", token);

    // Actualizar contexto global
    login(user as any);
    initSessionTimer();

    // Redirigir
    navigate("/");
  };

  const modalOpen = show2FA || showRegister || showForgot;

  return (
    <div>
      <Navbar />

      <div className={`lp-root${modalOpen ? " is-blurred" : ""}`}>

        {/* Panel izquierdo */}
        <div className="login-panel">
          <div className="panel-logo">
            <div className="panel-logo-leaf">🌿</div>
            GreenApp
          </div>

          <div className="panel-body">
            <h2>Tu jardín,<br />nuestra pasión.</h2>
            <p>Accede a tu cuenta para gestionar pedidos, servicios y más.</p>
          </div>

          <p className="panel-footer">© 2026 Viveros S.A.</p>
        </div>

        {/* Formulario */}
        <div className="login-form-area">
          <div className="login-card">

            <div className="login-card-header">
              <span className="login-eyebrow">Bienvenido</span>
              <h1>Iniciar sesión</h1>
            </div>

            <AlertBox type="success" msg={successMsg} />
            <AlertBox type="error" msg={globalError} />

            <form className="login-form" onSubmit={handleLogin} noValidate>

              {/* Email */}
              <div className="form-group">
                <label htmlFor="login-email">Correo electrónico</label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  autoComplete="email"
                  placeholder="usuario@correo.com"
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((p) => ({ ...p, email: "" }));
                    setGlobalError("");
                  }}
                  className={errors.email ? "input-error" : ""}
                />
                <FieldError msg={errors.email || ""} />
              </div>

              {/* Password con mostrar/ocultar */}
              <div className="form-group">
                <label htmlFor="login-password">Contraseña</label>

                <div style={{ position: "relative" }}>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    autoComplete="current-password"
                    placeholder="Tu contraseña"
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors((p) => ({ ...p, password: "" }));
                      setGlobalError("");
                    }}
                    className={errors.password ? "input-error" : ""}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer"
                    }}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>

                <FieldError msg={errors.password || ""} />
              </div>

              {/* Olvidé contraseña */}
              <div className="form-forgot">
                <button type="button" onClick={() => setShowForgot(true)}>
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {/* Botón */}
              <button className="btn-login" disabled={loading}>
                {loading ? "Entrando…" : "Entrar →"}
              </button>

            </form>

            {/* Registro */}
            <p className="login-register-link">
              ¿No tienes cuenta?{" "}
              <button onClick={() => setShowRegister(true)}>
                Crear cuenta gratis
              </button>
            </p>

          </div>
        </div>
      </div>

      {/* MODALES */}

      {show2FA && (
        <Verify2FAModal
          onSuccess={handleSuccess}
          onCancel={() => setShow2FA(false)}
        />
      )}

      {showRegister && (
        <RegisterModal
          onCancel={() => setShowRegister(false)}
          onRequire2FA={(userId) => {
            setShowRegister(false);
            localStorage.setItem("2fa_userId", userId.toString());
            setShow2FA(true);
            setSuccessMsg("Código enviado al correo. Verifica tu cuenta.");
          }}
        />
      )}

      {showForgot && (
        <ForgotPasswordModal
          onCancel={() => setShowForgot(false)}
          onSuccess={setSuccessMsg}
        />
      )}

    </div>
  );
};
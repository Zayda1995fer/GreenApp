import "./footer.general.css";

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span className="footer-logo">🌿 GreenApp</span>

        <nav className="footer-links">
          <a href="#">Privacidad</a>
          <a href="#">Términos</a>
          <a href="#">FAQ</a>
        </nav>

        <span className="footer-copy">
          © 2026 Viveros S.A. Todos los derechos reservados.
        </span>
      </div>
    </footer>
  );
};
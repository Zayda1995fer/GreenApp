import { useState, useEffect } from "react";
import { Navbar } from "../../components/navbar/Navbar";
import { Link } from "react-router-dom";
import "./Home.css";

const heroBg = "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1400&q=80";
const servicePruning = "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80";
const servicePests = "https://images.unsplash.com/photo-1584467735815-f778f274e296?w=600&q=80";
const serviceIrrigation = "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80";
const serviceLandscape = "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80";

const services = [
  {
    img: servicePruning,
    icon: "✂️",
    title: "Poda Especializada",
    desc: "Mantenimiento experto para garantizar la salud, estética y crecimiento vigoroso de sus árboles y arbustos.",
  },
  {
    img: servicePests,
    icon: "🐛",
    title: "Control de Plagas",
    desc: "Soluciones ecológicas y tratamientos preventivos para proteger su jardín de insectos y enfermedades comunes.",
  },
  {
    img: serviceIrrigation,
    icon: "💧",
    title: "Sistemas de Fertirriego",
    desc: "Optimización de nutrientes y riego automático de alta eficiencia para un crecimiento equilibrado y ahorro de agua.",
  },
  {
    img: serviceLandscape,
    icon: "🌳",
    title: "Plantación y Paisajismo",
    desc: "Diseño creativo y ejecución profesional de espacios verdes únicos adaptados a su entorno y estilo de vida.",
  },
];

const proyectos = [
  {
    img: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=1000&q=80",
    title: "Diseño de Jardín Zen Privado",
    desc: "Un espacio de relajación con elementos naturales y control de ruido.",
  },
  {
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1000&q=80",
    title: "Restauración de Fachadas Verdes",
    desc: "Muro perimetral vivo para edificio corporativo.",
  },
  {
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1000&q=80",
    title: "Mantenimiento Residencial",
    desc: "Servicio completo y periódico de sistema de irrigación y poda.",
  }
];

export const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => setCurrentSlide((p) => (p + 1) % proyectos.length);
  const prevSlide = () => setCurrentSlide((p) => (p - 1 + proyectos.length) % proyectos.length);

  // Auto slide validation requirement
  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <Navbar />
      <section className="hero">
        <div className="hero-bg" style={{ backgroundImage: `url('${heroBg}')` }} />
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="hero-badge">Excelencia en Jardinería</span>
          <h1 className="hero-title">
            Nuestros Servicios<br />Profesionales
          </h1>
          <p className="hero-sub">
            Ofrecemos soluciones integrales y expertas para el mantenimiento<br />
            y diseño de sus espacios verdes.
          </p>
          <div className="hero-actions">
            <button className="btn-primary">Consultar Disponibilidad</button>
            <Link to="/compras">
              <button className="btn-outline">Ver Productos</button>
            </Link>
          </div>
        </div>
      </section>

      <section className="services-section">
        <div className="section-header">
          <p className="section-eyebrow">Lo que hacemos</p>
          <h2 className="section-title">Cuidado <span>Especializado</span></h2>
          <div className="section-rule" />
        </div>

        <div className="cards-grid">
          {services.map((s) => (
            <div className="service-card" key={s.title}>
              <img className="card-image" src={s.img} alt={s.title} loading="lazy" />
              <div className="card-body">
                <div className="card-icon-wrap">{s.icon}</div>
                <h3 className="card-title">{s.title}</h3>
                <p className="card-desc">{s.desc}</p>
                <button className="card-cta">Solicitar Presupuesto <span>→</span></button>
              </div>
            </div>
          ))}
        </div>
      </section>


      {/* ── CAROUSEL DE PROYECTOS (Requísito Dinámico) ── */}
      <section className="carousel-section">
        <div className="section-header" style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <p className="section-eyebrow">Nuestro Portafolio</p>
          <h2 className="section-title">Galería de <span>Proyectos</span></h2>
          <div className="section-rule" />
        </div>

        <div className="carousel-container">
          <button className="carousel-btn prev" onClick={prevSlide}>❮</button>

          <div className="carousel-track-wrapper">
            <div className="carousel-track" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
              {proyectos.map((p, idx) => (
                <div className="carousel-slide" key={idx}>
                  <div className="slide-card">
                    <img src={p.img} alt={p.title} />
                    <div className="slide-content">
                      <h3>{p.title}</h3>
                      <p>{p.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="carousel-btn next" onClick={nextSlide}>❯</button>
        </div>

        <div className="carousel-indicators">
          {proyectos.map((_, idx) => (
            <span
              key={idx}
              className={`dot ${idx === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(idx)}
            />
          ))}
        </div>
      </section>


      <div className="cta-wrap">
        <div className="cta-banner">
          <div className="cta-text">
            <h2 className="cta-title">¿Necesitas un proyecto a medida?</h2>
            <p className="cta-sub">
              Nuestros expertos están listos para transformar tu jardín.<br />
              Solicita una visita técnica hoy mismo.
            </p>
          </div>
          <div className="cta-actions">
            <button className="btn-white">Contactar Ahora</button>
            <Link to="/compras">
              <button className="btn-outline">Ver Productos</button>
            </Link>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-logo">🌿 GreenApp</span>
          <nav className="footer-links">
            <a href="#">Privacidad</a>
            <a href="#">Términos</a>
            <a href="#">FAQ</a>
          </nav>
          <span className="footer-copy">© 2026 Viveros S.A. Todos los derechos reservados.</span>
        </div>
      </footer>
    </>
  );
};
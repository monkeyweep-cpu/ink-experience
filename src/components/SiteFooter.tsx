interface SiteFooterProps {
  onNavigate: (id: string) => void;
  onExperience: () => void;
}

export function SiteFooter({ onNavigate, onExperience }: SiteFooterProps) {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand-block">
          <p className="footer__brand">THE INK EXPERIENCE</p>
          <p className="footer__tag">Para siempre, con diseño.</p>
        </div>
        <div className="footer__cols">
          <div className="footer__col">
            <span className="footer__label">Explorar</span>
            <button type="button" onClick={() => onNavigate("studio")}>
              Estudio
            </button>
            <button type="button" onClick={() => onNavigate("process")}>
              Proceso
            </button>
            <button type="button" onClick={() => onNavigate("gallery")}>
              Galería
            </button>
          </div>
          <div className="footer__col">
            <span className="footer__label">Visitar</span>
            <button type="button" onClick={onExperience}>
              Experiencia 3D
            </button>
            <button type="button" onClick={() => onNavigate("book")}>
              Cita
            </button>
          </div>
          <div className="footer__col">
            <span className="footer__label">Contacto</span>
            <a href="mailto:hello@theinkexperience.studio">
              hello@theinkexperience.studio
            </a>
            <span className="footer__muted">Solo con cita</span>
          </div>
        </div>
      </div>
      <div className="footer__bar">
        <span>© {new Date().getFullYear()} THE INK EXPERIENCE</span>
        <span>Atelier de lettering</span>
      </div>
    </footer>
  );
}

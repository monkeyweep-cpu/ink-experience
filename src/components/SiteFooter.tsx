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
          <p className="footer__tag">Forever, by design.</p>
        </div>
        <div className="footer__cols">
          <div className="footer__col">
            <span className="footer__label">Explore</span>
            <button type="button" onClick={() => onNavigate("studio")}>
              Studio
            </button>
            <button type="button" onClick={() => onNavigate("process")}>
              Process
            </button>
            <button type="button" onClick={() => onNavigate("gallery")}>
              Gallery
            </button>
          </div>
          <div className="footer__col">
            <span className="footer__label">Visit</span>
            <button type="button" onClick={onExperience}>
              3D Experience
            </button>
            <button type="button" onClick={() => onNavigate("book")}>
              Book
            </button>
          </div>
          <div className="footer__col">
            <span className="footer__label">Contact</span>
            <a href="mailto:hello@theinkexperience.studio">
              hello@theinkexperience.studio
            </a>
            <span className="footer__muted">By appointment only</span>
          </div>
        </div>
      </div>
      <div className="footer__bar">
        <span>© {new Date().getFullYear()} THE INK EXPERIENCE</span>
        <span>Lettering atelier</span>
      </div>
    </footer>
  );
}

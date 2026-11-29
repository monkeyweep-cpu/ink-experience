interface NavProps {
  onNavigate: (id: string) => void;
  onExperience: () => void;
  solid?: boolean;
}

const LINKS = [
  { id: "studio", label: "Estudio" },
  { id: "process", label: "Proceso" },
  { id: "gallery", label: "Galería" },
  { id: "book", label: "Cita" },
] as const;

export function Nav({ onNavigate, onExperience, solid }: NavProps) {
  return (
    <header className={`nav${solid ? " nav--solid" : ""}`}>
      <button
        type="button"
        className="nav__brand"
        onClick={() => onNavigate("top")}
        aria-label="THE INK EXPERIENCE inicio"
      >
        THE INK EXPERIENCE
      </button>
      <nav className="nav__links" aria-label="Principal">
        {LINKS.map((l) => (
          <button
            key={l.id}
            type="button"
            className="nav__link"
            onClick={() => onNavigate(l.id)}
          >
            {l.label}
          </button>
        ))}
        <button type="button" className="nav__cta" onClick={onExperience}>
          Experiencia
        </button>
      </nav>
    </header>
  );
}

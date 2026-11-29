interface NavProps {
  onNavigate: (id: string) => void;
  onExperience: () => void;
  solid?: boolean;
}

const LINKS = [
  { id: "studio", label: "Studio" },
  { id: "process", label: "Process" },
  { id: "gallery", label: "Gallery" },
  { id: "book", label: "Book" },
] as const;

export function Nav({ onNavigate, onExperience, solid }: NavProps) {
  return (
    <header className={`nav${solid ? " nav--solid" : ""}`}>
      <button
        type="button"
        className="nav__brand"
        onClick={() => onNavigate("top")}
        aria-label="THE INK EXPERIENCE home"
      >
        THE INK EXPERIENCE
      </button>
      <nav className="nav__links" aria-label="Primary">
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
          Experience
        </button>
      </nav>
    </header>
  );
}

import { useState } from "react";

interface NavProps {
  onNavigate: (id: string) => void;
  onExperience: () => void;
  solid?: boolean;
  activeId?: string;
}

const LINKS = [
  { id: "studio", label: "Estudio" },
  { id: "process", label: "Proceso" },
  { id: "gallery", label: "Galería" },
  { id: "book", label: "Cita" },
] as const;

export function Nav({ onNavigate, onExperience, solid, activeId }: NavProps) {
  const [open, setOpen] = useState(false);

  const go = (id: string) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <header className={`nav${solid || open ? " nav--solid" : ""}${open ? " nav--open" : ""}`}>
      <button
        type="button"
        className="nav__brand"
        onClick={() => go("top")}
        aria-label="THE INK EXPERIENCE inicio"
      >
        THE INK EXPERIENCE
      </button>

      <button
        type="button"
        className="nav__menu-btn"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
      </button>

      <nav className="nav__links" id="site-nav" aria-label="Principal">
        {LINKS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`nav__link${activeId === l.id ? " is-active" : ""}`}
            onClick={() => go(l.id)}
          >
            {l.label}
          </button>
        ))}
        <button
          type="button"
          className="nav__cta"
          onClick={() => {
            setOpen(false);
            onExperience();
          }}
        >
          Experiencia
        </button>
      </nav>
    </header>
  );
}

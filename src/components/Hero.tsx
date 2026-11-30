import { useState } from "react";

interface HeroProps {
  onEnter: () => void;
}

export function Hero({ onEnter }: HeroProps) {
  const [exiting, setExiting] = useState(false);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onEnter, 650);
  };

  return (
    <section
      className={`hero hero--site${exiting ? " hero__exit" : ""}`}
      id="top"
      aria-label="Introducción"
    >
      <div className="hero__visual" aria-hidden />
      <div className="hero__atmosphere" aria-hidden>
        <div className="hero__warm" />
        <div className="hero__grain" />
        <div className="hero__vignette" />
      </div>
      <div className="hero__content">
        <p className="hero__eyebrow">Atelier de tipografía · Privado</p>
        <h1 className="hero__brand">
          THE INK
          <br />
          EXPERIENCE
        </h1>
        <div className="hero__divider" aria-hidden />
        <p className="hero__line">Para siempre</p>
        <p className="hero__support">
          Palabras diseñadas para tu cuerpo — proporción, curva y tinta
          permanente en un estudio silencioso.
        </p>
        <div className="hero__actions">
          <button type="button" className="hero__cta" onClick={handleEnter}>
            Comenzar experiencia
          </button>
          <button
            type="button"
            className="hero__scroll"
            onClick={() =>
              document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Descubre el estudio
          </button>
        </div>
      </div>
    </section>
  );
}

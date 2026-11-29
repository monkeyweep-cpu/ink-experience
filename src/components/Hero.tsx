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
    <section className={`hero${exiting ? " hero__exit" : ""}`} aria-label="Intro">
      <div className="hero__atmosphere" aria-hidden>
        <div className="hero__orb" />
        <div className="hero__grain" />
        <div className="hero__vignette" />
      </div>
      <div className="hero__content">
        <h1 className="hero__brand">
          THE INK
          <br />
          EXPERIENCE
        </h1>
        <p className="hero__line">Forever</p>
        <button type="button" className="hero__cta" onClick={handleEnter}>
          Begin
        </button>
      </div>
    </section>
  );
}

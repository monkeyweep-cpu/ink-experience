import { useEffect, useState } from "react";
import { Nav } from "./Nav";
import { Hero } from "./Hero";
import { Studio } from "./Studio";
import { Process } from "./Process";
import { Gallery } from "./Gallery";
import { Booking } from "./Booking";
import { SiteFooter } from "./SiteFooter";
import { useReveal } from "../hooks/useReveal";

interface MarketingProps {
  onExperience: () => void;
}

const SECTION_IDS = ["studio", "process", "gallery", "book"] as const;

export function Marketing({ onExperience }: MarketingProps) {
  const [solidNav, setSolidNav] = useState(false);
  const [activeId, setActiveId] = useState("");
  const ctaRef = useReveal<HTMLElement>();

  useEffect(() => {
    const onScroll = () => {
      setSolidNav(window.scrollY > window.innerHeight * 0.55);

      let current = "";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= window.innerHeight * 0.35) current = id;
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navigate = (id: string) => {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="site">
      <Nav
        onNavigate={navigate}
        onExperience={onExperience}
        solid={solidNav}
        activeId={activeId}
      />
      <Hero onEnter={onExperience} />
      <Studio />
      <Process />
      <Gallery />
      <section
        className="section experience-cta reveal"
        aria-labelledby="exp-cta-title"
        ref={ctaRef}
      >
        <div className="section__inner experience-cta__inner">
          <p className="section__eyebrow">La experiencia</p>
          <h2 className="section__title" id="exp-cta-title">
            Míralo en el cuerpo
            <br />
            antes de la aguja
          </h2>
          <p className="section__lede">
            Coloca tus palabras sobre la piel — tipografía, tamaño, tono y zona —
            con cámara cinematográfica. Llega a tu cita con la decisión hecha.
          </p>
          <button type="button" className="hero__cta" onClick={onExperience}>
            Abrir experiencia 3D
          </button>
        </div>
      </section>
      <Booking onExperience={onExperience} />
      <SiteFooter onNavigate={navigate} onExperience={onExperience} />
    </div>
  );
}

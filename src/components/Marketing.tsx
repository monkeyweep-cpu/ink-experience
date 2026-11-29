import { useEffect, useState } from "react";
import { Nav } from "./Nav";
import { Hero } from "./Hero";
import { Studio } from "./Studio";
import { Process } from "./Process";
import { Gallery } from "./Gallery";
import { Booking } from "./Booking";
import { SiteFooter } from "./SiteFooter";

interface MarketingProps {
  onExperience: () => void;
}

export function Marketing({ onExperience }: MarketingProps) {
  const [solidNav, setSolidNav] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolidNav(window.scrollY > window.innerHeight * 0.65);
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
      <Nav onNavigate={navigate} onExperience={onExperience} solid={solidNav} />
      <Hero onEnter={onExperience} />
      <Studio />
      <Process />
      <Gallery />
      <section className="section experience-cta" aria-labelledby="exp-cta-title">
        <div className="section__inner experience-cta__inner">
          <p className="section__eyebrow">The experience</p>
          <h2 className="section__title" id="exp-cta-title">
            See it on the body
          </h2>
          <p className="section__lede">
            Place your words on a rotatable figure — live text, size, and ink —
            before you book the chair.
          </p>
          <button type="button" className="hero__cta" onClick={onExperience}>
            Open configurator
          </button>
        </div>
      </section>
      <Booking onExperience={onExperience} />
      <SiteFooter onNavigate={navigate} onExperience={onExperience} />
    </div>
  );
}

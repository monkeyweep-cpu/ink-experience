import { useReveal } from "../hooks/useReveal";

/** Cada celda usa una tipografía distinta — muestras en español. */
const PIECES = [
  {
    text: "Haz que todo desaparezca",
    style: "Orquídea",
    place: "Espalda",
    font: "orchid",
  },
  {
    text: "Fuerza",
    style: "Cursiva fina",
    place: "Costilla",
    font: "script",
  },
  {
    text: "Para siempre",
    style: "Editorial",
    place: "Antebrazo",
    font: "editorial",
  },
  {
    text: "Silencio",
    style: "Línea fina",
    place: "Clavícula",
    font: "fineline",
  },
  {
    text: "Viaje",
    style: "Gótica",
    place: "Pantorrilla",
    font: "blackletter",
  },
  {
    text: "Amor",
    style: "Italiana",
    place: "Hombro",
    font: "italiana",
  },
  {
    text: "Libre",
    style: "Clásica",
    place: "Muñeca",
    font: "classic",
  },
  {
    text: "Vida",
    style: "Bodoni",
    place: "Costado",
    font: "bodoni",
  },
] as const;

export function Gallery() {
  const ref = useReveal<HTMLElement>();

  return (
    <section className="section gallery reveal" id="gallery" ref={ref}>
      <div className="section__inner">
        <p className="section__eyebrow">Tipografía</p>
        <h2 className="section__title">Estilos en muestra</h2>
        <p className="section__lede">
          Ocho voces tipográficas distintas — cursiva, serif editorial, línea
          fina, gótica y más — cada una medida al cuerpo, nunca como un sello
          decorativo.
        </p>
        <ul className="gallery__grid">
          {PIECES.map((p, i) => (
            <li
              key={`${p.style}-${p.text}`}
              className={`gallery__item gallery__item--${p.font}`}
              style={{ transitionDelay: `${i * 35}ms` }}
            >
              <span className="gallery__text">{p.text}</span>
              <span className="gallery__meta">
                {p.style} · {p.place}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

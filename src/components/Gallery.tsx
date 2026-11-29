import { useReveal } from "../hooks/useReveal";

const PIECES = [
  { text: "Pura Vida", style: "Orquídea", place: "Pecho" },
  { text: "Fuerza", style: "Cursiva", place: "Costilla" },
  { text: "Forever", style: "Serif fina", place: "Antebrazo" },
  { text: "Still", style: "Línea fina", place: "Clavícula" },
  { text: "Voyage", style: "Orquídea", place: "Pantorrilla" },
  { text: "Amor", style: "Cursiva", place: "Hombro" },
] as const;

export function Gallery() {
  const ref = useReveal<HTMLElement>();

  return (
    <section className="section gallery reveal" id="gallery" ref={ref}>
      <div className="section__inner">
        <p className="section__eyebrow">Tipografía</p>
        <h2 className="section__title">Estilos en muestra</h2>
        <p className="section__lede">
          Una selección del trabajo tipográfico que más colocamos — cada pieza
          medida al cuerpo, nunca como un sello decorativo.
        </p>
        <ul className="gallery__grid">
          {PIECES.map((p, i) => (
            <li
              key={p.text}
              className="gallery__item"
              style={{ transitionDelay: `${i * 40}ms` }}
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

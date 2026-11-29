const PIECES = [
  { text: "Pura Vida", style: "Orchid", place: "Pecho" },
  { text: "Fuerza", style: "Script", place: "Costilla" },
  { text: "Forever", style: "Editorial", place: "Antebrazo" },
  { text: "Still", style: "Línea fina", place: "Clavícula" },
  { text: "Voyage", style: "Orchid", place: "Pantorrilla" },
  { text: "Amor", style: "Script", place: "Hombro" },
] as const;

export function Gallery() {
  return (
    <section className="section gallery" id="gallery">
      <div className="section__inner">
        <p className="section__eyebrow">Lettering</p>
        <h2 className="section__title">Estilos en muestra</h2>
        <p className="section__lede">
          Una selección del trabajo tipográfico que más colocamos — cada pieza
          medida al cuerpo, nunca como un sello decorativo.
        </p>
        <ul className="gallery__grid">
          {PIECES.map((p) => (
            <li key={p.text} className="gallery__item">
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

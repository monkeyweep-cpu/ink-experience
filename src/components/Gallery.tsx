const PIECES = [
  { text: "Pura Vida", style: "Orchid", place: "Chest" },
  { text: "Fuerza", style: "Script", place: "Rib" },
  { text: "Forever", style: "Editorial", place: "Forearm" },
  { text: "Still", style: "Fine line", place: "Collarbone" },
  { text: "Voyage", style: "Orchid", place: "Calf" },
  { text: "Amor", style: "Script", place: "Shoulder" },
] as const;

export function Gallery() {
  return (
    <section className="section gallery" id="gallery">
      <div className="section__inner">
        <p className="section__eyebrow">Lettering</p>
        <h2 className="section__title">Style showcase</h2>
        <p className="section__lede">
          A sample of text work we place most often — each piece sized to the
          body, never stamped as decoration.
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

const STEPS = [
  {
    n: "01",
    title: "Consult",
    body: "Share the words, placement, and feeling. We refine letterforms and scale before anything touches skin.",
  },
  {
    n: "02",
    title: "See it",
    body: "Preview your text on the body in our 3D experience — rotate, resize, and choose ink tone in real time.",
  },
  {
    n: "03",
    title: "Ink",
    body: "In the studio, we place the final stencil, adjust to your anatomy, and execute with quiet precision.",
  },
] as const;

export function Process() {
  return (
    <section className="section process" id="process">
      <div className="section__inner">
        <p className="section__eyebrow">How it works</p>
        <h2 className="section__title">From word to skin</h2>
        <ol className="process__list">
          {STEPS.map((s) => (
            <li key={s.n} className="process__item">
              <span className="process__n">{s.n}</span>
              <h3 className="process__heading">{s.title}</h3>
              <p className="process__body">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

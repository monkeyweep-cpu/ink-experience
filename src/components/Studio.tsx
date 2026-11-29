import { useReveal } from "../hooks/useReveal";

export function Studio() {
  const ref = useReveal<HTMLElement>();

  return (
    <section className="section studio reveal" id="studio" ref={ref}>
      <div className="section__inner studio__grid">
        <div className="studio__copy">
          <p className="section__eyebrow">El estudio</p>
          <h2 className="section__title">
            Tinta a medida,
            <br />
            con calma
          </h2>
          <p className="section__body">
            THE INK EXPERIENCE es un atelier privado de tipografía sobre piel y
            línea fina. Diseñamos pensando en el cuerpo — proporción, curva y
            permanencia — para que cada marca se sienta inevitable al tocar la
            piel.
          </p>
          <p className="section__body section__body--muted">
            Las citas son limitadas. Las consultas, personales. La sala está en
            silencio a propósito.
          </p>
        </div>
        <div className="studio__visual" aria-hidden>
          <div className="studio__frame">
            <span className="studio__script">Para siempre</span>
            <div className="studio__line" />
            <p className="studio__caption">Atelier · Tipografía · Piel</p>
          </div>
        </div>
      </div>
    </section>
  );
}

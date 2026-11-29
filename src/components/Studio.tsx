export function Studio() {
  return (
    <section className="section studio" id="studio">
      <div className="section__inner studio__grid">
        <div className="studio__copy">
          <p className="section__eyebrow">El estudio</p>
          <h2 className="section__title">
            Tinta a medida,
            <br />
            con calma
          </h2>
          <p className="section__body">
            THE INK EXPERIENCE es un atelier privado de lettering y línea fina.
            Diseñamos pensando en el cuerpo — proporción, curva y permanencia —
            para que cada marca se sienta inevitable al tocar la piel.
          </p>
          <p className="section__body section__body--muted">
            Las citas son limitadas. Las consultas, personales. La sala está
            en silencio a propósito.
          </p>
        </div>
        <div className="studio__visual" aria-hidden>
          <div className="studio__frame">
            <span className="studio__script">Para siempre</span>
            <div className="studio__line" />
            <p className="studio__caption">Atelier · Lettering · Piel</p>
          </div>
        </div>
      </div>
    </section>
  );
}

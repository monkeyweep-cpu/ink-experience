import { useReveal } from "../hooks/useReveal";

export function Studio() {
  const ref = useReveal<HTMLElement>();

  return (
    <section className="section studio reveal" id="studio" ref={ref}>
      <div className="section__inner studio__grid">
        <div className="studio__copy">
          <p className="section__eyebrow">El estudio</p>
          <h2 className="section__title">
            Un atelier,
            <br />
            no una clínica
          </h2>
          <p className="section__body">
            THE INK EXPERIENCE es un espacio privado de tipografía sobre piel.
            Diseñamos con el cuerpo en mente — proporción, curva y
            permanencia — para que cada palabra se sienta inevitable.
          </p>
          <p className="section__body section__body--muted">
            Citas limitadas. Consultas personales. Silenciosamente, para siempre.
          </p>
        </div>
        <div className="studio__visual" aria-hidden>
          <div className="studio__frame">
            <span className="studio__script">Silenciosamente</span>
            <div className="studio__line" />
            <p className="studio__caption">Para siempre · Tipografía · Piel</p>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useReveal } from "../hooks/useReveal";

const STEPS = [
  {
    n: "01",
    title: "Consulta",
    body: "Comparte las palabras, el lugar y la sensación. Refinamos tipografías y escala antes de tocar la piel.",
  },
  {
    n: "02",
    title: "Visualízalo",
    body: "Mira tu texto sobre el cuerpo en nuestra experiencia 3D — gira, cambia el tamaño y el tono de tinta en tiempo real.",
  },
  {
    n: "03",
    title: "Tinta",
    body: "En el estudio colocamos la plantilla final, ajustamos a tu anatomía y ejecutamos con precisión silenciosa.",
  },
] as const;

export function Process() {
  const ref = useReveal<HTMLElement>();

  return (
    <section className="section process reveal" id="process" ref={ref}>
      <div className="section__inner">
        <p className="section__eyebrow">Cómo funciona</p>
        <h2 className="section__title">De la palabra a la piel</h2>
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

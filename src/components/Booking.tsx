import { useReveal } from "../hooks/useReveal";

interface BookingProps {
  onExperience: () => void;
}

export function Booking({ onExperience }: BookingProps) {
  const ref = useReveal<HTMLElement>();

  return (
    <section className="section booking reveal" id="book" ref={ref}>
      <div className="section__inner booking__inner">
        <div className="booking__intro">
          <p className="section__eyebrow">Citas</p>
          <h2 className="section__title">Agenda tu sesión</h2>
          <p className="section__lede booking__lede">
            Cuéntanos tus palabras y el lugar preferido. Respondemos con
            disponibilidad y una consulta breve para cerrar el diseño.
          </p>
        </div>

        <form
          className="booking__form"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <label className="booking__field">
            <span className="field-label">Nombre</span>
            <input type="text" name="name" placeholder="Tu nombre" required />
          </label>
          <label className="booking__field">
            <span className="field-label">Correo</span>
            <input type="email" name="email" placeholder="tu@email.com" required />
          </label>
          <label className="booking__field booking__field--full">
            <span className="field-label">Palabras y ubicación</span>
            <textarea
              name="message"
              rows={4}
              placeholder="Haz que todo desaparezca · espalda · Orquídea"
              required
            />
          </label>
          <div className="booking__actions">
            <button type="submit" className="hero__cta booking__submit">
              Pedir consulta
            </button>
            <button type="button" className="booking__ghost" onClick={onExperience}>
              O pruébalo primero en el cuerpo
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

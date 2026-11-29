interface BookingProps {
  onExperience: () => void;
}

export function Booking({ onExperience }: BookingProps) {
  return (
    <section className="section booking" id="book">
      <div className="section__inner booking__inner">
        <p className="section__eyebrow">Appointments</p>
        <h2 className="section__title">Book your session</h2>
        <p className="section__lede booking__lede">
          Tell us your words and preferred placement. We reply with availability
          and a short consult to lock the design.
        </p>

        <form
          className="booking__form"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <label className="booking__field">
            <span className="sidebar__label">Name</span>
            <input type="text" name="name" placeholder="Your name" required />
          </label>
          <label className="booking__field">
            <span className="sidebar__label">Email</span>
            <input type="email" name="email" placeholder="you@email.com" required />
          </label>
          <label className="booking__field booking__field--full">
            <span className="sidebar__label">Words & placement</span>
            <textarea
              name="message"
              rows={4}
              placeholder="Pura Vida · chest · medium"
              required
            />
          </label>
          <div className="booking__actions">
            <button type="submit" className="hero__cta booking__submit">
              Request consult
            </button>
            <button type="button" className="booking__ghost" onClick={onExperience}>
              Or try it on the body first
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

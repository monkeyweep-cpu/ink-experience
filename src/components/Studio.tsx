export function Studio() {
  return (
    <section className="section studio" id="studio">
      <div className="section__inner studio__grid">
        <div className="studio__copy">
          <p className="section__eyebrow">The studio</p>
          <h2 className="section__title">
            Bespoke ink,
            <br />
            quietly crafted
          </h2>
          <p className="section__body">
            THE INK EXPERIENCE is a private atelier for lettering and fine-line
            work. We design with the body in mind — proportion, curve, and
            permanence — so every mark feels inevitable once it lands.
          </p>
          <p className="section__body section__body--muted">
            Appointments are limited. Consultations are personal. The room is
            calm on purpose.
          </p>
        </div>
        <div className="studio__visual" aria-hidden>
          <div className="studio__frame">
            <span className="studio__script">Forever</span>
            <div className="studio__line" />
            <p className="studio__caption">Atelier · Lettering · Skin</p>
          </div>
        </div>
      </div>
    </section>
  );
}

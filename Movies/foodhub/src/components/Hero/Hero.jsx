import './Hero.css';

/**
 * Hero
 * ---------------------------------------------------------------------------
 * Home page opener. Rather than a generic "big headline + stock photo",
 * this is styled as an oversized order ticket being torn off a pad —
 * the app's signature visual motif, introduced right at the top.
 * ---------------------------------------------------------------------------
 */
export default function Hero({ onSearch }) {
  return (
    <section className="fh-hero">
      <div className="fh-container fh-hero__inner">
        <div className="fh-hero__copy">
          <span className="fh-eyebrow">Order No. 001 — Now Serving</span>
          <h1 className="fh-hero__title">
            Good food,
            <br />
            <span className="fh-hero__title-accent">on its way.</span>
          </h1>
          <p className="fh-hero__subtitle">
            Browse today&apos;s menu from FoodHub&apos;s kitchen — pizzas, burgers, curries,
            and more — punched in and out the door in minutes.
          </p>
        </div>

        {/* Decorative ticket stub — purely visual, echoes the receipt motif */}
        <div className="fh-hero__ticket" aria-hidden="true">
          <div className="fh-hero__ticket-row"><span>TABLE</span><span>04</span></div>
          <div className="fh-hero__ticket-row"><span>1x</span><span>Margherita Pizza</span></div>
          <div className="fh-hero__ticket-row"><span>2x</span><span>Iced Latte</span></div>
          <div className="ticket-perforation" />
          <div className="fh-hero__ticket-row fh-hero__ticket-total"><span>TOTAL</span><span>₹687.00</span></div>
        </div>
      </div>
    </section>
  );
}

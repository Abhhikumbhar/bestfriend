import { Link } from 'react-router-dom';
import './Footer.css';

/**
 * Footer
 * ---------------------------------------------------------------------------
 * Responsive site footer with brand blurb, quick links, and a receipt-style
 * closing line (echoes the ticket motif: "END OF ORDER").
 * ---------------------------------------------------------------------------
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="fh-footer">
      <div className="fh-container fh-footer__grid">
        <div className="fh-footer__brand">
          <span className="fh-footer__logo">🍔 FoodHub</span>
          <p className="fh-footer__blurb">
            Fresh food, cooked to order, delivered fast. Built for people who are hungry now.
          </p>
        </div>

        <div className="fh-footer__col">
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">Order History</Link>
        </div>

        <div className="fh-footer__col">
          <h4>Company</h4>
          <a href="#about">About Us</a>
          <a href="#careers">Careers</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="fh-footer__col">
          <h4>Follow</h4>
          <div className="fh-footer__socials">
            <a href="#instagram" aria-label="Instagram">📷</a>
            <a href="#twitter" aria-label="Twitter">🐦</a>
            <a href="#facebook" aria-label="Facebook">📘</a>
          </div>
        </div>
      </div>

      <div className="ticket-perforation fh-footer__perforation" />

      <p className="fh-footer__bottom">
        *** END OF ORDER — © {year} FoodHub. All rights reserved. ***
      </p>
    </footer>
  );
}

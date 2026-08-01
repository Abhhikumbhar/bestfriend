import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import DarkModeToggle from '../DarkModeToggle/DarkModeToggle';
import './Navbar.css';

/**
 * Navbar
 * ---------------------------------------------------------------------------
 * Sticky top navigation. Uses Bootstrap's collapse classes for the mobile
 * hamburger menu, but all colors/typography are overridden by Navbar.css to
 * match the FoodHub identity (no default Bootstrap navbar look).
 *
 * Shows a live cart item-count badge sourced from CartContext.
 * ---------------------------------------------------------------------------
 */
export default function Navbar() {
  const { itemCount } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Add a subtle shadow once the page has scrolled, for depth on the sticky bar.
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu whenever a link is clicked.
  const closeMenu = () => setIsOpen(false);

  const navLinkClass = ({ isActive }) => `fh-nav__link${isActive ? ' fh-nav__link--active' : ''}`;

  return (
    <header className={`fh-navbar${isScrolled ? ' fh-navbar--scrolled' : ''}`}>
      <nav className="fh-container fh-navbar__inner">
        <NavLink to="/" className="fh-navbar__brand" onClick={closeMenu}>
          <span className="fh-navbar__brand-mark">🍔</span>
          FoodHub
        </NavLink>

        <button
          className="fh-navbar__toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`fh-navbar__menu${isOpen ? ' fh-navbar__menu--open' : ''}`}>
          <NavLink to="/" className={navLinkClass} onClick={closeMenu} end>
            Home
          </NavLink>
          <NavLink to="/orders" className={navLinkClass} onClick={closeMenu}>
            Order History
          </NavLink>

          <div className="fh-navbar__actions">
            <DarkModeToggle />
            <NavLink to="/cart" className="fh-navbar__cart" onClick={closeMenu} aria-label="View cart">
              🛒
              {itemCount > 0 && <span className="fh-navbar__badge">{itemCount}</span>}
            </NavLink>
          </div>
        </div>
      </nav>
    </header>
  );
}

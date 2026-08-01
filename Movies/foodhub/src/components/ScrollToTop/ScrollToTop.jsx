import { useState, useEffect } from 'react';
import './ScrollToTop.css';

/**
 * ScrollToTop
 * ---------------------------------------------------------------------------
 * Floating button that appears after the user scrolls down 400px, and
 * smoothly scrolls back to the top of the page when clicked.
 * ---------------------------------------------------------------------------
 */
export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!visible) return null;

  return (
    <button className="fh-scroll-top" onClick={handleClick} aria-label="Scroll to top">
      ↑
    </button>
  );
}

import { Link } from 'react-router-dom';
import './NotFound.css';

/**
 * NotFound
 * ---------------------------------------------------------------------------
 * Catch-all route (path="*") for unmatched URLs. Styled as a "voided"
 * order ticket to stay on-brand rather than a generic 404 page.
 * ---------------------------------------------------------------------------
 */
export default function NotFound() {
  return (
    <div className="fh-container fh-notfound">
      <div className="ticket-surface fh-notfound__ticket">
        <span className="stamp-badge fh-notfound__stamp">VOID</span>
        <h1 className="fh-notfound__code">404</h1>
        <div className="ticket-perforation" />
        <p className="fh-notfound__message">
          This order couldn&apos;t be found. The page you&apos;re looking for may have moved
          or never existed.
        </p>
        <Link to="/" className="btn fh-btn-primary">Back to Menu</Link>
      </div>
    </div>
  );
}

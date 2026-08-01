import { Link } from 'react-router-dom';
import './EmptyState.css';

/**
 * EmptyState
 * ---------------------------------------------------------------------------
 * Generic "nothing here yet" illustration + message, reused for:
 *   - Empty cart
 *   - No order history
 *   - No search/filter results
 *
 * @param {string} icon - emoji used as a lightweight illustration
 * @param {string} title
 * @param {string} message
 * @param {string} [actionLabel] - optional CTA button text
 * @param {string} [actionTo] - optional route for the CTA button
 * ---------------------------------------------------------------------------
 */
export default function EmptyState({ icon = '🍽️', title, message, actionLabel, actionTo }) {
  return (
    <div className="fh-empty">
      <div className="fh-empty__icon" aria-hidden="true">{icon}</div>
      <h3 className="fh-empty__title">{title}</h3>
      <p className="fh-empty__message">{message}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn fh-btn-primary fh-empty__cta">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

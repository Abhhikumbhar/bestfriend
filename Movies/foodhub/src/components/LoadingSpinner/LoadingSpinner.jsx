import './LoadingSpinner.css';

/**
 * LoadingSpinner
 * ---------------------------------------------------------------------------
 * Styled as a spinning fork+knife pair rather than a generic Bootstrap
 * spinner, to stay on-brand. Used for page-level Suspense fallback and
 * any inline async loading state.
 *
 * @param {string} label - accessible label + optional visible caption
 * @param {'inline'|'fullpage'} variant
 * ---------------------------------------------------------------------------
 */
export default function LoadingSpinner({ label = 'Loading…', variant = 'inline' }) {
  return (
    <div className={`fh-spinner-wrap fh-spinner-wrap--${variant}`} role="status" aria-live="polite">
      <div className="fh-spinner" aria-hidden="true">
        <span>🍳</span>
      </div>
      <p className="fh-spinner__label">{label}</p>
    </div>
  );
}

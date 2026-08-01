import './Toast.css';

/**
 * ToastStack
 * ---------------------------------------------------------------------------
 * Renders all active toasts fixed to the bottom-right of the viewport.
 * Purely presentational — state lives in useToast / ToastContext.
 * ---------------------------------------------------------------------------
 */
export default function ToastStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fh-toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`fh-toast fh-toast--${toast.type}`}>
          <span className="fh-toast__icon">{iconFor(toast.type)}</span>
          <span className="fh-toast__message">{toast.message}</span>
          <button
            className="fh-toast__close"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(toast.id)}
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}

function iconFor(type) {
  switch (type) {
    case 'success':
      return '✓';
    case 'error':
      return '!';
    case 'info':
      return 'i';
    default:
      return '•';
  }
}

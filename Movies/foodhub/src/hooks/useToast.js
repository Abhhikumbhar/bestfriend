import { useState, useCallback, useRef } from 'react';

/**
 * useToast
 * ---------------------------------------------------------------------------
 * Manages a queue of toast notifications. Each toast auto-dismisses after
 * `duration` ms. Returned `showToast` can be called from anywhere that
 * consumes this hook (typically once, at the top of the app, then exposed
 * via context — see ToastContext usage in App.jsx).
 * ---------------------------------------------------------------------------
 */
export function useToast() {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', duration = 3000) => {
      const id = ++idCounter.current;
      setToasts((current) => [...current, { id, message, type }]);
      window.setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  return { toasts, showToast, removeToast };
}

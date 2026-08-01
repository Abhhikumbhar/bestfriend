import { createContext, useContext } from 'react';
import { useToast } from '../hooks/useToast';
import ToastStack from '../components/Toast/Toast';

const ToastContext = createContext(null);

/**
 * ToastProvider
 * ---------------------------------------------------------------------------
 * Wraps the app so ANY component (including CartContext) can trigger a
 * toast notification via `useToastContext().showToast(...)`, without prop
 * drilling. Renders the visual toast stack once, at the root.
 * ---------------------------------------------------------------------------
 */
export function ToastProvider({ children }) {
  const { toasts, showToast, removeToast } = useToast();

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastStack toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToastContext() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToastContext must be used within a ToastProvider');
  }
  return context;
}

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

interface ToastContextValue { announce: (message: string) => void; }
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const timeout = useRef<number | undefined>(undefined);
  const announce = useCallback((next: string) => {
    window.clearTimeout(timeout.current);
    setMessage(next);
    timeout.current = window.setTimeout(() => setMessage(''), 3_200);
  }, []);
  const value = useMemo(() => ({ announce }), [announce]);
  return <ToastContext.Provider value={value}>{children}<div className="toast" role="status" aria-live="polite">{message}</div></ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}

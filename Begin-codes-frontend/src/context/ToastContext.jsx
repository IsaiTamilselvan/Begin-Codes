import { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, variant = 'info') => {
      const id = ++idRef.current;
      setToasts((list) => [...list, { id, message, variant }]);
      setTimeout(() => remove(id), 4000);
    },
    [remove]
  );

  const toast = useCallback((message, variant = 'info') => push(message, variant), [push]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="bc-toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`bc-toast bc-toast-${t.variant}`} role="status">
            <span>{t.message}</span>
            <button className="bc-toast-close" aria-label="Dismiss notification" onClick={() => remove(t.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

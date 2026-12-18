import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';

const NotificationContext = createContext(null);

const TONES = {
  success: { icon: CircleCheck, color: 'text-lima' },
  error: { icon: CircleAlert, color: 'text-peligro-viva' },
  info: { icon: Info, color: 'text-agua-viva' },
};

// La interfaz no usa emoji: se limpian de los mensajes que llegan de hooks o de la IA.
const cleanMessage = (message) =>
  String(message ?? '')
    .replace(/[\p{Extended_Pictographic}️‍]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const triggerToast = useCallback(
    (message, type = 'success') => {
      counter.current += 1;
      const id = `${Date.now()}-${counter.current}`;
      const tone = TONES[type] ? type : 'info';
      setToasts((prev) => [...prev.slice(-3), { id, message: cleanMessage(message), type: tone }]);
      window.setTimeout(() => removeToast(id), tone === 'error' ? 6000 : 4000);
    },
    [removeToast]
  );

  return (
    <NotificationContext.Provider value={{ triggerToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-[120] flex flex-col items-center gap-2 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:items-end"
      >
        {toasts.map((toast) => {
          const { icon: Icon, color } = TONES[toast.type];
          return (
            <div
              key={toast.id}
              role={toast.type === 'error' ? 'alert' : 'status'}
              data-superficie="bosque"
              className="pointer-events-auto flex w-full max-w-[420px] animate-aparecer items-start gap-3 rounded-widget bg-bosque py-3 pl-4 pr-2 text-sobre-bosque shadow-flotante"
            >
              <Icon size={20} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
              <p className="flex-1 py-0.5 text-cuerpo-sm font-medium">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Cerrar aviso"
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-sobre-bosque-2 hover:bg-bosque-2 hover:text-sobre-bosque"
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
};

// El hook vive junto a su proveedor; esto solo afecta la granularidad de Fast Refresh.
// eslint-disable-next-line react-refresh/only-export-components
export const useNotificationSystem = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationSystem debe usarse dentro de un NotificationProvider');
  }
  return context;
};

import { useCallback, useEffect, useState } from 'react';
import { toast, type ToastItem, type ToastType } from '../../lib/toast';

const TYPE_STYLES: Record<ToastType, string> = {
  success: 'border-success-70/30 bg-success-10 text-success-70',
  error: 'border-error-60/30 bg-error-10 text-error-60',
  warning: 'border-warning-60/30 bg-warning-10 text-warning-65',
};

const TYPE_ICONS: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  warning: '!',
};

function ToastMessage({ item, onClose }: { item: ToastItem; onClose: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(item.id), toast.duration);
    return () => clearTimeout(timer);
  }, [item.id, onClose]);

  return (
    <div
      role="alert"
      className={`toast-enter flex min-w-[280px] max-w-sm items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${TYPE_STYLES[item.type]}`}
    >
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/60 text-xs font-semibold">
        {TYPE_ICONS[item.type]}
      </span>
      <p className="flex-1 text-sm leading-5">{item.message}</p>
      <button
        type="button"
        onClick={() => onClose(item.id)}
        className="shrink-0 text-lg leading-none opacity-60 hover:opacity-100"
        aria-label="Закрыть"
      >
        ×
      </button>
    </div>
  );
}

export function ToastProvider() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    return toast.subscribe((item) => {
      setToasts((prev) => [...prev, item]);
    });
  }, []);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed right-4 top-4 z-50 flex flex-col gap-2"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((item) => (
        <div key={item.id} className="pointer-events-auto">
          <ToastMessage item={item} onClose={removeToast} />
        </div>
      ))}
    </div>
  );
}

export type ToastType = 'success' | 'error' | 'warning';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

type ToastListener = (toast: ToastItem) => void;

const listeners = new Set<ToastListener>();
const TOAST_DURATION_MS = 5000;

let idCounter = 0;

function emit(type: ToastType, message: string): void {
  const toast: ToastItem = {
    id: String(++idCounter),
    type,
    message,
  };

  listeners.forEach((listener) => listener(toast));
}

export const toast = {
  success: (message: string) => emit('success', message),
  error: (message: string) => emit('error', message),
  warning: (message: string) => emit('warning', message),
  subscribe: (listener: ToastListener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  duration: TOAST_DURATION_MS,
};

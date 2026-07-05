import { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  isLoading?: boolean;
}

export function Modal({ title, onClose, children, isLoading = false }: ModalProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const handleBackdropClick = () => {
    if (!isLoading) {
      onClose();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/40"
      style={{ minHeight: '100dvh' }}
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div className="flex min-h-[100dvh] w-full items-center justify-center p-4">
        <div
          className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 id="modal-title" className="text-lg font-semibold text-gray-90">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="text-gray-50 hover:text-gray-80 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Закрыть"
            >
              ✕
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

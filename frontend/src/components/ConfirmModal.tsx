import { LoadingButton } from './LoadingButton';
import { Modal } from './Modal';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmModal({
  title,
  message,
  confirmLabel = 'Подтвердить',
  cancelLabel = 'Отмена',
  isLoading = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  return (
    <Modal title={title} onClose={onClose} isLoading={isLoading}>
      <div className="space-y-6">
        <p className="text-sm leading-6 text-gray-70">{message}</p>
        <div className="flex justify-end gap-2">
          <LoadingButton variant="secondary" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </LoadingButton>
          <LoadingButton
            variant="danger"
            onClick={onConfirm}
            loading={isLoading}
            loadingText="Выполнение..."
          >
            {confirmLabel}
          </LoadingButton>
        </div>
      </div>
    </Modal>
  );
}

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import CircularProgress from '@mui/material/CircularProgress';

type LoadingButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'ghost-danger';

interface LoadingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  variant?: LoadingButtonVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<LoadingButtonVariant, string> = {
  primary:
    'rounded bg-blue-50 px-4 py-2 text-sm font-medium text-white hover:bg-blue-60 disabled:opacity-50',
  secondary:
    'rounded border border-gray-30 px-4 py-2 text-sm hover:bg-gray-10 disabled:opacity-50',
  danger:
    'rounded bg-error-60 px-4 py-2 text-sm font-medium text-white hover:bg-error-60/90 disabled:opacity-50',
  ghost: 'text-sm text-blue-60 hover:underline disabled:opacity-50',
  'ghost-danger': 'text-sm text-error-60 hover:underline disabled:opacity-50',
};

export function LoadingButton({
  loading = false,
  loadingText,
  variant = 'secondary',
  children,
  disabled,
  className = '',
  type = 'button',
  ...props
}: LoadingButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {loading && (
        <CircularProgress
          size={16}
          color="inherit"
          sx={variant === 'primary' || variant === 'danger' ? { color: '#fff' } : { color: '#1C7BFF' }}
        />
      )}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}

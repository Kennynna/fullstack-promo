import CircularProgress from '@mui/material/CircularProgress';

interface LoadingSpinnerProps {
  size?: number;
  label?: string;
  className?: string;
}

export function LoadingSpinner({ size = 32, label, className = '' }: LoadingSpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className}`}>
      <CircularProgress size={size} sx={{ color: '#1C7BFF' }} />
      {label && <span className="text-sm text-gray-50">{label}</span>}
    </div>
  );
}

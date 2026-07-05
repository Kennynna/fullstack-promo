import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function FormField({ label, error, hint, children }: FormFieldProps) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-70">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-50">{hint}</p>}
      {error && <p className="mt-1 text-sm text-error-60">{error}</p>}
    </div>
  );
}

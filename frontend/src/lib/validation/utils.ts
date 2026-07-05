const TWO_DECIMALS_REGEX = /^\d+(\.\d{1,2})?$/;

export function hasMaxTwoDecimals(value: number): boolean {
  return TWO_DECIMALS_REGEX.test(String(value));
}

export function parseLocalDate(value: string): Date | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Значение для input[type=datetime-local] из Date (локальное время браузера). */
export function formatLocalDatetime(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** datetime-local → ISO UTC для API (Docker/сервер работает в UTC). */
export function localDatetimeToIso(value: string): string {
  const date = parseLocalDate(value);
  if (!date) {
    throw new Error('Invalid date');
  }
  return date.toISOString();
}

/** Дата из API (UTC без суффикса Z) → datetime-local для формы. */
export function apiDatetimeToLocal(value?: string): string {
  if (!value) return '';

  const normalized = value.trim().replace(' ', 'T');
  const iso = /(?:Z|[+-]\d{2}:\d{2})$/.test(normalized) ? normalized : `${normalized}Z`;
  const date = new Date(iso);

  return Number.isNaN(date.getTime()) ? '' : formatLocalDatetime(date);
}

export const inputClassName = (hasError?: boolean): string =>
  `w-full rounded border px-3 py-2 ${
    hasError ? 'border-error-60 focus:border-error-60' : 'border-gray-30'
  }`;

import type { Promocode } from '../types';

export function formatDate(value: string): string {
  return new Date(value.replace(' ', 'T')).toLocaleString('ru-RU');
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDiscount(row: Promocode): string {
  return row.discountType === 'percentage'
    ? `${row.discountValue}%`
    : `${row.discountValue} ₽`;
}

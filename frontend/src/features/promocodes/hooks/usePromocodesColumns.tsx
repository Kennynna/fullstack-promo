import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { LoadingButton } from '../../../components/LoadingButton';
import { formatDate, formatDiscount } from '../../../lib/formatters';
import type { Promocode } from '../../../types';

interface UsePromocodesColumnsParams {
  isPageBusy: boolean;
  onEdit: (promocode: Promocode) => void;
  onApply: (promocode: Promocode) => void;
  onDeactivate: (promocode: Promocode) => void;
}

export function usePromocodesColumns({
  isPageBusy,
  onEdit,
  onApply,
  onDeactivate,
}: UsePromocodesColumnsParams) {
  return useMemo<ColumnDef<Promocode>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'Код',
        cell: ({ row }) => (
          <span className="font-medium text-blue-60">{row.original.code}</span>
        ),
      },
      {
        accessorKey: 'description',
        header: 'Описание',
        enableSorting: false,
      },
      {
        id: 'discountValue',
        header: 'Скидка',
        accessorFn: (row) => formatDiscount(row),
        enableSorting: true,
      },
      {
        accessorKey: 'usedCount',
        header: 'Использовано',
        cell: ({ row }) => `${row.original.usedCount} / ${row.original.maxUses}`,
      },
      {
        accessorKey: 'startDate',
        header: 'Начало',
        cell: ({ getValue }) => formatDate(getValue() as string),
      },
      {
        accessorKey: 'endDate',
        header: 'Окончание',
        cell: ({ getValue }) => formatDate(getValue() as string),
      },
      {
        accessorKey: 'isActive',
        header: 'Статус',
        cell: ({ getValue }) => (
          <span
            className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
              getValue()
                ? 'bg-success-15 text-success-70'
                : 'bg-gray-15 text-gray-60'
            }`}
          >
            {getValue() ? 'Активен' : 'Неактивен'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Действия',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex gap-2">
            <LoadingButton
              variant="ghost"
              className="px-0 py-0"
              disabled={isPageBusy}
              onClick={() => onEdit(row.original)}
            >
              Изменить
            </LoadingButton>
            <LoadingButton
              variant="ghost"
              className="px-0 py-0"
              disabled={isPageBusy}
              onClick={() => onApply(row.original)}
            >
              Применить
            </LoadingButton>
            {row.original.isActive && (
              <LoadingButton
                variant="ghost-danger"
                className="px-0 py-0"
                disabled={isPageBusy}
                onClick={() => onDeactivate(row.original)}
              >
                Деактивировать
              </LoadingButton>
            )}
          </div>
        ),
      },
    ],
    [isPageBusy, onApply, onDeactivate, onEdit],
  );
}

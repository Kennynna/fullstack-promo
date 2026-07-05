import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type ColumnDef, type SortingState } from '@tanstack/react-table';
import { api } from '../api/client';
import { DataTable } from '../components/DataTable';
import { LoadingButton } from '../components/LoadingButton';
import { AnalyticsChartsView } from '../features/analytics/components/AnalyticsChartsView';
import { AnalyticsMetricsView } from '../features/analytics/components/AnalyticsMetricsView';
import {
  AnalyticsViewToggle,
  type AnalyticsViewMode,
} from '../features/analytics/components/AnalyticsViewToggle';
import { USAGES_SORT_FIELD_MAP } from '../features/analytics/constants';
import { formatDate, formatMoney } from '../lib/formatters';
import { queryKeys } from '../lib/queryKeys';
import { toast } from '../lib/toast';
import { analyticsCodeFilterSchema } from '../lib/validation/filtersSchema';
import { getSortingParams } from '../shared/lib/getSortingParams';
import type { Usage } from '../types';

export function AnalyticsPage() {
  const [viewMode, setViewMode] = useState<AnalyticsViewMode>('metrics');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sorting, setSorting] = useState<SortingState>([{ id: 'usedAt', desc: true }]);
  const [codeFilter, setCodeFilter] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [codeFilterError, setCodeFilterError] = useState('');

  const { sortBy, sortOrder } = getSortingParams(sorting, USAGES_SORT_FIELD_MAP, 'used_at');

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: queryKeys.analytics.summary,
    queryFn: api.getAnalyticsSummary,
  });

  const usageFilters = {
    page,
    pageSize,
    sortBy,
    sortOrder,
    code: codeFilter,
    dateFrom: '',
    dateTo: '',
  };

  const { data: usages, isLoading, isFetching } = useQuery({
    queryKey: queryKeys.usages.list(usageFilters),
    queryFn: () => api.getUsages(usageFilters),
  });

  const isTableLoading = isLoading || isFetching;

  const columns = useMemo<ColumnDef<Usage>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'Промокод',
        cell: ({ getValue }) => (
          <span className="font-medium text-blue-60">{getValue() as string}</span>
        ),
      },
      {
        accessorKey: 'orderAmount',
        header: 'Сумма заказа',
        cell: ({ getValue }) => formatMoney(getValue() as number),
      },
      {
        accessorKey: 'discountAmount',
        header: 'Скидка',
        cell: ({ getValue }) => formatMoney(getValue() as number),
      },
      {
        accessorKey: 'usedAt',
        header: 'Дата использования',
        cell: ({ getValue }) => formatDate(getValue() as string),
      },
    ],
    [],
  );

  const handleFilterSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = analyticsCodeFilterSchema.safeParse({ code: codeInput });

    if (!result.success) {
      const message = result.error.errors[0]?.message ?? 'Некорректный код';
      setCodeFilterError(message);
      toast.warning(message);
      return;
    }

    setCodeFilterError('');
    setCodeFilter(result.data.code.toUpperCase());
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-90">Аналитика</h2>
          <p className="mt-1 text-sm text-gray-60">
            Все метрики и таблица использований читаются из ClickHouse.
          </p>
        </div>
        <AnalyticsViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'metrics' ? (
        <AnalyticsMetricsView summary={summary} isLoading={summaryLoading} />
      ) : (
        <AnalyticsChartsView summary={summary} isLoading={summaryLoading} />
      )}

      <div>
        <h3 className="mb-3 text-lg font-medium text-gray-80">История использований</h3>
        <form onSubmit={handleFilterSubmit} className="mb-4 flex flex-col gap-1">
          <div className="flex gap-2">
            <input
              value={codeInput}
              disabled={isTableLoading}
              onChange={(e) => {
                setCodeInput(e.target.value);
                if (codeFilterError) setCodeFilterError('');
              }}
              placeholder="Фильтр по коду..."
              aria-invalid={Boolean(codeFilterError)}
              className={`rounded border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 ${codeFilterError ? 'border-error-60' : 'border-gray-30'}`}
            />
            <LoadingButton
              type="submit"
              variant="secondary"
              loading={isTableLoading}
              loadingText="Фильтр..."
            >
              Фильтровать
            </LoadingButton>
          </div>
          {codeFilterError && <p className="text-sm text-error-60">{codeFilterError}</p>}
        </form>

        <DataTable
          columns={columns}
          data={usages?.data ?? []}
          total={usages?.total ?? 0}
          page={page}
          pageSize={pageSize}
          totalPages={usages?.totalPages ?? 1}
          sorting={sorting}
          onSortingChange={(next) => {
            setSorting(next);
            setPage(1);
          }}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          isLoading={isTableLoading}
        />
      </div>
    </div>
  );
}

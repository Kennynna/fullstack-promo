import { LoadingSpinner } from '../../../components/LoadingSpinner';
import { formatMoney } from '../../../lib/formatters';
import type { AnalyticsSummary } from '../../../types';

interface AnalyticsMetricsViewProps {
  summary?: AnalyticsSummary;
  isLoading: boolean;
}

export function AnalyticsMetricsView({ summary, isLoading }: AnalyticsMetricsViewProps) {
  const stats = [
    { label: 'Всего промокодов', value: summary?.totalPromocodes ?? '—' },
    { label: 'Активных', value: summary?.activePromocodes ?? '—' },
    { label: 'Использований', value: summary?.totalUsages ?? '—' },
    {
      label: 'Сумма скидок',
      value: summary ? formatMoney(summary.totalDiscountGiven) : '—',
    },
    {
      label: 'Сумма заказов',
      value: summary ? formatMoney(summary.totalOrderAmount) : '—',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-60">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold text-gray-90">
              {isLoading ? (
                <LoadingSpinner size={24} className="items-start py-1" />
              ) : (
                stat.value
              )}
            </p>
          </div>
        ))}
      </div>

      {summary && summary.topPromocodes.length > 0 && (
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-medium text-gray-80">Топ промокодов по использованию</h3>
          <div className="space-y-2">
            {summary.topPromocodes.map((item) => (
              <div
                key={item.code}
                className="flex items-center justify-between rounded bg-gray-10 px-3 py-2 text-sm"
              >
                <span className="font-medium text-blue-60">{item.code}</span>
                <span className="text-gray-60">
                  {item.usageCount} исп. · {formatMoney(item.totalDiscount)} скидок
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

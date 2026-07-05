import { useMemo } from 'react';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { LoadingSpinner } from '../../../components/LoadingSpinner';
import type { AnalyticsSummary } from '../../../types';

const CHART_COLORS = {
  primary: '#1C7BFF',
  secondary: '#0763ED',
  success: '#26BF8C',
  warning: '#F27500',
  gray: '#7C8591',
};

interface AnalyticsChartsViewProps {
  summary?: AnalyticsSummary;
  isLoading: boolean;
}

export function AnalyticsChartsView({ summary, isLoading }: AnalyticsChartsViewProps) {
  const statusPieData = useMemo(() => {
    if (!summary) return [];

    const inactive = Math.max(summary.totalPromocodes - summary.activePromocodes, 0);

    return [
      { id: 0, value: summary.activePromocodes, label: 'Активные', color: CHART_COLORS.success },
      { id: 1, value: inactive, label: 'Неактивные', color: CHART_COLORS.gray },
    ].filter((item) => item.value > 0);
  }, [summary]);

  const topUsageChart = useMemo(() => {
    if (!summary?.topPromocodes.length) {
      return { codes: [] as string[], usageCounts: [] as number[] };
    }

    return {
      codes: summary.topPromocodes.map((item) => item.code),
      usageCounts: summary.topPromocodes.map((item) => item.usageCount),
    };
  }, [summary]);

  const topDiscountChart = useMemo(() => {
    if (!summary?.topPromocodes.length) {
      return { codes: [] as string[], discounts: [] as number[] };
    }

    return {
      codes: summary.topPromocodes.map((item) => item.code),
      discounts: summary.topPromocodes.map((item) => item.totalDiscount),
    };
  }, [summary]);

  const revenueChart = useMemo(() => {
    if (!summary) {
      return { labels: [] as string[], values: [] as number[] };
    }

    return {
      labels: ['Сумма заказов', 'Сумма скидок'],
      values: [summary.totalOrderAmount, summary.totalDiscountGiven],
    };
  }, [summary]);

  if (isLoading) {
    return (
      <div className="rounded-lg bg-white p-12 shadow-sm">
        <LoadingSpinner label="Загрузка графиков..." />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="rounded-lg bg-white p-8 text-center text-sm text-gray-60 shadow-sm">
        Нет данных для построения графиков
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <h3 className="mb-4 font-medium text-gray-80">Статус промокодов</h3>
        {statusPieData.length > 0 ? (
          <PieChart
            height={280}
            series={[
              {
                data: statusPieData,
                innerRadius: 50,
                paddingAngle: 2,
                cornerRadius: 4,
              },
            ]}
          />
        ) : (
          <p className="text-sm text-gray-60">Нет промокодов для отображения</p>
        )}
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm">
        <h3 className="mb-4 font-medium text-gray-80">Заказы и скидки</h3>
        <BarChart
          height={280}
          xAxis={[{ scaleType: 'band', data: revenueChart.labels }]}
          series={[
            {
              data: revenueChart.values,
              label: '₽',
              color: CHART_COLORS.primary,
            },
          ]}
          margin={{ left: 60, right: 20, top: 20, bottom: 40 }}
        />
      </div>

      {topUsageChart.codes.length > 0 && (
        <div className="rounded-lg bg-white p-4 shadow-sm lg:col-span-2">
          <h3 className="mb-4 font-medium text-gray-80">Топ промокодов по использованию</h3>
          <BarChart
            height={320}
            xAxis={[{ scaleType: 'band', data: topUsageChart.codes }]}
            series={[
              {
                data: topUsageChart.usageCounts,
                label: 'Использования',
                color: CHART_COLORS.secondary,
              },
            ]}
            margin={{ left: 50, right: 20, top: 20, bottom: 60 }}
          />
        </div>
      )}

      {topDiscountChart.codes.length > 0 && (
        <div className="rounded-lg bg-white p-4 shadow-sm lg:col-span-2">
          <h3 className="mb-4 font-medium text-gray-80">Топ промокодов по сумме скидок</h3>
          <BarChart
            height={320}
            xAxis={[{ scaleType: 'band', data: topDiscountChart.codes }]}
            series={[
              {
                data: topDiscountChart.discounts,
                label: 'Скидка, ₽',
                color: CHART_COLORS.warning,
              },
            ]}
            margin={{ left: 60, right: 20, top: 20, bottom: 60 }}
          />
        </div>
      )}
    </div>
  );
}

export type AnalyticsViewMode = 'metrics' | 'charts';

interface AnalyticsViewToggleProps {
  value: AnalyticsViewMode;
  onChange: (mode: AnalyticsViewMode) => void;
}

const MODES: { id: AnalyticsViewMode; label: string }[] = [
  { id: 'metrics', label: 'Метрики' },
  { id: 'charts', label: 'Графики' },
];

export function AnalyticsViewToggle({ value, onChange }: AnalyticsViewToggleProps) {
  return (
    <div className="inline-flex rounded-lg border border-gray-20 bg-white p-1 shadow-sm">
      {MODES.map((mode) => (
        <button
          key={mode.id}
          type="button"
          onClick={() => onChange(mode.id)}
          className={`rounded-md px-4 py-2 text-sm transition ${
            value === mode.id
              ? 'bg-blue-50 font-medium text-white'
              : 'text-gray-60 hover:bg-gray-10'
          }`}
        >
          {mode.label}
        </button>
      ))}
    </div>
  );
}

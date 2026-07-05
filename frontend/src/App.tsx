import { useState } from 'react';
import { PromocodesPage } from './pages/PromocodesPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { NetworkStatusBanner } from './components/NetworkStatusBanner';
import { ToastProvider } from './components/Toast/ToastProvider';

type Tab = 'promocodes' | 'analytics';

export default function App() {
  const [tab, setTab] = useState<Tab>('promocodes');

  return (
    <div className="min-h-screen">
      <ToastProvider />
      <NetworkStatusBanner />

      <header className="bg-brand text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-semibold">Промокоды</h1>
          <nav className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('promocodes')}
              className={`rounded px-4 py-2 text-sm transition ${
                tab === 'promocodes'
                  ? 'bg-white/20 font-medium'
                  : 'hover:bg-white/10'
              }`}
            >
              Управление
            </button>
            <button
              type="button"
              onClick={() => setTab('analytics')}
              className={`rounded px-4 py-2 text-sm transition ${
                tab === 'analytics'
                  ? 'bg-white/20 font-medium'
                  : 'hover:bg-white/10'
              }`}
            >
              Аналитика
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {tab === 'promocodes' ? <PromocodesPage /> : <AnalyticsPage />}
      </main>
    </div>
  );
}

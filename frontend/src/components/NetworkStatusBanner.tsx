import { useNetworkStatus } from '../hooks/useNetworkStatus';

export function NetworkStatusBanner() {
  const isOnline = useNetworkStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="bg-warning-60 px-4 py-2 text-center text-sm font-medium text-white"
    >
      Нет подключения к интернету. Некоторые действия могут быть недоступны.
    </div>
  );
}

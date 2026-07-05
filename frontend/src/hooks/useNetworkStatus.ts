import { useEffect, useState } from 'react';
import { toast } from '../lib/toast';

export function useNetworkStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    () => typeof navigator === 'undefined' || navigator.onLine,
  );

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Подключение к интернету восстановлено');
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('Плохое интернет-соединение. Проверьте подключение.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

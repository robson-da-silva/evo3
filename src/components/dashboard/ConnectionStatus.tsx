import { useEffect, useState } from 'react';
import { Wifi, WifiOff, Activity } from 'lucide-react';
import { cn } from '@/utils/cn';
import apiClient from '@/services/api/client';

function ConnectionStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [apiStatus, setApiStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  useEffect(() => {
    // Check browser online status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check API status
    checkApiStatus();
    const interval = setInterval(() => {
      checkApiStatus();
      setLastCheck(new Date());
    }, 10000); // Check every 10 seconds

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const checkApiStatus = async () => {
    try {
      await apiClient.get('/server/ok', { timeout: 3000 });
      setApiStatus('online');
    } catch (error) {
      setApiStatus('offline');
    }
  };

  const getStatus = () => {
    if (!isOnline) return { status: 'offline', color: 'text-red-500', bg: 'bg-red-500/10' };
    if (apiStatus === 'offline') return { status: 'api-offline', color: 'text-yellow-500', bg: 'bg-yellow-500/10' };
    return { status: 'online', color: 'text-green-500', bg: 'bg-green-500/10' };
  };

  const status = getStatus();

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors',
        status.bg,
        'border-border'
      )}
    >
      {status.status === 'online' ? (
        <Wifi className={cn('h-4 w-4', status.color)} />
      ) : (
        <WifiOff className={cn('h-4 w-4', status.color)} />
      )}
      <div className="flex-1 min-w-0">
        <p className={cn('text-xs font-medium', status.color)}>
          {status.status === 'online'
            ? 'Conectado'
            : status.status === 'api-offline'
            ? 'API Indisponível'
            : 'Sem Conexão'}
        </p>
        <p className="text-xs text-muted-foreground">
          Última verificação: {lastCheck.toLocaleTimeString('pt-BR')}
        </p>
      </div>
      {status.status === 'online' && (
        <Activity className={cn('h-3 w-3 animate-pulse', status.color)} />
      )}
    </div>
  );
}

export default ConnectionStatus;

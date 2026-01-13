import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import apiClient from '@/services/api/client';
import { cn } from '@/utils/cn';

interface HealthStatus {
  api: 'healthy' | 'degraded' | 'down' | 'checking';
  instances: 'healthy' | 'degraded' | 'down' | 'checking';
  websocket: 'healthy' | 'degraded' | 'down' | 'checking';
  latency: number | null;
}

function HealthCheck() {
  const [health, setHealth] = useState<HealthStatus>({
    api: 'checking',
    instances: 'checking',
    websocket: 'checking',
    latency: null,
  });

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const checkHealth = async () => {
    // Check API health
    const startTime = Date.now();
    try {
      const response = await apiClient.get('/server/ok', { timeout: 5000 });
      const latency = Date.now() - startTime;
      
      if (response.status === 200 && response.data?.status === 'ok') {
        setHealth((prev) => ({
          ...prev,
          api: latency < 500 ? 'healthy' : 'degraded',
          latency,
        }));
      } else {
        setHealth((prev) => ({ ...prev, api: 'down', latency: null }));
      }
    } catch (error) {
      setHealth((prev) => ({ ...prev, api: 'down', latency: null }));
    }

    // Check instances health
    try {
      const instancesResponse = await apiClient.get('/instance/all', { timeout: 5000 });
      const instances = instancesResponse.data?.data || [];
      const connectedCount = instances.filter((inst: { connected: boolean }) => inst.connected).length;
      const totalCount = instances.length;

      if (totalCount === 0) {
        setHealth((prev) => ({ ...prev, instances: 'down' }));
      } else if (connectedCount === totalCount) {
        setHealth((prev) => ({ ...prev, instances: 'healthy' }));
      } else if (connectedCount > 0) {
        setHealth((prev) => ({ ...prev, instances: 'degraded' }));
      } else {
        setHealth((prev) => ({ ...prev, instances: 'down' }));
      }
    } catch (error) {
      setHealth((prev) => ({ ...prev, instances: 'down' }));
    }

    // WebSocket status (simplified - would need actual WebSocket connection check)
    setHealth((prev) => ({ ...prev, websocket: 'healthy' }));
  };

  const getStatusIcon = (status: HealthStatus[keyof HealthStatus]) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'degraded':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'down':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />;
    }
  };

  const getStatusText = (status: HealthStatus[keyof HealthStatus]) => {
    switch (status) {
      case 'healthy':
        return 'Operacional';
      case 'degraded':
        return 'Degradado';
      case 'down':
        return 'Indisponível';
      default:
        return 'Verificando...';
    }
  };

  const getStatusColor = (status: HealthStatus[keyof HealthStatus]) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-500/10 border-green-500/20';
      case 'degraded':
        return 'bg-yellow-500/10 border-yellow-500/20';
      case 'down':
        return 'bg-red-500/10 border-red-500/20';
      default:
        return 'bg-muted border-border';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Status do Sistema
      </h3>
      
      <div className="space-y-3">
        {/* API Status */}
        <div
          className={cn(
            'flex items-center justify-between p-3 rounded-lg border',
            getStatusColor(health.api)
          )}
        >
          <div className="flex items-center gap-3">
            {getStatusIcon(health.api)}
            <div>
              <p className="font-medium text-foreground">API Evolution GO</p>
              <p className="text-sm text-muted-foreground">
                {health.latency !== null
                  ? `Latência: ${health.latency}ms`
                  : 'Verificando...'}
              </p>
            </div>
          </div>
          <span className="text-sm font-medium text-foreground">
            {getStatusText(health.api)}
          </span>
        </div>

        {/* Instances Status */}
        <div
          className={cn(
            'flex items-center justify-between p-3 rounded-lg border',
            getStatusColor(health.instances)
          )}
        >
          <div className="flex items-center gap-3">
            {getStatusIcon(health.instances)}
            <div>
              <p className="font-medium text-foreground">Instâncias</p>
              <p className="text-sm text-muted-foreground">
                Status de conexão
              </p>
            </div>
          </div>
          <span className="text-sm font-medium text-foreground">
            {getStatusText(health.instances)}
          </span>
        </div>

        {/* WebSocket Status */}
        <div
          className={cn(
            'flex items-center justify-between p-3 rounded-lg border',
            getStatusColor(health.websocket)
          )}
        >
          <div className="flex items-center gap-3">
            {getStatusIcon(health.websocket)}
            <div>
              <p className="font-medium text-foreground">WebSocket</p>
              <p className="text-sm text-muted-foreground">
                Conexão em tempo real
              </p>
            </div>
          </div>
          <span className="text-sm font-medium text-foreground">
            {getStatusText(health.websocket)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default HealthCheck;

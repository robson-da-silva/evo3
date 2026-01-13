import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import apiClient from '@/services/api/client';

interface PerformanceData {
  timestamp: string;
  latency: number;
  status: 'success' | 'error';
}

function PerformanceChart() {
  const [data, setData] = useState<PerformanceData[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(async () => {
        const startTime = Date.now();
        try {
          await apiClient.get('/server/ok', { timeout: 5000 });
          const latency = Date.now() - startTime;
          
          setData((prev) => {
            const newData = [
              ...prev,
              {
                timestamp: new Date().toLocaleTimeString('pt-BR'),
                latency,
                status: 'success' as const,
              },
            ];
            // Keep only last 20 data points
            return newData.slice(-20);
          });
        } catch (error) {
          setData((prev) => {
            const newData = [
              ...prev,
              {
                timestamp: new Date().toLocaleTimeString('pt-BR'),
                latency: 0,
                status: 'error' as const,
              },
            ];
            return newData.slice(-20);
          });
        }
      }, 5000); // Check every 5 seconds

      return () => clearInterval(interval);
    }
  }, [isMonitoring]);

  const averageLatency = data.length > 0
    ? Math.round(data.reduce((sum, d) => sum + d.latency, 0) / data.length)
    : 0;

  const maxLatency = data.length > 0
    ? Math.max(...data.map((d) => d.latency))
    : 0;

  const minLatency = data.length > 0 && data.some((d) => d.latency > 0)
    ? Math.min(...data.filter((d) => d.latency > 0).map((d) => d.latency))
    : 0;

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          Performance da API
        </h3>
        <button
          onClick={() => setIsMonitoring(!isMonitoring)}
          className={`px-3 py-1 text-sm rounded-md transition-colors ${
            isMonitoring
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
          }`}
        >
          {isMonitoring ? 'Parar Monitoramento' : 'Iniciar Monitoramento'}
        </button>
      </div>

      {data.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          {isMonitoring
            ? 'Coletando dados...'
            : 'Clique em "Iniciar Monitoramento" para começar'}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Média</p>
              <p className="text-xl font-bold text-foreground">{averageLatency}ms</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Mínima</p>
              <p className="text-xl font-bold text-green-500">{minLatency}ms</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Máxima</p>
              <p className="text-xl font-bold text-red-500">{maxLatency}ms</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="timestamp" />
              <YAxis label={{ value: 'Latência (ms)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="latency"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Latência (ms)"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  );
}

export default PerformanceChart;

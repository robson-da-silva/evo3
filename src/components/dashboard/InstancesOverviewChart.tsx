import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Instance } from '@/types/instance';

interface InstancesOverviewChartProps {
  instances: Instance[];
}

function InstancesOverviewChart({ instances }: InstancesOverviewChartProps) {
  // Group instances by status
  const data = [
    {
      name: 'Total',
      Conectadas: instances.filter((i) => i.connected).length,
      Desconectadas: instances.filter((i) => !i.connected).length,
    },
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Visão Geral das Instâncias
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="Conectadas" fill="#22c55e" />
          <Bar dataKey="Desconectadas" fill="#ef4444" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default InstancesOverviewChart;

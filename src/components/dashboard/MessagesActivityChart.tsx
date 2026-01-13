import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface MessagesActivityChartProps {
  data: Array<{
    date: string;
    enviadas: number;
    recebidas: number;
  }>;
}

function MessagesActivityChart({ data }: MessagesActivityChartProps) {
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Atividade de Mensagens (Últimos 7 dias)
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="enviadas"
            stroke="#3b82f6"
            strokeWidth={2}
            name="Enviadas"
          />
          <Line
            type="monotone"
            dataKey="recebidas"
            stroke="#10b981"
            strokeWidth={2}
            name="Recebidas"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default MessagesActivityChart;

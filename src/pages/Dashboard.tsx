import { useEffect, useState } from 'react';
import {
  Smartphone,
  MessageSquare,
  Users,
  Mail,
  Activity,
  TrendingUp,
  Download,
  FileJson,
  FileSpreadsheet,
} from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import InstanceStatusChart from '@/components/dashboard/InstanceStatusChart';
import InstancesOverviewChart from '@/components/dashboard/InstancesOverviewChart';
import MessagesActivityChart from '@/components/dashboard/MessagesActivityChart';
import HealthCheck from '@/components/dashboard/HealthCheck';
import ConnectionStatus from '@/components/dashboard/ConnectionStatus';
import PerformanceChart from '@/components/dashboard/PerformanceChart';
import LoadingScreen from '@/components/base/LoadingScreen';
import EmptyState from '@/components/base/EmptyState';
import { getDashboardStats } from '@/services/api/stats';
import useInstancesStore from '@/store/instancesStore';
import { exportToCSV, exportToJSON } from '@/utils/export';
import type { DashboardStats } from '@/services/api/stats';
import type { Instance } from '@/types/instance';

function Dashboard() {
  const { instances, fetchInstances } = useInstancesStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(loadDashboardData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Fetch instances first
      await fetchInstances();
      
      // Then fetch dashboard stats
      const dashboardStats = await getDashboardStats();
      setStats(dashboardStats);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar dados do dashboard'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Generate mock data for messages activity (in a real scenario, this would come from the API)
  const generateMessagesActivityData = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      days.push({
        date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        enviadas: Math.floor(Math.random() * 100) + 20,
        recebidas: Math.floor(Math.random() * 120) + 30,
      });
    }
    
    return days;
  };

  if (isLoading && !stats) {
    return <LoadingScreen />;
  }

  if (error && !stats) {
    return (
      <div className="p-6">
        <EmptyState
          title="Erro ao carregar dashboard"
          description={error}
          actionLabel="Tentar novamente"
          onAction={loadDashboardData}
        />
      </div>
    );
  }

  const messagesActivityData = generateMessagesActivityData();

  const handleExportCSV = () => {
    const exportData = instances.map((inst: Instance) => ({
      'Nome da Instância': inst.instanceName,
      'Status': inst.connected ? 'Conectada' : 'Desconectada',
      'Proprietário': inst.owner,
      'Criado em': inst.createdAt || 'N/A',
    }));
    exportToCSV(exportData, 'instancias_evolution_go');
  };

  const handleExportJSON = () => {
    const exportData = {
      timestamp: new Date().toISOString(),
      statistics: stats,
      instances: instances.map((inst: Instance) => ({
        id: inst.id,
        instanceName: inst.instanceName,
        status: inst.status,
        connected: inst.connected,
        owner: inst.owner,
        createdAt: inst.createdAt,
      })),
    };
    exportToJSON(exportData, 'dashboard_evolution_go');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Visão geral do sistema Evolution GO
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ConnectionStatus />
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-2 bg-card border border-border text-foreground rounded-lg hover:bg-accent transition-colors flex items-center gap-2"
              title="Exportar para CSV"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={handleExportJSON}
              className="px-3 py-2 bg-card border border-border text-foreground rounded-lg hover:bg-accent transition-colors flex items-center gap-2"
              title="Exportar para JSON"
            >
              <FileJson className="h-4 w-4" />
              <span className="hidden sm:inline">JSON</span>
            </button>
            <button
              onClick={loadDashboardData}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Atualizar
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total de Instâncias"
          value={stats?.totalInstances || 0}
          icon={Smartphone}
          iconColor="text-blue-500"
        />
        <StatCard
          title="Instâncias Conectadas"
          value={stats?.connectedInstances || 0}
          icon={Activity}
          iconColor="text-green-500"
        />
        <StatCard
          title="Instâncias Desconectadas"
          value={stats?.disconnectedInstances || 0}
          icon={TrendingUp}
          iconColor="text-red-500"
        />
        <StatCard
          title="Total de Chats"
          value={stats?.totalChats || 0}
          icon={MessageSquare}
          iconColor="text-purple-500"
        />
        <StatCard
          title="Total de Grupos"
          value={stats?.totalGroups || 0}
          icon={Users}
          iconColor="text-orange-500"
        />
        <StatCard
          title="Mensagens Não Lidas"
          value={stats?.totalUnreadMessages || 0}
          icon={Mail}
          iconColor="text-yellow-500"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InstanceStatusChart
          connected={stats?.connectedInstances || 0}
          disconnected={stats?.disconnectedInstances || 0}
        />
        <InstancesOverviewChart instances={instances} />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MessagesActivityChart data={messagesActivityData} />
        <PerformanceChart />
      </div>

      {/* Health Check and Additional Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HealthCheck />
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Informações do Sistema
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Versão da API</span>
              <span className="text-sm font-medium text-foreground">Evolution GO v3</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total de Endpoints</span>
              <span className="text-sm font-medium text-foreground">79</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Última Atualização</span>
              <span className="text-sm font-medium text-foreground">
                {new Date().toLocaleString('pt-BR')}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Status Geral</span>
              <span className="text-sm font-medium text-green-500">
                {stats?.connectedInstances === stats?.totalInstances && stats.totalInstances > 0
                  ? '✓ Operacional'
                  : stats?.connectedInstances && stats.connectedInstances > 0
                  ? '⚠ Parcial'
                  : '✗ Indisponível'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Estatísticas Rápidas
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Taxa de Conexão</p>
            <p className="text-2xl font-bold text-foreground">
              {stats?.totalInstances
                ? Math.round(
                    (stats.connectedInstances / stats.totalInstances) * 100
                  )
                : 0}
              %
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Média de Chats/Instância</p>
            <p className="text-2xl font-bold text-foreground">
              {stats?.connectedInstances
                ? Math.round(stats.totalChats / stats.connectedInstances)
                : 0}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Média de Grupos/Instância</p>
            <p className="text-2xl font-bold text-foreground">
              {stats?.connectedInstances
                ? Math.round(stats.totalGroups / stats.connectedInstances)
                : 0}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Mensagens Não Lidas/Instância</p>
            <p className="text-2xl font-bold text-foreground">
              {stats?.connectedInstances
                ? Math.round(stats.totalUnreadMessages / stats.connectedInstances)
                : 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

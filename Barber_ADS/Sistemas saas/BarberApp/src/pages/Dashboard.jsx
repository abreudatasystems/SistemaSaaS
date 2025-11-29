import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import { useTenant } from '../contexts/TenantContext';
import { useSettings } from '../contexts/SettingsContext';
import { supabase } from '../config/supabase';
import {
    Users,
    Calendar,
    DollarSign,
    TrendingUp,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle
} from 'lucide-react';

export default function Dashboard() {
    const { tenant, loading: tenantLoading, error: tenantError } = useTenant();
    const { formatCurrency } = useSettings();
    const [stats, setStats] = useState({
        totalClients: 0,
        todaySchedules: 0,
        monthRevenue: 0,
        pendingSchedules: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (tenant) {
            fetchDashboardData();
        } else if (!tenantLoading) {
            setLoading(false);
        }
    }, [tenant, tenantLoading]);

    const fetchDashboardData = async () => {
        try {
            // Fetch clients count
            const { count: clientsCount } = await supabase
                .from('clients')
                .select('*', { count: 'exact', head: true })
                .eq('tenant_id', tenant.id);

            // Fetch today's schedules
            const today = new Date().toISOString().split('T')[0];
            const { count: todayCount } = await supabase
                .from('schedules')
                .select('*', { count: 'exact', head: true })
                .eq('tenant_id', tenant.id)
                .eq('date', today);

            // Fetch month revenue
            const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
            const { data: financials } = await supabase
                .from('financials')
                .select('amount')
                .eq('tenant_id', tenant.id)
                .eq('type', 'income')
                .gte('date', firstDayOfMonth);

            const monthRevenue = financials?.reduce((sum, f) => sum + parseFloat(f.amount), 0) || 0;

            // Fetch pending schedules
            const { count: pendingCount } = await supabase
                .from('schedules')
                .select('*', { count: 'exact', head: true })
                .eq('tenant_id', tenant.id)
                .eq('status', 'scheduled');

            setStats({
                totalClients: clientsCount || 0,
                todaySchedules: todayCount || 0,
                monthRevenue,
                pendingSchedules: pendingCount || 0
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Show error message if no tenant
    if (!tenantLoading && tenantError) {
        return (
            <Layout>
                <div className="p-8">
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-lg">
                            <div className="flex items-start">
                                <AlertCircle className="w-6 h-6 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                                        Tenant não encontrado
                                    </h3>
                                    <p className="text-yellow-700 mb-4">
                                        Seu usuário não está associado a nenhuma barbearia.
                                        Entre em contato com o suporte para configurar sua conta.
                                    </p>
                                    <p className="text-sm text-yellow-600">
                                        Erro: {tenantError}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    if (loading || tenantLoading) {
        return (
            <Layout>
                <div className="p-8">
                    <div className="animate-pulse space-y-4">
                        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="p-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Bem-vindo, {tenant?.name || 'Usuário'}!
                    </h1>
                    <p className="text-gray-600">
                        Aqui está um resumo do seu negócio
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Total de Clientes"
                        value={stats.totalClients}
                        icon={Users}
                        color="blue"
                    />
                    <StatCard
                        title="Agendamentos Hoje"
                        value={stats.todaySchedules}
                        icon={Calendar}
                        color="green"
                    />
                    <StatCard
                        title="Receita do Mês"
                        value={formatCurrency(stats.monthRevenue)}
                        icon={DollarSign}
                        color="purple"
                    />
                    <StatCard
                        title="Agendamentos Pendentes"
                        value={stats.pendingSchedules}
                        icon={Clock}
                        color="orange"
                    />
                </div>
            </div>
        </Layout>
    );
}

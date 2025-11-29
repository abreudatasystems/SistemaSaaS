import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import axios from 'axios';
import { BarChart3, TrendingUp, Users, DollarSign, Calendar, ArrowUpRight, ArrowDownRight, Filter } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useLanguage } from '../contexts/LanguageContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function Reports() {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalClients: 0,
        totalServices: 0,
        averageTicket: 0,
        monthlyRevenue: []
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: tenantData } = await supabase
                .from('tenants')
                .select('id')
                .eq('user_id', user.id)
                .single();

            if (tenantData) {
                // Mock data for now - replace with actual API calls
                // await fetchReports(tenantData.id);
                setStats({
                    totalRevenue: 15420.50,
                    totalClients: 142,
                    totalServices: 356,
                    averageTicket: 43.30,
                    monthlyRevenue: [
                        { month: 'Jan', value: 4500 },
                        { month: 'Fev', value: 5200 },
                        { month: 'Mar', value: 4800 },
                        { month: 'Abr', value: 6100 },
                        { month: 'Mai', value: 5900 },
                        { month: 'Jun', value: 7200 },
                    ]
                });
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const maxValue = Math.max(...stats.monthlyRevenue.map(d => d.value));

    return (
        <Layout>
            <div className="p-4 md:p-8 space-y-6 md:space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                        <select className="select flex-1 md:w-40">
                            <option>Últimos 6 meses</option>
                            <option>Este Ano</option>
                        </select>
                        <button className="btn btn-primary whitespace-nowrap">
                            <Filter className="w-4 h-4" />
                            Filtrar
                        </button>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <StatCard
                        title="Receita Total"
                        value={`R$ ${stats.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                        icon={DollarSign}
                        color="blue"
                        trend={{ value: 12.5, label: 'vs mês anterior' }}
                    />
                    <StatCard
                        title="Total de Clientes"
                        value={stats.totalClients}
                        icon={Users}
                        color="purple"
                        trend={{ value: 5.2, label: 'novos clientes' }}
                    />
                    <StatCard
                        title="Serviços Realizados"
                        value={stats.totalServices}
                        icon={BarChart3}
                        color="green"
                        trend={{ value: 8.1, label: 'vs mês anterior' }}
                    />
                    <StatCard
                        title="Ticket Médio"
                        value={`R$ ${stats.averageTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                        icon={TrendingUp}
                        color="orange"
                        trend={{ value: -2.4, label: 'vs mês anterior' }}
                    />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Revenue Chart */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Receita Mensal</h3>
                        <div className="h-64 flex items-end justify-between gap-4">
                            {stats.monthlyRevenue.map((item, index) => (
                                <div key={index} className="flex-1 flex flex-col items-center gap-2 group">
                                    <div className="relative w-full flex justify-center">
                                        <div
                                            className="w-full max-w-[60px] bg-blue-500 rounded-t-lg transition-all duration-500 group-hover:bg-blue-600 relative"
                                            style={{ height: `${(item.value / maxValue) * 200}px` }}
                                        >
                                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                                R$ {item.value}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="text-sm font-medium text-gray-600">{item.month}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Services */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Serviços Mais Populares</h3>
                        <div className="space-y-6">
                            {[
                                { name: 'Corte Social', count: 145, percent: 85 },
                                { name: 'Barba', count: 98, percent: 65 },
                                { name: 'Corte + Barba', count: 76, percent: 45 },
                                { name: 'Sobrancelha', count: 32, percent: 20 },
                            ].map((service, index) => (
                                <div key={index}>
                                    <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
                                        <span>{service.name}</span>
                                        <span className="text-gray-500">{service.count} realizados</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2.5">
                                        <div
                                            className="bg-blue-600 h-2.5 rounded-full"
                                            style={{ width: `${service.percent}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}

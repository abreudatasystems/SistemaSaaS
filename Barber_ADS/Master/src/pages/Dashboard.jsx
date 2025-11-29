import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Users, TrendingUp, DollarSign, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { supabase } from '../config/supabase';

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalTenants: 0,
        activeTenants: 0,
        monthlyRevenue: 0,
        growth: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // Fetch tenants
            const { data: tenantsData, error: tenantsError } = await supabase
                .from('tenants')
                .select('status, created_at');

            if (tenantsError) throw tenantsError;

            const totalTenants = tenantsData?.length || 0;
            const activeTenants = tenantsData?.filter(t => t.status === 'active').length || 0;

            // Fetch plans for revenue calculation
            const { data: plansData, error: plansError } = await supabase
                .from('plans')
                .select('price');

            if (plansError) throw plansError;

            const monthlyRevenue = activeTenants * (plansData?.[0]?.price || 0);
            const growth = totalTenants > 0 ? ((activeTenants / totalTenants) * 100).toFixed(1) : 0;

            setStats({
                totalTenants,
                activeTenants,
                monthlyRevenue,
                growth
            });

            // Recent activity (tenants created)
            const recentTenants = tenantsData?.slice(0, 5).map(t => ({
                action: 'New tenant registered',
                date: new Date(t.created_at).toLocaleDateString(),
                time: new Date(t.created_at).toLocaleTimeString()
            })) || [];

            setRecentActivity(recentTenants);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Total Tenants',
            value: stats.totalTenants,
            icon: Users,
            color: 'text-blue-400',
            bgColor: 'bg-blue-500/20',
            borderColor: 'border-blue-500/30',
            change: '+12%',
            isPositive: true
        },
        {
            title: 'Active Tenants',
            value: stats.activeTenants,
            icon: Activity,
            color: 'text-green-400',
            bgColor: 'bg-green-500/20',
            borderColor: 'border-green-500/30',
            change: '+8%',
            isPositive: true
        },
        {
            title: 'Monthly Revenue',
            value: `$${stats.monthlyRevenue.toLocaleString()}`,
            icon: DollarSign,
            color: 'text-vintage-gold',
            bgColor: 'bg-vintage-gold/20',
            borderColor: 'border-vintage-gold/30',
            change: '+15%',
            isPositive: true
        },
        {
            title: 'Growth Rate',
            value: `${stats.growth}%`,
            icon: TrendingUp,
            color: 'text-purple-400',
            bgColor: 'bg-purple-500/20',
            borderColor: 'border-purple-500/30',
            change: '+2.5%',
            isPositive: true
        },
    ];

    return (
        <Layout>
            <div className="p-8 animate-fade-in">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-gold bg-clip-text text-transparent mb-2">
                        Dashboard
                    </h1>
                    <p className="text-vintage-cream/70">Welcome back! Here's your SaaS overview</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {statCards.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <div
                                key={stat.title}
                                className={`relative bg-gradient-dark border-2 ${stat.borderColor} rounded-2xl p-6 shadow-gold hover:shadow-gold-lg transition-all duration-300 transform hover:scale-105 animate-slide-up overflow-hidden group`}
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                {/* Animated background gradient */}
                                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-vintage-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                <div className="relative z-10">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`${stat.bgColor} ${stat.color} p-3 rounded-xl`}>
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <div className={`flex items-center gap-1 text-sm font-semibold ${stat.isPositive ? 'text-green-400' : 'text-red-400'}`}>
                                            {stat.isPositive ? (
                                                <ArrowUpRight className="w-4 h-4" />
                                            ) : (
                                                <ArrowDownRight className="w-4 h-4" />
                                            )}
                                            {stat.change}
                                        </div>
                                    </div>
                                    <h3 className="text-vintage-cream/70 text-sm font-medium mb-1">{stat.title}</h3>
                                    <p className="text-3xl font-bold text-vintage-cream">{stat.value}</p>
                                </div>

                                {/* Decorative corner element */}
                                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-vintage-gold/10 rounded-full blur-2xl group-hover:bg-vintage-gold/20 transition-colors duration-500"></div>
                            </div>
                        );
                    })}
                </div>

                {/* Recent Activity & Quick Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Activity */}
                    <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-6 shadow-gold animate-slide-up" style={{ animationDelay: '400ms' }}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-vintage-gold">Recent Activity</h2>
                            <Activity className="w-5 h-5 text-vintage-gold/50" />
                        </div>
                        <div className="space-y-4">
                            {loading ? (
                                <div className="text-center py-8 text-vintage-cream/50">Loading...</div>
                            ) : recentActivity.length === 0 ? (
                                <div className="text-center py-8 text-vintage-cream/50">No recent activity</div>
                            ) : (
                                recentActivity.map((activity, i) => (
                                    <div
                                        key={i}
                                        className="flex items-start gap-4 p-4 bg-vintage-brown/10 hover:bg-vintage-brown/20 rounded-xl transition-all duration-200 border border-vintage-gold/10"
                                    >
                                        <div className="w-2 h-2 bg-vintage-gold rounded-full mt-2 flex-shrink-0"></div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-vintage-cream font-medium">{activity.action}</p>
                                            <p className="text-vintage-cream/50 text-sm mt-1">
                                                {activity.date} at {activity.time}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Performance Chart Placeholder */}
                    <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-6 shadow-gold animate-slide-up" style={{ animationDelay: '500ms' }}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-vintage-gold">Performance Overview</h2>
                            <TrendingUp className="w-5 h-5 text-vintage-gold/50" />
                        </div>
                        <div className="space-y-4">
                            {/* Simplified bar chart */}
                            <div className="space-y-3">
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-vintage-cream/70">Active Users</span>
                                        <span className="text-vintage-gold font-semibold">{stats.activeTenants}</span>
                                    </div>
                                    <div className="w-full bg-vintage-brown/30 rounded-full h-3 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-gold rounded-full transition-all duration-1000"
                                            style={{ width: `${(stats.activeTenants / stats.totalTenants) * 100 || 0}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-vintage-cream/70">Total Revenue</span>
                                        <span className="text-green-400 font-semibold">${stats.monthlyRevenue}</span>
                                    </div>
                                    <div className="w-full bg-vintage-brown/30 rounded-full h-3 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-1000"
                                            style={{ width: '75%' }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-vintage-cream/70">Growth Rate</span>
                                        <span className="text-purple-400 font-semibold">{stats.growth}%</span>
                                    </div>
                                    <div className="w-full bg-vintage-brown/30 rounded-full h-3 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full transition-all duration-1000"
                                            style={{ width: `${stats.growth}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            {/* Quick action button */}
                            <div className="pt-4 border-t border-vintage-gold/10">
                                <button className="w-full bg-gradient-gold hover:shadow-gold text-vintage-black font-bold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-105">
                                    View Full Report
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}

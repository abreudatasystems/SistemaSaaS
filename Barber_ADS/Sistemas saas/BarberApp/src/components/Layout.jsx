import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { useTenant } from '../contexts/TenantContext';
import {
    LayoutDashboard,
    Calendar,
    Users,
    Wrench,
    DollarSign,
    BarChart3,
    Settings,
    LogOut,
    Scissors,
    UserCircle2,
    Bell,
    Search,
    Menu,
    X
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Layout({ children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { tenant, loading: tenantLoading } = useTenant();
    const [userEmail, setUserEmail] = useState('');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        getUser();
    }, []);

    // Close mobile menu when route changes
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const getUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) setUserEmail(user.email);
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: t('dashboard') },
        { path: '/schedules', icon: Calendar, label: t('schedules') },
        { path: '/clients', icon: Users, label: t('clients') },
        { path: '/services', icon: Wrench, label: t('services') },
        { path: '/barbers', icon: UserCircle2, label: t('barbers') },
        { path: '/financials', icon: DollarSign, label: t('financials') },
        { path: '/reports', icon: BarChart3, label: t('reports') },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans relative">
            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-sm transition-opacity"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar - Responsive */}
            <aside className={`
                fixed lg:static inset-y-0 left-0 z-40
                w-72 bg-[#0f172a] flex flex-col shadow-2xl text-white
                transform transition-transform duration-300 ease-in-out
                ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                {/* Logo Section */}
                <div className="p-6 pb-2">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
                                <Scissors className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-white font-bold text-xl tracking-tight leading-none">Barber ADS</h1>
                                <p className="text-gray-400 text-xs font-medium mt-1">SaaS Management</p>
                            </div>
                        </div>
                        {/* Close Button Mobile */}
                        <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/10"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* User Profile Section */}
                    <div className="bg-[#1e293b]/50 rounded-xl p-3 mb-6 border border-white/5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center border-2 border-[#1e293b]">
                                <span className="font-bold text-sm">
                                    {tenant?.name ? tenant.name.substring(0, 2).toUpperCase() : 'NA'}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-white text-sm font-semibold truncate">
                                    {tenantLoading ? 'Carregando...' : (tenant?.name || 'Tenant')}
                                </p>
                                <p className="text-gray-400 text-xs truncate">{userEmail || 'Carregando...'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto scrollbar-hide">
                    <div className="mb-2 px-2">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                            Menu Principal
                        </p>
                    </div>

                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium group relative overflow-hidden ${isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                                <span>{item.label}</span>
                                {isActive && (
                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white/20 rounded-l-full" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer Actions */}
                <div className="p-4 border-t border-white/5 space-y-2">
                    <Link
                        to="/settings"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${location.pathname === '/settings'
                            ? 'bg-blue-600 text-white shadow-lg'
                            : 'text-gray-400 hover:bg-white/5 hover:text-white'
                            }`}
                    >
                        <Settings className="w-5 h-5" />
                        <span>{t('settings')}</span>
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>{t('logout')}</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-gray-50">
                {/* Mobile Header */}
                <div className="lg:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <span className="font-bold text-gray-900">Barber ADS</span>
                    </div>
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-blue-600/20">
                        NA
                    </div>
                </div>

                {/* Top Bar (Desktop) */}
                <div className="hidden lg:flex bg-white border-b border-gray-200 sticky top-0 z-10 px-8 py-4 items-center justify-between shadow-sm">
                    <h2 className="text-xl font-bold text-gray-800">
                        {navItems.find(i => i.path === location.pathname)?.label || 'Barber ADS'}
                    </h2>

                    <div className="flex items-center gap-4">
                        <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg transition-colors relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 text-yellow-700 rounded-lg border border-yellow-100">
                            <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
                            <span className="text-xs font-bold uppercase tracking-wide">Pendente</span>
                        </div>
                        <a
                            href="http://localhost:5173"
                            target="_blank"
                            className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-1"
                        >
                            Ver Site
                            <ArrowUpRight className="w-3 h-3" />
                        </a>
                    </div>
                </div>

                {/* Page Content */}
                <div className="flex-1 overflow-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}

function ArrowUpRight(props) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
        </svg>
    )
}

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { supabase } from '../config/supabase';
import {
    LayoutDashboard,
    Users,
    CreditCard,
    Settings,
    LogOut,
    Scissors,
    ChevronRight,
    Box,
    ChevronDown,
    Plus
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function Layout({ children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [apps, setApps] = useState([]);
    const [currentApp, setCurrentApp] = useState(null);
    const [showAppMenu, setShowAppMenu] = useState(false);

    useEffect(() => {
        fetchApps();
    }, []);

    const fetchApps = async () => {
        try {
            const response = await axios.get(`${API_URL}/apps`);
            setApps(response.data);
            // Set default app if none selected
            if (response.data.length > 0 && !currentApp) {
                const savedAppId = localStorage.getItem('currentAppId');
                const savedApp = response.data.find(a => a.id === savedAppId);
                setCurrentApp(savedApp || response.data[0]);
            }
        } catch (error) {
            console.error('Error fetching apps:', error);
        }
    };

    const handleAppChange = (app) => {
        setCurrentApp(app);
        localStorage.setItem('currentAppId', app.id);
        setShowAppMenu(false);
        // Dispatch event for other components
        window.dispatchEvent(new CustomEvent('appChanged', { detail: app }));
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/apps', icon: Box, label: 'SaaS Apps' },
        { path: '/tenants', icon: Users, label: 'Tenants' },
        { path: '/plans', icon: CreditCard, label: 'Plans' },
        { path: '/settings', icon: Settings, label: 'Settings' },
    ];

    return (
        <div className="min-h-screen bg-vintage-black flex">
            {/* Sidebar */}
            <aside className="w-72 bg-gradient-dark border-r-2 border-vintage-gold/20 flex flex-col shadow-gold">
                {/* App Switcher */}
                <div className="p-6 border-b-2 border-vintage-gold/20">
                    <div className="relative">
                        <button
                            onClick={() => setShowAppMenu(!showAppMenu)}
                            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-vintage-gold/10 transition-all group"
                        >
                            <div className="relative">
                                <div className="absolute inset-0 bg-vintage-gold/30 blur-xl rounded-full"></div>
                                <div className="relative w-12 h-12 bg-gradient-gold rounded-xl flex items-center justify-center shadow-gold">
                                    {currentApp?.icon === 'Scissors' ? (
                                        <Scissors className="w-6 h-6 text-vintage-black" />
                                    ) : (
                                        <Box className="w-6 h-6 text-vintage-black" />
                                    )}
                                </div>
                            </div>
                            <div className="flex-1 text-left min-w-0">
                                <h1 className="text-vintage-gold font-bold text-lg tracking-tight truncate">
                                    {currentApp?.name || 'Select App'}
                                </h1>
                                <p className="text-vintage-cream/50 text-xs font-medium truncate">
                                    {currentApp ? 'Active SaaS' : 'No App Selected'}
                                </p>
                            </div>
                            <ChevronDown className={`w-4 h-4 text-vintage-gold transition-transform ${showAppMenu ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown */}
                        {showAppMenu && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-vintage-black border-2 border-vintage-gold/20 rounded-xl shadow-gold z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
                                <div className="max-h-60 overflow-y-auto">
                                    {apps.map(app => (
                                        <button
                                            key={app.id}
                                            onClick={() => handleAppChange(app)}
                                            className={`w-full flex items-center gap-3 p-3 hover:bg-vintage-gold/10 transition-colors ${currentApp?.id === app.id ? 'bg-vintage-gold/5' : ''
                                                }`}
                                        >
                                            <div className="w-8 h-8 bg-vintage-gold/10 rounded-lg flex items-center justify-center">
                                                <Box className="w-4 h-4 text-vintage-gold" />
                                            </div>
                                            <div className="text-left">
                                                <p className="text-vintage-cream font-semibold text-sm">{app.name}</p>
                                                <p className="text-vintage-cream/50 text-xs">/{app.slug}</p>
                                            </div>
                                            {currentApp?.id === app.id && (
                                                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full"></div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                                <div className="p-2 border-t border-vintage-gold/10">
                                    <Link
                                        to="/apps"
                                        onClick={() => setShowAppMenu(false)}
                                        className="flex items-center justify-center gap-2 w-full p-2 rounded-lg bg-vintage-gold/10 text-vintage-gold text-xs font-bold hover:bg-vintage-gold/20 transition-colors"
                                    >
                                        <Plus className="w-3 h-3" />
                                        Create New App
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`group flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-300 ${isActive
                                    ? 'bg-gradient-gold text-vintage-black shadow-gold font-bold'
                                    : 'text-vintage-cream/70 hover:bg-vintage-gold/10 hover:text-vintage-gold'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse' : ''}`} />
                                    <span className="font-semibold">{item.label}</span>
                                </div>
                                {isActive && (
                                    <ChevronRight className="w-4 h-4 animate-bounce" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Section */}
                <div className="p-4 border-t-2 border-vintage-gold/20">
                    <div className="bg-vintage-brown/20 rounded-xl p-4 mb-3 border border-vintage-gold/10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-gradient-gold rounded-full flex items-center justify-center text-vintage-black font-bold">
                                A
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-vintage-cream font-semibold text-sm truncate">Admin User</p>
                                <p className="text-vintage-cream/50 text-xs truncate">admin@barbesystem.com</p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-all w-full font-semibold border-2 border-red-500/20 hover:border-red-500/40"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-vintage-black">
                {/* Top Bar */}
                <div className="bg-gradient-dark border-b-2 border-vintage-gold/20 px-8 py-4 shadow-gold sticky top-0 z-40 backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-vintage-gold font-bold text-lg">{navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}</h2>
                            <p className="text-vintage-cream/50 text-sm">
                                Managing: <span className="text-vintage-gold font-semibold">{currentApp?.name || 'All Apps'}</span>
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-vintage-cream text-sm font-semibold">System Status</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                    <span className="text-green-400 text-xs font-medium">All systems operational</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="min-h-[calc(100vh-80px)]">
                    {children}
                </div>
            </main>
        </div>
    );
}

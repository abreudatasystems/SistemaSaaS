import { useState } from 'react';
import Layout from '../components/Layout';
import { Save, Key, Database, CreditCard, Check, AlertCircle } from 'lucide-react';

export default function Settings() {
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [settings, setSettings] = useState({
        stripe: {
            secretKey: '',
            webhookSecret: ''
        },
        paypal: {
            clientId: '',
            clientSecret: '',
            mode: 'sandbox'
        },
        supabase: {
            url: 'https://tyfilqpxddkrhsofmaro.supabase.co',
            serviceKey: ''
        }
    });

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSaved(false);

        try {
            // Simular salvamento - em produção, isso salvaria no backend
            await new Promise(resolve => setTimeout(resolve, 1000));

            localStorage.setItem('barbesystem_settings', JSON.stringify(settings));
            setSaved(true);

            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            setError('Failed to save settings');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (section, field, value) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    return (
        <Layout>
            <div className="p-8 animate-fade-in">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-gold bg-clip-text text-transparent mb-2">
                        Settings
                    </h1>
                    <p className="text-vintage-cream/70">Configure your payment gateways and integrations</p>
                </div>

                {/* Success/Error Messages */}
                {saved && (
                    <div className="mb-6 bg-green-500/20 border-2 border-green-500/50 text-green-200 px-6 py-4 rounded-xl flex items-center gap-3 animate-scale-in">
                        <Check className="w-5 h-5" />
                        <span className="font-semibold">Settings saved successfully!</span>
                    </div>
                )}

                {error && (
                    <div className="mb-6 bg-red-500/20 border-2 border-red-500/50 text-red-200 px-6 py-4 rounded-xl flex items-center gap-3 animate-scale-in">
                        <AlertCircle className="w-5 h-5" />
                        <span className="font-semibold">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSave} className="space-y-6">
                    {/* Stripe Settings */}
                    <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-8 shadow-gold animate-slide-up">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                <CreditCard className="w-6 h-6 text-blue-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-vintage-cream">Stripe Configuration</h2>
                                <p className="text-vintage-cream/60 text-sm">Configure your Stripe payment gateway</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                    Secret Key
                                </label>
                                <div className="relative group">
                                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50 group-focus-within:text-vintage-gold transition-colors" />
                                    <input
                                        type="password"
                                        value={settings.stripe.secretKey}
                                        onChange={(e) => handleChange('stripe', 'secretKey', e.target.value)}
                                        className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                        placeholder="sk_test_..."
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                    Webhook Secret
                                </label>
                                <div className="relative group">
                                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50 group-focus-within:text-vintage-gold transition-colors" />
                                    <input
                                        type="password"
                                        value={settings.stripe.webhookSecret}
                                        onChange={(e) => handleChange('stripe', 'webhookSecret', e.target.value)}
                                        className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                        placeholder="whsec_..."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* PayPal Settings */}
                    <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-8 shadow-gold animate-slide-up" style={{ animationDelay: '100ms' }}>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                <CreditCard className="w-6 h-6 text-purple-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-vintage-cream">PayPal Configuration</h2>
                                <p className="text-vintage-cream/60 text-sm">Configure your PayPal payment gateway</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                    Client ID
                                </label>
                                <div className="relative group">
                                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50 group-focus-within:text-vintage-gold transition-colors" />
                                    <input
                                        type="text"
                                        value={settings.paypal.clientId}
                                        onChange={(e) => handleChange('paypal', 'clientId', e.target.value)}
                                        className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                        placeholder="AeA1..."
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                    Client Secret
                                </label>
                                <div className="relative group">
                                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50 group-focus-within:text-vintage-gold transition-colors" />
                                    <input
                                        type="password"
                                        value={settings.paypal.clientSecret}
                                        onChange={(e) => handleChange('paypal', 'clientSecret', e.target.value)}
                                        className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                        placeholder="EBW..."
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                    Mode
                                </label>
                                <select
                                    value={settings.paypal.mode}
                                    onChange={(e) => handleChange('paypal', 'mode', e.target.value)}
                                    className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl px-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                >
                                    <option value="sandbox">Sandbox (Test)</option>
                                    <option value="live">Live (Production)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Supabase Settings */}
                    <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-8 shadow-gold animate-slide-up" style={{ animationDelay: '200ms' }}>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                                <Database className="w-6 h-6 text-green-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-vintage-cream">Supabase Configuration</h2>
                                <p className="text-vintage-cream/60 text-sm">Configure your Supabase database connection</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                    Project URL
                                </label>
                                <input
                                    type="text"
                                    value={settings.supabase.url}
                                    onChange={(e) => handleChange('supabase', 'url', e.target.value)}
                                    className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl px-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                    placeholder="https://your-project.supabase.co"
                                    disabled
                                />
                                <p className="text-vintage-cream/50 text-xs mt-2">Currently connected to your Supabase instance</p>
                            </div>

                            <div>
                                <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                    Service Role Key (Optional)
                                </label>
                                <div className="relative group">
                                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50 group-focus-within:text-vintage-gold transition-colors" />
                                    <input
                                        type="password"
                                        value={settings.supabase.serviceKey}
                                        onChange={(e) => handleChange('supabase', 'serviceKey', e.target.value)}
                                        className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                        placeholder="eyJhbGciOiJIUz..."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={loading}
                            className="group flex items-center gap-3 bg-gradient-gold hover:shadow-gold-lg text-vintage-black font-bold px-8 py-4 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-vintage-black/30 border-t-vintage-black rounded-full animate-spin"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                    Save Settings
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}

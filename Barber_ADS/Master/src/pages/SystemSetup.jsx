import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Database, Key, CheckCircle, AlertCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function SystemSetup() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        supabase_url: '',
        supabase_key: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            await axios.post(`${API_URL}/setup`, formData);
            setSuccess(true);
            setTimeout(() => {
                window.location.reload(); // Reload to reinitialize with new settings
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to save settings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-vintage-black flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-block p-4 bg-gradient-gold rounded-2xl mb-4">
                        <Database className="w-12 h-12 text-vintage-black" />
                    </div>
                    <h1 className="text-4xl font-bold text-vintage-gold mb-2">System Setup</h1>
                    <p className="text-vintage-cream/70">Configure your Supabase connection</p>
                </div>

                {/* Form Card */}
                <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-8 shadow-gold">
                    {error && (
                        <div className="mb-6 p-4 bg-red-900/20 border-2 border-red-500/50 rounded-xl flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-red-400" />
                            <p className="text-red-400 font-medium">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="mb-6 p-4 bg-green-900/20 border-2 border-green-500/50 rounded-xl flex items-center gap-3">
                            <CheckCircle className="w-5 h-5 text-green-400" />
                            <p className="text-green-400 font-medium">Settings saved! Reloading...</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-vintage-cream font-semibold mb-2">
                                Supabase URL
                            </label>
                            <div className="relative">
                                <Database className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50" />
                                <input
                                    type="url"
                                    value={formData.supabase_url}
                                    onChange={(e) => setFormData({ ...formData, supabase_url: e.target.value })}
                                    className="w-full bg-vintage-black/50 border-2 border-vintage-gold/20 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-3 text-vintage-cream placeholder-vintage-cream/30 transition-all"
                                    placeholder="https://your-project.supabase.co"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-vintage-cream font-semibold mb-2">
                                Supabase Anon Key
                            </label>
                            <div className="relative">
                                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50" />
                                <input
                                    type="password"
                                    value={formData.supabase_key}
                                    onChange={(e) => setFormData({ ...formData, supabase_key: e.target.value })}
                                    className="w-full bg-vintage-black/50 border-2 border-vintage-gold/20 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-3 text-vintage-cream placeholder-vintage-cream/30 transition-all"
                                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-gold text-vintage-black font-bold py-4 rounded-xl hover:shadow-gold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Saving...' : 'Save Configuration'}
                        </button>
                    </form>

                    <div className="mt-6 p-4 bg-vintage-brown/20 border border-vintage-gold/10 rounded-xl">
                        <p className="text-vintage-cream/70 text-sm">
                            <strong className="text-vintage-gold">Note:</strong> These settings will be saved on the server.
                            Make sure your server has write permissions.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

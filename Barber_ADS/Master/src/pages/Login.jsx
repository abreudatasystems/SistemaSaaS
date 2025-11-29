import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabase';
import { Lock, Mail, Scissors, Sparkles } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            console.log('Login successful:', data.user);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-vintage-black flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-20 left-20 w-64 h-64 bg-vintage-gold/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-20 right-20 w-96 h-96 bg-vintage-gold/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            <div className="w-full max-w-md relative z-10 animate-fade-in">
                {/* Logo */}
                <div className="text-center mb-10">
                    <div className="inline-flex relative">
                        <div className="absolute inset-0 bg-vintage-gold/30 blur-2xl rounded-full animate-pulse"></div>
                        <div className="relative bg-gradient-gold rounded-3xl p-6 shadow-gold-lg">
                            <Scissors className="w-14 h-14 text-vintage-black" />
                        </div>
                    </div>
                    <h1 className="text-5xl font-bold bg-gradient-gold bg-clip-text text-transparent mt-6 mb-2">
                        Barbesystem
                    </h1>
                    <div className="flex items-center justify-center gap-2">
                        <Sparkles className="w-4 h-4 text-vintage-gold" />
                        <p className="text-vintage-cream/70 font-medium">Admin Master Portal</p>
                        <Sparkles className="w-4 h-4 text-vintage-gold" />
                    </div>
                </div>

                {/* Login Form */}
                <div className="bg-gradient-dark backdrop-blur-xl border-2 border-vintage-gold/30 rounded-3xl p-8 shadow-gold-lg animate-slide-up">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-vintage-cream mb-2">Welcome Back</h2>
                        <p className="text-vintage-cream/60">Sign in to manage your SaaS platform</p>
                    </div>

                    {error && (
                        <div className="bg-red-500/20 border-2 border-red-500/50 text-red-200 px-4 py-4 rounded-xl mb-6 animate-scale-in">
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="block text-vintage-cream/80 text-sm font-bold">
                                Email Address
                            </label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50 group-focus-within:text-vintage-gold transition-colors" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-4 text-vintage-cream focus:outline-none transition-all duration-300 placeholder:text-vintage-cream/30"
                                    placeholder="admin@barbesystem.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-vintage-cream/80 text-sm font-bold">
                                Password
                            </label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50 group-focus-within:text-vintage-gold transition-colors" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-4 text-vintage-cream focus:outline-none transition-all duration-300 placeholder:text-vintage-cream/30"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-gold hover:shadow-gold-lg text-vintage-black font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 text-lg"
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-vintage-black/30 border-t-vintage-black rounded-full animate-spin"></div>
                                    Signing in...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-vintage-gold/20">
                        <p className="text-center text-vintage-cream/50 text-sm">
                            Secured by <span className="text-vintage-gold font-semibold">Barbesystem</span>
                        </p>
                    </div>
                </div>

                <p className="text-center text-vintage-cream/40 text-sm mt-8">
                    © 2025 Barbesystem. All rights reserved.
                </p>
            </div>
        </div>
    );
}

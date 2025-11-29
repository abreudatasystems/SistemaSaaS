import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Plus, Edit2, Trash2, Check, Star, Zap, Crown, X, Loader, DollarSign } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

export default function Plans() {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        currency: 'USD',
        features: ['']
    });

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            const response = await axios.get(`${API_URL}/plans`);
            setPlans(response.data.plans || []);
        } catch (error) {
            console.error('Error fetching plans:', error);
            setError(error.response?.data?.error || error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            const planData = {
                ...formData,
                price: parseFloat(formData.price),
                features: formData.features.filter(f => f.trim() !== '')
            };

            if (editingPlan) {
                await axios.put(`${API_URL}/plans/${editingPlan.id}`, planData);
            } else {
                await axios.post(`${API_URL}/plans`, planData);
            }

            await fetchPlans();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving plan:', error);
            setError(error.response?.data?.error || error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this plan?')) return;

        try {
            await axios.delete(`${API_URL}/plans/${id}`);
            await fetchPlans();
        } catch (error) {
            console.error('Error deleting plan:', error);
            setError(error.response?.data?.error || error.message);
        }
    };

    const handleEdit = (plan) => {
        setEditingPlan(plan);
        setFormData({
            name: plan.name,
            description: plan.description || '',
            price: plan.price.toString(),
            currency: plan.currency || 'USD',
            features: Array.isArray(plan.features) && plan.features.length > 0 ? plan.features : ['']
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingPlan(null);
        setFormData({
            name: '',
            description: '',
            price: '',
            currency: 'USD',
            features: ['']
        });
        setError('');
    };

    const addFeature = () => {
        setFormData(prev => ({
            ...prev,
            features: [...prev.features, '']
        }));
    };

    const updateFeature = (index, value) => {
        const newFeatures = [...formData.features];
        newFeatures[index] = value;
        setFormData(prev => ({ ...prev, features: newFeatures }));
    };

    const removeFeature = (index) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features.filter((_, i) => i !== index)
        }));
    };

    const getPlanIcon = (planName) => {
        const name = planName.toLowerCase();
        if (name.includes('basic')) return Star;
        if (name.includes('pro')) return Zap;
        if (name.includes('enterprise')) return Crown;
        return Star;
    };

    const getPlanColor = (index) => {
        const colors = [
            {
                iconBg: 'bg-blue-500/20',
                iconText: 'text-blue-400',
                border: 'border-blue-500/30',
                badge: 'bg-blue-500/20 text-blue-400'
            },
            {
                iconBg: 'bg-vintage-gold/20',
                iconText: 'text-vintage-gold',
                border: 'border-vintage-gold/30',
                badge: 'bg-vintage-gold/20 text-vintage-gold'
            },
            {
                iconBg: 'bg-purple-500/20',
                iconText: 'text-purple-400',
                border: 'border-purple-500/30',
                badge: 'bg-purple-500/20 text-purple-400'
            }
        ];
        return colors[index % colors.length];
    };

    return (
        <Layout>
            <div className="p-8 animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-gold bg-clip-text text-transparent mb-2">
                            Subscription Plans
                        </h1>
                        <p className="text-vintage-cream/70">Manage your pricing tiers and features</p>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="group flex items-center gap-2 bg-gradient-gold hover:shadow-gold-lg text-vintage-black font-bold px-6 py-3 rounded-xl transition-all duration-300 transform hover:scale-105"
                    >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                        Add Plan
                    </button>
                </div>

                {/* Global Error */}
                {error && !showModal && (
                    <div className="mb-6 bg-red-500/20 border-2 border-red-500/50 text-red-200 px-6 py-4 rounded-xl flex items-center justify-between animate-scale-in">
                        <span>{error}</span>
                        <button onClick={() => setError('')} className="text-red-200 hover:text-white">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                )}

                {/* Plans Grid */}
                {loading ? (
                    <div className="text-center py-12">
                        <Loader className="w-12 h-12 text-vintage-gold animate-spin mx-auto" />
                        <p className="text-vintage-cream/50 mt-4">Loading plans...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {plans.map((plan, index) => {
                            const Icon = getPlanIcon(plan.name);
                            const colors = getPlanColor(index);
                            const features = Array.isArray(plan.features) ? plan.features : [];

                            return (
                                <div
                                    key={plan.id}
                                    className={`relative bg-gradient-dark border-2 ${colors.border} rounded-2xl p-8 shadow-gold hover:shadow-gold-lg transition-all duration-500 transform hover:scale-105 animate-slide-up group overflow-hidden`}
                                    style={{ animationDelay: `${index * 100}ms` }}
                                >
                                    {/* Animated background */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-vintage-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                    {/* Popular badge for Pro plan */}
                                    {plan.name.toLowerCase().includes('pro') && (
                                        <div className="absolute top-4 right-4">
                                            <span className="bg-gradient-gold text-vintage-black text-xs font-bold px-3 py-1 rounded-full shadow-gold">
                                                POPULAR
                                            </span>
                                        </div>
                                    )}

                                    <div className="relative z-10">
                                        {/* Icon */}
                                        <div className={`${colors.iconBg} ${colors.iconText} w-16 h-16 rounded-2xl flex items-center justify-center mb-6`}>
                                            <Icon className="w-8 h-8" />
                                        </div>

                                        {/* Plan Name */}
                                        <h3 className="text-2xl font-bold text-vintage-cream mb-2">{plan.name}</h3>
                                        <p className="text-vintage-cream/60 text-sm mb-6">{plan.description}</p>

                                        {/* Price */}
                                        <div className="mb-6">
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-5xl font-bold text-vintage-gold">${plan.price}</span>
                                                <span className="text-vintage-cream/50 text-lg">/month</span>
                                            </div>
                                            <p className="text-vintage-cream/50 text-sm mt-1">Billed monthly in {plan.currency}</p>
                                        </div>

                                        {/* Features */}
                                        <div className="space-y-3 mb-8">
                                            {features.map((feature, i) => (
                                                <div key={i} className="flex items-center gap-3">
                                                    <div className="w-5 h-5 rounded-full bg-vintage-gold/20 flex items-center justify-center flex-shrink-0">
                                                        <Check className="w-3 h-3 text-vintage-gold" />
                                                    </div>
                                                    <span className="text-vintage-cream/80 text-sm">{feature}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Actions */}
                                        <div className="flex gap-2 pt-6 border-t border-vintage-gold/10">
                                            <button
                                                onClick={() => handleEdit(plan)}
                                                className={`flex-1 ${colors.iconBg} ${colors.iconText} hover:bg-opacity-30 font-semibold py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2`}
                                            >
                                                <Edit2 className="w-4 h-4" />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(plan.id)}
                                                className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                Delete
                                            </button>
                                        </div>
                                    </div>

                                    {/* Decorative corner */}
                                    <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-vintage-gold/10 rounded-full blur-3xl group-hover:bg-vintage-gold/20 transition-colors duration-500"></div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Stats Section */}
                {!loading && plans.length > 0 && (
                    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-6 shadow-gold">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-vintage-cream/70 text-sm mb-1">Total Plans</p>
                                    <p className="text-3xl font-bold text-vintage-cream">{plans.length}</p>
                                </div>
                                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                    <Star className="w-6 h-6 text-blue-400" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-6 shadow-gold">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-vintage-cream/70 text-sm mb-1">Average Price</p>
                                    <p className="text-3xl font-bold text-vintage-cream">
                                        ${(plans.reduce((sum, p) => sum + Number(p.price), 0) / plans.length).toFixed(2)}
                                    </p>
                                </div>
                                <div className="w-12 h-12 bg-vintage-gold/20 rounded-xl flex items-center justify-center">
                                    <Zap className="w-6 h-6 text-vintage-gold" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl p-6 shadow-gold">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-vintage-cream/70 text-sm mb-1">Most Popular</p>
                                    <p className="text-3xl font-bold text-vintage-cream">Pro</p>
                                </div>
                                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                    <Crown className="w-6 h-6 text-purple-400" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                        <div className="bg-gradient-dark border-2 border-vintage-gold/30 rounded-2xl p-8 max-w-2xl w-full shadow-gold-lg animate-scale-in max-h-[90vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-vintage-gold">
                                    {editingPlan ? 'Edit Plan' : 'Create New Plan'}
                                </h2>
                                <button
                                    onClick={handleCloseModal}
                                    className="p-2 hover:bg-vintage-gold/10 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5 text-vintage-cream" />
                                </button>
                            </div>

                            {error && (
                                <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-4 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                            Plan Name
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg px-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                            placeholder="Basic, Pro, Enterprise..."
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                            Price
                                        </label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50" />
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg pl-11 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                                placeholder="29.99"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                        Description
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg px-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                        placeholder="Perfect for small businesses..."
                                        rows={3}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                        Currency
                                    </label>
                                    <select
                                        value={formData.currency}
                                        onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                        className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg px-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                    >
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="GBP">GBP</option>
                                        <option value="BRL">BRL</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                        Features
                                    </label>
                                    <div className="space-y-2">
                                        {formData.features.map((feature, index) => (
                                            <div key={index} className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={feature}
                                                    onChange={(e) => updateFeature(index, e.target.value)}
                                                    className="flex-1 bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg px-4 py-2 text-vintage-cream focus:outline-none transition-all"
                                                    placeholder="Enter feature..."
                                                />
                                                {formData.features.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFeature(index)}
                                                        className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all"
                                                    >
                                                        <X className="w-5 h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={addFeature}
                                            className="text-vintage-gold hover:text-vintage-gold-light font-semibold text-sm flex items-center gap-2"
                                        >
                                            <Plus className="w-4 h-4" />
                                            Add Feature
                                        </button>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="flex-1 bg-vintage-brown/30 hover:bg-vintage-brown/50 text-vintage-cream font-semibold py-3 px-4 rounded-lg transition-all"
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-gradient-gold hover:shadow-gold text-vintage-black font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                                        disabled={submitting}
                                    >
                                        {submitting && <Loader className="w-4 h-4 animate-spin" />}
                                        {submitting ? 'Saving...' : (editingPlan ? 'Update Plan' : 'Create Plan')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}

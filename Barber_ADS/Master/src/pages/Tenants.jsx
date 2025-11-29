import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, CheckCircle, XCircle, X, User, Mail, CreditCard, Loader } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

export default function Tenants() {
    const [tenants, setTenants] = useState([]);
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingTenant, setEditingTenant] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        plan_id: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTenants();
        fetchPlans();
    }, []);

    const fetchTenants = async () => {
        try {
            const response = await axios.get(`${API_URL}/tenants`);
            setTenants(response.data.tenants || []);
        } catch (error) {
            console.error('Error fetching tenants:', error);
            setError(error.response?.data?.error || error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchPlans = async () => {
        try {
            const response = await axios.get(`${API_URL}/plans`);
            setPlans(response.data.plans || []);
        } catch (error) {
            console.error('Error fetching plans:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            if (editingTenant) {
                // Update existing tenant
                await axios.put(`${API_URL}/tenants/${editingTenant.id}`, {
                    name: formData.name,
                    email: formData.email,
                    plan_id: formData.plan_id,
                });
            } else {
                // Create new tenant via backend API
                await axios.post(`${API_URL}/tenants`, {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    plan_id: formData.plan_id
                });
            }

            // Refresh tenants list
            await fetchTenants();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving tenant:', error);
            setError(error.response?.data?.error || error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this tenant?')) return;

        try {
            await axios.delete(`${API_URL}/tenants/${id}`);
            await fetchTenants();
        } catch (error) {
            console.error('Error deleting tenant:', error);
            setError(error.response?.data?.error || error.message);
        }
    };

    const handleEdit = (tenant) => {
        setEditingTenant(tenant);
        setFormData({
            name: tenant.name,
            email: tenant.email,
            password: '',
            plan_id: tenant.plan_id
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingTenant(null);
        setFormData({
            name: '',
            email: '',
            password: '',
            plan_id: ''
        });
        setError('');
    };

    const filteredTenants = tenants.filter(tenant =>
        tenant.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenant.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getPlanName = (tenant) => {
        const plan = plans.find(p => p.id === tenant.plan_id);
        return plan?.name || 'No Plan';
    };

    return (
        <Layout>
            <div className="p-8 animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-gold bg-clip-text text-transparent mb-2">
                            Tenants
                        </h1>
                        <p className="text-vintage-cream/70">Manage your barbershop tenants</p>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="group flex items-center gap-2 bg-gradient-gold hover:shadow-gold-lg text-vintage-black font-bold px-6 py-3 rounded-xl transition-all duration-300 transform hover:scale-105"
                    >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                        Add Tenant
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

                {/* Search */}
                <div className="mb-6">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50 group-focus-within:text-vintage-gold transition-colors" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search tenants..."
                            className="w-full bg-vintage-brown/20 border-2 border-vintage-gold/20 focus:border-vintage-gold rounded-xl pl-12 pr-4 py-4 text-vintage-cream focus:outline-none transition-all duration-300 placeholder:text-vintage-cream/30"
                        />
                    </div>
                </div>

                {/* Tenants Table */}
                <div className="bg-gradient-dark border-2 border-vintage-gold/20 rounded-2xl overflow-hidden shadow-gold animate-slide-up">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-vintage-brown/40 border-b-2 border-vintage-gold/20">
                                <tr>
                                    <th className="text-left px-6 py-5 text-vintage-gold font-bold text-sm uppercase tracking-wider">Name</th>
                                    <th className="text-left px-6 py-5 text-vintage-gold font-bold text-sm uppercase tracking-wider">Email</th>
                                    <th className="text-left px-6 py-5 text-vintage-gold font-bold text-sm uppercase tracking-wider">Plan</th>
                                    <th className="text-left px-6 py-5 text-vintage-gold font-bold text-sm uppercase tracking-wider">Status</th>
                                    <th className="text-left px-6 py-5 text-vintage-gold font-bold text-sm uppercase tracking-wider">Created</th>
                                    <th className="text-right px-6 py-5 text-vintage-gold font-bold text-sm uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-vintage-gold/10">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-12">
                                            <Loader className="w-8 h-8 text-vintage-gold animate-spin mx-auto" />
                                            <p className="text-vintage-cream/50 mt-2">Loading...</p>
                                        </td>
                                    </tr>
                                ) : filteredTenants.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-12 text-vintage-cream/50">
                                            {searchTerm ? 'No tenants found matching your search' : 'No tenants yet. Click "Add Tenant" to create one.'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTenants.map((tenant, index) => (
                                        <tr
                                            key={tenant.id}
                                            className="hover:bg-vintage-gold/5 transition-all duration-200 group"
                                            style={{ animationDelay: `${index * 50}ms` }}
                                        >
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-gold flex items-center justify-center text-vintage-black font-bold">
                                                        {tenant.name?.charAt(0).toUpperCase() || 'T'}
                                                    </div>
                                                    <span className="text-vintage-cream font-semibold">{tenant.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-vintage-cream/70">{tenant.email}</td>
                                            <td className="px-6 py-5">
                                                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-vintage-gold/20 text-vintage-gold border border-vintage-gold/30">
                                                    <CreditCard className="w-3 h-3" />
                                                    {getPlanName(tenant)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                {tenant.status === 'active' ? (
                                                    <span className="inline-flex items-center gap-2 text-green-400 font-semibold">
                                                        <CheckCircle className="w-5 h-5" />
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-2 text-red-400 font-semibold">
                                                        <XCircle className="w-5 h-5" />
                                                        Inactive
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-5 text-vintage-cream/70">
                                                {tenant.created_at ? new Date(tenant.created_at).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                                    <button
                                                        onClick={() => handleEdit(tenant)}
                                                        className="p-2.5 hover:bg-vintage-gold/20 rounded-lg transition-all duration-200 text-vintage-gold hover:scale-110"
                                                        title="Edit tenant"
                                                    >
                                                        <Edit2 className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(tenant.id)}
                                                        className="p-2.5 hover:bg-red-500/20 rounded-lg transition-all duration-200 text-red-400 hover:scale-110"
                                                        title="Delete tenant"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                        <div className="bg-gradient-dark border-2 border-vintage-gold/30 rounded-2xl p-8 max-w-md w-full shadow-gold-lg animate-scale-in">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-vintage-gold">
                                    {editingTenant ? 'Edit Tenant' : 'Create New Tenant'}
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
                                <div>
                                    <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                        Barbershop Name
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50" />
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg pl-11 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                            placeholder="Classic Cuts Barbershop"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                        Email
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg pl-11 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                            placeholder="contact@barbershop.com"
                                            required
                                            disabled={editingTenant}
                                        />
                                    </div>
                                </div>

                                {!editingTenant && (
                                    <div>
                                        <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                            Password
                                        </label>
                                        <input
                                            type="password"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg px-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                            placeholder="••••••••"
                                            required
                                            minLength={6}
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-vintage-cream/80 mb-2 text-sm font-semibold">
                                        Plan
                                    </label>
                                    <div className="relative">
                                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-vintage-gold/50" />
                                        <select
                                            value={formData.plan_id}
                                            onChange={(e) => setFormData({ ...formData, plan_id: e.target.value })}
                                            className="w-full bg-vintage-black/50 border-2 border-vintage-gold/30 focus:border-vintage-gold rounded-lg pl-11 pr-4 py-3 text-vintage-cream focus:outline-none transition-all"
                                            required
                                        >
                                            <option value="">Select a plan</option>
                                            {plans.map(plan => (
                                                <option key={plan.id} value={plan.id}>
                                                    {plan.name} - {plan.currency} {plan.price}
                                                </option>
                                            ))}
                                        </select>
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
                                        {submitting ? 'Saving...' : (editingTenant ? 'Update Tenant' : 'Create Tenant')}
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

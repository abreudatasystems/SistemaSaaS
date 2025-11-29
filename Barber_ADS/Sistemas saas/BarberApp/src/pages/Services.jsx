import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, DollarSign, Clock, Scissors, Star, TrendingUp, X, Loader, AlertCircle } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { useSettings } from '../contexts/SettingsContext';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';

const API_URL = import.meta.env.VITE_API_URL;

export default function Services() {
    const { t } = useLanguage();
    const { formatCurrency, settings } = useSettings();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tenantId, setTenantId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        duration: 30
    });
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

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
                setTenantId(tenantData.id);
                await fetchServices(tenantData.id);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchServices = async (tid) => {
        try {
            const response = await axios.get(`${API_URL}/services/tenant/${tid}`);
            setServices(response.data.services || []);
        } catch (error) {
            console.error('Error fetching services:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            const serviceData = {
                ...formData,
                price: parseFloat(formData.price),
                duration: parseInt(formData.duration),
                tenant_id: tenantId
            };

            if (editingId) {
                await axios.put(`${API_URL}/services/${editingId}`, serviceData);
            } else {
                await axios.post(`${API_URL}/services`, serviceData);
            }
            await fetchServices(tenantId);
            handleCloseModal();
        } catch (error) {
            setError(error.response?.data?.error || error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm(t('confirmDeleteService'))) return;
        try {
            await axios.delete(`${API_URL}/services/${id}`);
            await fetchServices(tenantId);
        } catch (error) {
            console.error('Error deleting service:', error);
        }
    };

    const handleEdit = (service) => {
        setFormData({
            name: service.name,
            description: service.description || '',
            price: service.price,
            duration: service.duration
        });
        setEditingId(service.id);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setFormData({ name: '', description: '', price: '', duration: 30 });
        setEditingId(null);
        setError('');
    };

    const filteredServices = services.filter(service =>
        service.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Stats Calculations
    const totalServices = services.length;
    const avgPrice = services.length > 0
        ? services.reduce((acc, curr) => acc + Number(curr.price), 0) / services.length
        : 0;
    const avgDuration = services.length > 0
        ? services.reduce((acc, curr) => acc + Number(curr.duration), 0) / services.length
        : 0;

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-screen">
                    <Loader className="w-12 h-12 text-blue-600 animate-spin" />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="p-4 md:p-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Serviços</h1>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn btn-primary w-full md:w-auto justify-center"
                    >
                        <Plus className="w-5 h-5" />
                        Novo Serviço
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        title="Total de Serviços"
                        value={totalServices}
                        icon={Scissors}
                        color="blue"
                    />
                    <StatCard
                        title="Preço Médio"
                        value={formatCurrency(avgPrice)}
                        icon={DollarSign}
                        color="green"
                    />
                    <StatCard
                        title="Duração Média"
                        value={`${Math.round(avgDuration)} min`}
                        icon={Clock}
                        color="purple"
                    />
                </div>

                {/* Search */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar serviço..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                        </div>
                        <span className="text-sm text-gray-600 font-medium whitespace-nowrap text-center md:text-left">
                            {filteredServices.length} serviços encontrados
                        </span>
                    </div>
                </div>

                {/* Services Grid */}
                {filteredServices.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 border-dashed">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Scissors className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum serviço encontrado</h3>
                        <p className="text-gray-600 mb-6">
                            Comece adicionando os serviços que sua barbearia oferece.
                        </p>
                        <button onClick={() => setShowModal(true)} className="btn btn-primary">
                            <Plus className="w-5 h-5" />
                            Adicionar Serviço
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredServices.map((service) => (
                            <div key={service.id} className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-200 hover:border-blue-200">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="bg-blue-50 p-3 rounded-xl group-hover:bg-blue-100 transition-colors">
                                        <Scissors className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleEdit(service)}
                                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(service.id)}
                                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <h3 className="text-lg font-bold text-gray-900 mb-2">{service.name}</h3>
                                <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10">
                                    {service.description || 'Sem descrição definida.'}
                                </p>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-sm font-medium">{service.duration} min</span>
                                    </div>
                                    <span className="text-lg font-bold text-green-600 bg-green-50 px-3 py-1 rounded-lg">
                                        {formatCurrency(Number(service.price))}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Modal */}
                <Modal
                    isOpen={showModal}
                    onClose={handleCloseModal}
                    title={editingId ? 'Editar Serviço' : 'Novo Serviço'}
                >
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2 text-sm">
                            <AlertCircle className="w-5 h-5" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Nome do Serviço</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="input"
                                placeholder="Ex: Corte Degradê"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Descrição</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="textarea"
                                placeholder="Detalhes do serviço..."
                                rows="3"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Preço (R$)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">{settings?.currencySymbol || '$'}</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        className="input pl-10"
                                        placeholder="0.00"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Duração (min)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={formData.duration}
                                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                        className="input pr-10"
                                        placeholder="30"
                                        required
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">min</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="flex-1 btn btn-secondary"
                                disabled={submitting}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="flex-1 btn btn-primary"
                                disabled={submitting}
                            >
                                {submitting && <Loader className="w-4 h-4 animate-spin" />}
                                {submitting ? 'Salvando...' : (editingId ? 'Atualizar' : 'Criar Serviço')}
                            </button>
                        </div>
                    </form>
                </Modal>
            </div>
        </Layout>
    );
}


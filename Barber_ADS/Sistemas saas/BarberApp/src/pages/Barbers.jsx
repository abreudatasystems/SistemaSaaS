import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Plus, Edit2, Trash2, User, Mail, Phone, Award, X, Loader, Search, Star, TrendingUp } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';

const API_URL = import.meta.env.VITE_API_URL;

export default function Barbers() {
    const { t } = useLanguage();
    const [barbers, setBarbers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tenantId, setTenantId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingBarber, setEditingBarber] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        specialty: '',
        commission_rate: 0,
        status: 'active'
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTenantAndBarbers();
    }, []);

    const fetchTenantAndBarbers = async () => {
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
                await fetchBarbers(tenantData.id);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchBarbers = async (tid) => {
        try {
            const response = await axios.get(`${API_URL}/barbers/tenant/${tid}`);
            setBarbers(response.data.barbers || []);
        } catch (error) {
            console.error('Error fetching barbers:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            const barberData = {
                ...formData,
                commission_rate: parseFloat(formData.commission_rate),
                tenant_id: tenantId
            };

            if (editingBarber) {
                await axios.put(`${API_URL}/barbers/${editingBarber.id}`, barberData);
            } else {
                await axios.post(`${API_URL}/barbers`, barberData);
            }
            await fetchBarbers(tenantId);
            handleCloseModal();
        } catch (error) {
            setError(error.response?.data?.error || error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm(t('confirmDeleteBarber'))) return;
        try {
            await axios.delete(`${API_URL}/barbers/${id}`);
            await fetchBarbers(tenantId);
        } catch (error) {
            setError(error.response?.data?.error || error.message);
        }
    };

    const handleEdit = (barber) => {
        setEditingBarber(barber);
        setFormData({
            name: barber.name,
            email: barber.email || '',
            phone: barber.phone || '',
            specialty: barber.specialty || '',
            commission_rate: barber.commission_rate || 0,
            status: barber.status || 'active'
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingBarber(null);
        setFormData({ name: '', email: '', phone: '', specialty: '', commission_rate: 0, status: 'active' });
        setError('');
    };

    const filteredBarbers = barbers.filter(barber =>
        barber.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        barber.specialty?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const activeBarbers = barbers.filter(b => b.status === 'active').length;

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-screen">
                    <Loader className="w-12 h-12 text-primary-500 animate-spin" />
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
                        <h1 className="text-3xl font-bold text-gray-900">Barbeiros</h1>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn btn-primary w-full md:w-auto justify-center"
                    >
                        <Plus className="w-5 h-5" />
                        Novo Barbeiro
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        title="Total de Barbeiros"
                        value={barbers.length}
                        icon={User}
                        color="blue"
                    />
                    <StatCard
                        title="Barbeiros Ativos"
                        value={activeBarbers}
                        icon={Star}
                        color="green"
                    />
                    <StatCard
                        title="Comissão Média"
                        value={`${barbers.length > 0 ? (barbers.reduce((sum, b) => sum + (b.commission_rate || 0), 0) / barbers.length).toFixed(1) : 0}%`}
                        icon={TrendingUp}
                        color="purple"
                    />
                </div>

                {/* Search */}
                <div className="bg-white rounded-2xl p-6 shadow-card border border-gray-100">
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar por nome ou especialidade..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                        </div>
                        <span className="text-sm text-gray-600 font-medium text-center md:text-left">
                            {filteredBarbers.length} barbeiro(s)
                        </span>
                    </div>
                </div>

                {/* Barbers Grid */}
                {filteredBarbers.length === 0 ? (
                    <div className="bg-white rounded-2xl p-16 shadow-card border border-gray-100 text-center">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <User className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum barbeiro encontrado</h3>
                        <p className="text-gray-600 mb-6">
                            {searchTerm ? 'Tente ajustar sua busca' : 'Comece adicionando seu primeiro barbeiro'}
                        </p>
                        {!searchTerm && (
                            <button onClick={() => setShowModal(true)} className="btn btn-primary">
                                <Plus className="w-5 h-5" />
                                Adicionar Primeiro Barbeiro
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredBarbers.map((barber, index) => (
                            <div
                                key={barber.id}
                                className="group bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 border border-gray-100"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                {/* Header with Avatar */}
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="relative">
                                        <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                                            <User className="w-8 h-8 text-white" />
                                        </div>
                                        <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${barber.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                                            }`}></div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-bold text-gray-900 truncate">{barber.name}</h3>
                                        {barber.specialty && (
                                            <div className="flex items-center gap-1 mt-1">
                                                <Award className="w-4 h-4 text-primary-500" />
                                                <span className="text-sm text-gray-600 truncate">{barber.specialty}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Contact Info */}
                                <div className="space-y-2 mb-4">
                                    {barber.email && (
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Mail className="w-4 h-4 text-gray-400" />
                                            <span className="truncate">{barber.email}</span>
                                        </div>
                                    )}
                                    {barber.phone && (
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Phone className="w-4 h-4 text-gray-400" />
                                            <span>{barber.phone}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Commission */}
                                {barber.commission_rate > 0 && (
                                    <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-3 mb-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700">Comissão</span>
                                            <span className="text-xl font-bold text-primary-600">{barber.commission_rate}%</span>
                                        </div>
                                    </div>
                                )}

                                {/* Status Badge */}
                                <div className="mb-4">
                                    <span className={`badge ${barber.status === 'active' ? 'badge-success' : 'badge-gray'}`}>
                                        {barber.status === 'active' ? 'Ativo' : 'Inativo'}
                                    </span>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2 pt-4 border-t border-gray-100">
                                    <button
                                        onClick={() => handleEdit(barber)}
                                        className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold py-2.5 px-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDelete(barber.id)}
                                        className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2.5 px-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Excluir
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Modal */}
                <Modal
                    isOpen={showModal}
                    onClose={handleCloseModal}
                    title={editingBarber ? 'Editar Barbeiro' : 'Novo Barbeiro'}
                    maxWidth="max-w-lg"
                >
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Nome Completo</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="input"
                                placeholder="João Silva"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Especialidade</label>
                            <input
                                type="text"
                                value={formData.specialty}
                                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                                className="input"
                                placeholder="Cortes, Barba, Degradê..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="input"
                                    placeholder="joao@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Telefone</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="input"
                                    placeholder="(11) 99999-9999"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Comissão (%)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="100"
                                    value={formData.commission_rate}
                                    onChange={(e) => setFormData({ ...formData, commission_rate: e.target.value })}
                                    className="input"
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="select"
                                >
                                    <option value="active">Ativo</option>
                                    <option value="inactive">Inativo</option>
                                </select>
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
                                {submitting ? 'Salvando...' : (editingBarber ? 'Atualizar' : 'Criar')}
                            </button>
                        </div>
                    </form>
                </Modal>
            </div>
        </Layout>
    );
}


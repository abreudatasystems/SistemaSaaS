import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, Mail, Phone, X, Loader, User, Calendar, MoreVertical } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';

const API_URL = import.meta.env.VITE_API_URL;

export default function Clients() {
    const { t } = useLanguage();
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tenantId, setTenantId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingClient, setEditingClient] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTenantAndClients();
    }, []);

    const fetchTenantAndClients = async () => {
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
                await fetchClients(tenantData.id);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchClients = async (tid) => {
        try {
            const response = await axios.get(`${API_URL}/clients/tenant/${tid}`);
            setClients(response.data.clients || []);
        } catch (error) {
            console.error('Error fetching clients:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            if (editingClient) {
                await axios.put(`${API_URL}/clients/${editingClient.id}`, formData);
            } else {
                await axios.post(`${API_URL}/clients`, {
                    ...formData,
                    tenant_id: tenantId
                });
            }
            await fetchClients(tenantId);
            handleCloseModal();
        } catch (error) {
            setError(error.response?.data?.error || error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm(t('confirmDeleteClient'))) return;
        try {
            await axios.delete(`${API_URL}/clients/${id}`);
            await fetchClients(tenantId);
        } catch (error) {
            setError(error.response?.data?.error || error.message);
        }
    };

    const handleEdit = (client) => {
        setEditingClient(client);
        setFormData({
            name: client.name,
            email: client.email || '',
            phone: client.phone || ''
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingClient(null);
        setFormData({ name: '', email: '', phone: '' });
        setError('');
    };

    const filteredClients = clients.filter(client =>
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.phone?.includes(searchTerm)
    );

    const stats = [
        {
            title: 'Total de Clientes',
            value: clients.length,
            icon: User,
            iconBg: 'bg-blue-500',
        },
        {
            title: 'Novos Este Mês',
            value: 0,
            icon: Calendar,
            iconBg: 'bg-green-500',
        },
        {
            title: 'Ativos (30 dias)',
            value: 0,
            icon: User,
            iconBg: 'bg-purple-500',
        },
        {
            title: 'Taxa de Retorno',
            value: '0%',
            icon: User,
            iconBg: 'bg-yellow-500',
        },
    ];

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
                        <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn btn-primary w-full md:w-auto justify-center"
                    >
                        <Plus className="w-5 h-5" />
                        Adicionar Cliente
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Total de Clientes"
                        value={clients.length}
                        icon={User}
                        color="blue"
                    />
                    <StatCard
                        title="Novos Este Mês"
                        value="0"
                        icon={Calendar}
                        color="green"
                    />
                    <StatCard
                        title="Ativos (30 dias)"
                        value="0"
                        icon={User}
                        color="purple"
                    />
                    <StatCard
                        title="Taxa de Retorno"
                        value="0%"
                        icon={User}
                        color="yellow"
                    />
                </div>

                {/* Search & Filter */}
                <div className="bg-white rounded-2xl p-6 shadow-card border border-gray-100">
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar por nome, email ou telefone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                        </div>
                        <span className="text-sm text-gray-600 font-medium text-center md:text-left">
                            Mostrando {filteredClients.length} cliente(s)
                        </span>
                    </div>
                </div>

                {/* Clients List */}
                <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
                    {filteredClients.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <User className="w-10 h-10 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum cliente encontrado</h3>
                            <p className="text-gray-600 mb-6">
                                {searchTerm ? 'Tente ajustar sua busca' : 'Comece adicionando seu primeiro cliente'}
                            </p>
                            {!searchTerm && (
                                <button onClick={() => setShowModal(true)} className="btn btn-primary">
                                    <Plus className="w-5 h-5" />
                                    Adicionar Primeiro Cliente
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Cliente
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Contato
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Cadastro
                                        </th>
                                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Ações
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredClients.map((client, index) => (
                                        <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center shadow-sm">
                                                        <User className="w-5 h-5 text-white" />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{client.name}</p>
                                                        <p className="text-sm text-gray-500">ID: {client.id.slice(0, 8)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    {client.email && (
                                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                                            <Mail className="w-4 h-4 text-gray-400" />
                                                            {client.email}
                                                        </div>
                                                    )}
                                                    {client.phone && (
                                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                                            <Phone className="w-4 h-4 text-gray-400" />
                                                            {client.phone}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-600">
                                                    {new Date(client.created_at).toLocaleDateString('pt-BR')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleEdit(client)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(client.id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Excluir"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Modal */}
                <Modal
                    isOpen={showModal}
                    onClose={handleCloseModal}
                    title={editingClient ? 'Editar Cliente' : 'Novo Cliente'}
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
                                {submitting ? 'Salvando...' : (editingClient ? 'Atualizar' : 'Criar')}
                            </button>
                        </div>
                    </form>
                </Modal>
            </div>
        </Layout>
    );
}

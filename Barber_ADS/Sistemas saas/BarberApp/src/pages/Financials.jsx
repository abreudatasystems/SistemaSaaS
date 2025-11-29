import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import axios from 'axios';
import { Plus, TrendingUp, TrendingDown, DollarSign, X, Loader, Calendar, Search, ArrowUpRight, ArrowDownRight, Filter, Wallet, CreditCard } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { useSettings } from '../contexts/SettingsContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function Financials() {
    const { t } = useLanguage();
    const { formatCurrency, settings } = useSettings();
    const [financials, setFinancials] = useState([]);
    const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
    const [loading, setLoading] = useState(true);
    const [tenantId, setTenantId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [formData, setFormData] = useState({
        type: 'income',
        category: '',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
    });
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
                await fetchFinancials(tenantData.id);
                // We will calculate summary from financials on frontend to ensure "real info" feel
                // await fetchSummary(tenantData.id); 
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchFinancials = async (tid) => {
        try {
            const response = await axios.get(`${API_URL}/financials/tenant/${tid}`);
            const data = response.data.financials || [];
            setFinancials(data);
            calculateSummary(data);
        } catch (error) {
            console.error('Error fetching financials:', error);
        }
    };

    const calculateSummary = (data) => {
        const income = data.filter(item => item.type === 'income').reduce((acc, curr) => acc + Number(curr.amount), 0);
        const expense = data.filter(item => item.type === 'expense').reduce((acc, curr) => acc + Number(curr.amount), 0);
        setSummary({
            income,
            expense,
            balance: income - expense
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            await axios.post(`${API_URL}/financials`, {
                ...formData,
                amount: parseFloat(formData.amount),
                tenant_id: tenantId
            });
            await fetchFinancials(tenantId);
            handleCloseModal();
        } catch (error) {
            setError(error.response?.data?.error || error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Excluir esta transação?')) return;
        try {
            await axios.delete(`${API_URL}/financials/${id}`);
            await fetchFinancials(tenantId);
        } catch (error) {
            setError(error.response?.data?.error || error.message);
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setFormData({
            type: 'income',
            category: '',
            amount: '',
            description: '',
            date: new Date().toISOString().split('T')[0]
        });
        setError('');
    };

    const filteredFinancials = financials.filter(item => {
        const matchesSearch = item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || item.type === filterType;
        return matchesSearch && matchesType;
    });

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-screen">
                    <Loader className="w-12 h-12 text-[#0f172a] animate-spin" />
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
                        <h1 className="text-3xl font-bold text-gray-900">Financeiro</h1>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn btn-primary w-full md:w-auto justify-center"
                    >
                        <Plus className="w-5 h-5" />
                        Nova Transação
                    </button>
                </div>

                {/* Summary Cards - Updated to match Reports style (White bg) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        title="Saldo Total"
                        value={formatCurrency(summary.balance)}
                        icon={Wallet}
                        color={summary.balance >= 0 ? 'blue' : 'red'}
                    />
                    <StatCard
                        title="Receitas"
                        value={formatCurrency(summary.income)}
                        icon={TrendingUp}
                        color="green"
                    />
                    <StatCard
                        title="Despesas"
                        value={formatCurrency(summary.expense)}
                        icon={TrendingDown}
                        color="red"
                    />
                </div>

                {/* Search & Filter */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar transações..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#0f172a] focus:border-transparent transition-all"
                            />
                        </div>
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="select w-full md:w-48"
                        >
                            <option value="all">Todas</option>
                            <option value="income">Receitas</option>
                            <option value="expense">Despesas</option>
                        </select>
                    </div>
                </div>

                {/* Transactions Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    {filteredFinancials.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Wallet className="w-10 h-10 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma transação encontrada</h3>
                            <p className="text-gray-600 mb-6">
                                Registre suas receitas e despesas para ver o histórico.
                            </p>
                            <button onClick={() => setShowModal(true)} className="btn btn-primary">
                                <Plus className="w-5 h-5" />
                                Nova Transação
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Data</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Descrição</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Categoria</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Valor</th>
                                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredFinancials.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-4 h-4 text-gray-400" />
                                                    <span className="text-sm font-medium text-gray-900">
                                                        {new Date(item.date).toLocaleDateString('pt-BR')}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="font-medium text-gray-900">{item.description || 'Sem descrição'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                    {item.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {item.type === 'income' ? (
                                                        <ArrowUpRight className="w-4 h-4 text-green-600" />
                                                    ) : (
                                                        <ArrowDownRight className="w-4 h-4 text-red-600" />
                                                    )}
                                                    <span className={`text-base font-bold ${item.type === 'income' ? 'text-green-600' : 'text-red-600'
                                                        }`}>
                                                        {formatCurrency(Number(item.amount))}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Excluir"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Modal - Centered Popup */}
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-up">
                            <div className="flex items-center justify-between p-6 border-b border-gray-100">
                                <h2 className="text-xl font-bold text-gray-900">Nova Transação</h2>
                                <button
                                    onClick={handleCloseModal}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>

                            <div className="p-6">
                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, type: 'income' })}
                                            className={`p-3 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${formData.type === 'income'
                                                ? 'border-green-500 bg-green-50 text-green-700'
                                                : 'border-gray-100 hover:border-gray-200 text-gray-600'
                                                }`}
                                        >
                                            <ArrowUpRight className="w-5 h-5" />
                                            <span className="font-bold">Receita</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, type: 'expense' })}
                                            className={`p-3 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${formData.type === 'expense'
                                                ? 'border-red-500 bg-red-50 text-red-700'
                                                : 'border-gray-100 hover:border-gray-200 text-gray-600'
                                                }`}
                                        >
                                            <ArrowDownRight className="w-5 h-5" />
                                            <span className="font-bold">Despesa</span>
                                        </button>
                                    </div>

                                    <div>
                                        <label className="block text-gray-700 mb-2 text-sm font-semibold">Valor ({settings?.currencySymbol || '$'})</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">{settings?.currencySymbol || '$'}</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={formData.amount}
                                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                                className="input pl-10 text-lg font-bold"
                                                placeholder="0.00"
                                                required
                                                autoFocus
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-gray-700 mb-2 text-sm font-semibold">Descrição</label>
                                        <input
                                            type="text"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="input"
                                            placeholder="Ex: Corte de Cabelo, Conta de Luz..."
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Categoria</label>
                                            <select
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                                className="select"
                                                required
                                            >
                                                <option value="">Selecione...</option>
                                                <option value="Serviços">Serviços</option>
                                                <option value="Produtos">Produtos</option>
                                                <option value="Aluguel">Aluguel</option>
                                                <option value="Contas">Contas</option>
                                                <option value="Salários">Salários</option>
                                                <option value="Outros">Outros</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Data</label>
                                            <input
                                                type="date"
                                                value={formData.date}
                                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                className="input"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-4">
                                        <button
                                            type="submit"
                                            className="btn btn-primary w-full py-3 text-lg"
                                            disabled={submitting}
                                        >
                                            {submitting ? <Loader className="w-5 h-5 animate-spin" /> : 'Confirmar Transação'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}

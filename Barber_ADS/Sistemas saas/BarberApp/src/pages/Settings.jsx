import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../config/supabase';
import { Save, Store, CreditCard, Bell, Clock, Link as LinkIcon, Upload, Mail, Phone, MapPin, FileText, DollarSign } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export default function Settings() {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState('general');
    const [loading, setLoading] = useState(false);
    const [tenantId, setTenantId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        whatsapp: '',
        address: '',
        number: '',
        neighborhood: '',
        city: '',
        zip: '',
        description: '',
        currency: 'BRL',
        currencySymbol: 'R$'
    });

    const currencies = [
        { code: 'BRL', symbol: 'R$', name: 'Real Brasileiro' },
        { code: 'USD', symbol: '$', name: 'US Dollar' },
        { code: 'EUR', symbol: '€', name: 'Euro' },
        { code: 'GBP', symbol: '£', name: 'British Pound' },
    ];

    useEffect(() => {
        fetchTenantData();
    }, []);

    const fetchTenantData = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: tenantData } = await supabase
                .from('tenants')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (tenantData) {
                setTenantId(tenantData.id);
                const settings = tenantData.settings || {};
                setFormData({
                    name: tenantData.name || '',
                    email: tenantData.email || '',
                    phone: tenantData.phone || '', // Assuming phone is in tenant table or settings
                    whatsapp: settings.whatsapp || '',
                    address: settings.address || '',
                    number: settings.number || '',
                    neighborhood: settings.neighborhood || '',
                    city: settings.city || '',
                    zip: settings.zip || '',
                    description: settings.description || '',
                    currency: settings.currency || 'BRL',
                    currencySymbol: settings.currencySymbol || 'R$'
                });
            }
        } catch (error) {
            console.error('Error fetching tenant data:', error);
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const settings = {
                whatsapp: formData.whatsapp,
                address: formData.address,
                number: formData.number,
                neighborhood: formData.neighborhood,
                city: formData.city,
                zip: formData.zip,
                description: formData.description,
                currency: formData.currency,
                currencySymbol: formData.currencySymbol
            };

            await axios.put(`${API_URL}/tenants/${tenantId}`, {
                name: formData.name,
                email: formData.email,
                settings
            });

            alert('Configurações salvas com sucesso!');
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Erro ao salvar configurações.');
        } finally {
            setLoading(false);
        }
    };

    const handleCurrencyChange = (e) => {
        const selectedCode = e.target.value;
        const selectedCurrency = currencies.find(c => c.code === selectedCode);
        setFormData({
            ...formData,
            currency: selectedCode,
            currencySymbol: selectedCurrency ? selectedCurrency.symbol : ''
        });
    };

    const tabs = [
        { id: 'general', label: 'Geral', icon: Store },
        { id: 'subscription', label: 'Assinatura', icon: CreditCard },
        { id: 'invoices', label: 'Faturas', icon: FileText },
        { id: 'notifications', label: 'Notificações', icon: Bell },
        { id: 'schedules', label: 'Horários', icon: Clock },
        { id: 'integration', label: 'Integração', icon: LinkIcon },
    ];

    return (
        <Layout>
            <div className="p-4 md:p-8 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
                    </div>
                </div>

                {/* Tabs */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="flex border-b border-gray-200 overflow-x-auto">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
                                        ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="p-8">
                        {activeTab === 'general' && (
                            <div className="space-y-8 max-w-4xl">
                                {/* Logo Section */}
                                <section>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <Store className="w-5 h-5 text-blue-600" />
                                        Informações da Barbearia
                                    </h3>
                                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                                        <label className="block text-sm font-medium text-gray-700 mb-4">Logo da Barbearia</label>
                                        <div className="flex items-center gap-6">
                                            <div className="w-24 h-24 bg-gray-200 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
                                                <Store className="w-8 h-8 text-gray-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-600 mb-3">
                                                    Adicione uma logo para sua barbearia. Recomendamos uma imagem quadrada de pelo menos 400x400px.
                                                </p>
                                                <button className="btn btn-primary">
                                                    <Upload className="w-4 h-4" />
                                                    Fazer Upload
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Currency Settings */}
                                <section>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <DollarSign className="w-5 h-5 text-blue-600" />
                                        Moeda e Região
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Moeda do Sistema</label>
                                            <select
                                                value={formData.currency}
                                                onChange={handleCurrencyChange}
                                                className="select w-full"
                                            >
                                                {currencies.map(c => (
                                                    <option key={c.code} value={c.code}>
                                                        {c.name} ({c.symbol})
                                                    </option>
                                                ))}
                                            </select>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Isso afetará como os preços são exibidos em todo o sistema.
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                {/* Contact Info */}
                                <section>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <Phone className="w-5 h-5 text-blue-600" />
                                        Informações de Contato
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Barbearia *</label>
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Telefone *</label>
                                            <input
                                                type="text"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">E-mail *</label>
                                            <input
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                                            <input
                                                type="text"
                                                value={formData.whatsapp}
                                                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* Address */}
                                <section>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <MapPin className="w-5 h-5 text-blue-600" />
                                        Endereço
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                        <div className="md:col-span-3">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Rua</label>
                                            <input
                                                type="text"
                                                value={formData.address}
                                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                                className="input"
                                                placeholder="Rua, Avenida, etc."
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                                            <input
                                                type="text"
                                                value={formData.number}
                                                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                                            <input
                                                type="text"
                                                value={formData.neighborhood}
                                                onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                                            <input
                                                type="text"
                                                value={formData.city}
                                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                                            <input
                                                type="text"
                                                value={formData.zip}
                                                onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* Description */}
                                <section>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                        Descrição
                                    </h3>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Sobre a Barbearia</label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="textarea h-32"
                                            placeholder="Conte um pouco sobre sua barbearia, serviços oferecidos, diferenciais..."
                                        />
                                    </div>
                                </section>

                                <div className="pt-6 border-t border-gray-200 flex justify-end">
                                    <button
                                        onClick={handleSave}
                                        disabled={loading}
                                        className="btn btn-primary px-8"
                                    >
                                        {loading ? 'Salvando...' : 'Salvar Alterações'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab !== 'general' && (
                            <div className="text-center py-16">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Store className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Em Desenvolvimento</h3>
                                <p className="text-gray-600">
                                    A aba de {tabs.find(t => t.id === activeTab)?.label} estará disponível em breve.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}

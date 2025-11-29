import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import { Plus, Calendar as CalendarIcon, Clock, User, X, Loader, Search, Filter, ChevronLeft, ChevronRight, CheckCircle, XCircle, AlertCircle, DollarSign } from 'lucide-react';
import { supabase } from '../config/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { useSettings } from '../contexts/SettingsContext';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';

const API_URL = import.meta.env.VITE_API_URL;

export default function Schedules() {
    const { t } = useLanguage();
    const { formatCurrency, settings } = useSettings();
    const [schedules, setSchedules] = useState([]);
    const [clients, setClients] = useState([]);
    const [services, setServices] = useState([]);
    const [barbers, setBarbers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tenantId, setTenantId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showNewClientForm, setShowNewClientForm] = useState(false);
    const [newClientData, setNewClientData] = useState({
        name: '',
        email: '',
        phone: ''
    });

    // Form Data
    const [formData, setFormData] = useState({
        client_id: '',
        service: '', // Now stores service name directly for simplicity, or ID if you prefer
        barber_id: '',
        date: new Date().toISOString().split('T')[0],
        time: '',
        duration: 30,
        price: '',
        notes: '',
        status: 'pending'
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
                await Promise.all([
                    fetchSchedules(tenantData.id),
                    fetchClients(tenantData.id),
                    fetchServices(tenantData.id),
                    fetchBarbers(tenantData.id)
                ]);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSchedules = async (tid) => {
        try {
            const response = await axios.get(`${API_URL}/schedules/tenant/${tid}`);
            setSchedules(response.data.schedules || []);
        } catch (error) {
            console.error('Error fetching schedules:', error);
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

    const fetchServices = async (tid) => {
        try {
            const response = await axios.get(`${API_URL}/services/tenant/${tid}`);
            setServices(response.data.services || []);
        } catch (error) {
            console.error('Error fetching services:', error);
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

    // Calendar Logic
    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const days = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1).getDay();
        return { days, firstDay };
    };

    const { days, firstDay } = getDaysInMonth(currentDate);
    const daysArray = Array.from({ length: days }, (_, i) => i + 1);
    const blanksArray = Array.from({ length: firstDay }, (_, i) => i);

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const isSameDay = (date1, date2) => {
        return date1.getDate() === date2.getDate() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getFullYear() === date2.getFullYear();
    };

    const getSchedulesForDate = (day) => {
        const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0];
        return schedules.filter(s => s.date === dateStr);
    };

    const selectedDateSchedules = schedules.filter(s => {
        const sDate = new Date(s.date);
        // Fix timezone offset issue for comparison if needed, but simple comparison works if strings match
        // Better to compare date strings from DB directly if possible
        const sDateStr = s.date;
        const selectedDateStr = selectedDate.toISOString().split('T')[0];
        // If s.date is YYYY-MM-DD
        return sDateStr === selectedDateStr;
    });

    const handleDayClick = (day) => {
        const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        // Adjust for timezone to avoid flipping to previous day
        newDate.setHours(12, 0, 0, 0);
        setSelectedDate(newDate);
    };

    // Modal & Form Handlers
    const handleOpenModal = () => {
        setFormData({
            client_id: '',
            service: '',
            barber_id: '',
            date: selectedDate.toISOString().split('T')[0],
            time: '09:00',
            duration: 30,
            price: '',
            notes: '',
            status: 'pending'
        });
        setShowNewClientForm(false);
        setNewClientData({ name: '', email: '', phone: '' });
        setShowModal(true);
    };

    const handleCreateNewClient = async () => {
        if (!newClientData.name.trim()) {
            setError('Nome do cliente é obrigatório');
            return;
        }

        try {
            setSubmitting(true);
            const response = await axios.post(`${API_URL}/clients`, {
                ...newClientData,
                tenant_id: tenantId
            });

            const newClient = response.data.client;
            setClients([...clients, newClient]);
            setFormData({ ...formData, client_id: newClient.id });
            setShowNewClientForm(false);
            setNewClientData({ name: '', email: '', phone: '' });
            setError('');
        } catch (error) {
            setError('Erro ao criar cliente: ' + error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleServiceChange = (e) => {
        const serviceName = e.target.value;
        const service = services.find(s => s.name === serviceName);
        setFormData({
            ...formData,
            service: serviceName,
            price: service ? service.price : '',
            duration: service ? service.duration : 30
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await axios.post(`${API_URL}/schedules`, { ...formData, tenant_id: tenantId });
            await fetchSchedules(tenantId);
            setShowModal(false);
        } catch (error) {
            setError(error.message);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed': return 'bg-green-500';
            case 'completed': return 'bg-blue-500';
            case 'cancelled': return 'bg-red-500';
            default: return 'bg-yellow-500';
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'confirmed': return <span className="badge badge-success">Confirmado</span>;
            case 'completed': return <span className="badge badge-primary">Concluído</span>;
            case 'cancelled': return <span className="badge badge-danger">Cancelado</span>;
            default: return <span className="badge badge-warning">Pendente</span>;
        }
    };

    // Stats Calculation
    const todayStr = new Date().toISOString().split('T')[0];
    const todaySchedules = schedules.filter(s => s.date === todayStr);
    const pendingSchedules = schedules.filter(s => s.status === 'pending');
    const confirmedSchedules = schedules.filter(s => s.status === 'confirmed');

    if (loading) return <Layout><div className="flex justify-center items-center h-screen"><Loader className="animate-spin text-blue-600" /></div></Layout>;

    return (
        <Layout>
            <div className="p-4 md:p-8 h-[calc(100vh-80px)] flex flex-col space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Agenda</h1>
                    </div>
                    <button onClick={handleOpenModal} className="btn btn-primary w-full md:w-auto justify-center">
                        <Plus className="w-5 h-5" />
                        Novo Agendamento
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard
                        title="Agendamentos Hoje"
                        value={todaySchedules.length}
                        icon={CalendarIcon}
                        color="blue"
                    />
                    <StatCard
                        title="Pendentes"
                        value={pendingSchedules.length}
                        icon={AlertCircle}
                        color="yellow"
                    />
                    <StatCard
                        title="Confirmados"
                        value={confirmedSchedules.length}
                        icon={CheckCircle}
                        color="green"
                    />
                </div>

                <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
                    {/* Calendar Grid */}
                    <div className="flex-1 bg-white rounded-2xl shadow-card border border-gray-100 flex flex-col min-h-[500px]">
                        {/* Calendar Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <button onClick={prevMonth} className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-600"><ChevronLeft className="w-5 h-5" /></button>
                                <h2 className="text-xl font-bold text-gray-900 capitalize min-w-[180px] text-center">
                                    {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                                </h2>
                                <button onClick={nextMonth} className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-600"><ChevronRight className="w-5 h-5" /></button>
                            </div>
                            <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-sm font-semibold text-primary-600 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors">
                                Hoje
                            </button>
                        </div>

                        {/* Days Header */}
                        <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/50">
                            {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'].map(day => (
                                <div key={day} className="py-4 text-center text-xs font-bold text-gray-400 tracking-wider">
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Days Grid */}
                        <div className="grid grid-cols-7 flex-1 auto-rows-fr">
                            {blanksArray.map(blank => (
                                <div key={`blank-${blank}`} className="border-b border-r border-gray-50 bg-gray-50/20"></div>
                            ))}
                            {daysArray.map(day => {
                                const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                                const isSelected = isSameDay(date, selectedDate);
                                const isToday = isSameDay(date, new Date());
                                const daySchedules = getSchedulesForDate(day);

                                return (
                                    <div
                                        key={day}
                                        onClick={() => handleDayClick(day)}
                                        className={`border-b border-r border-gray-50 p-2 cursor-pointer transition-all relative hover:bg-gray-50 group ${isSelected ? 'bg-primary-50/30' : ''}`}
                                    >
                                        <div className="flex justify-center mb-1">
                                            <span className={`text-sm font-semibold w-8 h-8 flex items-center justify-center rounded-full transition-all ${isToday
                                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30'
                                                : isSelected
                                                    ? 'bg-primary-100 text-primary-700'
                                                    : 'text-gray-700 group-hover:bg-white group-hover:shadow-sm'
                                                }`}>
                                                {day}
                                            </span>
                                        </div>

                                        {/* Dots for schedules */}
                                        <div className="flex flex-wrap justify-center gap-1">
                                            {daySchedules.slice(0, 5).map((s, i) => (
                                                <div
                                                    key={i}
                                                    className={`w-1.5 h-1.5 rounded-full ${getStatusColor(s.status)}`}
                                                    title={`${s.time} - ${s.clients?.name}`}
                                                />
                                            ))}
                                            {daySchedules.length > 5 && (
                                                <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Sidebar Details */}
                    <div className="w-full lg:w-96 flex flex-col gap-6">
                        {/* Selected Date Details */}
                        <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-6 flex-1 flex flex-col h-full max-h-[600px]">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-gray-900 capitalize">
                                    {selectedDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric' })}
                                </h3>
                                <span className="text-sm font-medium text-gray-500 capitalize">
                                    {selectedDate.toLocaleDateString('pt-BR', { month: 'long' })}
                                </span>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2 -mr-2">
                                {selectedDateSchedules.length === 0 ? (
                                    <div className="text-center py-12 flex flex-col items-center justify-center h-full">
                                        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
                                            <CalendarIcon className="w-8 h-8 text-gray-300" />
                                        </div>
                                        <p className="text-gray-900 font-medium mb-1">Sem agendamentos</p>
                                        <p className="text-gray-500 text-sm">Nenhum horário marcado para este dia.</p>
                                        <button onClick={handleOpenModal} className="mt-4 text-primary-600 font-semibold text-sm hover:underline">
                                            Agendar agora
                                        </button>
                                    </div>
                                ) : (
                                    selectedDateSchedules.sort((a, b) => a.time.localeCompare(b.time)).map(schedule => (
                                        <div key={schedule.id} className="group relative bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all hover:border-primary-100">
                                            <div className={`absolute left-0 top-4 bottom-4 w-1 rounded-r-full ${getStatusColor(schedule.status)}`}></div>
                                            <div className="pl-3">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="text-lg font-bold text-gray-900 font-mono">{schedule.time}</span>
                                                    {getStatusBadge(schedule.status)}
                                                </div>

                                                <div className="mb-3">
                                                    <h4 className="font-bold text-gray-900 text-base mb-0.5">{schedule.clients?.name || 'Cliente sem nome'}</h4>
                                                    <p className="text-sm text-gray-600 flex items-center gap-1.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                                                        {schedule.service}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-4 text-xs font-medium text-gray-500 border-t border-gray-50 pt-3 mt-3">
                                                    <div className="flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        <span>{schedule.duration} min</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <DollarSign className="w-3.5 h-3.5" />
                                                        <span>{formatCurrency(schedule.price)}</span>
                                                    </div>
                                                    {schedule.barbers?.name && (
                                                        <div className="flex items-center gap-1.5 ml-auto">
                                                            <User className="w-3.5 h-3.5" />
                                                            <span className="truncate max-w-[80px]">{schedule.barbers.name}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Modal */}
                <Modal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    title="Novo Agendamento"
                    maxWidth="max-w-lg"
                >
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Client Selection with Quick Add */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-gray-700 text-sm font-semibold">Cliente</label>
                                <button
                                    type="button"
                                    onClick={() => setShowNewClientForm(!showNewClientForm)}
                                    className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
                                >
                                    <Plus className="w-4 h-4" />
                                    {showNewClientForm ? 'Cancelar' : 'Novo Cliente'}
                                </button>
                            </div>

                            {showNewClientForm ? (
                                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
                                    <div>
                                        <input
                                            type="text"
                                            placeholder="Nome do cliente *"
                                            value={newClientData.name}
                                            onChange={(e) => setNewClientData({ ...newClientData, name: e.target.value })}
                                            className="input text-sm"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="email"
                                            placeholder="Email"
                                            value={newClientData.email}
                                            onChange={(e) => setNewClientData({ ...newClientData, email: e.target.value })}
                                            className="input text-sm"
                                        />
                                        <input
                                            type="tel"
                                            placeholder="Telefone"
                                            value={newClientData.phone}
                                            onChange={(e) => setNewClientData({ ...newClientData, phone: e.target.value })}
                                            className="input text-sm"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCreateNewClient}
                                        disabled={submitting || !newClientData.name.trim()}
                                        className="w-full btn btn-primary btn-sm"
                                    >
                                        {submitting ? 'Criando...' : 'Criar e Selecionar'}
                                    </button>
                                </div>
                            ) : (
                                <select
                                    value={formData.client_id}
                                    onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                                    className="select"
                                    required
                                >
                                    <option value="">Selecione um cliente...</option>
                                    {clients.map(client => (
                                        <option key={client.id} value={client.id}>{client.name}</option>
                                    ))}
                                </select>
                            )}
                        </div>

                        {/* Service Selection */}
                        <div>
                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Serviço</label>
                            <select
                                value={formData.service}
                                onChange={handleServiceChange}
                                className="select"
                                required
                            >
                                <option value="">Selecione um serviço...</option>
                                {services.map(service => (
                                    <option key={service.id} value={service.name}>{service.name} - {formatCurrency(service.price)}</option>
                                ))}
                            </select>
                        </div>

                        {/* Barber Selection */}
                        <div>
                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Barbeiro</label>
                            <select
                                value={formData.barber_id}
                                onChange={(e) => setFormData({ ...formData, barber_id: e.target.value })}
                                className="select"
                            >
                                <option value="">Qualquer barbeiro disponível</option>
                                {barbers.map(barber => (
                                    <option key={barber.id} value={barber.id}>{barber.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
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
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Horário</label>
                                <input
                                    type="time"
                                    value={formData.time}
                                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    className="input"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Duração (min)</label>
                                <input
                                    type="number"
                                    value={formData.duration}
                                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                    className="input"
                                    min="15"
                                    step="15"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 mb-2 text-sm font-semibold">Preço ({settings?.currencySymbol || '$'})</label>
                                <input
                                    type="number"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                    className="input"
                                    step="0.01"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-gray-700 mb-2 text-sm font-semibold">Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="select"
                            >
                                <option value="pending">Pendente</option>
                                <option value="confirmed">Confirmado</option>
                                <option value="completed">Concluído</option>
                                <option value="cancelled">Cancelado</option>
                            </select>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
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
                                {submitting ? 'Salvando...' : 'Confirmar Agendamento'}
                            </button>
                        </div>
                    </form>
                </Modal>
            </div>
        </Layout>
    );
}

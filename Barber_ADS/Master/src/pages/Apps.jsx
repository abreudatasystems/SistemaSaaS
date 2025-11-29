import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, Box, CheckCircle, XCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function Apps() {
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingApp, setEditingApp] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        icon: 'Box',
        status: 'active'
    });

    useEffect(() => {
        fetchApps();
    }, []);

    const fetchApps = async () => {
        try {
            const response = await axios.get(`${API_URL}/apps`);
            setApps(response.data);
        } catch (error) {
            console.error('Error fetching apps:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingApp) {
                await axios.put(`${API_URL}/apps/${editingApp.id}`, formData);
            } else {
                await axios.post(`${API_URL}/apps`, formData);
            }
            setShowModal(false);
            setEditingApp(null);
            setFormData({ name: '', slug: '', description: '', icon: 'Box', status: 'active' });
            fetchApps();
        } catch (error) {
            console.error('Error saving app:', error);
        }
    };

    const handleEdit = (app) => {
        setEditingApp(app);
        setFormData({
            name: app.name,
            slug: app.slug,
            description: app.description,
            icon: app.icon,
            status: app.status
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this app?')) {
            try {
                await axios.delete(`${API_URL}/apps/${id}`);
                fetchApps();
            } catch (error) {
                console.error('Error deleting app:', error);
            }
        }
    };

    return (
        <div className="p-8">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-vintage-gold">SaaS Applications</h1>
                    <p className="text-vintage-cream/50 mt-1">Manage your product portfolio</p>
                </div>
                <button
                    onClick={() => {
                        setEditingApp(null);
                        setFormData({ name: '', slug: '', description: '', icon: 'Box', status: 'active' });
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 bg-gradient-gold text-vintage-black px-4 py-2 rounded-xl font-bold hover:shadow-gold transition-all"
                >
                    <Plus className="w-5 h-5" />
                    New App
                </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {apps.map((app) => (
                    <div key={app.id} className="bg-gradient-dark border border-vintage-gold/20 rounded-2xl p-6 hover:border-vintage-gold/50 transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-vintage-gold/10 rounded-xl flex items-center justify-center border border-vintage-gold/20 group-hover:bg-vintage-gold/20 transition-all">
                                <Box className="w-6 h-6 text-vintage-gold" />
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold border ${app.status === 'active'
                                    ? 'bg-green-900/20 text-green-400 border-green-500/30'
                                    : 'bg-red-900/20 text-red-400 border-red-500/30'
                                }`}>
                                {app.status.toUpperCase()}
                            </div>
                        </div>

                        <h3 className="text-xl font-bold text-vintage-cream mb-2">{app.name}</h3>
                        <p className="text-vintage-cream/50 text-sm mb-4 line-clamp-2">{app.description}</p>

                        <div className="flex items-center justify-between pt-4 border-t border-vintage-gold/10">
                            <span className="text-xs font-mono text-vintage-gold/50 bg-vintage-black/30 px-2 py-1 rounded">
                                /{app.slug}
                            </span>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEdit(app)}
                                    className="p-2 hover:bg-vintage-gold/10 rounded-lg text-vintage-cream/70 hover:text-vintage-gold transition-colors"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(app.id)}
                                    className="p-2 hover:bg-red-900/20 rounded-lg text-vintage-cream/70 hover:text-red-400 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-vintage-black border-2 border-vintage-gold/20 rounded-2xl w-full max-w-md p-6 shadow-gold animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold text-vintage-gold mb-6">
                            {editingApp ? 'Edit App' : 'New SaaS App'}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-vintage-cream mb-1">App Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-vintage-black/50 border border-vintage-gold/20 rounded-xl px-4 py-2 text-vintage-cream focus:border-vintage-gold outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-vintage-cream mb-1">Slug (URL)</label>
                                <input
                                    type="text"
                                    value={formData.slug}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    className="w-full bg-vintage-black/50 border border-vintage-gold/20 rounded-xl px-4 py-2 text-vintage-cream focus:border-vintage-gold outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-vintage-cream mb-1">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-vintage-black/50 border border-vintage-gold/20 rounded-xl px-4 py-2 text-vintage-cream focus:border-vintage-gold outline-none h-24 resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-vintage-cream mb-1">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="w-full bg-vintage-black/50 border border-vintage-gold/20 rounded-xl px-4 py-2 text-vintage-cream focus:border-vintage-gold outline-none"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="development">Development</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 rounded-xl border border-vintage-gold/20 text-vintage-cream hover:bg-vintage-gold/10 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 rounded-xl bg-gradient-gold text-vintage-black font-bold hover:shadow-gold transition-all"
                                >
                                    Save App
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Clients API
export const clientsAPI = {
    getAll: (tenantId) => api.get(`/clients/tenant/${tenantId}`),
    getById: (id) => api.get(`/clients/${id}`),
    create: (data) => api.post('/clients', data),
    update: (id, data) => api.put(`/clients/${id}`, data),
    delete: (id) => api.delete(`/clients/${id}`)
};

// Services API
export const servicesAPI = {
    getAll: (tenantId) => api.get(`/services/tenant/${tenantId}`),
    getById: (id) => api.get(`/services/${id}`),
    create: (data) => api.post('/services', data),
    update: (id, data) => api.put(`/services/${id}`, data),
    delete: (id) => api.delete(`/services/${id}`)
};

// Barbers API
export const barbersAPI = {
    getAll: (tenantId) => api.get(`/barbers/tenant/${tenantId}`),
    getById: (id) => api.get(`/barbers/${id}`),
    create: (data) => api.post('/barbers', data),
    update: (id, data) => api.put(`/barbers/${id}`, data),
    delete: (id) => api.delete(`/barbers/${id}`)
};

// Schedules API
export const schedulesAPI = {
    getAll: (tenantId) => api.get(`/schedules/tenant/${tenantId}`),
    getById: (id) => api.get(`/schedules/${id}`),
    create: (data) => api.post('/schedules', data),
    update: (id, data) => api.put(`/schedules/${id}`, data),
    delete: (id) => api.delete(`/schedules/${id}`)
};

// Financials API
export const financialsAPI = {
    getAll: (tenantId) => api.get(`/financials/tenant/${tenantId}`),
    getById: (id) => api.get(`/financials/${id}`),
    create: (data) => api.post('/financials', data),
    update: (id, data) => api.put(`/financials/${id}`, data),
    delete: (id) => api.delete(`/financials/${id}`)
};

// Plans API
export const plansAPI = {
    getAll: () => api.get('/plans'),
    getById: (id) => api.get(`/plans/${id}`)
};

export default api;

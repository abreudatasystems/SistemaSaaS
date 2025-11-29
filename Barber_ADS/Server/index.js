require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const tenantsRoutes = require('./routes/tenants');
const plansRoutes = require('./routes/plans');
const paymentsRoutes = require('./routes/payments');
const clientsRoutes = require('./routes/clients');
const schedulesRoutes = require('./routes/schedules');
const financialsRoutes = require('./routes/financials');
const servicesRoutes = require('./routes/services');
const barbersRoutes = require('./routes/barbers');
const setupRoutes = require('./routes/setup');
const appsRoutes = require('./routes/apps');

app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantsRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/schedules', schedulesRoutes);
app.use('/api/financials', financialsRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/barbers', barbersRoutes);
app.use('/api/setup', setupRoutes);
app.use('/api/apps', appsRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});

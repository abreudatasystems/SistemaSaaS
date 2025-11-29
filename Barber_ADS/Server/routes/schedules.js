const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// Get all schedules for a tenant
router.get('/tenant/:tenantId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('schedules')
            .select(`
                *,
                clients (
                    name,
                    email,
                    phone
                )
            `)
            .eq('tenant_id', req.params.tenantId)
            .order('date', { ascending: false })
            .order('time', { ascending: true });

        if (error) throw error;
        res.json({ success: true, schedules: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get schedules for today
router.get('/tenant/:tenantId/today', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('schedules')
            .select(`
                *,
                clients (
                    name,
                    email,
                    phone
                )
            `)
            .eq('tenant_id', req.params.tenantId)
            .eq('date', today)
            .order('time', { ascending: true });

        if (error) throw error;
        res.json({ success: true, schedules: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create schedule
router.post('/', async (req, res) => {
    try {
        const { tenant_id, client_id, service, date, time, duration, price, notes } = req.body;

        const { data, error } = await supabase
            .from('schedules')
            .insert([{
                tenant_id,
                client_id,
                service,
                date,
                time,
                duration,
                price,
                notes,
                status: 'scheduled'
            }])
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, schedule: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update schedule
router.put('/:id', async (req, res) => {
    try {
        const { client_id, service, date, time, duration, price, status, notes } = req.body;

        const { data, error } = await supabase
            .from('schedules')
            .update({ client_id, service, date, time, duration, price, status, notes })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, schedule: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete schedule
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('schedules')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// Get all barbers for a tenant
router.get('/tenant/:tenantId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('barbers')
            .select('*')
            .eq('tenant_id', req.params.tenantId)
            .order('name', { ascending: true });

        if (error) throw error;
        res.json({ success: true, barbers: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create barber
router.post('/', async (req, res) => {
    try {
        const { tenant_id, name, email, phone, specialty, photo_url, commission_rate } = req.body;

        const { data, error } = await supabase
            .from('barbers')
            .insert([{ tenant_id, name, email, phone, specialty, photo_url, commission_rate, status: 'active' }])
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, barber: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update barber
router.put('/:id', async (req, res) => {
    try {
        const { name, email, phone, specialty, photo_url, commission_rate, status } = req.body;

        const { data, error } = await supabase
            .from('barbers')
            .update({ name, email, phone, specialty, photo_url, commission_rate, status, updated_at: new Date() })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, barber: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete barber
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('barbers')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;

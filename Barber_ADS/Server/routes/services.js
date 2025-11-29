const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// Get all services for a tenant
router.get('/tenant/:tenantId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('services')
            .select('*')
            .eq('tenant_id', req.params.tenantId)
            .order('name', { ascending: true });

        if (error) throw error;
        res.json({ success: true, services: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create service
router.post('/', async (req, res) => {
    try {
        const { tenant_id, name, description, price, duration } = req.body;

        const { data, error } = await supabase
            .from('services')
            .insert([{ tenant_id, name, description, price, duration }])
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, service: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update service
router.put('/:id', async (req, res) => {
    try {
        const { name, description, price, duration } = req.body;

        const { data, error } = await supabase
            .from('services')
            .update({ name, description, price, duration })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, service: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete service
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('services')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;

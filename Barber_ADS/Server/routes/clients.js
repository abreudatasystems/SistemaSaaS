const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// Get all clients for a tenant
router.get('/tenant/:tenantId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('clients')
            .select('*')
            .eq('tenant_id', req.params.tenantId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json({ success: true, clients: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get single client
router.get('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('clients')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error) throw error;
        res.json({ success: true, client: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create client
router.post('/', async (req, res) => {
    try {
        const { tenant_id, name, email, phone } = req.body;

        const { data, error } = await supabase
            .from('clients')
            .insert([{ tenant_id, name, email, phone }])
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, client: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update client
router.put('/:id', async (req, res) => {
    try {
        const { name, email, phone } = req.body;

        const { data, error } = await supabase
            .from('clients')
            .update({ name, email, phone })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, client: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete client
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('clients')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;

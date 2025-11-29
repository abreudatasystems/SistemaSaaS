const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// Get all plans
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('plans')
            .select('*')
            .order('price', { ascending: true });

        if (error) throw error;
        res.json({ success: true, plans: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get single plan
router.get('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('plans')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error) throw error;
        res.json({ success: true, plan: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create plan (Admin only)
router.post('/', async (req, res) => {
    try {
        const { name, description, price, currency, features } = req.body;

        const { data, error } = await supabase
            .from('plans')
            .insert([{ name, description, price, currency, features }])
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, plan: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update plan (Admin only)
router.put('/:id', async (req, res) => {
    try {
        const { name, description, price, currency, features } = req.body;

        const { data, error } = await supabase
            .from('plans')
            .update({ name, description, price, currency, features })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, plan: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete plan (Admin only)
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('plans')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;

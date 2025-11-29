const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// Get all financials for a tenant
router.get('/tenant/:tenantId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('financials')
            .select('*')
            .eq('tenant_id', req.params.tenantId)
            .order('date', { ascending: false });

        if (error) throw error;
        res.json({ success: true, financials: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get financials summary
router.get('/tenant/:tenantId/summary', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('financials')
            .select('type, amount')
            .eq('tenant_id', req.params.tenantId);

        if (error) throw error;

        const summary = {
            income: data.filter(f => f.type === 'income').reduce((sum, f) => sum + Number(f.amount), 0),
            expense: data.filter(f => f.type === 'expense').reduce((sum, f) => sum + Number(f.amount), 0)
        };
        summary.balance = summary.income - summary.expense;

        res.json({ success: true, summary });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create financial record
router.post('/', async (req, res) => {
    try {
        const { tenant_id, type, category, amount, description, date } = req.body;

        const { data, error } = await supabase
            .from('financials')
            .insert([{ tenant_id, type, category, amount, description, date }])
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, financial: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update financial record
router.put('/:id', async (req, res) => {
    try {
        const { type, category, amount, description, date } = req.body;

        const { data, error } = await supabase
            .from('financials')
            .update({ type, category, amount, description, date })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, financial: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete financial record
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('financials')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;

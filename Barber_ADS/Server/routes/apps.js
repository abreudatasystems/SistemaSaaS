const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// List all apps
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('saas_apps')
            .select('*')
            .order('name');

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new app
router.post('/', async (req, res) => {
    try {
        const { name, slug, description, icon, theme_colors } = req.body;

        const { data, error } = await supabase
            .from('saas_apps')
            .insert([{ name, slug, description, icon, theme_colors }])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update app
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const { data, error } = await supabase
            .from('saas_apps')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete app
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const { error } = await supabase
            .from('saas_apps')
            .delete()
            .eq('id', id);

        if (error) throw error;
        res.json({ message: 'App deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// Get all tenants (Admin only)
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('tenants')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json({ success: true, tenants: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get single tenant
router.get('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('tenants')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error) throw error;
        res.json({ success: true, tenant: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create tenant
router.post('/', async (req, res) => {
    try {
        const { name, email, password, plan_id } = req.body;

        // First, create the user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { role: 'tenant' }
        });

        if (authError) throw authError;

        // Then create the tenant record
        const { data, error } = await supabase
            .from('tenants')
            .insert([{
                name,
                email,
                plan_id,
                user_id: authData.user.id,
                status: 'active'
            }])
            .select()
            .single();

        if (error) {
            // If tenant creation fails, delete the auth user
            await supabase.auth.admin.deleteUser(authData.user.id);
            throw error;
        }

        res.json({ success: true, tenant: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update tenant
router.put('/:id', async (req, res) => {
    try {
        const { name, email, plan_id, status, settings } = req.body;

        const { data, error } = await supabase
            .from('tenants')
            .update({ name, email, plan_id, status, settings })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, tenant: data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete tenant
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('tenants')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;

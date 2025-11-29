const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        res.json({
            success: true,
            user: data.user,
            session: data.session
        });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Register
router.post('/register', async (req, res) => {
    try {
        const { email, password, role = 'tenant' } = req.body;

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { role }
            }
        });

        if (error) throw error;

        res.json({ success: true, user: data.user });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Logout
router.post('/logout', async (req, res) => {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        res.json({ success: true });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Get current user
router.get('/me', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) throw new Error('No token provided');

        const { data: { user }, error } = await supabase.auth.getUser(token);
        if (error) throw error;

        res.json({ success: true, user });
    } catch (error) {
        res.status(401).json({ success: false, error: error.message });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const SETTINGS_FILE = path.join(__dirname, '../config/settings.json');

// Get current settings
router.get('/', (req, res) => {
    try {
        if (fs.existsSync(SETTINGS_FILE)) {
            const settings = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
            // Don't expose sensitive keys in full
            res.json({
                configured: true,
                supabase_url: settings.supabase_url,
                has_key: !!settings.supabase_key
            });
        } else {
            res.json({ configured: false });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Save settings
router.post('/', (req, res) => {
    try {
        const { supabase_url, supabase_key } = req.body;

        if (!supabase_url || !supabase_key) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const settings = {
            supabase_url,
            supabase_key,
            updated_at: new Date().toISOString()
        };

        // Ensure config directory exists
        const configDir = path.join(__dirname, '../config');
        if (!fs.existsSync(configDir)) {
            fs.mkdirSync(configDir, { recursive: true });
        }

        fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));

        res.json({ success: true, message: 'Settings saved successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Try to read from settings.json first, fallback to .env
let supabaseUrl = process.env.SUPABASE_URL;
let supabaseKey = process.env.SUPABASE_ANON_KEY;

const settingsPath = path.join(__dirname, 'settings.json');
if (fs.existsSync(settingsPath)) {
    try {
        const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
        if (settings.supabase_url && settings.supabase_key) {
            supabaseUrl = settings.supabase_url;
            supabaseKey = settings.supabase_key;
            console.log('✅ Using Supabase config from settings.json');
        }
    } catch (error) {
        console.warn('⚠️  Failed to read settings.json, using .env');
    }
}

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Supabase credentials not found. Please configure via /setup or .env');
}

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = { supabase };

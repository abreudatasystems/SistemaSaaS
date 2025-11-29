import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../config/supabase';

const SettingsContext = createContext();

export function SettingsProvider({ children }) {
    const [settings, setSettings] = useState({
        currency: 'BRL',
        currencySymbol: 'R$',
        theme: 'light'
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setLoading(false);
                return;
            }

            const { data: tenantData, error } = await supabase
                .from('tenants')
                .select('settings')
                .eq('user_id', user.id)
                .single();

            // If there's an error (e.g., column doesn't exist), just use defaults
            if (error) {
                console.warn('Settings column may not exist yet:', error.message);
                setLoading(false);
                return;
            }

            if (tenantData && tenantData.settings) {
                setSettings(prev => ({
                    ...prev,
                    ...tenantData.settings
                }));
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
            // Don't throw - just use default settings
        } finally {
            setLoading(false);
        }
    };

    const updateSettings = (newSettings) => {
        setSettings(prev => ({
            ...prev,
            ...newSettings
        }));
    };

    const formatCurrency = (value) => {
        // Handle null, undefined, or invalid values
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
            return settings.currencySymbol + ' 0.00';
        }

        try {
            return new Intl.NumberFormat(settings.currency === 'BRL' ? 'pt-BR' : 'en-US', {
                style: 'currency',
                currency: settings.currency,
                minimumFractionDigits: 2
            }).format(numValue);
        } catch (error) {
            // Fallback if Intl fails
            return `${settings.currencySymbol} ${numValue.toFixed(2)}`;
        }
    };

    return (
        <SettingsContext.Provider value={{ settings, updateSettings, loading, formatCurrency }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}

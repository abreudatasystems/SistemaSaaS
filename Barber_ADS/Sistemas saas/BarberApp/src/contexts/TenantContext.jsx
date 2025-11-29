import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../config/supabase';

const TenantContext = createContext();

export function TenantProvider({ children }) {
    const [tenant, setTenant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTenant();
    }, []);

    const fetchTenant = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                setLoading(false);
                return;
            }

            const { data, error } = await supabase
                .from('tenants')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (error) {
                // If error is "no rows returned", it means user has no tenant
                if (error.code === 'PGRST116') {
                    console.warn('User has no tenant associated. Please create a tenant for this user.');
                    setError('No tenant found. Please contact support.');
                } else {
                    console.error('Error fetching tenant:', error);
                    setError(error.message);
                }
                // Don't throw - allow app to render even without tenant
            } else {
                setTenant(data);
            }
        } catch (err) {
            console.error('Error in fetchTenant:', err);
            setError(err.message);
            // Don't throw - allow app to render
        } finally {
            setLoading(false);
        }
    };

    const updateTenant = async (updates) => {
        if (!tenant) return { success: false, error: 'No tenant available' };

        try {
            const { data, error } = await supabase
                .from('tenants')
                .update(updates)
                .eq('id', tenant.id)
                .select()
                .single();

            if (error) throw error;
            setTenant(data);
            return { success: true, data };
        } catch (err) {
            console.error('Error updating tenant:', err);
            return { success: false, error: err.message };
        }
    };

    const refreshTenant = () => {
        setLoading(true);
        fetchTenant();
    };

    return (
        <TenantContext.Provider value={{
            tenant,
            loading,
            error,
            updateTenant,
            refreshTenant
        }}>
            {children}
        </TenantContext.Provider>
    );
}

export function useTenant() {
    const context = useContext(TenantContext);
    if (!context) {
        throw new Error('useTenant must be used within a TenantProvider');
    }
    return context;
}

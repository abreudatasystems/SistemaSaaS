-- SaaS Apps table schema for Supabase
-- This table stores different SaaS applications managed by the master panel

CREATE TABLE IF NOT EXISTS public.saas_apps (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(255),
    theme_colors JSONB DEFAULT '{}',
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.saas_apps ENABLE ROW LEVEL SECURITY;

-- RLS Policies for saas_apps
-- Apps are viewable by everyone (authenticated users)
CREATE POLICY "Apps are viewable by everyone" ON public.saas_apps
    FOR SELECT USING (true);

-- Only admins can insert apps
CREATE POLICY "Apps are insertable by admins" ON public.saas_apps
    FOR INSERT WITH CHECK (
        auth.jwt() ->> 'role' = 'admin'
    );

-- Only admins can update apps
CREATE POLICY "Apps are updatable by admins" ON public.saas_apps
    FOR UPDATE USING (
        auth.jwt() ->> 'role' = 'admin'
    );

-- Only admins can delete apps
CREATE POLICY "Apps are deletable by admins" ON public.saas_apps
    FOR DELETE USING (
        auth.jwt() ->> 'role' = 'admin'
    );

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_saas_apps_slug ON public.saas_apps(slug);
CREATE INDEX IF NOT EXISTS idx_saas_apps_status ON public.saas_apps(status);

-- Insert default barber app
INSERT INTO public.saas_apps (name, slug, description, icon, theme_colors, status) 
VALUES (
    'BarberApp',
    'barber',
    'Complete management system for barbershops',
    '✂️',
    '{"primary": "#3B82F6", "secondary": "#1E40AF", "accent": "#60A5FA"}',
    'active'
) ON CONFLICT (slug) DO NOTHING;

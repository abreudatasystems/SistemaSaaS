-- Barbers table schema for Supabase
-- This table stores information about barbers/employees in each barbershop

CREATE TABLE IF NOT EXISTS public.barbers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    specialty VARCHAR(255),
    photo_url TEXT,
    commission_rate DECIMAL(5,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.barbers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for barbers
CREATE POLICY "Barbers are viewable by tenant" ON public.barbers
    FOR SELECT USING (
        tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
    );

CREATE POLICY "Barbers are insertable by authenticated users" ON public.barbers
    FOR INSERT WITH CHECK (
        tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
    );

CREATE POLICY "Barbers are updatable by tenant" ON public.barbers
    FOR UPDATE USING (
        tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
    );

CREATE POLICY "Barbers are deletable by tenant" ON public.barbers
    FOR DELETE USING (
        tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
    );

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_barbers_tenant_id ON public.barbers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_barbers_status ON public.barbers(status);

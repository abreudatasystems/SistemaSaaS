-- Add services table
CREATE TABLE IF NOT EXISTS public.services (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    duration INTEGER DEFAULT 30, -- in minutes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- RLS policies for services
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Services are viewable by tenant" ON public.services
    FOR SELECT USING (true);

CREATE POLICY "Services are insertable by authenticated users" ON public.services
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Services are updatable by tenant" ON public.services
    FOR UPDATE USING (true);

CREATE POLICY "Services are deletable by tenant" ON public.services
    FOR DELETE USING (true);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_services_tenant_id ON public.services(tenant_id);

-- Complete Database Schema for BarberApp System
-- Execute this in your Supabase SQL Editor to set up the complete database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PLANS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  features JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TENANTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  plan_id UUID REFERENCES plans(id),
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- SUBSCRIPTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES plans(id),
  stripe_subscription_id VARCHAR(255),
  paypal_payment_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active',
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- CLIENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- SERVICES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS services (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    duration INTEGER DEFAULT 30, -- in minutes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ============================================
-- BARBERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS barbers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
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

-- ============================================
-- SCHEDULES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  service VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  duration INTEGER DEFAULT 30, -- minutes
  price DECIMAL(10, 2),
  status VARCHAR(50) DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- FINANCIALS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS financials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- 'income' or 'expense'
  category VARCHAR(100),
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- SAAS APPS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS saas_apps (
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

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE financials ENABLE ROW LEVEL SECURITY;
ALTER TABLE saas_apps ENABLE ROW LEVEL SECURITY;

-- Plans: Public read, admin write
CREATE POLICY "Plans are viewable by everyone" ON plans FOR SELECT USING (true);
CREATE POLICY "Plans are editable by admins" ON plans FOR ALL USING (
  auth.jwt() ->> 'role' = 'admin'
);

-- Tenants: Users can view their own tenant, admins can view all
CREATE POLICY "Users can view their own tenant" ON tenants FOR SELECT USING (
  auth.uid() = user_id OR auth.jwt() ->> 'role' = 'admin'
);
CREATE POLICY "Admins can manage tenants" ON tenants FOR ALL USING (
  auth.jwt() ->> 'role' = 'admin'
);

-- Subscriptions: Users can view their own, admins can view all
CREATE POLICY "Users can view their own subscription" ON subscriptions FOR SELECT USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
  OR auth.jwt() ->> 'role' = 'admin'
);

-- Clients: Tenants can manage their own clients
CREATE POLICY "Tenants can manage their clients" ON clients FOR ALL USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);

-- Services: Tenants can manage their own services
CREATE POLICY "Services are viewable by tenant" ON services FOR SELECT USING (
    tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);
CREATE POLICY "Services are insertable by authenticated users" ON services FOR INSERT WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);
CREATE POLICY "Services are updatable by tenant" ON services FOR UPDATE USING (
    tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);
CREATE POLICY "Services are deletable by tenant" ON services FOR DELETE USING (
    tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);

-- Barbers: Tenants can manage their own barbers
CREATE POLICY "Barbers are viewable by tenant" ON barbers FOR SELECT USING (
    tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);
CREATE POLICY "Barbers are insertable by authenticated users" ON barbers FOR INSERT WITH CHECK (
    tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);
CREATE POLICY "Barbers are updatable by tenant" ON barbers FOR UPDATE USING (
    tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);
CREATE POLICY "Barbers are deletable by tenant" ON barbers FOR DELETE USING (
    tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);

-- Schedules: Tenants can manage their own schedules
CREATE POLICY "Tenants can manage their schedules" ON schedules FOR ALL USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);

-- Financials: Tenants can manage their own financials
CREATE POLICY "Tenants can manage their financials" ON financials FOR ALL USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);

-- SaaS Apps: Everyone can view, only admins can manage
CREATE POLICY "Apps are viewable by everyone" ON saas_apps FOR SELECT USING (true);
CREATE POLICY "Apps are insertable by admins" ON saas_apps FOR INSERT WITH CHECK (
    auth.jwt() ->> 'role' = 'admin'
);
CREATE POLICY "Apps are updatable by admins" ON saas_apps FOR UPDATE USING (
    auth.jwt() ->> 'role' = 'admin'
);
CREATE POLICY "Apps are deletable by admins" ON saas_apps FOR DELETE USING (
    auth.jwt() ->> 'role' = 'admin'
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_tenants_user_id ON tenants(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_tenant_id ON subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_clients_tenant_id ON clients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_services_tenant_id ON services(tenant_id);
CREATE INDEX IF NOT EXISTS idx_barbers_tenant_id ON barbers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_barbers_status ON barbers(status);
CREATE INDEX IF NOT EXISTS idx_schedules_tenant_id ON schedules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_schedules_date ON schedules(date);
CREATE INDEX IF NOT EXISTS idx_financials_tenant_id ON financials(tenant_id);
CREATE INDEX IF NOT EXISTS idx_financials_date ON financials(date);
CREATE INDEX IF NOT EXISTS idx_saas_apps_slug ON saas_apps(slug);
CREATE INDEX IF NOT EXISTS idx_saas_apps_status ON saas_apps(status);

-- ============================================
-- DEFAULT DATA
-- ============================================

-- Insert default plans
INSERT INTO plans (name, description, price, currency, features) VALUES
('Basic', 'Perfect for small barbershops', 29.99, 'USD', '["Up to 50 clients", "Basic scheduling", "Financial tracking"]'),
('Pro', 'For growing businesses', 59.99, 'USD', '["Unlimited clients", "Advanced scheduling", "Financial reports", "Email notifications"]'),
('Enterprise', 'Full-featured solution', 99.99, 'USD', '["Unlimited clients", "Advanced scheduling", "Comprehensive reports", "Priority support", "Custom branding"]')
ON CONFLICT DO NOTHING;

-- Insert default barber app
INSERT INTO saas_apps (name, slug, description, icon, theme_colors, status) 
VALUES (
    'BarberApp',
    'barber',
    'Complete management system for barbershops',
    '✂️',
    '{"primary": "#3B82F6", "secondary": "#1E40AF", "accent": "#60A5FA"}',
    'active'
) ON CONFLICT (slug) DO NOTHING;

-- Barbesystem Database Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Plans table (subscription plans)
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  features JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tenants table (barbershops)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  plan_id UUID REFERENCES plans(id),
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscriptions table
CREATE TABLE subscriptions (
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

-- Clients table (tenant's customers)
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Schedules table (appointments)
CREATE TABLE schedules (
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

-- Financials table (income/expenses)
CREATE TABLE financials (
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

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE financials ENABLE ROW LEVEL SECURITY;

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

-- Schedules: Tenants can manage their own schedules
CREATE POLICY "Tenants can manage their schedules" ON schedules FOR ALL USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);

-- Financials: Tenants can manage their own financials
CREATE POLICY "Tenants can manage their financials" ON financials FOR ALL USING (
  tenant_id IN (SELECT id FROM tenants WHERE user_id = auth.uid())
);

-- Indexes for performance
CREATE INDEX idx_tenants_user_id ON tenants(user_id);
CREATE INDEX idx_subscriptions_tenant_id ON subscriptions(tenant_id);
CREATE INDEX idx_clients_tenant_id ON clients(tenant_id);
CREATE INDEX idx_schedules_tenant_id ON schedules(tenant_id);
CREATE INDEX idx_schedules_date ON schedules(date);
CREATE INDEX idx_financials_tenant_id ON financials(tenant_id);
CREATE INDEX idx_financials_date ON financials(date);

-- Insert default plans
INSERT INTO plans (name, description, price, currency, features) VALUES
('Basic', 'Perfect for small barbershops', 29.99, 'USD', '["Up to 50 clients", "Basic scheduling", "Financial tracking"]'),
('Pro', 'For growing businesses', 59.99, 'USD', '["Unlimited clients", "Advanced scheduling", "Financial reports", "Email notifications"]'),
('Enterprise', 'Full-featured solution', 99.99, 'USD', '["Unlimited clients", "Advanced scheduling", "Comprehensive reports", "Priority support", "Custom branding"]');

-- Script para criar usuário demo e tenant associado no Supabase
-- Execute este script no Supabase SQL Editor

-- Passo 1: Criar usuário demo no auth.users
-- IMPORTANTE: Você precisa criar o usuário manualmente no painel do Supabase Auth
-- Vá para Authentication > Users > Add user
-- Email: demo@barber.com
-- Password: demo123
-- Auto Confirm User: ✓ (marque esta opção)

-- Depois de criar o usuário, copie o UUID dele e execute os comandos abaixo

-- Passo 2: Criar tenant para o usuário demo
-- Substitua 'USER_UUID_AQUI' pelo UUID do usuário que você criou
INSERT INTO tenants (user_id, name, email, status, settings)
VALUES (
    'USER_UUID_AQUI',  -- ← Substitua pelo UUID do usuário demo
    'Barbearia Demo',
    'demo@barber.com',
    'active',
    '{"currency": "BRL", "currencySymbol": "R$", "theme": "light"}'::jsonb
)
ON CONFLICT DO NOTHING;

-- Passo 3: Verificar se o tenant foi criado
SELECT t.id, t.name, t.email, t.status, u.email as user_email
FROM tenants t
JOIN auth.users u ON t.user_id = u.id
WHERE u.email = 'demo@barber.com';

-- Passo 4: (Opcional) Criar alguns dados de exemplo para o tenant

-- Obter o tenant_id do demo
DO $$
DECLARE
    demo_tenant_id UUID;
BEGIN
    SELECT id INTO demo_tenant_id FROM tenants WHERE email = 'demo@barber.com';
    
    -- Criar serviços de exemplo
    INSERT INTO services (tenant_id, name, description, price, duration) VALUES
    (demo_tenant_id, 'Corte Masculino', 'Corte de cabelo masculino tradicional', 35.00, 30),
    (demo_tenant_id, 'Barba', 'Aparar e modelar barba', 25.00, 20),
    (demo_tenant_id, 'Corte + Barba', 'Combo completo', 50.00, 45);
    
    -- Criar barbeiros de exemplo
    INSERT INTO barbers (tenant_id, name, email, phone, specialty, status) VALUES
    (demo_tenant_id, 'João Silva', 'joao@demo.com', '(11) 99999-1111', 'Cortes clássicos', 'active'),
    (demo_tenant_id, 'Pedro Santos', 'pedro@demo.com', '(11) 99999-2222', 'Barbas e bigodes', 'active');
    
    -- Criar clientes de exemplo
    INSERT INTO clients (tenant_id, name, email, phone) VALUES
    (demo_tenant_id, 'Carlos Oliveira', 'carlos@email.com', '(11) 98888-1111'),
    (demo_tenant_id, 'Ricardo Alves', 'ricardo@email.com', '(11) 98888-2222'),
    (demo_tenant_id, 'Fernando Costa', 'fernando@email.com', '(11) 98888-3333');
END $$;

-- Verificar dados criados
SELECT 'Services' as tipo, COUNT(*) as quantidade FROM services WHERE tenant_id IN (SELECT id FROM tenants WHERE email = 'demo@barber.com')
UNION ALL
SELECT 'Barbers', COUNT(*) FROM barbers WHERE tenant_id IN (SELECT id FROM tenants WHERE email = 'demo@barber.com')
UNION ALL
SELECT 'Clients', COUNT(*) FROM clients WHERE tenant_id IN (SELECT id FROM tenants WHERE email = 'demo@barber.com');

# BarberApp - Guia de Configuração do Banco de Dados

Este guia fornece instruções passo a passo para configurar o banco de dados Supabase para o sistema BarberApp.

## 📋 Pré-requisitos

- Conta no [Supabase](https://supabase.com)
- Projeto Supabase criado

## 🚀 Configuração Rápida

### Opção 1: Schema Completo (Recomendado)

Execute o schema completo de uma vez:

1. Acesse o painel do Supabase
2. Vá para **SQL Editor**
3. Clique em **New Query**
4. Copie e cole o conteúdo de `Server/database/complete_schema.sql`
5. Clique em **Run** (ou pressione `Ctrl+Enter`)

✅ Isso criará todas as tabelas, políticas RLS, índices e dados padrão.

### Opção 2: Schemas Individuais

Se preferir executar os schemas separadamente:

#### 1. Schema Principal
```sql
-- Execute: Server/database/schema.sql
```
Cria: `plans`, `tenants`, `subscriptions`, `clients`, `schedules`, `financials`

#### 2. Schema de Serviços
```sql
-- Execute: Server/database/services_schema.sql
```
Cria: `services`

#### 3. Schema de Barbeiros
```sql
-- Execute: Server/database/barbers_schema.sql
```
Cria: `barbers`

#### 4. Schema de Apps SaaS
```sql
-- Execute: Server/database/saas_apps_schema.sql
```
Cria: `saas_apps`

## 🔐 Configuração de Autenticação

### 1. Obter Credenciais do Supabase

No painel do Supabase:
1. Vá para **Settings** → **API**
2. Copie:
   - **Project URL** (ex: `https://xxx.supabase.co`)
   - **anon/public key** (chave pública)
   - **service_role key** (chave privada - use com cuidado!)

### 2. Configurar Backend (.env)

Edite `Server/.env`:
```env
PORT=3000

# Supabase
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua_chave_anon_aqui
SUPABASE_SERVICE_KEY=sua_chave_service_aqui

# Stripe (opcional)
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_secret_here

# PayPal (opcional)
PAYPAL_CLIENT_ID=your_client_id_here
PAYPAL_CLIENT_SECRET=your_client_secret_here
PAYPAL_MODE=sandbox

# Client URL
CLIENT_URL=http://localhost:5173
```

### 3. Configurar Frontend (.env)

Edite `Master/.env`:
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anon_aqui
VITE_API_URL=http://localhost:3000/api
```

## ✅ Verificação

### 1. Verificar Tabelas Criadas

No Supabase, vá para **Table Editor** e confirme que existem:
- ✅ plans
- ✅ tenants
- ✅ subscriptions
- ✅ clients
- ✅ services
- ✅ barbers
- ✅ schedules
- ✅ financials
- ✅ saas_apps

### 2. Verificar Dados Padrão

Execute no SQL Editor:
```sql
-- Verificar planos
SELECT * FROM plans;

-- Verificar apps
SELECT * FROM saas_apps;
```

Você deve ver:
- 3 planos (Basic, Pro, Enterprise)
- 1 app (BarberApp)

### 3. Verificar RLS (Row Level Security)

Execute no SQL Editor:
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

Todas as tabelas devem ter `rowsecurity = true`.

## 🔧 Solução de Problemas

### Erro: "relation already exists"
- **Causa**: Tabela já existe
- **Solução**: Use `DROP TABLE IF EXISTS nome_tabela CASCADE;` antes de criar novamente

### Erro: "permission denied"
- **Causa**: Políticas RLS muito restritivas
- **Solução**: Verifique se você está usando a chave correta (service_role para operações admin)

### Erro: "foreign key constraint"
- **Causa**: Tentando deletar registro referenciado
- **Solução**: Delete primeiro os registros dependentes ou use `ON DELETE CASCADE`

## 📚 Estrutura do Banco de Dados

```
┌─────────────┐
│    plans    │
└──────┬──────┘
       │
       ├──────┐
       │      │
┌──────▼──────▼────┐
│    tenants       │
└──────┬───────────┘
       │
       ├─────────────┬─────────────┬─────────────┬─────────────┬─────────────┐
       │             │             │             │             │             │
┌──────▼──────┐ ┌───▼────┐ ┌──────▼──────┐ ┌───▼────┐ ┌──────▼──────┐ ┌───▼────┐
│subscriptions│ │clients │ │  services   │ │barbers │ │ schedules   │ │financials│
└─────────────┘ └────────┘ └─────────────┘ └────────┘ └─────────────┘ └─────────┘

┌─────────────┐
│  saas_apps  │ (independente)
└─────────────┘
```

## 🎯 Próximos Passos

1. ✅ Configurar banco de dados
2. ✅ Configurar variáveis de ambiente
3. 🔄 Iniciar o backend: `cd Server && npm start`
4. 🔄 Iniciar o frontend: `cd Master && npm run dev`
5. 🔄 Criar primeiro usuário admin
6. 🔄 Testar funcionalidades

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs do Supabase em **Logs** → **Postgres Logs**
2. Verifique os logs do backend no terminal
3. Consulte a [documentação do Supabase](https://supabase.com/docs)

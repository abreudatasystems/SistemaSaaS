# 🚀 Guia Completo: Fazendo o BarberApp Funcionar

## Status Atual do Sistema

✅ **Backend API**: Rodando em http://localhost:3000  
✅ **Master Admin Panel**: Rodando em http://localhost:5174  
⚠️ **Banco de Dados**: Precisa ser configurado no Supabase  

![Login Page](file:///C:/Users/nicol/.gemini/antigravity/brain/3b844646-c9c1-4ffd-8f4c-b6faefd5c322/admin_login_page_1764436922512.png)

---

## 📋 Passo 1: Configurar Banco de Dados no Supabase

### 1.1 Acessar o Supabase

1. Acesse [https://supabase.com](https://supabase.com)
2. Faça login na sua conta
3. Selecione o projeto: **tyfilqpxddkrhsofmaro**

### 1.2 Executar o Schema SQL

1. No painel do Supabase, clique em **SQL Editor** (ícone de banco de dados na lateral)
2. Clique em **New Query**
3. Abra o arquivo: [quick_setup.sql](file:///d:/XAMPP/htdocs/Projetos/Barber_ADS/Server/database/quick_setup.sql)
4. Copie TODO o conteúdo do arquivo
5. Cole no SQL Editor do Supabase
6. Clique em **Run** (ou pressione `Ctrl+Enter`)

### 1.3 Verificar Criação das Tabelas

Execute no SQL Editor:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Você deve ver **9 tabelas**:
- ✅ barbers
- ✅ clients
- ✅ financials
- ✅ plans
- ✅ saas_apps
- ✅ schedules
- ✅ services
- ✅ subscriptions
- ✅ tenants

### 1.4 Verificar Dados Padrão

Execute no SQL Editor:
```sql
-- Verificar planos
SELECT name, price FROM plans;

-- Verificar app
SELECT name, slug FROM saas_apps;
```

**Resultado esperado**:
- 3 planos: Basic ($29.99), Pro ($59.99), Enterprise ($99.99)
- 1 app: BarberApp (slug: barber)

---

## 👤 Passo 2: Criar Usuário Admin

### 2.1 Criar Usuário no Supabase Auth

1. No Supabase, vá para **Authentication** → **Users**
2. Clique em **Add user** → **Create new user**
3. Preencha:
   - **Email**: `admin@barberapp.com` (ou seu email)
   - **Password**: `Admin@123` (ou sua senha segura)
   - **Auto Confirm User**: ✅ Marque esta opção
4. Clique em **Create user**

### 2.2 Adicionar Role de Admin

1. Copie o **User UID** do usuário criado
2. No **SQL Editor**, execute:

```sql
-- Substitua 'USER_UID_AQUI' pelo UID copiado
UPDATE auth.users 
SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
WHERE id = 'USER_UID_AQUI';
```

**OU** use o email:
```sql
UPDATE auth.users 
SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'admin@barberapp.com';
```

---

## 🧪 Passo 3: Testar o Sistema

### 3.1 Fazer Login no Master Panel

1. Acesse: http://localhost:5174/login
2. Use as credenciais criadas:
   - Email: `admin@barberapp.com`
   - Senha: `Admin@123`
3. Clique em **Sign In**

### 3.2 Verificar Dashboard

Após o login, você deve ver:
- ✅ Dashboard com estatísticas
- ✅ Menu lateral com opções: Dashboard, Apps, Tenants, Plans, Settings
- ✅ Dados dos planos carregados

---

## ✅ Checklist de Verificação Final

Antes de considerar o sistema funcionando, verifique:

- [ ] Backend rodando na porta 3000
- [ ] Master panel rodando na porta 5174
- [ ] 9 tabelas criadas no Supabase
- [ ] 3 planos inseridos no banco
- [ ] 1 app (BarberApp) inserido
- [ ] Usuário admin criado
- [ ] Role "admin" atribuída ao usuário
- [ ] Login funcionando no Master panel
- [ ] Dashboard carregando dados

---

## 🎉 Sistema Funcionando!

Se você completou todos os passos acima, seu sistema BarberApp SaaS está **100% funcional**! 🚀

**URLs de Acesso**:
- 🔧 Backend API: http://localhost:3000
- 👨‍💼 Master Admin: http://localhost:5174
- 📊 Supabase: https://tyfilqpxddkrhsofmaro.supabase.co

**Credenciais Admin**:
- Email: admin@barberapp.com
- Senha: Admin@123

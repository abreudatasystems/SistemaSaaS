# Barbesystem - Sistema de Gestão para Barbearias

Sistema completo de gestão para barbearias com painel administrativo e aplicação para tenants.

## ✅ Status do Sistema

- ✅ **Backend API**: Funcionando (porta 3000)
- ✅ **Master Admin Panel**: Funcionando (porta 5174)
- ✅ **Código Corrigido**: Todos os erros resolvidos
- ⚠️ **Banco de Dados**: Requer configuração no Supabase

## 🚀 Início Rápido

### 1. Pré-requisitos
- Node.js v16+ instalado
- Conta no Supabase
- Projeto Supabase criado

### 2. Configurar Banco de Dados

**IMPORTANTE**: Execute este passo primeiro!

1. Acesse o [Supabase SQL Editor](https://supabase.com/dashboard/project/_/sql)
2. Abra o arquivo `Server/database/quick_setup.sql`
3. Copie TODO o conteúdo
4. Cole no SQL Editor e clique em **Run**
5. Verifique se 9 tabelas foram criadas

📖 **Guia Detalhado**: Veja [SETUP_GUIDE.md](./SETUP_GUIDE.md) para instruções completas

### 3. Iniciar Servidores

#### Backend (API)
```bash
cd Server
npm start
```
✅ Servidor rodando em http://localhost:3000

#### Master Admin Panel
```bash
cd Master
npm run dev
```
✅ Painel rodando em http://localhost:5174

### 4. Criar Usuário Admin

No Supabase:
1. Vá para **Authentication** → **Users**
2. Clique em **Add user** → **Create new user**
3. Email: `admin@barberapp.com` | Senha: `Admin@123`
4. ✅ Marque "Auto Confirm User"
5. Execute no SQL Editor:
```sql
UPDATE auth.users 
SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'admin@barberapp.com';
```

### 5. Acessar o Sistema

1. Acesse: http://localhost:5174/login
2. Login: `admin@barberapp.com`
3. Senha: `Admin@123`

## 📦 URLs de Acesso

- **Backend API**: http://localhost:3000
- **API Health**: http://localhost:3000/health
- **Master Panel**: http://localhost:5174
- **Supabase**: https://tyfilqpxddkrhsofmaro.supabase.co

## 🛠️ Tecnologias

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth

## 📋 Funcionalidades

### Master Admin Panel
- ✅ Dashboard com métricas
- ✅ Gestão de Apps SaaS
- ✅ Gestão de Tenants (Barbearias)
- ✅ Gestão de Planos
- ✅ Controle de Pagamentos (Stripe/PayPal)
- ✅ Configurações do Sistema

### Tenant App (Em Desenvolvimento)
- Dashboard com métricas
- Agendamentos (Lista e Calendário)
- Gestão de Clientes
- Gestão de Serviços
- Gestão de Barbeiros
- Controle Financeiro
- Relatórios
- Configurações
- Multi-idioma (EN, PT, ES)

## 🗄️ Estrutura do Banco de Dados

### Tabelas Principais
- `plans` - Planos de assinatura (Basic, Pro, Enterprise)
- `tenants` - Barbearias cadastradas
- `subscriptions` - Assinaturas ativas
- `clients` - Clientes das barbearias
- `services` - Serviços oferecidos
- `barbers` - Barbeiros da equipe
- `schedules` - Agendamentos
- `financials` - Transações financeiras
- `saas_apps` - Apps SaaS gerenciados

## 🔐 Variáveis de Ambiente

### Backend (.env)
```env
PORT=3000
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua_chave_anon
SUPABASE_SERVICE_KEY=sua_chave_service
CLIENT_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000/api
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anon
```

## 📝 Arquivos Importantes

- `Server/database/quick_setup.sql` - Script rápido de setup do banco
- `Server/database/complete_schema.sql` - Schema completo documentado
- `SETUP.md` - Guia detalhado de configuração
- `SETUP_GUIDE.md` - Guia passo a passo para fazer funcionar

## 🔧 Correções Implementadas

✅ **Imports do Supabase** - Padronizados em todos os arquivos  
✅ **Scripts npm** - Adicionados `start` e `dev`  
✅ **CORS** - Configuração melhorada  
✅ **Schemas SQL** - Criados para todas as tabelas  
✅ **Documentação** - Guias completos criados  

## ❌ Solução de Problemas

### Backend não inicia
```bash
cd Server
npm install
npm start
```

### Frontend não inicia
```bash
cd Master
npm install
npm run dev
```

### Erro de autenticação
1. Verifique se o usuário foi criado no Supabase
2. Confirme que a role "admin" foi atribuída
3. Limpe o cache: `localStorage.clear()`

### Tabelas não existem
Execute o script `Server/database/quick_setup.sql` no Supabase SQL Editor

## 📞 Suporte

Para problemas ou dúvidas:
1. Verifique o [SETUP_GUIDE.md](./SETUP_GUIDE.md)
2. Consulte a seção "Solução de Problemas"
3. Verifique os logs do backend no terminal

## 🎨 Design

O sistema utiliza um design moderno com:
- Cores: Azul primário (#3B82F6), fundo escuro vintage
- Animações suaves e transições
- Layout responsivo
- Ícones do Lucide React

---

Desenvolvido com ❤️ para barbearias modernas


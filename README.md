# 🏪 Sistema de Agendamento Moderno

Um sistema fullstack robusto e moderno para agendamento de serviços, desenvolvido com foco em performance, escalabilidade e experiência do desenvolvedor.

<p align="center">
  <img src=".github/preview1.jpg" alt="Preview Dashboard" width="100%">
</p>
<p align="center">
  <img src=".github/preview2.jpg" alt="Preview Agendamento" width="100%">
</p>

![License MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![React](https://img.shields.io/badge/React-19-blue)
![Fastify](https://img.shields.io/badge/Fastify-5.x-black)

## 📋 Sobre

Sistema completo para gestão de agendamentos (Salões de Beleza, Barbearias, Consultórios) desenvolvido com **Clean Architecture** modular e tecnologias modernas.

### ✨ Funcionalidades

- **Autenticação Segura**: Login com email/senha (JWT + HTTP-Only Cookies)
- **Agendamento em Tempo Real**: Verificação de slots disponíveis e conflitos de horário
- **Dashboard Admin**: Métricas, paginação server-side com filtros dinâmicos, UI inteiramente otimizada para Desktop/Mobile (dropdowns nativos, grids inteligentes).
- **Notificações Real-time**: WebSockets (Socket.IO)
- **IA Assistente**: Chatbot integrado
- **Landing Page Premium**: Layout responsivo elegante com efeitos glassmorphism e micro-interações UX

## 🚀 Stack Tecnológica

### Frontend

- **React 19** + TypeScript + Vite
- **TanStack Router** (Type-safe routing)
- **Zustand** (Estado global) + **TanStack Query** (Server state)
- **TailwindCSS v4** + Shadcn/UI + Radix UI
- **Axios** (REST API)

### Backend

- **Node.js** + **Fastify 5**
- **tsup** (Build Rápido)
- **PostgreSQL** + **Drizzle ORM** (Com índices de otimização)
- **Arquitetura Modular** (Controllers, Services, Repositories)
- **Zod** (Validação)
- **Socket.IO** (Real-time)
- **Stripe** (Pagamentos dinâmicos por serviço)

## 📦 Estrutura do Projeto

```
salon_booking_system/
├── client/                 # Aplicação Frontend
│   ├── src/
│   │   ├── components/    # Componentes UI
│   │   ├── hooks/         # Hooks customizados
│   │   ├── pages/         # Páginas
│   │   ├── routes/        # Rotas (TanStack Router)
│   │   └── stores/        # Stores Zustand
│
├── server/                 # API Backend
│   ├── src/
│   │   ├── config/        # Configurações
│   │   ├── modules/       # Módulos (Auth, Bookings, Payments, Reports)
│   │   ├── shared/        # Utilitários compartilhados
│   │   ├── app.ts         # Setup Fastify
│   │   └── server.ts      # Entrypoint
│
├── shared/                 # Tipos compartilhados
└── docker-compose.yml      # Infraestrutura
```

## 🛠️ Instalação e Configuração

### Pré-requisitos

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose
- Stripe CLI (opcional, para testes de webhook)

### 1. Clonar e Instalar

```bash
git clone <url-do-repo>
cd salon_booking_system
pnpm install
```

### 2. Configurar Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` e configure:

```env
# Sistema
NODE_ENV=development
PORT=3000

# Banco de Dados
DATABASE_URL=postgresql://root:password@localhost:5432/salon_booking

# Segurança
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long_here

# URLs
FRONTEND_URL=http://localhost:5173
VITE_API_URL=http://localhost:3000

# Stripe (obtenha em https://dashboard.stripe.com)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_... # (veja seção de Webhook)
```

### 3. Iniciar Infraestrutura

```bash
docker-compose up -d
```

### 4. Migrar e Popular Banco de Dados

```bash
pnpm db:push    # Criar tabelas
pnpm db:seed    # Popular com dados iniciais
```

### 5. Executar em Desenvolvimento

```bash
pnpm dev
```

**Acessos:**

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- API Docs: http://localhost:3000/docs

### 6. Credenciais Admin

Após o seed:

```
Email: admin@salao.com
Senha: admin123
```

> [!WARNING]
> **IMPORTANTE**: Credenciais para desenvolvimento. **MUDE EM PRODUÇÃO!**

## 💳 Testando Webhooks do Stripe

Para testar webhooks do Stripe localmente:

### 1. Instalar Stripe CLI

```bash
# Windows (com Chocolatey)
choco install stripe-cli

# macOS (com Homebrew)
brew install stripe/stripe-cli/stripe

# Linux
# Veja: https://stripe.com/docs/stripe-cli#install
```

### 2. Fazer Login no Stripe CLI

```bash
stripe login
```

### 3. Ouvir Webhooks

Execute o comando **com o caminho completo da API**:

```bash
stripe listen --forward-to http://localhost:3000/api/payments/webhook
```

> [!IMPORTANT]
> **O caminho correto é `/api/payments/webhook`**, não apenas `/webhook`!

### 4. Copiar Webhook Secret

O Stripe CLI exibirá algo como:

```
> Ready! Your webhook signing secret is whsec_xxxxx...
```

Copie esse valor e adicione no `.env`:

```env
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxx
```

### 5. Reiniciar o Servidor

```bash
# Reinicie para carregar a nova variável
pnpm dev:server
```

### 6. Testar Pagamento

Use cartões de teste do Stripe:

| Cartão  | Número                | CVC                | Data   |
| ------- | --------------------- | ------------------ | ------ |
| Sucesso | `4242 4242 4242 4242` | Qualquer 3 dígitos | Futura |
| Falha   | `4000 0000 0000 0002` | Qualquer 3 dígitos | Futura |

Quando você completar um pagamento, verá os eventos no Stripe CLI:

```
✓ [200] POST http://localhost:3000/api/payments/webhook [evt_...]
```

## 🧪 Scripts Disponíveis

| Script            | Descrição                 |
| ----------------- | ------------------------- |
| `pnpm dev`        | Inicia frontend + backend |
| `pnpm dev:server` | Apenas backend            |
| `pnpm build`      | Build para produção       |
| `pnpm db:push`    | Sincroniza schema         |
| `pnpm db:seed`    | Popula dados iniciais     |
| `pnpm check`      | Type checking             |
| `pnpm format`     | Formatação com Prettier   |
| `pnpm test`       | Executar testes           |

## 🔒 Segurança

- **Rate Limiting**: Proteção contra abuse
- **Type Safety**: TypeScript + Zod end-to-end
- **HTTP-Only Cookies**: Proteção contra XSS
- **CSRF Protection**: SameSite cookies
- **Input Sanitization**: Validação de todas as entradas

## 📚 Módulos do Backend

| Módulo     | Responsabilidade           |
| ---------- | -------------------------- |
| `auth`     | Autenticação e autorização |
| `bookings` | Gestão de agendamentos     |
| `payments` | Integração Stripe          |
| `reports`  | Métricas e relatórios      |

---

Desenvolvido para escalabilidade e manutenibilidade.

# SaaS Loja de Roupas

> Plataforma Multi-Tenant para venda de roupas novas e usadas, com auto-tagging via IA.

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 18+
- Conta Supabase (gratuita)
- API Key do Gemini (opcional, para auto-tagging)

### Instalação

```bash
# 1. Clone o repositório
git clone <seu-repo>
cd loja-roupas

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais do Supabase

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse: http://localhost:5173

---

## 🗄️ Configuração do Supabase

### 1. Criar Projeto

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "New Project"
3. Escolha um nome e senha

### 2. Executar Migrations

1. No painel do Supabase, vá em **SQL Editor**
2. Cole o conteúdo de `supabase_schema.sql`
3. Execute

### 3. Obter Credenciais

1. Vá em **Settings** → **API**
2. Copie:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` → `VITE_SUPABASE_ANON_KEY`

---

## 📁 Estrutura do Projeto

```
loja-roupas/
├── src/
│   ├── components/      # Componentes reutilizáveis
│   ├── lib/             # Supabase client, utilities
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Páginas da aplicação
│   ├── types/           # TypeScript types
│   ├── App.tsx          # Componente raiz
│   └── main.tsx         # Entry point
├── supabase_schema.sql  # Schema do banco de dados
└── .env.example         # Template de variáveis de ambiente
```

---

## 🎨 Tech Stack

| Tecnologia         | Uso                           |
| ------------------ | ----------------------------- |
| **Vite**           | Build tool                    |
| **React 18**       | UI Framework                  |
| **TypeScript**     | Type safety                   |
| **Tailwind CSS 4** | Styling                       |
| **Framer Motion**  | Animações                     |
| **Supabase**       | Backend (DB + Auth + Storage) |
| **Gemini AI**      | Auto-tagging de produtos      |

---

## 🔐 Segurança

- **Row Level Security (RLS)** ativado no Supabase
- Multi-tenancy via `tenant_id` nas políticas RLS
- Tokens JWT gerenciados pelo Supabase Auth

---

## 📄 Licença

MIT

---

**Criado com ❤️ usando Antigravity Kit**

# 🔧 Guia de Configuração do Supabase

## Passo 1: Obter a Anon Key

Você já forneceu a connection string, mas ainda precisamos da **Anon Key** (chave pública).

### Como Obter:

1. Acesse o dashboard do seu projeto: https://supabase.com/dashboard/project/rzfcvnvgudyxxtmiesps
2. No menu lateral, clique em **Settings** (⚙️)
3. Clique em **API**
4. Role até a seção **Project API keys**
5. Copie a chave `anon` `public` (ela começa com `eyJ...`)

### Adicionar ao .env:

Abra o arquivo `.env` na raiz do projeto e substitua:

```
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Por:

```
VITE_SUPABASE_ANON_KEY=eyJ... (sua chave aqui)
```

---

## Passo 2: Executar o Schema SQL

Agora vamos criar as tabelas no banco de dados:

1. No dashboard do Supabase, clique em **SQL Editor** no menu lateral
2. Clique em **New Query**
3. Abra o arquivo `supabase_schema.sql` (na raiz do projeto)
4. **Copie todo o conteúdo** do arquivo
5. **Cole** no SQL Editor do Supabase
6. Clique em **Run** (ou pressione Ctrl + Enter)

### O que será criado:

- ✅ Tabela `tenants` (lojas)
- ✅ Tabela `products` (produtos)
- ✅ Políticas RLS (Row Level Security) para multi-tenancy
- ✅ Índices para performance
- ✅ Triggers para `updated_at`

---

## Passo 3: Verificar

Após executar o SQL, verifique se as tabelas foram criadas:

1. No Supabase, clique em **Table Editor**
2. Você deve ver as tabelas `tenants` e `products` listadas

---

## ✅ Checklist de Configuração

- [ ] `.env` criado com `VITE_SUPABASE_URL` ✅ (já feito)
- [ ] `VITE_SUPABASE_ANON_KEY` adicionada ao `.env`
- [ ] Schema SQL executado no SQL Editor
- [ ] Tabelas `tenants` e `products` visíveis no Table Editor

Quando terminar esses passos, me avise para continuarmos com a **Fase 2**!

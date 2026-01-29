import { useState } from 'react';
import { Copy, CheckCircle, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const SQL_SCHEMA = `-- Criação de tabelas para o SaaS de Loja de Roupas

-- 1. Tabela de Tenants (Lojas)
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#10b981',
  theme_id TEXT DEFAULT 'editorial',
  theme_settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabela de Produtos
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  condition TEXT NOT NULL CHECK (condition IN ('new', 'used')),
  image_urls TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Índices para performance
CREATE INDEX IF NOT EXISTS idx_products_tenant_id ON products(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);

-- 4. Row Level Security (RLS)
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver apenas seu próprio tenant"
  ON tenants FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Tenants são públicos para leitura"
  ON tenants FOR SELECT
  USING (true);

-- 6. Políticas de RLS para Products
CREATE POLICY "Produtos públicos para leitura"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Apenas dono do tenant pode criar produtos"
  ON products FOR INSERT
  WITH CHECK (auth.jwt() ->> 'tenant_id' = tenant_id::text);

CREATE POLICY "Apenas dono do tenant pode atualizar produtos"
  ON products FOR UPDATE
  USING (auth.jwt() ->> 'tenant_id' = tenant_id::text);

CREATE POLICY "Apenas dono do tenant pode deletar produtos"
  ON products FOR DELETE
  USING (auth.jwt() ->> 'tenant_id' = tenant_id::text);

-- 7. Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 8. Triggers para updated_at
CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();`;

export default function SetupPage() {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-8"
        >
          <h1 className="text-3xl font-bold text-white mb-4">
            🔧 Configuração do Banco de Dados
          </h1>
          
          <div className="space-y-4 text-slate-300">
            <p className="text-lg">
              Para ativar o Supabase, execute o schema SQL abaixo:
            </p>

            <ol className="list-decimal list-inside space-y-2 pl-4">
              <li>
                Acesse o{' '}
                <a
                  href="https://supabase.com/dashboard/project/rzfcvnvgudyxxtmiesps/sql/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                >
                  SQL Editor do Supabase
                  <ExternalLink className="w-4 h-4" />
                </a>
              </li>
              <li>Copie o SQL abaixo (clique no botão)</li>
              <li>Cole no SQL Editor e clique em "Run"</li>
              <li>Volte para a página inicial</li>
            </ol>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl overflow-hidden"
        >
          <div className="flex items-center justify-between bg-slate-900/50 px-6 py-4 border-b border-slate-700">
            <span className="text-sm font-mono text-slate-400">supabase_schema.sql</span>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar SQL</span>
                </>
              )}
            </button>
          </div>
          
          <pre className="p-6 overflow-x-auto text-sm bg-slate-950/50">
            <code className="text-emerald-300 font-mono">{SQL_SCHEMA}</code>
          </pre>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center"
        >
          <a
            href="/"
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-emerald-500/50 transition-all"
          >
            ← Voltar para Home
          </a>
        </motion.div>
      </div>
    </div>
  );
}

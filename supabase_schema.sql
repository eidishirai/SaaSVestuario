-- Criação de tabelas para o SaaS de Loja de Roupas

-- 1. Tabela de Tenants (Lojas)
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#10b981',
  subscription_status TEXT DEFAULT 'trial', -- trial, active, expired
  subscription_expiry TIMESTAMPTZ,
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

-- 5. Políticas de RLS para Tenants
CREATE POLICY "Usuários podem ver apenas seu próprio tenant"
  ON tenants FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Usuários podem criar seu próprio tenant"
  ON tenants FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Usuários podem editar seu próprio tenant"
  ON tenants FOR UPDATE
  USING (auth.uid() = owner_id);

-- 6. Políticas de RLS para Products
CREATE POLICY "Produtos públicos para leitura"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Apenas dono do tenant pode gerenciar produtos"
  ON products FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM tenants 
      WHERE tenants.id = products.tenant_id 
      AND tenants.owner_id = auth.uid()
    )
  );

-- 7. Tabela de Pedidos
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  total_amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, paid, shipped, delivered, cancelled
  items JSONB NOT NULL, -- [{product_id, title, price, quantity}]
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Apenas dono do tenant pode ver pedidos"
  ON orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tenants 
      WHERE tenants.id = orders.tenant_id 
      AND tenants.owner_id = auth.uid()
    )
  );

CREATE POLICY "Apenas dono do tenant pode atualizar pedidos"
  ON orders FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM tenants 
      WHERE tenants.id = orders.tenant_id 
      AND tenants.owner_id = auth.uid()
    )
  );

-- 8. Função para atualizar updated_at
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
  EXECUTE FUNCTION update_updated_at_column();

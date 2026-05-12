/*
  # Sistema de Comércios e Produtos

  1. Nova tabela commerces (comércios)
    - `id` (uuid, primary key)
    - `user_id` (uuid, referência ao auth.users)
    - `name` (text, nome do comércio)
    - `phone` (text, telefone)
    - `address` (text, endereço)
    - `latitude` e `longitude` (numeric, coordenadas)
    - `is_active` (boolean, ativo/inativo)
    - `category` (text, categoria do comércio)
    - `description` (text, descrição)
    - `image_url` (text, imagem do comércio)
    - `created_at` e `updated_at` (timestamps)

  2. Nova tabela product_categories (categorias de produtos)
    - `id` (uuid, primary key)
    - `name` (text, nome da categoria)
    - `is_active` (boolean)

  3. Nova tabela products (produtos)
    - `id` (uuid, primary key)
    - `commerce_id` (uuid, referência ao comércio)
    - `category_id` (uuid, referência à categoria)
    - `name` (text, nome do produto)
    - `description` (text, descrição)
    - `price` (numeric, preço)
    - `image_url` (text, imagem do produto)
    - `is_available` (boolean, disponível/indisponível)
    - `created_at` e `updated_at` (timestamps)

  4. Atualização tabela pedidos
    - Adicionar `commerce_id` para relacionar com o comércio
    - Adicionar `product_items` (jsonb) para itens do pedido

  5. Segurança
    - Habilitar RLS em todas as novas tabelas
    - Políticas para comerciantes acessarem apenas seus dados
    - Políticas para admins terem acesso total
*/

-- Criar tabela de comércios
CREATE TABLE IF NOT EXISTS commerces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id),
  name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  latitude numeric,
  longitude numeric,
  is_active boolean DEFAULT true,
  category text DEFAULT 'diversos',
  description text DEFAULT '',
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Criar tabela de categorias de produtos
CREATE TABLE IF NOT EXISTS product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Criar tabela de produtos
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  commerce_id uuid NOT NULL REFERENCES commerces(id) ON DELETE CASCADE,
  category_id uuid REFERENCES product_categories(id),
  name text NOT NULL,
  description text DEFAULT '',
  price numeric NOT NULL DEFAULT 0.00,
  image_url text,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Adicionar colunas à tabela pedidos existente
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pedidos' AND column_name = 'commerce_id'
  ) THEN
    ALTER TABLE pedidos ADD COLUMN commerce_id uuid REFERENCES commerces(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pedidos' AND column_name = 'product_items'
  ) THEN
    ALTER TABLE pedidos ADD COLUMN product_items jsonb DEFAULT '[]';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pedidos' AND column_name = 'total_amount'
  ) THEN
    ALTER TABLE pedidos ADD COLUMN total_amount numeric DEFAULT 0.00;
  END IF;
END $$;

-- Inserir categorias padrão
INSERT INTO product_categories (name) VALUES
  ('Alimentação'),
  ('Bebidas'),
  ('Medicamentos'),
  ('Diversos')
ON CONFLICT (name) DO NOTHING;

-- Habilitar RLS
ALTER TABLE commerces ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Políticas para commerces
CREATE POLICY "Comerciantes podem ver seu próprio comércio"
  ON commerces
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Comerciantes podem atualizar seu próprio comércio"
  ON commerces
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins têm acesso total aos comércios"
  ON commerces
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Políticas para product_categories
CREATE POLICY "Todos podem ver categorias ativas"
  ON product_categories
  FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins podem gerenciar categorias"
  ON product_categories
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Políticas para products
CREATE POLICY "Comerciantes podem ver seus próprios produtos"
  ON products
  FOR SELECT
  TO authenticated
  USING (
    commerce_id IN (
      SELECT id FROM commerces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Comerciantes podem gerenciar seus próprios produtos"
  ON products
  FOR ALL
  TO authenticated
  USING (
    commerce_id IN (
      SELECT id FROM commerces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Admins têm acesso total aos produtos"
  ON products
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_commerces_updated_at 
  BEFORE UPDATE ON commerces 
  FOR EACH ROW 
  EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_products_updated_at 
  BEFORE UPDATE ON products 
  FOR EACH ROW 
  EXECUTE PROCEDURE update_updated_at_column();
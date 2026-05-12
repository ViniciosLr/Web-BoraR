/*
  # Integração do Sistema de Comércios com Backend Existente

  1. Modificações na tabela user_profiles
    - Adicionar role 'comerciante' se não existir

  2. Modificações na tabela pedidos
    - Adicionar commerce_id se não existir
    - Adicionar product_items se não existir
    - Adicionar total_amount se não existir

  3. Criar tabelas necessárias para o sistema de comércios
    - commerces (se não existir)
    - product_categories (se não existir)
    - products (se não existir)

  4. Configurar RLS e políticas de segurança

  5. Inserir dados iniciais necessários
*/

-- 1. Verificar e atualizar user_profiles para incluir 'comerciante'
DO $$
BEGIN
  -- Verificar se o constraint permite 'comerciante'
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints 
    WHERE constraint_name LIKE '%user_profiles_role_check%' 
    AND check_clause LIKE '%comerciante%'
  ) THEN
    -- Remover constraint antigo e criar novo
    ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS user_profiles_role_check;
    ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_role_check 
      CHECK (role = ANY (ARRAY['admin'::text, 'motoboy'::text, 'cliente'::text, 'pendente'::text, 'comerciante'::text]));
  END IF;
END $$;

-- 2. Criar tabela commerces se não existir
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

-- 3. Criar tabela product_categories se não existir
CREATE TABLE IF NOT EXISTS product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 4. Criar tabela products se não existir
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

-- 5. Adicionar colunas à tabela pedidos se não existirem
DO $$
BEGIN
  -- Adicionar commerce_id
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pedidos' AND column_name = 'commerce_id'
  ) THEN
    ALTER TABLE pedidos ADD COLUMN commerce_id uuid REFERENCES commerces(id);
  END IF;

  -- Adicionar product_items
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pedidos' AND column_name = 'product_items'
  ) THEN
    ALTER TABLE pedidos ADD COLUMN product_items jsonb DEFAULT '[]';
  END IF;

  -- Adicionar total_amount
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pedidos' AND column_name = 'total_amount'
  ) THEN
    ALTER TABLE pedidos ADD COLUMN total_amount numeric DEFAULT 0.00;
  END IF;
END $$;

-- 6. Inserir categorias padrão
INSERT INTO product_categories (name) VALUES
  ('Alimentação'),
  ('Bebidas'),
  ('Medicamentos'),
  ('Diversos'),
  ('Lanche'),
  ('Pizza'),
  ('Açaí'),
  ('Farmácia'),
  ('Supermercado'),
  ('Padaria')
ON CONFLICT (name) DO NOTHING;

-- 7. Habilitar RLS nas novas tabelas
ALTER TABLE commerces ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- 8. Políticas para commerces
DROP POLICY IF EXISTS "Comerciantes podem ver seu próprio comércio" ON commerces;
CREATE POLICY "Comerciantes podem ver seu próprio comércio"
  ON commerces
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Comerciantes podem atualizar seu próprio comércio" ON commerces;
CREATE POLICY "Comerciantes podem atualizar seu próprio comércio"
  ON commerces
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Comerciantes podem inserir seu próprio comércio" ON commerces;
CREATE POLICY "Comerciantes podem inserir seu próprio comércio"
  ON commerces
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins têm acesso total aos comércios" ON commerces;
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

-- 9. Políticas para product_categories
DROP POLICY IF EXISTS "Todos podem ver categorias ativas" ON product_categories;
CREATE POLICY "Todos podem ver categorias ativas"
  ON product_categories
  FOR SELECT
  TO authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Admins podem gerenciar categorias" ON product_categories;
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

-- 10. Políticas para products
DROP POLICY IF EXISTS "Comerciantes podem ver seus próprios produtos" ON products;
CREATE POLICY "Comerciantes podem ver seus próprios produtos"
  ON products
  FOR SELECT
  TO authenticated
  USING (
    commerce_id IN (
      SELECT id FROM commerces WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Comerciantes podem gerenciar seus próprios produtos" ON products;
CREATE POLICY "Comerciantes podem gerenciar seus próprios produtos"
  ON products
  FOR ALL
  TO authenticated
  USING (
    commerce_id IN (
      SELECT id FROM commerces WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins têm acesso total aos produtos" ON products;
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

-- 11. Políticas para pedidos (comerciantes podem ver pedidos do seu comércio)
DROP POLICY IF EXISTS "Comerciantes podem ver pedidos do seu comércio" ON pedidos;
CREATE POLICY "Comerciantes podem ver pedidos do seu comércio"
  ON pedidos
  FOR SELECT
  TO authenticated
  USING (
    commerce_id IN (
      SELECT id FROM commerces WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Comerciantes podem atualizar pedidos do seu comércio" ON pedidos;
CREATE POLICY "Comerciantes podem atualizar pedidos do seu comércio"
  ON pedidos
  FOR UPDATE
  TO authenticated
  USING (
    commerce_id IN (
      SELECT id FROM commerces WHERE user_id = auth.uid()
    )
  );

-- 12. Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 13. Triggers para updated_at
DROP TRIGGER IF EXISTS update_commerces_updated_at ON commerces;
CREATE TRIGGER update_commerces_updated_at 
  BEFORE UPDATE ON commerces 
  FOR EACH ROW 
  EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at 
  BEFORE UPDATE ON products 
  FOR EACH ROW 
  EXECUTE PROCEDURE update_updated_at_column();

-- 14. Função para buscar motoboy mais próximo (simulação)
CREATE OR REPLACE FUNCTION find_nearest_motoboy(
  pickup_lat numeric,
  pickup_lng numeric,
  max_distance_km numeric DEFAULT 10
)
RETURNS uuid AS $$
DECLARE
  nearest_motoboy_id uuid;
BEGIN
  -- Buscar motoboy online mais próximo
  SELECT id INTO nearest_motoboy_id
  FROM motoboys
  WHERE status = 'ONLINE' 
    AND is_active = true 
    AND is_approved = true
    AND current_latitude IS NOT NULL 
    AND current_longitude IS NOT NULL
  ORDER BY (
    -- Cálculo simples de distância (pode ser melhorado com PostGIS)
    SQRT(
      POWER(current_latitude - pickup_lat, 2) + 
      POWER(current_longitude - pickup_lng, 2)
    )
  )
  LIMIT 1;
  
  RETURN nearest_motoboy_id;
END;
$$ LANGUAGE plpgsql;

-- 15. Função para atribuir motoboy automaticamente
CREATE OR REPLACE FUNCTION auto_assign_motoboy()
RETURNS TRIGGER AS $$
DECLARE
  nearest_motoboy_id uuid;
BEGIN
  -- Só atribuir se o status mudou para 'em_andamento' e não tem motoboy
  IF NEW.status = 'em_andamento' AND OLD.status = 'aceito' AND NEW.motoboy_id IS NULL THEN
    -- Buscar motoboy mais próximo
    SELECT find_nearest_motoboy(NEW.pickup_lat, NEW.pickup_lng) INTO nearest_motoboy_id;
    
    IF nearest_motoboy_id IS NOT NULL THEN
      -- Atualizar o pedido com o motoboy
      NEW.motoboy_id = nearest_motoboy_id;
      
      -- Criar assignment
      INSERT INTO order_assignments (pedido_id, motoboy_id, distance_km, response_deadline)
      VALUES (
        NEW.id, 
        nearest_motoboy_id, 
        NEW.distance_km,
        now() + interval '5 minutes'
      );
      
      -- Atualizar status do motoboy
      UPDATE motoboys 
      SET status = 'IN_DELIVERY', last_activity = now()
      WHERE id = nearest_motoboy_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 16. Trigger para atribuição automática de motoboy
DROP TRIGGER IF EXISTS auto_assign_motoboy_trigger ON pedidos;
CREATE TRIGGER auto_assign_motoboy_trigger
  BEFORE UPDATE ON pedidos
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_motoboy();

-- 17. Inserir dados de exemplo para desenvolvimento
DO $$
DECLARE
  admin_user_id uuid;
  comerciante_user_id uuid;
  commerce_id uuid;
  category_id uuid;
BEGIN
  -- Criar usuário admin de exemplo (apenas se não existir)
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
  VALUES (
    gen_random_uuid(),
    'admin@delivery.com',
    crypt('admin123', gen_salt('bf')),
    now(),
    now(),
    now()
  )
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO admin_user_id;
  
  -- Se não conseguiu inserir, buscar o existente
  IF admin_user_id IS NULL THEN
    SELECT id INTO admin_user_id FROM auth.users WHERE email = 'admin@delivery.com';
  END IF;
  
  -- Criar perfil admin
  IF admin_user_id IS NOT NULL THEN
    INSERT INTO user_profiles (id, role, is_active)
    VALUES (admin_user_id, 'admin', true)
    ON CONFLICT (id) DO UPDATE SET role = 'admin';
  END IF;
  
  -- Criar usuário comerciante de exemplo
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
  VALUES (
    gen_random_uuid(),
    'comerciante@delivery.com',
    crypt('comerciante123', gen_salt('bf')),
    now(),
    now(),
    now()
  )
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO comerciante_user_id;
  
  IF comerciante_user_id IS NULL THEN
    SELECT id INTO comerciante_user_id FROM auth.users WHERE email = 'comerciante@delivery.com';
  END IF;
  
  -- Criar perfil comerciante
  IF comerciante_user_id IS NOT NULL THEN
    INSERT INTO user_profiles (id, role, is_active)
    VALUES (comerciante_user_id, 'comerciante', true)
    ON CONFLICT (id) DO UPDATE SET role = 'comerciante';
    
    -- Criar comércio de exemplo
    INSERT INTO commerces (user_id, name, phone, address, category, description)
    VALUES (
      comerciante_user_id,
      'Pizzaria do João',
      '(35) 99999-9999',
      'Rua das Flores, 123 - Centro',
      'Alimentação',
      'A melhor pizzaria da cidade!'
    )
    ON CONFLICT (user_id) DO NOTHING
    RETURNING id INTO commerce_id;
    
    -- Se não conseguiu inserir, buscar o existente
    IF commerce_id IS NULL THEN
      SELECT id INTO commerce_id FROM commerces WHERE user_id = comerciante_user_id;
    END IF;
    
    -- Criar produtos de exemplo
    IF commerce_id IS NOT NULL THEN
      SELECT id INTO category_id FROM product_categories WHERE name = 'Alimentação';
      
      INSERT INTO products (commerce_id, category_id, name, description, price, is_available)
      VALUES 
        (commerce_id, category_id, 'Pizza Margherita', 'Pizza tradicional com molho de tomate, mussarela e manjericão', 35.90, true),
        (commerce_id, category_id, 'Pizza Calabresa', 'Pizza com calabresa, cebola e azeitonas', 38.90, true),
        (commerce_id, category_id, 'Refrigerante 2L', 'Coca-Cola, Pepsi ou Guaraná', 8.50, true)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
END $$;
/*
  # Integração Completa com Backend Existente
  
  Esta migration integra completamente o frontend com o schema do backend fornecido,
  adicionando todas as tabelas e funcionalidades necessárias.
  
  1. Novas tabelas para funcionalidades completas
  2. Dados iniciais necessários
  3. Políticas de segurança (RLS)
  4. Triggers e funções automáticas
*/

-- Inserir métodos de pagamento padrão
INSERT INTO payment_methods (name, code, icon_name) VALUES
  ('Dinheiro', 'cash', 'wallet'),
  ('PIX', 'pix', 'smartphone'),
  ('Cartão de Crédito', 'credit_card', 'credit_card'),
  ('Cartão de Débito', 'debit_card', 'credit_card'),
  ('Transferência Bancária', 'bank_transfer', 'landmark')
ON CONFLICT (code) DO NOTHING;

-- Inserir categorias de produtos padrão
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
  ('Padaria'),
  ('Hamburguer'),
  ('Japonês'),
  ('Italiana'),
  ('Brasileira'),
  ('Doces'),
  ('Sorvetes')
ON CONFLICT (name) DO NOTHING;

-- Inserir cidades disponíveis
INSERT INTO available_cities (name) VALUES
  ('Santa Rita do Sapucaí'),
  ('Pouso Alegre'),
  ('Itajubá'),
  ('Varginha'),
  ('Três Corações')
ON CONFLICT (name) DO NOTHING;

-- Inserir bairros padrão
INSERT INTO neighborhoods (name, city, fixed_price) VALUES
  ('Centro', 'Santa Rita do Sapucaí', 5.00),
  ('Vila Pinheiro', 'Santa Rita do Sapucaí', 6.00),
  ('Jardim das Rosas', 'Santa Rita do Sapucaí', 7.00),
  ('São Sebastião', 'Santa Rita do Sapucaí', 8.00),
  ('Fátima', 'Santa Rita do Sapucaí', 6.50)
ON CONFLICT DO NOTHING;

-- Inserir configuração do sistema
INSERT INTO system_config (base_price, price_per_km, platform_fee, pricing_type) VALUES
  (10.00, 2.50, 1.00, 'per_km')
ON CONFLICT DO NOTHING;

-- Habilitar RLS em todas as tabelas necessárias
ALTER TABLE commerces ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE commerce_payment_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredient_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_ingredients ENABLE ROW LEVEL SECURITY;

-- Políticas para commerces
DROP POLICY IF EXISTS "Comerciantes podem ver seu próprio comércio" ON commerces;
CREATE POLICY "Comerciantes podem ver seu próprio comércio"
  ON commerces FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Comerciantes podem atualizar seu próprio comércio" ON commerces;
CREATE POLICY "Comerciantes podem atualizar seu próprio comércio"
  ON commerces FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Comerciantes podem inserir seu próprio comércio" ON commerces;
CREATE POLICY "Comerciantes podem inserir seu próprio comércio"
  ON commerces FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins têm acesso total aos comércios" ON commerces;
CREATE POLICY "Admins têm acesso total aos comércios"
  ON commerces FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

-- Políticas para products
DROP POLICY IF EXISTS "Comerciantes podem gerenciar seus próprios produtos" ON products;
CREATE POLICY "Comerciantes podem gerenciar seus próprios produtos"
  ON products FOR ALL TO authenticated
  USING (commerce_id IN (SELECT id FROM commerces WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Admins têm acesso total aos produtos" ON products;
CREATE POLICY "Admins têm acesso total aos produtos"
  ON products FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "Clientes podem ver produtos disponíveis" ON products;
CREATE POLICY "Clientes podem ver produtos disponíveis"
  ON products FOR SELECT TO authenticated
  USING (is_available = true);

-- Políticas para product_categories
DROP POLICY IF EXISTS "Todos podem ver categorias ativas" ON product_categories;
CREATE POLICY "Todos podem ver categorias ativas"
  ON product_categories FOR SELECT TO authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Admins podem gerenciar categorias" ON product_categories;
CREATE POLICY "Admins podem gerenciar categorias"
  ON product_categories FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

-- Políticas para commerce_payment_config
DROP POLICY IF EXISTS "Comerciantes podem gerenciar configuração de pagamento" ON commerce_payment_config;
CREATE POLICY "Comerciantes podem gerenciar configuração de pagamento"
  ON commerce_payment_config FOR ALL TO authenticated
  USING (commerce_id IN (SELECT id FROM commerces WHERE user_id = auth.uid()));

-- Políticas para cart_items
DROP POLICY IF EXISTS "Clientes podem gerenciar seu próprio carrinho" ON cart_items;
CREATE POLICY "Clientes podem gerenciar seu próprio carrinho"
  ON cart_items FOR ALL TO authenticated
  USING (customer_id IN (SELECT id FROM clientes WHERE user_id = auth.uid()));

-- Políticas para ingredient_items
DROP POLICY IF EXISTS "Comerciantes podem gerenciar seus ingredientes" ON ingredient_items;
CREATE POLICY "Comerciantes podem gerenciar seus ingredientes"
  ON ingredient_items FOR ALL TO authenticated
  USING (commerce_id IN (SELECT id FROM commerces WHERE user_id = auth.uid()));

-- Políticas para product_ingredients
DROP POLICY IF EXISTS "Comerciantes podem gerenciar ingredientes dos produtos" ON product_ingredients;
CREATE POLICY "Comerciantes podem gerenciar ingredientes dos produtos"
  ON product_ingredients FOR ALL TO authenticated
  USING (product_id IN (
    SELECT p.id FROM products p 
    JOIN commerces c ON p.commerce_id = c.id 
    WHERE c.user_id = auth.uid()
  ));

-- Políticas para pedidos (comerciantes podem ver pedidos do seu comércio)
DROP POLICY IF EXISTS "Comerciantes podem ver pedidos do seu comércio" ON pedidos;
CREATE POLICY "Comerciantes podem ver pedidos do seu comércio"
  ON pedidos FOR SELECT TO authenticated
  USING (commerce_id IN (SELECT id FROM commerces WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Comerciantes podem atualizar pedidos do seu comércio" ON pedidos;
CREATE POLICY "Comerciantes podem atualizar pedidos do seu comércio"
  ON pedidos FOR UPDATE TO authenticated
  USING (commerce_id IN (SELECT id FROM commerces WHERE user_id = auth.uid()));

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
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

-- Função para automação de motoboy quando pedido fica pronto
CREATE OR REPLACE FUNCTION auto_request_motoboy_on_ready()
RETURNS TRIGGER AS $$
DECLARE
  commerce_config jsonb;
  auto_request boolean;
  delay_minutes integer;
BEGIN
  -- Verificar se status mudou para 'pronto'
  IF NEW.status = 'pronto' AND OLD.status != 'pronto' THEN
    -- Buscar configuração do comércio
    SELECT delivery_config INTO commerce_config
    FROM commerces 
    WHERE id = NEW.commerce_id;
    
    -- Verificar se automação está ativada
    auto_request := COALESCE((commerce_config->>'auto_request_motoboy')::boolean, false);
    delay_minutes := COALESCE((commerce_config->>'request_delay_minutes')::integer, 0);
    
    IF auto_request THEN
      -- Atualizar timestamps
      NEW.ready_at := now();
      NEW.motoboy_requested_at := now() + (delay_minutes || ' minutes')::interval;
      
      -- Criar log de automação
      INSERT INTO delivery_automation_logs (
        order_id, 
        commerce_id, 
        action, 
        status, 
        details
      ) VALUES (
        NEW.id,
        NEW.commerce_id,
        'auto_request',
        'success',
        jsonb_build_object('delay_minutes', delay_minutes)
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para automação de motoboy
DROP TRIGGER IF EXISTS auto_request_motoboy_trigger ON pedidos;
CREATE TRIGGER auto_request_motoboy_trigger
  BEFORE UPDATE ON pedidos
  FOR EACH ROW
  EXECUTE FUNCTION auto_request_motoboy_on_ready();

-- Criar usuários de exemplo para desenvolvimento
DO $$
DECLARE
  admin_user_id uuid;
  comerciante_user_id uuid;
  cliente_user_id uuid;
  motoboy_user_id uuid;
  commerce_id uuid;
  category_id uuid;
BEGIN
  -- Criar usuário admin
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
  
  IF admin_user_id IS NULL THEN
    SELECT id INTO admin_user_id FROM auth.users WHERE email = 'admin@delivery.com';
  END IF;
  
  IF admin_user_id IS NOT NULL THEN
    INSERT INTO user_profiles (id, role, is_active)
    VALUES (admin_user_id, 'admin', true)
    ON CONFLICT (id) DO UPDATE SET role = 'admin';
  END IF;
  
  -- Criar usuário comerciante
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
  
  IF comerciante_user_id IS NOT NULL THEN
    INSERT INTO user_profiles (id, role, is_active)
    VALUES (comerciante_user_id, 'comerciante', true)
    ON CONFLICT (id) DO UPDATE SET role = 'comerciante';
    
    -- Criar comércio de exemplo
    INSERT INTO commerces (user_id, name, phone, address, category, description, is_active)
    VALUES (
      comerciante_user_id,
      'Pizzaria do João',
      '(35) 99999-9999',
      'Rua das Flores, 123 - Centro',
      'Alimentação',
      'A melhor pizzaria da cidade!',
      true
    )
    ON CONFLICT (user_id) DO NOTHING
    RETURNING id INTO commerce_id;
    
    IF commerce_id IS NULL THEN
      SELECT id INTO commerce_id FROM commerces WHERE user_id = comerciante_user_id;
    END IF;
    
    -- Criar produtos de exemplo
    IF commerce_id IS NOT NULL THEN
      SELECT id INTO category_id FROM product_categories WHERE name = 'Pizza';
      
      INSERT INTO products (commerce_id, category_id, name, description, price, is_available)
      VALUES 
        (commerce_id, category_id, 'Pizza Margherita', 'Pizza tradicional com molho de tomate, mussarela e manjericão', 35.90, true),
        (commerce_id, category_id, 'Pizza Calabresa', 'Pizza com calabresa, cebola e azeitonas', 38.90, true),
        (commerce_id, category_id, 'Pizza Portuguesa', 'Pizza com presunto, ovos, cebola e azeitonas', 42.90, true)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
  
  -- Criar usuário cliente
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
  VALUES (
    gen_random_uuid(),
    'cliente@delivery.com',
    crypt('cliente123', gen_salt('bf')),
    now(),
    now(),
    now()
  )
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO cliente_user_id;
  
  IF cliente_user_id IS NULL THEN
    SELECT id INTO cliente_user_id FROM auth.users WHERE email = 'cliente@delivery.com';
  END IF;
  
  IF cliente_user_id IS NOT NULL THEN
    INSERT INTO user_profiles (id, role, is_active)
    VALUES (cliente_user_id, 'cliente', true)
    ON CONFLICT (id) DO UPDATE SET role = 'cliente';
    
    INSERT INTO clientes (user_id, name, phone, address, city)
    VALUES (
      cliente_user_id,
      'João Silva',
      '(35) 98888-8888',
      'Rua das Palmeiras, 456 - Centro',
      'Santa Rita do Sapucaí'
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  
  -- Criar usuário motoboy
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
  VALUES (
    gen_random_uuid(),
    'motoboy@delivery.com',
    crypt('motoboy123', gen_salt('bf')),
    now(),
    now(),
    now()
  )
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO motoboy_user_id;
  
  IF motoboy_user_id IS NULL THEN
    SELECT id INTO motoboy_user_id FROM auth.users WHERE email = 'motoboy@delivery.com';
  END IF;
  
  IF motoboy_user_id IS NOT NULL THEN
    INSERT INTO user_profiles (id, role, is_active)
    VALUES (motoboy_user_id, 'motoboy', true)
    ON CONFLICT (id) DO UPDATE SET role = 'motoboy';
    
    INSERT INTO motoboys (
      user_id, name, phone, vehicle_type, license_plate, 
      is_active, is_approved, status, profile_completed
    )
    VALUES (
      motoboy_user_id,
      'Carlos Entregador',
      '(35) 97777-7777',
      'moto',
      'ABC-1234',
      true,
      true,
      'ONLINE',
      true
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
END $$;
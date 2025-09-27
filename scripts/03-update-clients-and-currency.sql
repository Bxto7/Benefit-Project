-- Update existing clients and add new specific clients
-- Adding specific clients requested by user

-- Update existing client
UPDATE users SET 
  first_name = 'Alex', 
  last_name = 'Cueva Ricse',
  email = 'alex.cueva@gmail.com'
WHERE email = 'client@benefit.com';

-- Add additional specific clients
INSERT INTO users (email, password_hash, first_name, last_name, role, status, phone, date_of_birth, address) VALUES
('carlos.tovar@gmail.com', '$2b$10$example_hash_here', 'Carlos', 'Tovar Sanchez', 'client', 'active', '+51 987654321', '1990-05-15', 'Lima, Perú'),
('william.rojas@gmail.com', '$2b$10$example_hash_here', 'William Mikeiel', 'Rojas Peña', 'client', 'active', '+51 987654322', '1988-08-22', 'Lima, Perú');

-- Update membership plans prices to soles (S/)
UPDATE membership_plans SET 
  price = 89.99,
  name = 'Básico',
  description = 'Acceso a equipos de gimnasio e instalaciones básicas'
WHERE name = 'Basic';

UPDATE membership_plans SET 
  price = 179.99,
  name = 'Premium',
  description = 'Acceso completo con sesiones de entrenamiento personal'
WHERE name = 'Premium';

UPDATE membership_plans SET 
  price = 299.99,
  name = 'VIP',
  description = 'Membresía todo incluido con servicios ilimitados'
WHERE name = 'VIP';

-- Update store products prices to soles
UPDATE store_products SET 
  price = 139.99,
  name = 'Proteína Whey en Polvo',
  description = 'Proteína whey de alta calidad para construcción muscular'
WHERE name = 'Whey Protein Powder';

UPDATE store_products SET 
  price = 74.99,
  name = 'Creatina Monohidrato',
  description = 'Creatina pura para fuerza y potencia'
WHERE name = 'Creatine Monohydrate';

UPDATE store_products SET 
  price = 59.99,
  name = 'Set de Bandas de Resistencia',
  description = 'Set completo de bandas de resistencia para entrenamientos en casa'
WHERE name = 'Resistance Bands Set';

UPDATE store_products SET 
  price = 47.99,
  name = 'Polo de Gimnasio',
  description = 'Polo cómodo para entrenamientos'
WHERE name = 'Gym T-Shirt';

UPDATE store_products SET 
  price = 38.99,
  name = 'Botella de Agua',
  description = 'Botella deportiva libre de BPA'
WHERE name = 'Water Bottle';

-- Add memberships for the new clients
INSERT INTO memberships (user_id, plan_id, start_date, end_date, status, payment_status) VALUES
((SELECT id FROM users WHERE email = 'alex.cueva@gmail.com'), 2, '2024-01-01', '2024-12-31', 'active', 'paid'),
((SELECT id FROM users WHERE email = 'carlos.tovar@gmail.com'), 1, '2024-02-01', '2024-12-31', 'active', 'paid'),
((SELECT id FROM users WHERE email = 'william.rojas@gmail.com'), 3, '2024-01-15', '2024-12-31', 'active', 'paid');

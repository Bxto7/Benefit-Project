-- BENEFIT Gym Management System - Initial Data for MySQL
USE benefit_gym;

-- Insert membership plans (precios en soles)
INSERT INTO membership_plans (name, description, price, duration_months, features) VALUES
('Plan Básico', 'Acceso al gimnasio en horarios regulares', 89.00, 1, '["Acceso al gimnasio", "Vestuarios", "Duchas"]'),
('Plan Premium', 'Acceso completo + clases grupales', 149.00, 1, '["Acceso 24/7", "Clases grupales", "Vestuarios", "Duchas", "Sauna"]'),
('Plan VIP', 'Acceso completo + entrenador personal', 249.00, 1, '["Acceso 24/7", "Entrenador personal", "Clases grupales", "Vestuarios", "Duchas", "Sauna", "Nutricionista"]');

-- Insert admin user (password: admin123)
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status) VALUES
('admin@benefit.com', '$2b$10$toSAq61aF6xd/g02XzLzSeeUTHvNcnPwUi9Umzan7H9WcGxLdeEm6', 'Admin', 'BENEFIT', '+51987654321', 'admin', 'active');

-- Insert trainer (password: trainer123)
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status) VALUES
('trainer@benefit.com', '$2b$10$rQZ9QmZ9QmZ9QmZ9QmZ9Qu', 'Carlos', 'Trainer', '+51987654322', 'trainer', 'active');

-- Insert the specific clients requested
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status) VALUES
('alex.cueva@email.com', '$2b$10$rQZ9QmZ9QmZ9QmZ9QmZ9Qu', 'Alex', 'Cueva Ricse', '+51987654323', 'client', 'active'),
('carlos.tovar@email.com', '$2b$10$rQZ9QmZ9QmZ9QmZ9QmZ9Qu', 'Carlos', 'Tovar Sanchez', '+51987654324', 'client', 'active'),
('william.rojas@email.com', '$2b$10$rQZ9QmZ9QmZ9QmZ9QmZ9Qu', 'William Mikeiel', 'Rojas Peña', '+51987654325', 'client', 'active');

-- Insert active memberships for the clients
INSERT INTO user_memberships (user_id, membership_plan_id, start_date, end_date, status, payment_status) VALUES
(3, 2, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH), 'active', 'paid'),
(4, 1, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH), 'active', 'paid'),
(5, 3, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH), 'active', 'paid');

-- Insert store categories
INSERT INTO store_categories (name, description) VALUES
('Suplementos', 'Proteínas, vitaminas y suplementos deportivos'),
('Ropa Deportiva', 'Ropa y accesorios para entrenar'),
('Equipos', 'Equipos y accesorios de gimnasio');

-- Insert some store products (precios en soles)
INSERT INTO store_products (category_id, name, description, price, stock_quantity) VALUES
(1, 'Proteína Whey 2kg', 'Proteína de suero de leche sabor chocolate', 189.00, 25),
(1, 'Creatina 300g', 'Creatina monohidrato pura', 79.00, 30),
(2, 'Camiseta Deportiva', 'Camiseta dry-fit para entrenar', 45.00, 50),
(2, 'Short Deportivo', 'Short cómodo para entrenar', 39.00, 40),
(3, 'Guantes de Gimnasio', 'Guantes antideslizantes', 29.00, 20);

-- Insert facilities
INSERT INTO facilities (name, description, capacity, hourly_rate) VALUES
('Sala de Pesas', 'Área principal con máquinas y pesas libres', 30, 0.00),
('Sala de Cardio', 'Área con máquinas cardiovasculares', 20, 0.00),
('Sala de Clases', 'Sala para clases grupales y yoga', 25, 15.00),
('Cancha de Squash', 'Cancha privada de squash', 2, 25.00);

-- Insert workout routines
INSERT INTO workout_routines (name, description, difficulty_level, duration_minutes, target_muscle_groups, instructions, created_by) VALUES
('Rutina Principiante', 'Rutina básica para comenzar en el gimnasio', 'beginner', 45, '["pecho", "espalda", "piernas"]', 'Rutina de cuerpo completo para principiantes', 2),
('Rutina Intermedia', 'Rutina para usuarios con experiencia', 'intermediate', 60, '["pecho", "espalda", "hombros", "brazos", "piernas"]', 'Rutina dividida por grupos musculares', 2),
('Rutina Avanzada', 'Rutina intensiva para usuarios experimentados', 'advanced', 90, '["pecho", "espalda", "hombros", "brazos", "piernas", "core"]', 'Rutina de alta intensidad', 2);

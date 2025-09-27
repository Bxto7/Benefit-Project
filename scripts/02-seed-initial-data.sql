-- Seed initial data for BENEFIT Gym Management System

-- Insert default admin user
INSERT INTO users (email, password_hash, first_name, last_name, role, status) VALUES
('admin@benefit.com', '$2b$10$example_hash_here', 'Admin', 'User', 'admin', 'active'),
('trainer@benefit.com', '$2b$10$example_hash_here', 'John', 'Trainer', 'trainer', 'active'),
('client@benefit.com', '$2b$10$example_hash_here', 'Jane', 'Client', 'client', 'active');

-- Insert membership plans
INSERT INTO membership_plans (name, description, price, duration_months, features) VALUES
('Basic', 'Access to gym equipment and basic facilities', 29.99, 1, '["Gym Access", "Locker Room", "Basic Support"]'),
('Premium', 'Full access with personal training sessions', 59.99, 1, '["Gym Access", "Locker Room", "2 PT Sessions", "Group Classes", "Nutrition Consultation"]'),
('VIP', 'All-inclusive membership with unlimited services', 99.99, 1, '["Unlimited Gym Access", "Unlimited PT Sessions", "All Group Classes", "Nutrition Plan", "Massage Therapy", "Priority Booking"]');

-- Insert store categories
INSERT INTO store_categories (name, description) VALUES
('Supplements', 'Protein powders, vitamins, and nutritional supplements'),
('Equipment', 'Gym equipment and accessories'),
('Apparel', 'Workout clothes and accessories'),
('Accessories', 'Water bottles, towels, and other gym accessories');

-- Insert sample products
INSERT INTO store_products (category_id, name, description, price, stock_quantity) VALUES
(1, 'Whey Protein Powder', 'High-quality whey protein for muscle building', 45.99, 50),
(1, 'Creatine Monohydrate', 'Pure creatine for strength and power', 24.99, 30),
(2, 'Resistance Bands Set', 'Complete set of resistance bands for home workouts', 19.99, 25),
(3, 'Gym T-Shirt', 'Comfortable workout t-shirt', 15.99, 100),
(4, 'Water Bottle', 'BPA-free sports water bottle', 12.99, 75);

-- Insert facilities
INSERT INTO facilities (name, description, capacity, hourly_rate) VALUES
('Main Gym Floor', 'Open gym with all equipment', 50, 0.00),
('Group Class Studio', 'Studio for group fitness classes', 20, 25.00),
('Personal Training Room', 'Private room for personal training', 2, 40.00),
('Cardio Zone', 'Dedicated cardio equipment area', 30, 0.00);

-- Insert sample workout routines
INSERT INTO workout_routines (name, description, difficulty_level, duration_minutes, target_muscle_groups, equipment_needed, instructions, created_by) VALUES
('Beginner Full Body', 'Complete full body workout for beginners', 'beginner', 45, '["Full Body"]', '["Dumbbells", "Bench"]', 'Start with light weights and focus on form. Complete 3 sets of each exercise with 12-15 reps.', 2),
('Advanced Chest & Triceps', 'Intensive chest and triceps workout', 'advanced', 60, '["Chest", "Triceps"]', '["Barbell", "Dumbbells", "Cable Machine"]', 'Heavy compound movements followed by isolation exercises. 4-5 sets of 6-10 reps.', 2);

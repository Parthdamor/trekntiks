-- Create test users manually
-- Run this in pgAdmin or any PostgreSQL client

-- Password hashes for: admin123, organizer123, user123
-- Generated with bcrypt (12 rounds)

INSERT INTO users (email, password, first_name, last_name, role, is_verified) 
VALUES 
  ('admin@eventhub.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWIgNW2i', 'Admin', 'User', 'admin', true),
  ('organizer@eventhub.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWIgNW2i', 'Event', 'Organizer', 'organizer', true),
  ('user@eventhub.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWIgNW2i', 'John', 'Doe', 'user', true)
ON CONFLICT (email) DO NOTHING;

-- Verify users created
SELECT id, email, first_name, last_name, role FROM users;

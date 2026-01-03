-- PostgreSQL Database Setup Script
-- Run this script to create the database and user

-- Connect to PostgreSQL as superuser (postgres) and run these commands:

-- Create database
CREATE DATABASE eventhub_db;

-- Create user (optional - you can use existing postgres user)
CREATE USER eventhub_user WITH PASSWORD 'eventhub_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE eventhub_db TO eventhub_user;

-- Connect to the eventhub_db database
\c eventhub_db;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO eventhub_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO eventhub_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO eventhub_user;

-- Enable UUID extension (if needed in future)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Show success message
SELECT 'Database setup completed successfully!' as status;
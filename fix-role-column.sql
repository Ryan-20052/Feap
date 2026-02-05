-- Fix role column in users table
USE feap_ecommerce;

-- Check if column exists, if not add it
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'USER';

-- Update existing users with correct roles
UPDATE users SET role = 'ADMIN' WHERE username = 'admin';
UPDATE users SET role = 'MANAGER' WHERE username = 'manager';
UPDATE users SET role = 'USER' WHERE username = 'testuser';

-- Verify the changes
SELECT id, username, email, role, status FROM users;

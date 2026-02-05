-- Fix user roles in database
USE feap_ecommerce;

-- Delete existing role assignments
DELETE FROM user_roles;

-- Re-insert role assignments
INSERT INTO user_roles (user_id, role_id) VALUES 
(1, 3), -- admin has ADMIN role
(2, 2), -- manager has MANAGER role  
(3, 1); -- testuser has USER role

-- Verify the data
SELECT u.id, u.username, r.id as role_id, r.name as role_name
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
ORDER BY u.id;

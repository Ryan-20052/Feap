# Fix Admin Roles - Hướng dẫn

## Vấn đề
Backend trả về `roles: []` khi login admin, nên frontend không nhận diện được quyền admin.

## Giải pháp

### Cách 1: Chạy SQL trực tiếp trong MySQL Workbench

1. Mở MySQL Workbench
2. Connect vào database `feap_ecommerce`
3. Chạy các câu lệnh SQL sau:

```sql
-- Xóa role assignments cũ
DELETE FROM user_roles;

-- Thêm lại role assignments
INSERT INTO user_roles (user_id, role_id) VALUES 
(1, 3), -- admin has ADMIN role
(2, 2), -- manager has MANAGER role  
(3, 1); -- testuser has USER role

-- Kiểm tra kết quả
SELECT u.id, u.username, r.id as role_id, r.name as role_name
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
ORDER BY u.id;
```

### Cách 2: Restart MySQL service

Nếu cách 1 không work, thử restart MySQL:

1. Mở Services (Win + R → services.msc)
2. Tìm "MySQL80" 
3. Right-click → Restart

Sau đó chạy lại SQL ở Cách 1.

### Cách 3: Drop và recreate database

```sql
DROP DATABASE feap_ecommerce;
CREATE DATABASE feap_ecommerce;
```

Sau đó restart backend để Spring Boot tự động chạy lại `data.sql`.

## Kiểm tra

Sau khi fix, test bằng cách:

1. Gọi API debug: `http://localhost:8080/api/auth/debug/user/admin`
2. Kết quả phải hiển thị: `Roles: 1` và `Role: ROLE_ADMIN`
3. Login lại với admin/admin123
4. Truy cập `http://localhost:3001/admin` - phải vào được

## Điều kiện để vào /admin

```typescript
const hasAdminAccess = user?.roles?.some(role => 
  role.name === 'ROLE_ADMIN' || role.name === 'ROLE_MANAGER'
);
```

User phải có ít nhất 1 trong 2 roles: `ROLE_ADMIN` hoặc `ROLE_MANAGER`

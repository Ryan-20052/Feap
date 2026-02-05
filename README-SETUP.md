# FEAP E-commerce - Hướng dẫn cài đặt và chạy dự án

## 🚀 Yêu cầu hệ thống

- **Java 21+** (đã có ✅)
- **Node.js 18+** 
- **MySQL 8.0+**
- **Maven 3.8+**

## 📋 Cài đặt từng bước

### 1. Cài đặt Node.js
```bash
# Tải và cài đặt Node.js từ: https://nodejs.org/
# Hoặc sử dụng Chocolatey:
choco install nodejs

# Kiểm tra cài đặt
node --version
npm --version
```

### 2. Cài đặt Maven
```bash
# Tải Maven từ: https://maven.apache.org/download.cgi
# Hoặc sử dụng Chocolatey:
choco install maven

# Kiểm tra cài đặt
mvn --version
```

### 3. Cài đặt MySQL
```bash
# Tải và cài đặt MySQL từ: https://dev.mysql.com/downloads/mysql/
# Hoặc sử dụng XAMPP: https://www.apachefriends.org/

# Tạo database
CREATE DATABASE feap_ecommerce;
```

### 4. Cấu hình Database
Cập nhật file `src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/feap_ecommerce?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
    username: root  # Thay đổi theo cấu hình của bạn
    password: password  # Thay đổi theo cấu hình của bạn
```

## 🏃‍♂️ Chạy dự án

### Cách 1: Sử dụng script tự động
```bash
# Chạy file start-dev.bat
start-dev.bat
```

### Cách 2: Chạy thủ công

#### Backend (Spring Boot):
```bash
# Trong thư mục gốc
mvn clean install
mvn spring-boot:run
```

#### Frontend (Next.js):
```bash
# Trong thư mục frontend
cd frontend
npm install
npm run dev
```

## 🌐 Truy cập ứng dụng

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **API Documentation**: http://localhost:8080/api/swagger-ui.html

## 👤 Tài khoản demo

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Manager | manager | manager123 |
| User | testuser | user123 |

## 🔧 Cấu hình VNPay (Tùy chọn)

Để test thanh toán VNPay, cập nhật trong `application.yml`:
```yaml
vnpay:
  tmn-code: YOUR_TMN_CODE
  hash-secret: YOUR_HASH_SECRET
```

## 📱 Tính năng chính

### ✅ Đã hoàn thành:
- 🔐 Authentication & Authorization (JWT + RBAC)
- 🛍️ Product Management với variants
- 🛒 Shopping Cart & Checkout
- 📦 Order Management với inventory control
- 💳 VNPay Payment Integration
- 📊 Admin Dashboard
- 🎨 Responsive UI với Tailwind CSS
- 📱 Mobile-first design

### 🔄 API Endpoints chính:

#### Public APIs:
- `GET /api/products` - Danh sách sản phẩm
- `GET /api/products/{slug}` - Chi tiết sản phẩm
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký

#### User APIs (Cần JWT):
- `GET /api/orders/my` - Đơn hàng của tôi
- `POST /api/orders` - Tạo đơn hàng
- `PUT /api/orders/{id}/cancel` - Hủy đơn hàng

#### Admin APIs:
- `GET /api/admin/dashboard/stats` - Thống kê
- `GET /api/admin/orders` - Quản lý đơn hàng
- `PUT /api/admin/orders/{id}/status` - Cập nhật trạng thái

## 🐛 Troubleshooting

### Lỗi thường gặp:

1. **Port 8080 đã được sử dụng**
   ```bash
   # Thay đổi port trong application.yml
   server:
     port: 8081
   ```

2. **Không kết nối được MySQL**
   ```bash
   # Kiểm tra MySQL đã chạy
   net start mysql
   
   # Kiểm tra thông tin kết nối trong application.yml
   ```

3. **Frontend không load được**
   ```bash
   # Xóa node_modules và cài lại
   cd frontend
   rm -rf node_modules
   npm install
   npm run dev
   ```

## 🚀 Deploy Production

### Backend:
```bash
mvn clean package
# Deploy file target/feap-ecommerce-1.0.0.war
```

### Frontend:
```bash
cd frontend
npm run build
npm start
```

### Docker:
```bash
docker-compose up -d
```

## 📞 Hỗ trợ

Nếu gặp vấn đề, vui lòng:
1. Kiểm tra log trong console
2. Đảm bảo tất cả services đang chạy
3. Kiểm tra cấu hình database
4. Liên hệ team phát triển

---

**FEAP Team** - Fast and Cheap E-commerce Platform
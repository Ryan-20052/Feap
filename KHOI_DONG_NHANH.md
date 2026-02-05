# Khởi Động Nhanh - FEAP E-commerce

## 🚀 Cách Nhanh Nhất (1 lệnh)

```bash
start-dev.bat
```

Lệnh này sẽ tự động:
- ✅ Kiểm tra Java & Node.js
- ✅ Khởi động MySQL
- ✅ Install dependencies (nếu cần)
- ✅ Chạy Backend (port 8080)
- ✅ Chạy Frontend (port 3001)

## 📋 Sau Khi Chạy

Bạn sẽ thấy 3 cửa sổ:

1. **Cửa sổ chính** - Hiển thị thông tin
2. **FEAP Backend** - Spring Boot logs
3. **FEAP Frontend** - Next.js logs

## 🌐 Truy Cập

- **Frontend:** http://localhost:3001
- **Backend API:** http://localhost:8080/api
- **Swagger (nếu có):** http://localhost:8080/api/swagger-ui.html

## ⏹️ Dừng Services

Trong cửa sổ chính, nhấn **bất kỳ phím nào** để dừng tất cả services.

## 🔧 Khởi Động Thủ Công (Nếu Cần)

### Backend
```bash
mvn spring-boot:run
```

### Frontend
```bash
cd frontend
npm run dev
```

## ⚠️ Lỗi Thường Gặp

### Lỗi: "Port already in use"

**Backend (8080):**
```bash
# Tìm process đang dùng port 8080
netstat -ano | findstr :8080

# Kill process (thay PID bằng số tìm được)
taskkill /PID <PID> /F
```

**Frontend (3001):**
```bash
# Tìm process đang dùng port 3001
netstat -ano | findstr :3001

# Kill process
taskkill /PID <PID> /F
```

### Lỗi: "MySQL not running"

```bash
# Khởi động MySQL
net start mysql

# Hoặc dùng XAMPP Control Panel
```

### Lỗi: "Java not found"

Cài đặt Java 21:
- Download: https://adoptium.net/
- Chọn: JDK 21 (LTS)

### Lỗi: "Node not found"

Cài đặt Node.js:
- Download: https://nodejs.org/
- Chọn: LTS version (18+)

## 🔄 Rebuild Sau Khi Sửa Code

### Backend (Java)
```bash
# Dừng backend (Ctrl+C trong cửa sổ backend)
# Rebuild
mvn clean package -DskipTests
# Chạy lại
mvn spring-boot:run
```

### Frontend (TypeScript/React)
Không cần rebuild, Next.js tự động hot reload!

## 📊 Kiểm Tra Services

### Backend
```bash
curl http://localhost:8080/api/actuator/health
```

Hoặc mở browser: http://localhost:8080/api/actuator/health

### Frontend
Mở browser: http://localhost:3001

## 🎯 Quick Start Workflow

```bash
# 1. Khởi động
start-dev.bat

# 2. Đợi 10-15 giây

# 3. Mở browser
http://localhost:3001

# 4. Test thanh toán VNPay
# - Đăng ký/Đăng nhập
# - Thêm sản phẩm vào giỏ
# - Checkout
# - Chọn VNPay
# - Thanh toán

# 5. Xem logs trong cửa sổ backend để debug
```

## 💡 Tips

1. **Xem logs backend:** Nhìn vào cửa sổ "FEAP Backend"
2. **Xem logs frontend:** Nhìn vào cửa sổ "FEAP Frontend"
3. **Debug VNPay:** Xem logs backend khi thanh toán
4. **Hot reload:** Sửa code frontend → tự động reload
5. **Restart backend:** Sửa code Java → Ctrl+C → `mvn spring-boot:run`

## 🆘 Cần Giúp?

Xem các file hướng dẫn:
- `HUONG_DAN_TEST_VNPAY.md` - Test VNPay
- `VNPAY_QUICK_FIX.md` - Fix lỗi VNPay nhanh
- `README-SETUP.md` - Setup chi tiết

---

**Thời gian khởi động:** 10-15 giây  
**Dễ dàng:** ⭐⭐⭐⭐⭐

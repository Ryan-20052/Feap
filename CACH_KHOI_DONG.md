# Các Cách Khởi Động FEAP E-commerce

## 🥇 Cách 1: Tự Động (Khuyên Dùng)

```bash
start-dev.bat
```

**Ưu điểm:**
- ✅ Chỉ 1 lệnh
- ✅ Tự động kiểm tra dependencies
- ✅ Tự động khởi động MySQL
- ✅ Mở 2 cửa sổ riêng cho backend/frontend
- ✅ Dễ dừng (nhấn phím bất kỳ)

**Nhược điểm:**
- ❌ Khó debug nếu có lỗi khởi động

---

## 🥈 Cách 2: Thủ Công (2 Terminal)

### Terminal 1 - Backend
```bash
mvn spring-boot:run
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

**Ưu điểm:**
- ✅ Dễ debug
- ✅ Thấy logs rõ ràng
- ✅ Dễ restart từng service

**Nhược điểm:**
- ❌ Phải mở 2 terminal
- ❌ Phải chạy 2 lệnh

---

## 🥉 Cách 3: Chạy File JAR (Production-like)

### Bước 1: Build
```bash
mvn clean package -DskipTests
```

### Bước 2: Chạy Backend
```bash
java -jar target/feap-ecommerce-1.0.0.war
```

### Bước 3: Chạy Frontend (Terminal khác)
```bash
cd frontend
npm run dev
```

**Ưu điểm:**
- ✅ Giống production
- ✅ Nhanh hơn (không compile mỗi lần)
- ✅ Ổn định hơn

**Nhược điểm:**
- ❌ Phải rebuild mỗi khi sửa code Java
- ❌ Mất thời gian build

---

## 🔧 Cách 4: Docker (Nếu Có)

```bash
docker-compose up
```

**Ưu điểm:**
- ✅ Môi trường đồng nhất
- ✅ Dễ deploy
- ✅ Không cần cài Java/Node local

**Nhược điểm:**
- ❌ Cần cài Docker
- ❌ Chậm hơn khi develop
- ❌ Khó debug

---

## 📊 So Sánh

| Cách | Lệnh | Thời Gian | Dễ Dùng | Debug | Khuyên Dùng |
|------|------|-----------|---------|-------|-------------|
| **start-dev.bat** | 1 | 10-15s | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ✅ Dev |
| **Thủ công** | 2 | 10-15s | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ✅ Debug |
| **JAR file** | 3 | 20-30s | ⭐⭐⭐ | ⭐⭐⭐ | ✅ Test |
| **Docker** | 1 | 30-60s | ⭐⭐⭐⭐ | ⭐⭐ | ✅ Deploy |

---

## 🎯 Khi Nào Dùng Cách Nào?

### Dùng `start-dev.bat` khi:
- ✅ Bắt đầu làm việc hàng ngày
- ✅ Muốn nhanh chóng test
- ✅ Không cần debug chi tiết

### Dùng Thủ Công khi:
- ✅ Đang debug lỗi
- ✅ Cần xem logs chi tiết
- ✅ Chỉ muốn chạy backend hoặc frontend

### Dùng JAR file khi:
- ✅ Test trước khi deploy
- ✅ Demo cho khách hàng
- ✅ Không sửa code Java

### Dùng Docker khi:
- ✅ Deploy lên server
- ✅ Chia sẻ với team
- ✅ CI/CD pipeline

---

## 💡 Tips

### Khởi Động Nhanh Nhất
```bash
# Nếu đã chạy lần đầu và dependencies đã install
start-dev.bat
```

### Debug Lỗi Khởi Động
```bash
# Terminal 1
mvn spring-boot:run

# Xem lỗi backend, fix, rồi mới chạy frontend
# Terminal 2
cd frontend
npm run dev
```

### Test Production Build
```bash
# Build backend
mvn clean package -DskipTests

# Build frontend
cd frontend
npm run build
npm start

# Backend
java -jar target/feap-ecommerce-1.0.0.war
```

---

## 🔄 Workflow Hàng Ngày

```bash
# Sáng: Khởi động
start-dev.bat

# Làm việc: Sửa code
# - Frontend: Tự động reload
# - Backend: Ctrl+C → mvn spring-boot:run

# Chiều: Test VNPay
# Xem logs trong cửa sổ backend

# Tối: Dừng
# Nhấn phím bất kỳ trong cửa sổ chính
```

---

## 🆘 Troubleshooting

### start-dev.bat không chạy?
```bash
# Chạy thủ công để xem lỗi
mvn spring-boot:run
```

### Port bị chiếm?
```bash
# Kill process
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### MySQL không chạy?
```bash
net start mysql
```

---

**Khuyến nghị:** Dùng `start-dev.bat` cho dev hàng ngày, chuyển sang thủ công khi cần debug!

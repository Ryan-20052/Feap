# HƯỚNG DẪN TEST MANUAL - TRANG MANAGER

## 🧪 TEST CHECKLIST

### ✅ Bước 1: Kiểm tra Backend đang chạy

Mở browser và vào:
```
http://localhost:8081/api/manager/dashboard/stats
```

**Kết quả mong đợi**:
- Nếu chưa đăng nhập: `401 Unauthorized` hoặc `403 Forbidden`
- Nếu đã đăng nhập: JSON với stats

**Nếu lỗi 404**: Backend chưa compile code mới
→ **Giải pháp**: Restart backend:
```bash
# Stop backend (Ctrl+C)
# Start lại:
mvn spring-boot:run
```

---

### ✅ Bước 2: Kiểm tra Frontend đang chạy

Mở browser và vào:
```
http://localhost:3000
```

**Kết quả mong đợi**: Trang chủ hiển thị bình thường

**Nếu lỗi**: Restart frontend:
```bash
# Stop frontend (Ctrl+C)
# Start lại:
npm run dev
```

---

### ✅ Bước 3: Đăng nhập

1. Vào: `http://localhost:3000/login`
2. Đăng nhập với tài khoản có role **MANAGER** hoặc **ADMIN**

**Nếu chưa có tài khoản MANAGER**:
- Sử dụng tài khoản ADMIN
- Hoặc tạo tài khoản mới với role MANAGER trong database

---

### ✅ Bước 4: Test Manager Dashboard

Vào: `http://localhost:3000/manager/dashboard`

**Kiểm tra**:
- [ ] Trang load thành công (không bị redirect về login)
- [ ] Sidebar hiển thị: Dashboard, Sản phẩm, Đơn hàng
- [ ] Stats cards hiển thị:
  - Thống kê Sản phẩm (4 cards)
  - Thống kê Đơn hàng (4 cards)
  - Thống kê Doanh thu (4 cards)
- [ ] Số liệu hiển thị đúng (không phải 0 tất cả)

**Mở DevTools (F12)**:
- Tab Console: Không có lỗi màu đỏ
- Tab Network: Request `/api/manager/dashboard/stats` trả về 200 OK

**Nếu có lỗi**:
- **401/403**: Chưa đăng nhập hoặc không có quyền
  → Đăng nhập lại với MANAGER/ADMIN
- **404**: Backend chưa có endpoint
  → Restart backend
- **500**: Lỗi server
  → Xem backend logs

---

### ✅ Bước 5: Test Products List

Click "Sản phẩm" trong sidebar hoặc vào:
```
http://localhost:3000/manager/products
```

**Kiểm tra**:
- [ ] Danh sách sản phẩm hiển thị
- [ ] Mỗi sản phẩm có:
  - Hình ảnh
  - Tên sản phẩm
  - Thương hiệu, danh mục
  - Giá
  - Tồn kho
  - Trạng thái (Đang bán / Đã ẩn / Hết hàng)
  - 3 nút: Xem, Sửa, Ẩn/Hiện
- [ ] Ô tìm kiếm hoạt động
- [ ] Dropdown filter hoạt động

**Test Search**:
1. Nhập "iPhone" vào ô tìm kiếm
2. Danh sách tự động lọc hiển thị các sản phẩm có "iPhone"

**Test Filter**:
1. Chọn "Hết hàng" trong dropdown
2. Chỉ hiển thị sản phẩm có tồn kho = 0

**Test Visibility Toggle**:
1. Tìm 1 sản phẩm đang bán (có icon ✅)
2. Click nút màu đỏ (EyeOff icon)
3. Toast hiển thị "Đã ẩn sản phẩm"
4. Sản phẩm chuyển sang trạng thái "👁️ Đã ẩn"
5. Click nút màu xanh (Eye icon) để hiện lại
6. Toast hiển thị "Đã hiện sản phẩm"

**Mở DevTools**:
- Network: `PATCH /api/manager/products/{id}/visibility` → 200 OK

---

### ✅ Bước 6: Test Stock Management

1. Click nút "Sửa" (Edit icon) trên 1 sản phẩm
2. Trang `/manager/products/[id]` load

**Kiểm tra**:
- [ ] Thông tin sản phẩm hiển thị
- [ ] Danh sách variants hiển thị
- [ ] Mỗi variant có:
  - SKU
  - Biến thể (màu, dung lượng, size)
  - Tồn kho hiện tại
  - Số lượng đã giữ (nếu có)
  - Input để nhập số mới
  - Nút "Cập nhật"

**Test Update Stock**:
1. Chọn 1 variant
2. Nhập số lượng mới (ví dụ: 100)
3. Click "Cập nhật"
4. Toast hiển thị "Đã cập nhật tồn kho"
5. Số lượng trên trang cập nhật

**Verify Database**:
```sql
SELECT * FROM product_variants WHERE id = [variant_id];
-- Kiểm tra stock_quantity đã thay đổi
```

**Mở DevTools**:
- Network: `PATCH /api/manager/variants/{id}/stock` → 200 OK

---

### ✅ Bước 7: Test Orders (Redirect)

Click "Đơn hàng" trong sidebar

**Kết quả mong đợi**:
- Tự động redirect đến `/admin/orders`
- Trang quản lý đơn hàng hiển thị

---

## 🐛 COMMON ERRORS & FIXES

### Error 1: "Cannot find module '@/components/manager/ManagerLayout'"

**Nguyên nhân**: File chưa được tạo hoặc path sai

**Fix**:
```bash
# Kiểm tra file tồn tại
ls frontend/src/components/manager/ManagerLayout.tsx

# Nếu không có, tạo lại file
```

---

### Error 2: "401 Unauthorized" khi gọi API

**Nguyên nhân**: Chưa đăng nhập hoặc token hết hạn

**Fix**:
1. Đăng nhập lại
2. Kiểm tra token:
```javascript
// DevTools Console
console.log(localStorage.getItem('token'));
```

---

### Error 3: "403 Forbidden"

**Nguyên nhân**: User không có role MANAGER hoặc ADMIN

**Fix**:
1. Kiểm tra role của user trong database:
```sql
SELECT u.email, r.name 
FROM users u 
JOIN user_roles ur ON u.id = ur.user_id 
JOIN roles r ON ur.role_id = r.id 
WHERE u.email = 'your_email@example.com';
```

2. Nếu không có role MANAGER, thêm vào:
```sql
-- Tìm user_id và role_id
SELECT id FROM users WHERE email = 'your_email@example.com';
SELECT id FROM roles WHERE name = 'ROLE_MANAGER';

-- Thêm role
INSERT INTO user_roles (user_id, role_id) VALUES (user_id, role_id);
```

---

### Error 4: "404 Not Found" cho API endpoints

**Nguyên nhân**: Backend chưa compile code mới

**Fix**:
```bash
# Stop backend (Ctrl+C trong terminal backend)
# Start lại
mvn spring-boot:run

# Đợi thấy dòng: "Started FeapApplication in X seconds"
```

---

### Error 5: Stats hiển thị toàn 0

**Nguyên nhân**: Database chưa có dữ liệu

**Fix**:
1. Thêm sản phẩm vào database
2. Tạo vài đơn hàng
3. Refresh trang dashboard

---

### Error 6: Products list trống

**Nguyên nhân**: 
- Database chưa có sản phẩm
- API lỗi

**Fix**:
1. Kiểm tra database:
```sql
SELECT COUNT(*) FROM products;
```

2. Kiểm tra API:
```
http://localhost:8081/api/products
```

3. Xem Network tab trong DevTools

---

## 📊 EXPECTED RESULTS

### Dashboard Stats (ví dụ):
```
Tổng sản phẩm: 25
Đang bán: 20
Hết hàng: 3
Đã ẩn: 2

Tổng đơn hàng: 45
Chờ xác nhận: 5
Đang giao: 10
Hoàn thành: 30

Tổng doanh thu: 150,000,000đ
Hôm nay: 5,000,000đ
7 ngày qua: 35,000,000đ
30 ngày qua: 120,000,000đ
```

### Products List:
- Hiển thị 20 sản phẩm/trang
- Search realtime
- Filter realtime
- Toggle visibility hoạt động

### Stock Management:
- Cập nhật thành công
- Toast notification
- Database updated

---

## ✅ FINAL CHECKLIST

- [ ] Backend đang chạy (port 8081)
- [ ] Frontend đang chạy (port 3000)
- [ ] Đã đăng nhập với MANAGER/ADMIN
- [ ] Dashboard hiển thị stats
- [ ] Products list hiển thị
- [ ] Search hoạt động
- [ ] Filter hoạt động
- [ ] Toggle visibility hoạt động
- [ ] Stock update hoạt động
- [ ] Orders redirect hoạt động
- [ ] Không có lỗi trong Console
- [ ] Tất cả API calls trả về 200 OK

---

**Nếu tất cả đều ✅**: TRANG MANAGER HOẠT ĐỘNG HOÀN HẢO! 🎉

**Nếu có lỗi**: Xem phần "Common Errors & Fixes" ở trên hoặc báo lỗi cụ thể để được hỗ trợ.

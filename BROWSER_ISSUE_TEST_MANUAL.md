# ⚠️ BROWSER KHÔNG THỂ CHẠY - HƯỚNG DẪN TEST MANUAL

## 🚫 VẤN ĐỀ

Browser automation không thể chạy trong môi trường hiện tại do lỗi cấu hình Playwright.

## ✅ GIẢI PHÁP: TEST MANUAL

Tôi đã tạo **3 tài liệu hướng dẫn test** để bạn có thể test thủ công:

---

## 📚 TÀI LIỆU HƯỚNG DẪN

### 1. **TEST_MANAGER_MANUAL.md** ⭐ QUAN TRỌNG NHẤT
**Nội dung**: Hướng dẫn test từng bước chi tiết

**Bao gồm**:
- ✅ Checklist đầy đủ cho từng tính năng
- ✅ Hướng dẫn test Dashboard
- ✅ Hướng dẫn test Products Management
- ✅ Hướng dẫn test Stock Management
- ✅ Common Errors & Fixes
- ✅ Expected Results

**Cách dùng**:
```
Mở file: TEST_MANAGER_MANUAL.md
Làm theo từng bước trong checklist
Đánh dấu ✅ khi hoàn thành
```

---

### 2. **API_TEST_MANAGER.md**
**Nội dung**: Test API endpoints bằng curl

**Bao gồm**:
- ✅ Test Dashboard Stats API
- ✅ Test Update Visibility API
- ✅ Test Update Stock API
- ✅ Cách lấy token từ browser

**Cách dùng**:
```bash
# 1. Lấy token từ browser
# 2. Thay YOUR_TOKEN trong các lệnh curl
# 3. Chạy các lệnh test
```

---

### 3. **HUONG_DAN_MANAGER.md**
**Nội dung**: Tài liệu đầy đủ về trang Manager

**Bao gồm**:
- ✅ Tổng quan tính năng
- ✅ Hướng dẫn sử dụng chi tiết
- ✅ API Endpoints
- ✅ Troubleshooting
- ✅ Workflow điển hình

---

## 🧪 CÁCH TEST NHANH (5 PHÚT)

### Bước 1: Kiểm tra Backend (30 giây)
```
1. Mở browser
2. Vào: http://localhost:8081/api/products
3. Nếu thấy JSON → Backend OK ✅
```

### Bước 2: Đăng nhập (30 giây)
```
1. Vào: http://localhost:3000/login
2. Đăng nhập với ADMIN hoặc MANAGER
3. Nếu vào được trang chủ → Login OK ✅
```

### Bước 3: Test Dashboard (1 phút)
```
1. Vào: http://localhost:3000/manager/dashboard
2. Kiểm tra:
   - Sidebar hiển thị? ✅
   - Stats cards hiển thị? ✅
   - Số liệu không phải toàn 0? ✅
3. Mở DevTools (F12):
   - Console không có lỗi đỏ? ✅
   - Network tab: API /manager/dashboard/stats → 200? ✅
```

### Bước 4: Test Products (2 phút)
```
1. Click "Sản phẩm" trong sidebar
2. Kiểm tra:
   - Danh sách sản phẩm hiển thị? ✅
   - Search hoạt động? ✅
   - Filter hoạt động? ✅
3. Test toggle visibility:
   - Click nút ẩn/hiện
   - Toast hiển thị? ✅
   - Trạng thái thay đổi? ✅
```

### Bước 5: Test Stock Management (1 phút)
```
1. Click "Sửa" trên 1 sản phẩm
2. Kiểm tra:
   - Danh sách variants hiển thị? ✅
   - Nhập số mới → Click "Cập nhật"
   - Toast "Đã cập nhật tồn kho"? ✅
   - Số lượng thay đổi? ✅
```

**Tổng thời gian**: ~5 phút

---

## 🐛 NẾU GẶP LỖI

### Lỗi 1: Không vào được /manager
**Triệu chứng**: Bị redirect về /login

**Fix**:
```
1. Kiểm tra đã đăng nhập chưa
2. Kiểm tra role: Phải là MANAGER hoặc ADMIN
3. Xem Console có lỗi gì không
```

### Lỗi 2: Dashboard không hiển thị stats
**Triệu chứng**: Tất cả số liệu = 0 hoặc loading mãi

**Fix**:
```
1. Mở DevTools → Network tab
2. Xem request /api/manager/dashboard/stats
3. Nếu 401/403: Đăng nhập lại
4. Nếu 404: Restart backend
5. Nếu 500: Xem backend logs
```

### Lỗi 3: Products list trống
**Triệu chứng**: "Không tìm thấy sản phẩm"

**Fix**:
```
1. Kiểm tra database có sản phẩm không:
   SELECT COUNT(*) FROM products;
2. Nếu có sản phẩm nhưng không hiển thị:
   - Xem Network tab
   - Xem Console errors
```

### Lỗi 4: Không cập nhật được stock
**Triệu chứng**: Click "Cập nhật" nhưng không có gì xảy ra

**Fix**:
```
1. Kiểm tra số lượng nhập vào (phải >= 0)
2. Xem Network tab:
   - Request PATCH /api/manager/variants/{id}/stock
   - Response code?
3. Xem Console errors
```

---

## 📊 KẾT QUẢ MONG ĐỢI

Nếu tất cả test PASS:

### Dashboard:
```
✅ Sidebar hiển thị
✅ 12 stats cards hiển thị
✅ Số liệu không phải 0
✅ Không có lỗi Console
✅ API calls thành công (200 OK)
```

### Products:
```
✅ Danh sách hiển thị
✅ Search realtime
✅ Filter realtime
✅ Toggle visibility hoạt động
✅ Toast notifications
```

### Stock Management:
```
✅ Variants list hiển thị
✅ Update stock thành công
✅ Toast "Đã cập nhật tồn kho"
✅ Database updated
```

---

## 🎯 NEXT STEPS

### Nếu tất cả OK:
```
🎉 TRANG MANAGER HOẠT ĐỘNG HOÀN HẢO!
→ Có thể sử dụng ngay
→ Đọc HUONG_DAN_MANAGER.md để biết thêm tính năng
```

### Nếu có lỗi:
```
1. Xem phần "🐛 NẾU GẶP LỖI" ở trên
2. Xem TEST_MANAGER_MANUAL.md → "Common Errors & Fixes"
3. Báo lỗi cụ thể (screenshot + error message)
```

---

## 📝 CHECKLIST CUỐI CÙNG

Trước khi báo hoàn thành, kiểm tra:

- [ ] Backend đang chạy (port 8081)
- [ ] Frontend đang chạy (port 3000)
- [ ] Đã đăng nhập với MANAGER/ADMIN
- [ ] Dashboard load thành công
- [ ] Stats hiển thị đúng
- [ ] Products list hiển thị
- [ ] Search hoạt động
- [ ] Filter hoạt động
- [ ] Toggle visibility hoạt động
- [ ] Stock update hoạt động
- [ ] Không có lỗi Console
- [ ] Tất cả API calls → 200 OK

---

## 🚀 TÓM TẮT

**Tôi đã tạo**:
- ✅ 7 Backend files (DTOs, Service, Controller)
- ✅ 9 Frontend files (Components, Pages, Services)
- ✅ 3 Documentation files (Hướng dẫn test)

**Bạn cần làm**:
- ✅ Test theo TEST_MANAGER_MANUAL.md
- ✅ Báo lỗi nếu có (với screenshot)
- ✅ Confirm khi tất cả hoạt động

**Thời gian test ước tính**: 5-10 phút

---

**Hãy test và cho tôi biết kết quả!** 🎯

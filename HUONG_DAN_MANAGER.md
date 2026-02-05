# HƯỚNG DẪN SỬ DỤNG TRANG MANAGER

## 📋 TỔNG QUAN

Trang Manager được thiết kế dành riêng cho **MANAGER role** với các tính năng quản lý sản phẩm và đơn hàng.

### Quyền truy cập:
- ✅ **MANAGER** role
- ✅ **ADMIN** role (có đầy đủ quyền)

---

## 🚀 TRUY CẬP TRANG MANAGER

### URL:
```
http://localhost:3000/manager
```

Tự động redirect đến: `http://localhost:3000/manager/dashboard`

### Đăng nhập:
1. Vào `/login`
2. Đăng nhập với tài khoản có role **MANAGER** hoặc **ADMIN**
3. Sau khi đăng nhập, vào `/manager`

---

## 📊 DASHBOARD

### URL: `/manager/dashboard`

### Tính năng:
- **Thống kê Sản phẩm**:
  - Tổng sản phẩm
  - Sản phẩm đang bán
  - Sản phẩm hết hàng
  - Sản phẩm đã ẩn

- **Thống kê Đơn hàng**:
  - Tổng đơn hàng
  - Đơn chờ xác nhận
  - Đơn đang giao
  - Đơn hoàn thành

- **Thống kê Doanh thu**:
  - Tổng doanh thu
  - Doanh thu hôm nay
  - Doanh thu 7 ngày qua
  - Doanh thu 30 ngày qua

### Cách sử dụng:
1. Vào Dashboard để xem tổng quan hệ thống
2. Click vào các card để xem chi tiết (tính năng sẽ được bổ sung)

---

## 📦 QUẢN LÝ SẢN PHẨM

### URL: `/manager/products`

### Tính năng chính:

#### 1. **Xem danh sách sản phẩm**
- Hiển thị tất cả sản phẩm với:
  - Hình ảnh
  - Tên sản phẩm
  - Thương hiệu và danh mục
  - Giá (giá thấp nhất nếu có nhiều variant)
  - Tồn kho (tổng của tất cả variants)
  - Trạng thái (Đang bán / Đã ẩn / Hết hàng)

#### 2. **Tìm kiếm sản phẩm**
```
🔍 Tìm kiếm theo:
- Tên sản phẩm
- Thương hiệu
- SKU của variant
```

**Cách dùng**:
- Nhập từ khóa vào ô tìm kiếm
- Kết quả tự động lọc theo thời gian thực

#### 3. **Lọc sản phẩm**
```
Filter options:
- Tất cả: Hiển thị tất cả sản phẩm
- Đang bán: Chỉ sản phẩm đang active
- Hết hàng: Sản phẩm có tồn kho = 0
- Đã ẩn: Sản phẩm đã bị ẩn (isActive = false)
```

#### 4. **Ẩn/Hiện sản phẩm**
- Click nút **👁️** (màu đỏ) để ẩn sản phẩm
- Click nút **👁️** (màu xanh) để hiện sản phẩm

**Lưu ý**:
- Sản phẩm bị ẩn sẽ không hiển thị trên trang chủ
- Khách hàng không thể mua sản phẩm đã ẩn
- Có thể khôi phục bất cứ lúc nào

#### 5. **Xem chi tiết sản phẩm**
- Click nút **👁️** (màu xám) để xem sản phẩm như khách hàng thấy

#### 6. **Sửa sản phẩm**
- Click nút **✏️** để vào trang chỉnh sửa

---

## ✏️ CHỈNH SỬA SẢN PHẨM

### URL: `/manager/products/[id]`

### Tính năng:

#### 1. **Xem thông tin cơ bản**
- Tên sản phẩm
- Thương hiệu
- Danh mục
- Trạng thái (Đang bán / Đã ẩn)

#### 2. **Quản lý Tồn kho** ⭐ TÍNH NĂNG CHÍNH
Hiển thị danh sách tất cả variants với:
- **SKU**: Mã sản phẩm
- **Biến thể**: Màu sắc, Dung lượng, Kích thước
- **Tồn kho**: Số lượng hiện tại
- **Đã giữ**: Số lượng đang được giữ cho đơn hàng chưa xác nhận

**Cập nhật tồn kho**:
1. Nhập số lượng mới vào ô input
2. Click nút **"Cập nhật"**
3. Hệ thống sẽ cập nhật và hiển thị thông báo

**Ví dụ**:
```
SKU: IP15PM-256-TN
Biến thể: Titan Tự Nhiên - 256GB
Tồn kho: 45 (Đã giữ: 5)

→ Nhập: 50
→ Click "Cập nhật"
→ Tồn kho mới: 50
```

**Lưu ý**:
- Số lượng phải >= 0
- Nếu có đơn hàng đang giữ, không nên giảm tồn kho xuống dưới số lượng đã giữ
- Cập nhật tồn kho sẽ ảnh hưởng ngay lập tức đến khả năng mua hàng

---

## 🛒 QUẢN LÝ ĐƠN HÀNG

### URL: `/manager/orders`

**Lưu ý**: Trang này sẽ redirect đến `/admin/orders` để sử dụng chung tính năng quản lý đơn hàng.

### Tính năng:
- Xem danh sách đơn hàng
- Lọc theo trạng thái
- Tìm kiếm theo mã đơn
- Cập nhật trạng thái đơn hàng
- Xem chi tiết đơn hàng

**Xem chi tiết**: [Admin Orders Documentation]

---

## 🎨 GIAO DIỆN

### Layout:
```
┌─────────────────────────────────────────┐
│  Sidebar  │  Main Content               │
│           │                             │
│  Logo     │  Dashboard / Products /     │
│           │  Orders                     │
│  Nav:     │                             │
│  - Dash   │                             │
│  - Prod   │                             │
│  - Orders │                             │
│           │                             │
│  Logout   │                             │
└─────────────────────────────────────────┘
```

### Màu sắc:
- **Primary**: #6366f1 (Indigo)
- **Success**: #10b981 (Green)
- **Warning**: #f59e0b (Amber)
- **Danger**: #ef4444 (Red)
- **Background**: #f9fafb (Gray 50)

---

## 🔐 BẢO MẬT

### Authentication:
- Tất cả trang đều yêu cầu đăng nhập
- Token được lưu trong localStorage
- Tự động redirect về `/login` nếu chưa đăng nhập

### Authorization:
- Backend kiểm tra role: `@PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")`
- Frontend kiểm tra token trước khi gọi API
- Hiển thị lỗi 403 nếu không có quyền

---

## 📡 API ENDPOINTS

### Dashboard:
```
GET /api/manager/dashboard/stats
Response: {
  totalProducts: number,
  activeProducts: number,
  outOfStockProducts: number,
  hiddenProducts: number,
  totalOrders: number,
  pendingOrders: number,
  shippingOrders: number,
  completedOrders: number,
  totalRevenue: number,
  todayRevenue: number,
  weekRevenue: number,
  monthRevenue: number
}
```

### Product Visibility:
```
PATCH /api/manager/products/{productId}/visibility
Body: { isActive: boolean }
Response: { success: true, data: Product }
```

### Stock Management:
```
PATCH /api/manager/variants/{variantId}/stock
Body: { stockQuantity: number }
Response: { success: true, data: ProductVariant }
```

---

## 🧪 TESTING

### Test Dashboard:
1. Đăng nhập với MANAGER account
2. Vào `/manager/dashboard`
3. Kiểm tra các số liệu hiển thị đúng
4. Verify API call: `GET /api/manager/dashboard/stats`

### Test Products Management:
1. Vào `/manager/products`
2. **Test Search**:
   - Nhập "iPhone" → Hiển thị các sản phẩm iPhone
   - Nhập SKU → Hiển thị đúng sản phẩm
3. **Test Filter**:
   - Chọn "Đang bán" → Chỉ hiển thị active products
   - Chọn "Hết hàng" → Chỉ hiển thị products có stock = 0
   - Chọn "Đã ẩn" → Chỉ hiển thị hidden products
4. **Test Visibility Toggle**:
   - Click nút ẩn → Sản phẩm chuyển sang trạng thái ẩn
   - Verify API call: `PATCH /api/manager/products/{id}/visibility`
   - Kiểm tra sản phẩm không hiển thị trên trang chủ

### Test Stock Management:
1. Vào `/manager/products/{id}`
2. Xem danh sách variants
3. Cập nhật tồn kho:
   - Nhập số lượng mới
   - Click "Cập nhật"
   - Verify toast success
   - Verify API call: `PATCH /api/manager/variants/{variantId}/stock`
4. Kiểm tra database:
   ```sql
   SELECT * FROM product_variants WHERE id = {variantId};
   ```

---

## ⚠️ LƯU Ý QUAN TRỌNG

### 1. Quản lý Tồn kho:
- **Tồn kho thực tế** = `stockQuantity`
- **Đã giữ** = `reservedQuantity` (cho đơn hàng chưa xác nhận)
- **Có thể bán** = `stockQuantity - reservedQuantity`

**Ví dụ**:
```
stockQuantity = 100
reservedQuantity = 15 (có 3 đơn hàng chưa xác nhận)
→ Khách hàng chỉ có thể mua tối đa 85 sản phẩm
```

### 2. Ẩn sản phẩm:
- Sản phẩm bị ẩn vẫn tồn tại trong database
- Đơn hàng cũ vẫn giữ nguyên
- Có thể khôi phục bất cứ lúc nào
- **KHÔNG XÓA** sản phẩm khỏi database

### 3. Cập nhật tồn kho:
- Cẩn thận khi giảm tồn kho nếu có đơn hàng đang giữ
- Nên kiểm tra `reservedQuantity` trước khi giảm
- Nếu set `stockQuantity < reservedQuantity` → Khách hàng không thể mua thêm

---

## 🚀 TÍNH NĂNG SẮP TỚI

### Phase 2:
- ✅ Thêm sản phẩm mới (form đầy đủ)
- ✅ Sửa thông tin sản phẩm (tên, mô tả, giá)
- ✅ Upload và quản lý hình ảnh
- ✅ Quản lý variants (thêm, sửa, xóa)
- ✅ Rich text editor cho mô tả

### Phase 3:
- ✅ Biểu đồ doanh thu (chart)
- ✅ Export báo cáo (Excel, PDF)
- ✅ Bulk actions (cập nhật nhiều sản phẩm cùng lúc)
- ✅ Lịch sử nhập/xuất kho
- ✅ Cảnh báo sản phẩm sắp hết hàng

---

## 📞 HỖ TRỢ

### Nếu gặp lỗi:
1. Kiểm tra Console (F12) để xem error
2. Kiểm tra Network tab để xem API response
3. Kiểm tra Backend logs
4. Verify token còn hạn không

### Common Issues:

**1. Bị redirect về login khi vào /manager**
- ✅ Kiểm tra token: `localStorage.getItem('token')`
- ✅ Kiểm tra role của user
- ✅ Đăng nhập lại

**2. Không cập nhật được tồn kho**
- ✅ Kiểm tra số lượng nhập vào (phải >= 0)
- ✅ Kiểm tra Network tab xem API có lỗi không
- ✅ Kiểm tra quyền MANAGER

**3. Không ẩn/hiện được sản phẩm**
- ✅ Kiểm tra API response
- ✅ Refresh trang sau khi toggle
- ✅ Kiểm tra database

---

## 📊 WORKFLOW ĐIỂN HÌNH

### Nhập hàng mới:
```
1. Vào /manager/products
2. Tìm sản phẩm cần nhập
3. Click "Sửa"
4. Cập nhật tồn kho cho từng variant
5. Click "Cập nhật"
6. Verify trên trang sản phẩm
```

### Ẩn sản phẩm hết hàng:
```
1. Vào /manager/products
2. Filter: "Hết hàng"
3. Click nút "Ẩn" cho từng sản phẩm
4. Verify sản phẩm không hiển thị trên trang chủ
```

### Kiểm tra doanh thu:
```
1. Vào /manager/dashboard
2. Xem các card doanh thu
3. So sánh hôm nay vs 7 ngày vs 30 ngày
```

---

**Tài liệu được tạo bởi**: FEAP Development Team  
**Ngày cập nhật**: 2026-01-29  
**Phiên bản**: 1.0

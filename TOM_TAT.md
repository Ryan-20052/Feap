# TÓM TẮT: SỬA LỖI VÀ LUỒNG BÁN HÀNG

## 🐛 VẤN ĐỀ

**Hiện tượng**: Nhập thông tin giao hàng → Nhấn "Đặt hàng" → Bị chuyển về trang Login

**Nguyên nhân**: 
- Token không tồn tại hoặc hết hạn
- API `/orders` yêu cầu authentication
- Server trả về 401 → Interceptor tự động redirect về login

---

## ✅ GIẢI PHÁP ĐÃ TRIỂN KHAI

### 1. Kiểm tra token TRƯỚC khi submit (checkout.tsx)
```typescript
const token = localStorage.getItem('token');
if (!token) {
  toast.error('Vui lòng đăng nhập để đặt hàng');
  router.push('/login?redirect=/checkout');
  return;
}
```

### 2. Xử lý lỗi 401 cụ thể (checkout.tsx)
```typescript
if (error.response?.status === 401) {
  toast.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại');
  localStorage.removeItem('token');
  router.push('/login?redirect=/checkout');
}
```

### 3. Không auto-redirect từ checkout (api.ts)
```typescript
if (error.response?.status === 401) {
  this.removeToken();
  // Không redirect nếu đang ở checkout
  if (!window.location.pathname.includes('/checkout')) {
    window.location.href = '/login';
  }
}
```

---

## 🔄 LUỒNG BÁN HÀNG HOÀN CHỈNH

### A. LUỒNG COD (Thanh toán khi nhận hàng)

```
1. Khách hàng thêm sản phẩm vào giỏ
   ↓
2. Vào trang Checkout (/checkout)
   ↓
3. Kiểm tra đăng nhập (token)
   ├─ Chưa đăng nhập → Redirect /login?redirect=/checkout
   └─ Đã đăng nhập → Tiếp tục
   ↓
4. Nhập thông tin giao hàng
   - Họ tên, SĐT, Địa chỉ (bắt buộc)
   - Tỉnh/TP, Quận/Huyện, Phường/Xã (tùy chọn)
   ↓
5. Chọn phương thức: COD
   ↓
6. Nhấn "Đặt hàng"
   ↓
7. Backend xử lý:
   - Tạo đơn hàng (status: PENDING_CONFIRM)
   - Giữ hàng (reserve stock)
   - Lưu vào database
   ↓
8. Frontend:
   - Xóa giỏ hàng
   - Toast: "Đặt hàng thành công!"
   - Redirect: /orders/[id]?success=true
   ↓
9. Admin xác nhận → Đóng gói → Giao hàng
   ↓
10. Khách nhận hàng và thanh toán COD
    ↓
11. Hoàn thành (status: SUCCESS, payment: PAID)
```

### B. LUỒNG VNPAY (Thanh toán online)

```
1-4. Giống COD (Thêm giỏ → Checkout → Đăng nhập → Nhập thông tin)
   ↓
5. Chọn phương thức: VNPay
   ↓
6. Nhấn "Đặt hàng"
   ↓
7. Backend xử lý:
   - Tạo đơn hàng (status: PENDING_CONFIRM)
   - Giữ hàng (reserve stock)
   - Tạo VNPay payment URL
   - Trả về URL cho frontend
   ↓
8. Frontend:
   - Xóa giỏ hàng
   - Toast: "Đang chuyển đến VNPay..."
   - Redirect: VNPay payment URL
   ↓
9. Khách hàng thanh toán trên VNPay
   ├─ Thành công (responseCode = "00")
   │  ├─ Cập nhật: payment_status = PAID
   │  ├─ Confirm sale (trừ kho thật)
   │  ├─ Cập nhật: status = PACKING
   │  └─ Redirect: /orders/[id]?success=true
   │
   └─ Thất bại (responseCode != "00")
      ├─ Cập nhật: payment_status = FAILED
      ├─ Rollback inventory (hoàn hàng đã giữ)
      └─ Redirect: /payment/failed
   ↓
10. Đóng gói → Giao hàng → Hoàn thành
```

---

## 📦 QUẢN LÝ TỒN KHO

### Các trường trong ProductVariant:
- `stock_quantity`: Tổng số hàng trong kho
- `reserved_quantity`: Số hàng đang giữ (chưa xác nhận)
- `available_quantity`: `stock_quantity - reserved_quantity`

### Các thao tác:

**1. Reserve Stock** (khi tạo đơn):
```java
variant.reserveStock(quantity);
// reserved_quantity += quantity
// available_quantity giảm
```

**2. Confirm Sale** (khi thanh toán thành công):
```java
variant.confirmSale(quantity);
// stock_quantity -= quantity
// reserved_quantity -= quantity
```

**3. Rollback** (khi hủy đơn hoặc thanh toán thất bại):
```java
variant.releaseReservedStock(quantity);
// reserved_quantity -= quantity
// available_quantity tăng
```

---

## 📊 TRẠNG THÁI ĐƠN HÀNG

### Order Status:
```
PENDING_CONFIRM → PACKING → SHIPPING → SUCCESS
                     ↓
                 CANCELLED
```

### Payment Status:
- `PENDING`: Chưa thanh toán
- `PAID`: Đã thanh toán
- `FAILED`: Thanh toán thất bại

---

## 🧪 CÁCH TEST

### Test 1: COD - Đã đăng nhập
1. Đăng nhập
2. Thêm sản phẩm vào giỏ
3. Checkout → Nhập thông tin → Chọn COD
4. Nhấn "Đặt hàng"
5. ✅ Thành công → Redirect /orders/[id]

### Test 2: VNPay - Đã đăng nhập
1-3. Giống Test 1 nhưng chọn VNPay
4. ✅ Redirect đến VNPay
5. Thanh toán test
6. ✅ Quay về /orders/[id] với status PAID

### Test 3: Chưa đăng nhập
1. Xóa token: `localStorage.removeItem('token')`
2. Thêm sản phẩm → Checkout
3. Nhấn "Đặt hàng"
4. ✅ Toast: "Vui lòng đăng nhập"
5. ✅ Redirect /login?redirect=/checkout
6. ✅ Giỏ hàng VẪN CÒN

### Test 4: Token hết hạn
1. Set token giả: `localStorage.setItem('token', 'invalid')`
2. Checkout → Đặt hàng
3. ✅ Toast: "Phiên đăng nhập đã hết hạn"
4. ✅ Redirect /login?redirect=/checkout

---

## 📁 FILES ĐÃ SỬA

### Frontend:
1. **`frontend/src/pages/checkout.tsx`**
   - Thêm kiểm tra token trước khi submit
   - Cải thiện error handling
   - Xử lý riêng lỗi 401

2. **`frontend/src/services/api.ts`**
   - Không auto-redirect từ checkout page
   - Không show toast cho /orders endpoint

### Backend:
- Không cần sửa (đã hoạt động đúng)

---

## 📚 TÀI LIỆU THAM KHẢO

1. **LUONG_BAN_HANG.md**: Tài liệu chi tiết về luồng bán hàng
2. **SUA_LOI_CHECKOUT.md**: Hướng dẫn sửa lỗi chi tiết
3. **HUONG_DAN_TEST.md**: Hướng dẫn test manual đầy đủ

---

## 🎯 KẾT QUẢ

### Trước khi sửa:
- ❌ Nhấn "Đặt hàng" → Bị redirect login
- ❌ Không có thông báo rõ ràng
- ❌ Giỏ hàng bị xóa (nếu đã gọi API)

### Sau khi sửa:
- ✅ Kiểm tra đăng nhập trước
- ✅ Thông báo rõ ràng
- ✅ Giỏ hàng được giữ nguyên khi có lỗi
- ✅ Xử lý đúng cả COD và VNPay
- ✅ Quản lý tồn kho chính xác

---

## 🚀 NEXT STEPS

1. **Test kỹ** theo hướng dẫn trong HUONG_DAN_TEST.md
2. **Kiểm tra** database sau mỗi thao tác
3. **Monitor** logs để phát hiện lỗi sớm
4. **Cải thiện** UX với loading states, animations
5. **Thêm** email notification khi đơn hàng thay đổi trạng thái

---

**Ngày hoàn thành**: 2026-01-29  
**Trạng thái**: ✅ HOÀN THÀNH  
**Tested**: ⏳ CẦN TEST MANUAL

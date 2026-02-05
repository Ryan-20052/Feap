# HƯỚNG DẪN TEST LUỒNG ĐẶT HÀNG

## 🧪 TEST MANUAL - CHECKOUT FLOW

### Chuẩn bị:
1. ✅ Backend đang chạy: `http://localhost:8081`
2. ✅ Frontend đang chạy: `http://localhost:3000`
3. ✅ Database đã có dữ liệu sản phẩm
4. ✅ Đã có tài khoản user để test

---

## TEST 1: Đặt hàng COD - Đã đăng nhập ✅

### Bước thực hiện:

1. **Đăng nhập**:
   - Vào `http://localhost:3000/login`
   - Nhập email và password
   - Nhấn "Đăng nhập"
   - Kiểm tra: Có redirect về homepage và hiển thị tên user

2. **Thêm sản phẩm vào giỏ**:
   - Vào trang sản phẩm
   - Chọn 1-2 sản phẩm
   - Nhấn "Thêm vào giỏ hàng"
   - Kiểm tra: Toast hiển thị "Đã thêm sản phẩm vào giỏ hàng"

3. **Xem giỏ hàng**:
   - Click icon giỏ hàng hoặc vào `/cart`
   - Kiểm tra: Hiển thị đúng sản phẩm và số lượng
   - Nhấn "Thanh toán"

4. **Checkout**:
   - Trang `/checkout` được load
   - Nhập thông tin:
     ```
     Họ tên: Nguyễn Văn A
     Số điện thoại: 0912345678
     Địa chỉ: 123 Đường ABC, Phường XYZ
     Tỉnh/TP: Hà Nội
     Quận/Huyện: Cầu Giấy
     Phường/Xã: Dịch Vọng
     Ghi chú: Giao giờ hành chính
     ```
   - Chọn: **COD (Thanh toán khi nhận hàng)**
   - Nhấn "Đặt hàng"

5. **Kết quả mong đợi**:
   - ✅ Toast: "Đặt hàng thành công!"
   - ✅ Redirect đến `/orders/[id]?success=true`
   - ✅ Hiển thị chi tiết đơn hàng
   - ✅ Giỏ hàng đã được xóa (icon giỏ hàng hiển thị 0)
   - ✅ Trạng thái đơn: "Chờ xác nhận"
   - ✅ Phương thức thanh toán: "COD"
   - ✅ Trạng thái thanh toán: "Chưa thanh toán"

6. **Kiểm tra Database**:
   ```sql
   SELECT * FROM orders ORDER BY created_at DESC LIMIT 1;
   SELECT * FROM order_items WHERE order_id = [id_vừa_tạo];
   SELECT * FROM product_variants WHERE id IN (SELECT product_variant_id FROM order_items WHERE order_id = [id_vừa_tạo]);
   ```
   - ✅ Đơn hàng được tạo với đầy đủ thông tin
   - ✅ Order items được tạo đúng
   - ✅ `reserved_quantity` của variant đã tăng

---

## TEST 2: Đặt hàng VNPay - Đã đăng nhập ✅

### Bước thực hiện:

1-3. **Giống Test 1** (Đăng nhập → Thêm sản phẩm → Xem giỏ hàng)

4. **Checkout với VNPay**:
   - Trang `/checkout` được load
   - Nhập đầy đủ thông tin giao hàng
   - Chọn: **VNPay (Thanh toán online)**
   - Nhấn "Đặt hàng"

5. **Kết quả mong đợi**:
   - ✅ Toast: "Đang chuyển đến trang thanh toán VNPay..."
   - ✅ Redirect đến VNPay sandbox: `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?...`
   - ✅ Giỏ hàng đã được xóa

6. **Thanh toán trên VNPay**:
   - Chọn "Thanh toán thử nghiệm"
   - Nhập thông tin test:
     ```
     Ngân hàng: NCB
     Số thẻ: 9704198526191432198
     Tên chủ thẻ: NGUYEN VAN A
     Ngày phát hành: 07/15
     Mật khẩu OTP: 123456
     ```
   - Nhấn "Thanh toán"

7. **Kết quả sau thanh toán**:
   - ✅ Redirect về `/orders/[id]?success=true`
   - ✅ Hiển thị chi tiết đơn hàng
   - ✅ Trạng thái đơn: "Đang đóng gói" (đã được confirm tự động)
   - ✅ Phương thức thanh toán: "VNPay"
   - ✅ Trạng thái thanh toán: "Đã thanh toán"
   - ✅ Hiển thị mã giao dịch VNPay

8. **Kiểm tra Database**:
   ```sql
   SELECT * FROM orders WHERE vnpay_transaction_id IS NOT NULL ORDER BY created_at DESC LIMIT 1;
   ```
   - ✅ `payment_status` = 'PAID'
   - ✅ `status` = 'PACKING'
   - ✅ `vnpay_transaction_id` có giá trị
   - ✅ `vnpay_response_code` = '00'
   - ✅ `reserved_quantity` đã giảm, `stock_quantity` đã giảm (confirm sale)

---

## TEST 3: Đặt hàng khi CHƯA đăng nhập ❌ → ✅

### Bước thực hiện:

1. **Xóa token**:
   - Mở DevTools Console (F12)
   - Chạy: `localStorage.removeItem('token')`
   - Hoặc đăng xuất nếu đang đăng nhập

2. **Thêm sản phẩm vào giỏ**:
   - Vào trang sản phẩm
   - Thêm sản phẩm vào giỏ (không cần đăng nhập)

3. **Checkout**:
   - Vào `/cart` → Nhấn "Thanh toán"
   - Nhập đầy đủ thông tin
   - Nhấn "Đặt hàng"

4. **Kết quả mong đợi** (SAU KHI SỬA):
   - ✅ Toast: "Vui lòng đăng nhập để đặt hàng"
   - ✅ Redirect đến `/login?redirect=/checkout`
   - ✅ Giỏ hàng VẪN CÒN (không bị xóa)
   - ✅ KHÔNG tạo đơn hàng

5. **Đăng nhập và quay lại**:
   - Đăng nhập thành công
   - Tự động redirect về `/checkout`
   - Thông tin đã nhập trước đó có thể mất (do page reload)
   - Nhập lại thông tin và đặt hàng
   - ✅ Lần này thành công

---

## TEST 4: Token hết hạn khi đặt hàng ❌ → ✅

### Bước thực hiện:

1. **Set token giả**:
   - DevTools Console: `localStorage.setItem('token', 'invalid_or_expired_token')`

2. **Thêm sản phẩm và checkout**:
   - Thêm sản phẩm vào giỏ
   - Vào checkout
   - Nhập thông tin
   - Nhấn "Đặt hàng"

3. **Kết quả mong đợi** (SAU KHI SỬA):
   - ✅ API được gọi với token không hợp lệ
   - ✅ Server trả về 401
   - ✅ Toast: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại"
   - ✅ Token bị xóa khỏi localStorage
   - ✅ Redirect đến `/login?redirect=/checkout`
   - ✅ Giỏ hàng VẪN CÒN

---

## TEST 5: Sản phẩm hết hàng ❌

### Bước thực hiện:

1. **Chuẩn bị**:
   - Tìm 1 sản phẩm có `stock_quantity` = 0 hoặc
   - Update database: `UPDATE product_variants SET stock_quantity = 0 WHERE id = [id]`

2. **Thêm vào giỏ và checkout**:
   - Thêm sản phẩm hết hàng vào giỏ
   - Checkout và đặt hàng

3. **Kết quả mong đợi**:
   - ✅ Server trả về lỗi 400
   - ✅ Toast: "Insufficient stock for [SKU]"
   - ✅ KHÔNG tạo đơn hàng
   - ✅ Giỏ hàng vẫn còn

---

## TEST 6: Kiểm tra Inventory Management 📦

### Test 6A: Reserve Stock khi tạo đơn COD

1. **Kiểm tra trước khi đặt hàng**:
   ```sql
   SELECT id, sku, stock_quantity, reserved_quantity, 
          (stock_quantity - reserved_quantity) as available
   FROM product_variants 
   WHERE id = [variant_id];
   ```
   Ví dụ: `stock_quantity = 100, reserved_quantity = 0, available = 100`

2. **Đặt hàng COD với quantity = 5**

3. **Kiểm tra sau khi đặt hàng**:
   ```sql
   SELECT id, sku, stock_quantity, reserved_quantity, 
          (stock_quantity - reserved_quantity) as available
   FROM product_variants 
   WHERE id = [variant_id];
   ```
   - ✅ `stock_quantity = 100` (không đổi)
   - ✅ `reserved_quantity = 5` (tăng 5)
   - ✅ `available = 95` (giảm 5)

### Test 6B: Confirm Sale khi thanh toán VNPay thành công

1. **Đặt hàng VNPay với quantity = 5**
2. **Thanh toán thành công**
3. **Kiểm tra**:
   - ✅ `stock_quantity = 95` (giảm 5)
   - ✅ `reserved_quantity = 0` (giảm 5)
   - ✅ `available = 95` (không đổi)

### Test 6C: Rollback khi hủy đơn

1. **Tạo đơn COD** (reserved_quantity tăng 5)
2. **Hủy đơn hàng**:
   - Vào `/orders/[id]`
   - Nhấn "Hủy đơn hàng"
3. **Kiểm tra**:
   - ✅ `stock_quantity = 100` (không đổi)
   - ✅ `reserved_quantity = 0` (giảm 5, về lại ban đầu)
   - ✅ `available = 100` (tăng 5, về lại ban đầu)

---

## TEST 7: Xem danh sách đơn hàng 📋

### Test 7A: User xem đơn hàng của mình

1. **Đăng nhập với user A**
2. **Tạo 2-3 đơn hàng**
3. **Vào `/orders`**
4. **Kết quả mong đợi**:
   - ✅ Hiển thị danh sách đơn hàng của user A
   - ✅ Sắp xếp theo ngày tạo (mới nhất trước)
   - ✅ Hiển thị đầy đủ thông tin: mã đơn, ngày, trạng thái, tổng tiền
   - ✅ Click vào đơn → Xem chi tiết

### Test 7B: Admin xem tất cả đơn hàng

1. **Đăng nhập với admin**
2. **Vào `/admin/orders`**
3. **Kết quả mong đợi**:
   - ✅ Hiển thị tất cả đơn hàng của tất cả user
   - ✅ Có filter theo trạng thái
   - ✅ Có search theo mã đơn
   - ✅ Có thể cập nhật trạng thái đơn hàng

---

## 🐛 CHECKLIST DEBUG KHI CÓ LỖI

### Nếu bị redirect về login khi đặt hàng:

- [ ] Kiểm tra token: `console.log(localStorage.getItem('token'))`
- [ ] Xem Network tab → Request `/orders` → Headers → Có `Authorization: Bearer ...`?
- [ ] Xem Response → Status code là gì? (401, 400, 500?)
- [ ] Xem Console → Có log "Checkout error"?
- [ ] Kiểm tra code trong `checkout.tsx` đã update chưa?
- [ ] Kiểm tra code trong `api.ts` đã update chưa?
- [ ] Restart frontend dev server

### Nếu đơn hàng không được tạo:

- [ ] Xem Console → Có error gì?
- [ ] Xem Network → Response của `/orders` → Message là gì?
- [ ] Kiểm tra Backend logs
- [ ] Kiểm tra Database connection
- [ ] Kiểm tra validation (phone number, required fields)

### Nếu giỏ hàng không xóa:

- [ ] Kiểm tra `clearCart()` có được gọi?
- [ ] Kiểm tra localStorage: `localStorage.getItem('cart-storage')`
- [ ] Restart frontend
- [ ] Clear browser cache

---

## 📊 BẢNG TỔNG HỢP KẾT QUẢ TEST

| Test Case | Trước khi sửa | Sau khi sửa | Ghi chú |
|-----------|---------------|-------------|---------|
| COD - Đã đăng nhập | ❌ Redirect login | ✅ Thành công | Fixed |
| VNPay - Đã đăng nhập | ❌ Redirect login | ✅ Thành công | Fixed |
| Chưa đăng nhập | ❌ Redirect login (giỏ hàng mất) | ✅ Thông báo rõ ràng (giỏ hàng còn) | Improved UX |
| Token hết hạn | ❌ Redirect login (không rõ lý do) | ✅ Thông báo "Phiên hết hạn" | Improved UX |
| Sản phẩm hết hàng | ✅ Hiển thị lỗi | ✅ Hiển thị lỗi | No change |
| Reserve stock | ✅ Hoạt động | ✅ Hoạt động | No change |
| Confirm sale | ✅ Hoạt động | ✅ Hoạt động | No change |
| Rollback inventory | ✅ Hoạt động | ✅ Hoạt động | No change |

---

## 🎯 KẾT LUẬN

### Vấn đề đã được sửa:
1. ✅ Kiểm tra token trước khi submit order
2. ✅ Xử lý lỗi 401 đúng cách
3. ✅ Không auto-redirect từ checkout page
4. ✅ Hiển thị thông báo rõ ràng cho user
5. ✅ Giữ nguyên giỏ hàng khi có lỗi

### Cần test thêm:
- [ ] Test với nhiều sản phẩm khác nhau
- [ ] Test với số lượng lớn
- [ ] Test concurrent orders (2 người đặt cùng lúc)
- [ ] Test VNPay với các trường hợp thất bại
- [ ] Test performance với nhiều đơn hàng

---

**Người test**: _________________  
**Ngày test**: _________________  
**Kết quả**: ☐ Pass  ☐ Fail  
**Ghi chú**: _________________

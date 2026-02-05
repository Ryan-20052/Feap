# Hướng Dẫn Test VNPay - Debug Lỗi Chữ Ký

## ✅ Đã Hoàn Thành

1. ✅ Code frontend đã sửa - gửi tất cả VNPay parameters
2. ✅ Code backend đã sửa - xác thực chữ ký đầy đủ
3. ✅ Thêm debug logs chi tiết
4. ✅ Rebuild backend thành công

## 🚀 Bước Test

### 1. Khởi Động Backend

```bash
cd C:\Users\ADMIN88\Downloads\Feap
java -jar target/feap-ecommerce-1.0.0.war
```

**Chờ đến khi thấy:**
```
Started FeapEcommerceApplication in X.XXX seconds
```

### 2. Khởi Động Frontend

Mở terminal mới:

```bash
cd C:\Users\ADMIN88\Downloads\Feap\frontend
npm run dev
```

**Truy cập:** http://localhost:3001

### 3. Tạo Đơn Hàng Test

1. Đăng nhập (hoặc đăng ký tài khoản mới)
2. Thêm sản phẩm vào giỏ hàng
3. Vào giỏ hàng → Thanh toán
4. Điền thông tin giao hàng
5. Chọn phương thức: **VNPay**
6. Click "Xác nhận thanh toán"

### 4. Xem Logs Backend

**Quan trọng!** Khi click "Xác nhận thanh toán", xem logs backend:

```
=== VNPay Payment URL Debug ===
Order: ORD-XXXXXX
Hash Secret (first 5 chars): 2IJC6...
Hash Data: vnp_Amount=1000000&vnp_Command=pay&vnp_CreateDate=...
Generated Signature: abc123def456...
Payment URL Length: XXX chars
```

**Copy toàn bộ phần này** để debug nếu có lỗi.

### 5. Thanh Toán Trên VNPay Sandbox

Sau khi redirect đến VNPay:

#### Option 1: Thanh Toán Thành Công

1. Chọn ngân hàng: **NCB** (Ngân hàng TMCP Quốc Dân)
2. Nhập thông tin thẻ test:
   - Số thẻ: `9704198526191432198`
   - Tên chủ thẻ: `NGUYEN VAN A`
   - Ngày phát hành: `07/15`
   - Mật khẩu OTP: `123456`

3. Click "Thanh toán"

#### Option 2: Test Lỗi

- Nhập sai OTP để test trường hợp thanh toán thất bại

### 6. Kiểm Tra Callback

Sau khi thanh toán, VNPay sẽ redirect về:
```
http://localhost:3001/payment-callback?orderId=X&vnp_Amount=...&vnp_SecureHash=...
```

**Xem logs backend:**

```
Processing VNPay return for order: X, responseCode: 00
VNPay parameters used for validation: [vnp_Amount, vnp_Command, ...]
Generated Signature: abc123...
Received Signature: abc123...
Signature Validation Result: true
```

### 7. Kiểm Tra Kết Quả

#### Nếu Thành Công ✅

- Frontend hiển thị: "Thanh toán thành công!"
- Redirect đến trang đơn hàng
- Trạng thái đơn hàng: **PAID**

#### Nếu Thất Bại ❌

Xem logs backend để tìm lỗi:

**Lỗi 1: "No VNPay parameters found"**
```
No VNPay parameters found in request. Available parameters: [orderId, transactionNo]
```
→ Frontend không gửi đủ parameters (nhưng đã fix rồi)

**Lỗi 2: "Signature mismatch"**
```
Signature mismatch - Generated: abc123 vs Received: def456
```
→ Hash secret không đúng hoặc VNPay đã thay đổi

**Lỗi 3: VNPay báo "Sai chữ ký" ngay từ đầu**
→ Hash secret trong `application.yml` không khớp với tài khoản VNPay

## 🔧 Khắc Phục Lỗi

### Lỗi: VNPay Báo "Sai Chữ Ký" Ngay Khi Redirect

**Nguyên nhân:** Hash secret không đúng

**Giải pháp:**

1. Đăng nhập VNPay Sandbox:
   - URL: https://sandbox.vnpayment.vn/merchantv2/
   - Tài khoản: (tài khoản bạn đã đăng ký)

2. Vào: **Cấu hình** → **Thông tin tích hợp**

3. Copy lại:
   - **Terminal Code** (TMN Code)
   - **Hash Secret** (Secret Key)

4. Update `src/main/resources/application.yml`:

```yaml
vnpay:
  tmn-code: "YOUR_TMN_CODE_HERE"
  hash-secret: "YOUR_HASH_SECRET_HERE"
```

5. Rebuild:

```bash
mvn clean package -DskipTests
```

6. Restart backend và test lại

### Lỗi: "Signature mismatch" Ở Backend

**Nguyên nhân:** VNPay trả về parameters bị thay đổi hoặc encode sai

**Giải pháp:**

Xem logs chi tiết:

```
Hash Data for signing: vnp_Amount=...&vnp_Command=...
Generated Signature: abc123
Received Signature: def456
```

So sánh 2 chữ ký:
- Nếu khác nhau → Kiểm tra lại hash secret
- Nếu giống nhau → OK!

### Lỗi: Frontend Không Redirect Về

**Nguyên nhân:** Return URL không đúng

**Giải pháp:**

Kiểm tra `application.yml`:

```yaml
vnpay:
  return-url: "http://localhost:3001/payment-callback"
```

Phải khớp với port frontend đang chạy.

## 📊 Checklist Debug

Khi gặp lỗi, kiểm tra theo thứ tự:

- [ ] Backend đang chạy (port 8080)
- [ ] Frontend đang chạy (port 3001)
- [ ] Database đang chạy (MySQL port 3306)
- [ ] TMN Code đúng
- [ ] Hash Secret đúng
- [ ] Return URL đúng
- [ ] Logs backend không có error
- [ ] Frontend console không có error

## 🎯 Test Cases

### Test Case 1: Thanh Toán Thành Công

1. Tạo đơn hàng
2. Chọn VNPay
3. Thanh toán thành công
4. **Kỳ vọng:** Đơn hàng status = PAID

### Test Case 2: Thanh Toán Thất Bại

1. Tạo đơn hàng
2. Chọn VNPay
3. Nhập sai OTP hoặc hủy thanh toán
4. **Kỳ vọng:** Đơn hàng status = FAILED, inventory được rollback

### Test Case 3: Signature Validation

1. Tạo đơn hàng
2. Chọn VNPay
3. Xem logs backend
4. **Kỳ vọng:** "Signature Validation Result: true"

## 📞 Hỗ Trợ

Nếu vẫn gặp lỗi sau khi làm theo hướng dẫn:

1. Copy toàn bộ logs backend (từ lúc tạo payment URL đến lúc callback)
2. Copy logs frontend console
3. Chụp màn hình lỗi trên VNPay
4. Gửi cho team support

## 🔗 Tài Liệu Tham Khảo

- VNPay Sandbox: https://sandbox.vnpayment.vn/
- VNPay API Docs: https://sandbox.vnpayment.vn/apis/docs/
- Test Cards: https://sandbox.vnpayment.vn/apis/vnpay-demo/

---

**Lưu ý:** Đây là môi trường sandbox (test), không dùng thẻ thật!
